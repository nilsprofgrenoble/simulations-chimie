-- ═════════════════════════════════════════════════════════════════
--  QUESTIONS EN DIRECT : le professeur pose une question en classe (QCM ou réponse numérique), les élèves connectés répondent,
--  le professeur voit les réponses arriver (identifiants sur son écran, jamais à la projection).
--  Sécurité :
--   • les élèves n'ont AUCUN accès direct aux tables : ils passent par deux fonctions (direct_courante, direct_repondre) ;
--   • la bonne réponse n'est renvoyée à un élève qu'une fois la question « corrigée » par le professeur ;
--   • un élève ne répond qu'à la question OUVERTE de la séance ACTIVE de SA classe ; une seule réponse par élève et par question
--     (modifiable tant que la question est ouverte) ; l'heure est celle du serveur ;
--   • un élève ne lit jamais les réponses des autres ; le professeur ne lit que celles de ses classes (y compris partagées).
--  Accès réservé à l'administrateur tant que la fonction est en essai : pour l'ouvrir à tous les professeurs, remplacer
--  « public.est_admin() » par « public.est_prof() » dans la règle direct_seances_creation (une seule ligne).
--  Prérequis : 01 à 25 déjà exécutés. Sans risque, peut être relancé.
-- ═════════════════════════════════════════════════════════════════

create table if not exists public.direct_seances (
  id        uuid primary key default gen_random_uuid(),
  classe_id uuid not null references public.classes (id) on delete cascade,
  prof_id   uuid not null default auth.uid() references public.professeurs (user_id) on delete cascade,
  titre     text not null check (char_length(titre) between 1 and 80),
  active    boolean not null default true,
  cree_le   timestamptz not null default now()
);
create index if not exists direct_seances_classe_idx on public.direct_seances (classe_id, cree_le desc);
-- une seule séance active à la fois dans une classe
create unique index if not exists direct_seances_une_active on public.direct_seances (classe_id) where active;

create table if not exists public.direct_questions (
  id          uuid primary key default gen_random_uuid(),
  seance_id   uuid not null references public.direct_seances (id) on delete cascade,
  ordre       smallint not null default 0,
  type        text not null check (type in ('qcm', 'num')),
  enonce      text not null check (char_length(enonce) between 1 and 1200),
  choix       jsonb,                                      -- QCM : liste de 2 à 6 textes (l'ordre est celui affiché partout)
  bonne       smallint,                                   -- QCM : indice (à partir de 0) de la bonne réponse
  attendue    double precision,                           -- numérique : valeur attendue
  tol_rel     double precision not null default 0.02 check (tol_rel between 0 and 1),
  tol_abs     double precision not null default 0 check (tol_abs >= 0),
  unite       text check (unite is null or char_length(unite) <= 20),
  explication text check (explication is null or char_length(explication) <= 1200),
  etat        text not null default 'prete' check (etat in ('prete', 'ouverte', 'fermee', 'corrigee')),
  ouverte_le  timestamptz,
  maj         timestamptz not null default now(),
  check (type <> 'qcm' or (jsonb_typeof(choix) = 'array' and jsonb_array_length(choix) between 2 and 6 and bonne between 0 and jsonb_array_length(choix) - 1)),
  check (type <> 'num' or (attendue is not null and abs(attendue) < 1e15))
);
create index if not exists direct_questions_seance_idx on public.direct_questions (seance_id, ordre);
-- une seule question ouverte à la fois dans une séance
create unique index if not exists direct_questions_une_ouverte on public.direct_questions (seance_id) where etat = 'ouverte';

create table if not exists public.direct_reponses (
  question_id uuid not null references public.direct_questions (id) on delete cascade,
  user_id     uuid not null references public.eleves (user_id) on delete cascade,
  choix       smallint check (choix between 0 and 5),
  valeur      double precision check (valeur is null or abs(valeur) < 1e15),
  maj         timestamptz not null default now(),
  primary key (question_id, user_id)
);

-- ── Contrôles (déclencheurs) ──────────────────────────────────────────────

-- Séances : au plus 100 par classe ; classe et professeur non modifiables
create or replace function public.direct_seances_controle() returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    new.cree_le := now();
    select count(*) into n from public.direct_seances where classe_id = new.classe_id;
    if n >= 100 then raise exception 'Trop de séances pour cette classe (100 au maximum).' using errcode = 'P0001'; end if;
  else
    new.id := old.id; new.classe_id := old.classe_id; new.prof_id := old.prof_id; new.cree_le := old.cree_le;
  end if;
  return new;
end $$;
revoke all on function public.direct_seances_controle() from public, anon, authenticated;
drop trigger if exists direct_seances_controle on public.direct_seances;
create trigger direct_seances_controle before insert or update on public.direct_seances for each row execute function public.direct_seances_controle();

-- Questions : au plus 40 par séance ; le contenu (énoncé, choix, bonne réponse…) n'est modifiable qu'avant l'ouverture ;
-- l'état ne peut qu'avancer (prête → ouverte → fermée → corrigée), avec réouverture possible d'une question fermée non corrigée
create or replace function public.direct_questions_controle() returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    select count(*) into n from public.direct_questions where seance_id = new.seance_id;
    if n >= 40 then raise exception 'Trop de questions dans cette séance (40 au maximum).' using errcode = 'P0001'; end if;
    new.etat := 'prete'; new.ouverte_le := null;
  else
    new.id := old.id; new.seance_id := old.seance_id;
    if old.etat <> 'prete' then
      new.type := old.type; new.enonce := old.enonce; new.choix := old.choix; new.bonne := old.bonne; new.attendue := old.attendue;
      new.tol_rel := old.tol_rel; new.tol_abs := old.tol_abs; new.unite := old.unite; new.ordre := old.ordre;
      if old.etat = 'corrigee' then new.etat := 'corrigee'; new.explication := old.explication; end if;
    end if;
    if new.etat <> old.etat then
      if not ((old.etat = 'prete' and new.etat = 'ouverte') or (old.etat = 'ouverte' and new.etat = 'fermee')
              or (old.etat = 'fermee' and new.etat in ('ouverte', 'corrigee')) or (old.etat = 'ouverte' and new.etat = 'corrigee')) then
        raise exception 'Changement d''état impossible (% → %).', old.etat, new.etat using errcode = 'P0001';
      end if;
      if new.etat = 'ouverte' then new.ouverte_le := clock_timestamp(); end if;
    else
      new.ouverte_le := old.ouverte_le;
    end if;
    new.maj := now();
  end if;
  return new;
end $$;
revoke all on function public.direct_questions_controle() from public, anon, authenticated;
drop trigger if exists direct_questions_controle on public.direct_questions;
create trigger direct_questions_controle before insert or update on public.direct_questions for each row execute function public.direct_questions_controle();

-- ── Règles d'accès : seuls les professeurs de la classe lisent et écrivent ; aucun accès direct pour les élèves ──

create or replace function public.direct_classe_de_seance(s uuid) returns uuid
language sql stable security definer set search_path = '' as $$ select classe_id from public.direct_seances where id = s; $$;
revoke all on function public.direct_classe_de_seance(uuid) from public, anon;
grant execute on function public.direct_classe_de_seance(uuid) to authenticated;
create or replace function public.direct_seance_de_question(q uuid) returns uuid
language sql stable security definer set search_path = '' as $$ select seance_id from public.direct_questions where id = q; $$;
revoke all on function public.direct_seance_de_question(uuid) from public, anon;
grant execute on function public.direct_seance_de_question(uuid) to authenticated;

alter table public.direct_seances enable row level security;
alter table public.direct_questions enable row level security;
alter table public.direct_reponses enable row level security;

drop policy if exists direct_seances_lecture on public.direct_seances;
create policy direct_seances_lecture on public.direct_seances for select to authenticated using (public.prof_de_classe(classe_id));
drop policy if exists direct_seances_creation on public.direct_seances;
create policy direct_seances_creation on public.direct_seances for insert to authenticated
  with check (public.est_admin() and public.prof_de_classe(classe_id) and prof_id = auth.uid());
drop policy if exists direct_seances_maj on public.direct_seances;
create policy direct_seances_maj on public.direct_seances for update to authenticated
  using (public.prof_de_classe(classe_id)) with check (public.prof_de_classe(classe_id));
drop policy if exists direct_seances_suppression on public.direct_seances;
create policy direct_seances_suppression on public.direct_seances for delete to authenticated using (public.prof_de_classe(classe_id));

drop policy if exists direct_questions_lecture on public.direct_questions;
create policy direct_questions_lecture on public.direct_questions for select to authenticated using (public.prof_de_classe(public.direct_classe_de_seance(seance_id)));
drop policy if exists direct_questions_creation on public.direct_questions;
create policy direct_questions_creation on public.direct_questions for insert to authenticated with check (public.prof_de_classe(public.direct_classe_de_seance(seance_id)));
drop policy if exists direct_questions_maj on public.direct_questions;
create policy direct_questions_maj on public.direct_questions for update to authenticated
  using (public.prof_de_classe(public.direct_classe_de_seance(seance_id))) with check (public.prof_de_classe(public.direct_classe_de_seance(seance_id)));
drop policy if exists direct_questions_suppression on public.direct_questions;
create policy direct_questions_suppression on public.direct_questions for delete to authenticated
  using (public.prof_de_classe(public.direct_classe_de_seance(seance_id)) and etat = 'prete');

drop policy if exists direct_reponses_lecture on public.direct_reponses;
create policy direct_reponses_lecture on public.direct_reponses for select to authenticated
  using (public.prof_de_classe(public.direct_classe_de_seance(public.direct_seance_de_question(question_id))));

revoke all on public.direct_seances, public.direct_questions, public.direct_reponses from public, anon, authenticated;
grant select, insert, update, delete on public.direct_seances, public.direct_questions to authenticated;
grant select on public.direct_reponses to authenticated;

-- ── Fonctions pour les élèves ─────────────────────────────────────────────

-- Une réponse numérique est-elle juste ? (même règle que le site : tolérance relative OU absolue, la plus large)
create or replace function public.direct_juste(q public.direct_questions, v double precision, c smallint)
returns boolean language sql immutable set search_path = '' as $$
  select case when q.type = 'qcm' then c is not null and c = q.bonne
              else v is not null and abs(v - q.attendue) <= greatest(q.tol_rel * abs(q.attendue), q.tol_abs) + 1e-12 * abs(q.attendue) end;
$$;
revoke all on function public.direct_juste(public.direct_questions, double precision, smallint) from public, anon;

-- Ce que voit l'élève : la question en cours (ou la dernière traitée) de la séance active de sa classe.
-- Bonne réponse, explication, résultat et répartition de la classe : seulement une fois la question « corrigée ».
create or replace function public.direct_courante() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare cl uuid; s public.direct_seances; q public.direct_questions; r public.direct_reponses; res jsonb;
begin
  if not public.est_eleve() then return jsonb_build_object('seance', false); end if;
  select classe_id into cl from public.eleves where user_id = auth.uid();
  select * into s from public.direct_seances where classe_id = cl and active;
  if s.id is null then return jsonb_build_object('seance', false); end if;
  select * into q from public.direct_questions where seance_id = s.id and etat <> 'prete'
    order by (etat = 'ouverte') desc, ouverte_le desc nulls last limit 1;
  if q.id is null then return jsonb_build_object('seance', true, 'titre', s.titre, 'question', null); end if;
  select * into r from public.direct_reponses where question_id = q.id and user_id = auth.uid();
  res := jsonb_build_object('id', q.id, 'type', q.type, 'enonce', q.enonce, 'choix', q.choix, 'unite', q.unite, 'etat', q.etat,
                            'ma_reponse', case when r.user_id is null then null else jsonb_build_object('choix', r.choix, 'valeur', r.valeur) end);
  if q.etat = 'corrigee' then
    res := res || jsonb_build_object('bonne', q.bonne, 'attendue', q.attendue, 'explication', q.explication,
      'juste', case when r.user_id is null then null else public.direct_juste(q, r.valeur, r.choix) end,
      'repartition', case when q.type = 'qcm' then
        (select coalesce(jsonb_object_agg(c::text, n), '{}'::jsonb) from (select choix as c, count(*) as n from public.direct_reponses where question_id = q.id group by choix) t)
        else null end,
      'nb_reponses', (select count(*) from public.direct_reponses where question_id = q.id));
  end if;
  return jsonb_build_object('seance', true, 'titre', s.titre, 'question', res);
end $$;
revoke all on function public.direct_courante() from public, anon;
grant execute on function public.direct_courante() to authenticated;

-- Répondre (ou changer sa réponse) à la question ouverte
create or replace function public.direct_repondre(p_question uuid, p_choix smallint default null, p_valeur double precision default null)
returns void language plpgsql security definer set search_path = '' as $$
declare cl uuid; q public.direct_questions;
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  select classe_id into cl from public.eleves where user_id = auth.uid();
  select dq.* into q from public.direct_questions dq join public.direct_seances ds on ds.id = dq.seance_id
    where dq.id = p_question and ds.classe_id = cl and ds.active and dq.etat = 'ouverte';
  if q.id is null then raise exception 'Cette question n''est pas (ou plus) ouverte.' using errcode = 'P0001'; end if;
  if q.type = 'qcm' then
    if p_choix is null or p_choix < 0 or p_choix >= jsonb_array_length(q.choix) then raise exception 'Choix invalide.' using errcode = 'P0001'; end if;
    p_valeur := null;
  else
    if p_valeur is null or p_valeur <> p_valeur or abs(p_valeur) >= 1e15 then raise exception 'Valeur invalide.' using errcode = 'P0001'; end if;
    p_choix := null;
  end if;
  insert into public.direct_reponses (question_id, user_id, choix, valeur, maj) values (p_question, auth.uid(), p_choix, p_valeur, now())
    on conflict (question_id, user_id) do update set choix = excluded.choix, valeur = excluded.valeur, maj = now();
end $$;
revoke all on function public.direct_repondre(uuid, smallint, double precision) from public, anon;
grant execute on function public.direct_repondre(uuid, smallint, double precision) to authenticated;

-- Quand une séance se termine, les questions encore ouvertes sont fermées (une réponse tardive devient impossible)
create or replace function public.direct_seance_fin() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.active and not new.active then
    update public.direct_questions set etat = 'fermee' where seance_id = new.id and etat = 'ouverte';
  end if;
  return new;
end $$;
revoke all on function public.direct_seance_fin() from public, anon, authenticated;
drop trigger if exists direct_seance_fin on public.direct_seances;
create trigger direct_seance_fin after update on public.direct_seances for each row execute function public.direct_seance_fin();
