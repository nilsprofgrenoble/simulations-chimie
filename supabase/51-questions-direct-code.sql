-- 51 : « Questions en direct » avec un code, pour des élèves SANS compte (02/12/2026).
--
-- L'enseignant (compte enseignant obligatoire) lance une séance « avec code » : dans une de ses classes (les élèves avec compte
-- répondent comme avant, ceux sans compte rejoignent avec le code) ou sans classe du tout. Le code (6 chiffres) n'existe que
-- pendant que la séance est ouverte.
-- Un élève sans compte tape le code : il reçoit un numéro (« Élève 7 ») et un jeton secret gardé par son navigateur.
-- AUCUNE donnée personnelle : ni nom, ni pseudo, ni adresse. Les élèves sans compte n'ont aucun accès aux tables : trois
-- fonctions seulement (rejoindre, question courante, répondre), toutes liées au jeton.
-- Effacement : les élèves sans compte et leurs réponses sont supprimés une heure après la fin de la séance (24 h au plus
-- après leur arrivée si la séance n'est jamais terminée), à chaque nouvelle arrivée ou nouvelle séance sur le site.

-- ── Séances : classe facultative quand la séance est « avec code » ──────────
alter table public.direct_seances alter column classe_id drop not null;
alter table public.direct_seances add column if not exists avec_code boolean not null default false;
alter table public.direct_seances add column if not exists code text check (code is null or code ~ '^[0-9]{6}$');
alter table public.direct_seances add column if not exists terminee_le timestamptz;
alter table public.direct_seances drop constraint if exists direct_seances_classe_ou_code;
alter table public.direct_seances add constraint direct_seances_classe_ou_code check (classe_id is not null or avec_code);
create unique index if not exists direct_seances_code_actif on public.direct_seances (code) where active and code is not null;
-- une seule séance sans classe ouverte à la fois par enseignant
create unique index if not exists direct_seances_une_active_sans_classe on public.direct_seances (prof_id) where active and classe_id is null;
create index if not exists direct_seances_prof_sans_classe_idx on public.direct_seances (prof_id, cree_le desc) where classe_id is null;

-- L'enseignant d'une séance : professeur de la classe, ou auteur d'une séance sans classe
create or replace function public.direct_prof_de_seance(s uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.direct_seances d where d.id = s
                 and (public.prof_de_classe(d.classe_id) or (d.classe_id is null and d.prof_id = auth.uid())));
$$;
revoke all on function public.direct_prof_de_seance(uuid) from public, anon;
grant execute on function public.direct_prof_de_seance(uuid) to authenticated;

-- Code libre à 6 chiffres (jamais de zéro en tête, pour qu'il se lise sans ambiguïté)
create or replace function public.direct_code_libre() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c text; i integer := 0;
begin
  loop
    c := (100000 + floor(random() * 900000))::integer::text;
    exit when not exists (select 1 from public.direct_seances where code = c and active);
    i := i + 1;
    if i > 50 then raise exception 'Aucun code libre pour le moment, réessayez.' using errcode = 'P0001'; end if;
  end loop;
  return c;
end $$;
revoke all on function public.direct_code_libre() from public, anon, authenticated;

-- ── Élèves sans compte et leurs réponses ────────────────────────────────────
create table if not exists public.direct_invites (
  id        uuid primary key default gen_random_uuid(),
  seance_id uuid not null references public.direct_seances (id) on delete cascade,
  numero    smallint not null check (numero between 1 and 999),
  jeton     uuid not null unique default gen_random_uuid(),       -- secret : seul le navigateur de l'élève le connaît
  cree_le   timestamptz not null default now(),
  unique (seance_id, numero)
);
create table if not exists public.direct_reponses_invites (
  question_id uuid not null references public.direct_questions (id) on delete cascade,
  invite_id   uuid not null references public.direct_invites (id) on delete cascade,
  choix       smallint check (choix between 0 and 5),
  valeur      double precision check (valeur is null or abs(valeur) < 1e15),
  maj         timestamptz not null default now(),
  primary key (question_id, invite_id)
);
create index if not exists direct_reponses_invites_invite_idx on public.direct_reponses_invites (invite_id);
alter table public.direct_invites enable row level security;
alter table public.direct_reponses_invites enable row level security;
revoke all on public.direct_invites, public.direct_reponses_invites from public, anon, authenticated;
grant select (id, seance_id, numero, cree_le) on public.direct_invites to authenticated;   -- jamais le jeton
grant delete on public.direct_invites to authenticated;                                     -- « retirer » un élève sans compte
grant select on public.direct_reponses_invites to authenticated;
drop policy if exists direct_invites_lecture on public.direct_invites;
create policy direct_invites_lecture on public.direct_invites for select to authenticated using (public.direct_prof_de_seance(seance_id));
drop policy if exists direct_invites_suppression on public.direct_invites;
create policy direct_invites_suppression on public.direct_invites for delete to authenticated using (public.direct_prof_de_seance(seance_id));
drop policy if exists direct_reponses_invites_lecture on public.direct_reponses_invites;
create policy direct_reponses_invites_lecture on public.direct_reponses_invites for select to authenticated
  using (public.direct_prof_de_seance(public.direct_seance_de_question(question_id)));

-- Effacement des élèves sans compte (et, en cascade, de leurs réponses)
create or replace function public.direct_purge_invites() returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.direct_invites i using public.direct_seances s
  where s.id = i.seance_id
    and ((not s.active and coalesce(s.terminee_le, s.cree_le) < now() - interval '1 hour') or i.cree_le < now() - interval '24 hours');
$$;
revoke all on function public.direct_purge_invites() from public, anon, authenticated;

-- ── Règles des tables existantes : « professeur de la classe » devient « enseignant de la séance » ──
drop policy if exists direct_seances_lecture on public.direct_seances;
create policy direct_seances_lecture on public.direct_seances for select to authenticated
  using (public.prof_de_classe(classe_id) or (classe_id is null and prof_id = auth.uid()));
drop policy if exists direct_seances_creation on public.direct_seances;
create policy direct_seances_creation on public.direct_seances for insert to authenticated
  with check (public.est_prof() and prof_id = auth.uid() and (public.prof_de_classe(classe_id) or (classe_id is null and avec_code)));
drop policy if exists direct_seances_maj on public.direct_seances;
create policy direct_seances_maj on public.direct_seances for update to authenticated
  using (public.prof_de_classe(classe_id) or (classe_id is null and prof_id = auth.uid()))
  with check (public.prof_de_classe(classe_id) or (classe_id is null and prof_id = auth.uid()));
drop policy if exists direct_seances_suppression on public.direct_seances;
create policy direct_seances_suppression on public.direct_seances for delete to authenticated
  using ((public.prof_de_classe(classe_id) or (classe_id is null and prof_id = auth.uid())) and not conservee);

drop policy if exists direct_questions_lecture on public.direct_questions;
create policy direct_questions_lecture on public.direct_questions for select to authenticated using (public.direct_prof_de_seance(seance_id));
drop policy if exists direct_questions_creation on public.direct_questions;
create policy direct_questions_creation on public.direct_questions for insert to authenticated with check (public.direct_prof_de_seance(seance_id));
drop policy if exists direct_questions_maj on public.direct_questions;
create policy direct_questions_maj on public.direct_questions for update to authenticated
  using (public.direct_prof_de_seance(seance_id)) with check (public.direct_prof_de_seance(seance_id));
drop policy if exists direct_questions_suppression on public.direct_questions;
create policy direct_questions_suppression on public.direct_questions for delete to authenticated
  using (public.direct_prof_de_seance(seance_id) and etat = 'prete');

drop policy if exists direct_reponses_lecture on public.direct_reponses;
create policy direct_reponses_lecture on public.direct_reponses for select to authenticated
  using (public.direct_prof_de_seance(public.direct_seance_de_question(question_id)));

-- ── Contrôle des séances : code créé à l'ouverture, effacé à la fin ─────────
create or replace function public.direct_seances_controle() returns trigger language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    new.cree_le := now(); new.code := null; new.terminee_le := null;
    if new.preparee then new.active := false; end if;
    if new.classe_id is null then
      select count(*) into n from public.direct_seances where classe_id is null and prof_id = new.prof_id;
    else
      select count(*) into n from public.direct_seances where classe_id = new.classe_id;
    end if;
    if n >= 100 then raise exception 'Trop de séances (100 au maximum) : supprimez-en dans les archives.' using errcode = 'P0001'; end if;
    perform public.direct_purge_invites();
  else
    new.id := old.id; new.classe_id := old.classe_id; new.prof_id := old.prof_id; new.cree_le := old.cree_le;
    if not old.preparee then new.preparee := false; new.prevue_le := old.prevue_le;
    elsif new.preparee then new.active := false;
    else new.active := true; end if;
    new.avec_code := old.avec_code or new.avec_code;           -- le code peut être ajouté en cours de séance, jamais retiré
    if new.classe_id is null then new.avec_code := true; end if;
    new.code := old.code; new.terminee_le := old.terminee_le;
    if old.active and not new.active then new.terminee_le := now(); new.code := null; end if;
  end if;
  if new.avec_code and new.active and new.code is null then new.code := public.direct_code_libre(); end if;
  return new;
end $$;
revoke all on function public.direct_seances_controle() from public, anon, authenticated;

-- ── Élève avec compte : la répartition des réponses compte aussi les élèves sans compte ──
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
  res := jsonb_build_object('id', q.id, 'type', q.type, 'enonce', q.enonce, 'choix', q.choix, 'unite', q.unite, 'etat', q.etat, 'figure', q.figure,
                            'donnee', case when q.donnee_visible or q.etat = 'corrigee' then q.donnee else null end,
                            'ma_reponse', case when r.user_id is null then null else jsonb_build_object('choix', r.choix, 'valeur', r.valeur) end);
  if q.etat = 'corrigee' then
    res := res || jsonb_build_object('bonne', q.bonne, 'attendue', q.attendue, 'explication', q.explication,
      'juste', case when r.user_id is null then null else public.direct_juste(q, r.valeur, r.choix) end)
               || public.direct_repartition(q);
  end if;
  return jsonb_build_object('seance', true, 'titre', s.titre, 'question', res);
end $$;

-- Répartition des réponses d'une question corrigée (élèves avec et sans compte)
create or replace function public.direct_repartition(q public.direct_questions) returns jsonb
language sql stable security definer set search_path = '' as $$
  with toutes as (select choix from public.direct_reponses where question_id = q.id
                  union all select choix from public.direct_reponses_invites where question_id = q.id)
  select jsonb_build_object(
    'repartition', case when q.type = 'qcm' then (select coalesce(jsonb_object_agg(c::text, n), '{}'::jsonb) from (select choix as c, count(*) as n from toutes group by choix) t) else null end,
    'nb_reponses', (select count(*) from toutes));
$$;
revoke all on function public.direct_repartition(public.direct_questions) from public, anon, authenticated;
revoke all on function public.direct_courante() from public, anon;
grant execute on function public.direct_courante() to authenticated;

-- ── Classement des 5 premiers (élèves avec compte : pseudo visible ou « Élève anonyme » ; sans compte : numéro, affiché « Élève 7 ») ──
create or replace function public.direct_top5(s uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with nq as (select count(*)::int as n from public.direct_questions where seance_id = s and etat <> 'prete'),
  comptes as (
    select case when p.visible then p.adj end as adj, case when p.visible then p.nom end as nom, null::int as numero, b.nb_justes::int as nb_justes, b.temps_justes_s::real as temps, b.user_id::text as cle
    from public.direct_bilans b left join public.pseudos p on p.user_id = b.user_id
    where b.seance_id = s and b.nb_justes > 0),
  invites as (
    select null::smallint as adj, null::smallint as nom, i.numero::int as numero, a.justes as nb_justes, a.temps, i.id::text as cle
    from public.direct_invites i
    join (select r.invite_id, (count(*) filter (where public.direct_juste(q, r.valeur, r.choix)))::int as justes,
                 coalesce(sum(greatest(0, extract(epoch from (r.maj - coalesce(q.ouverte_le, r.maj))))) filter (where public.direct_juste(q, r.valeur, r.choix)), 0)::real as temps
          from public.direct_reponses_invites r join public.direct_questions q on q.id = r.question_id
          where q.seance_id = s and q.etat <> 'prete' group by r.invite_id) a on a.invite_id = i.id
    where i.seance_id = s and a.justes > 0),
  tous as (select * from comptes union all select * from invites)
  select coalesce((
    select jsonb_agg(jsonb_build_object('rang', t.rang, 'adj', t.adj, 'nom', t.nom, 'numero', t.numero, 'nb_justes', t.nb_justes, 'nb_questions', (select n from nq), 'temps', round(t.temps::numeric, 1)) order by t.rang)
    from (select row_number() over (order by nb_justes desc, temps asc, cle) as rang, * from tous order by nb_justes desc, temps asc, cle limit 5) t
  ), '[]'::jsonb);
$$;
revoke all on function public.direct_top5(uuid) from public, anon, authenticated;

create or replace function public.direct_classement(s uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare d public.direct_seances;
begin
  select * into d from public.direct_seances where id = s and not active;
  if d.id is null then return '[]'::jsonb; end if;
  if not (public.direct_prof_de_seance(s)
          or (d.classe_id is not null and public.est_eleve() and exists (select 1 from public.eleves where user_id = auth.uid() and classe_id = d.classe_id))) then
    return '[]'::jsonb;
  end if;
  return public.direct_top5(s);
end $$;
revoke all on function public.direct_classement(uuid) from public, anon;
grant execute on function public.direct_classement(uuid) to authenticated;

-- ── Les trois fonctions des élèves sans compte (accessibles sans connexion) ──
create or replace function public.direct_rejoindre(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.direct_seances; n integer; m integer; inv public.direct_invites;
begin
  perform public.direct_purge_invites();
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select * into s from public.direct_seances where code = p_code and active and avec_code;
  if s.id is null then raise exception 'Aucune séance ouverte avec ce code. Vérifie le code affiché au tableau.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('direct_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.direct_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.direct_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'titre', s.titre);
end $$;

create or replace function public.direct_courante_invite(p_jeton uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare inv public.direct_invites; s public.direct_seances; q public.direct_questions; r public.direct_reponses_invites; res jsonb; nq integer; nr integer; nj integer;
begin
  select * into inv from public.direct_invites where jeton = p_jeton;
  if inv.id is null then return jsonb_build_object('inconnu', true); end if;
  select * into s from public.direct_seances where id = inv.seance_id;
  if not s.active then
    select count(*) into nq from public.direct_questions where seance_id = s.id and etat <> 'prete';
    select count(*), count(*) filter (where public.direct_juste(q2, r2.valeur, r2.choix)) into nr, nj
      from public.direct_reponses_invites r2 join public.direct_questions q2 on q2.id = r2.question_id
      where r2.invite_id = inv.id and q2.etat <> 'prete';
    return jsonb_build_object('seance', false, 'fin', true, 'titre', s.titre, 'numero', inv.numero,
      'nb_questions', nq, 'nb_repondues', nr, 'nb_justes', nj, 'classement', public.direct_top5(s.id));
  end if;
  select * into q from public.direct_questions where seance_id = s.id and etat <> 'prete'
    order by (etat = 'ouverte') desc, ouverte_le desc nulls last limit 1;
  if q.id is null then return jsonb_build_object('seance', true, 'titre', s.titre, 'numero', inv.numero, 'question', null); end if;
  select * into r from public.direct_reponses_invites where question_id = q.id and invite_id = inv.id;
  res := jsonb_build_object('id', q.id, 'type', q.type, 'enonce', q.enonce, 'choix', q.choix, 'unite', q.unite, 'etat', q.etat, 'figure', q.figure,
                            'donnee', case when q.donnee_visible or q.etat = 'corrigee' then q.donnee else null end,
                            'ma_reponse', case when r.invite_id is null then null else jsonb_build_object('choix', r.choix, 'valeur', r.valeur) end);
  if q.etat = 'corrigee' then
    res := res || jsonb_build_object('bonne', q.bonne, 'attendue', q.attendue, 'explication', q.explication,
      'juste', case when r.invite_id is null then null else public.direct_juste(q, r.valeur, r.choix) end)
               || public.direct_repartition(q);
  end if;
  return jsonb_build_object('seance', true, 'titre', s.titre, 'numero', inv.numero, 'question', res);
end $$;

create or replace function public.direct_repondre_invite(p_jeton uuid, p_question uuid, p_choix smallint default null, p_valeur double precision default null)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare inv public.direct_invites; q public.direct_questions;
begin
  select * into inv from public.direct_invites where jeton = p_jeton;
  if inv.id is null then raise exception 'Ta place dans la séance a expiré : retape le code.' using errcode = 'P0001'; end if;
  select dq.* into q from public.direct_questions dq join public.direct_seances ds on ds.id = dq.seance_id
    where dq.id = p_question and ds.id = inv.seance_id and ds.active and dq.etat = 'ouverte';
  if q.id is null then raise exception 'Cette question n''est pas (ou plus) ouverte.' using errcode = 'P0001'; end if;
  if q.type = 'qcm' then
    if p_choix is null or p_choix < 0 or p_choix >= jsonb_array_length(q.choix) then raise exception 'Choix invalide.' using errcode = 'P0001'; end if;
    p_valeur := null;
  else
    if p_valeur is null or p_valeur <> p_valeur or abs(p_valeur) >= 1e15 then raise exception 'Valeur invalide.' using errcode = 'P0001'; end if;
    p_choix := null;
  end if;
  insert into public.direct_reponses_invites (question_id, invite_id, choix, valeur, maj) values (p_question, inv.id, p_choix, p_valeur, now())
    on conflict (question_id, invite_id) do update set choix = excluded.choix, valeur = excluded.valeur, maj = now();
end $$;

revoke all on function public.direct_rejoindre(text), public.direct_courante_invite(uuid), public.direct_repondre_invite(uuid, uuid, smallint, double precision) from public;
grant execute on function public.direct_rejoindre(text), public.direct_courante_invite(uuid), public.direct_repondre_invite(uuid, uuid, smallint, double precision) to anon, authenticated;
