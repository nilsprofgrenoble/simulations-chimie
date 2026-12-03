-- 57 : « Préparer la conférence » d'Energy@School (03/12/2026).
--
-- Un enseignant fait passer à sa classe, avant la journée, un court sondage de 10 questions sur le thème de la conférence
-- introductrice. Les élèves rejoignent avec un code (6 chiffres), SANS compte. Après chaque réponse, ils indiquent s'ils sont
-- « sûrs » ou « pas sûrs » : une mauvaise réponse donnée avec assurance révèle une conception erronée, des réponses dispersées
-- avec « pas sûr » révèlent un vrai manque de connaissances.
-- AUCUNE correction n'est montrée aux élèves par défaut (ne pas divulgâcher la conférence) ; l'enseignant peut décider de
-- l'afficher question par question.
-- À la fin, l'enseignant clôture : un bilan ANONYME (totaux par question, jamais de réponse individuelle) est conservé pour
-- être envoyé aux intervenants ; les réponses sont effacées immédiatement (les numéros d'élèves, sans aucune donnée personnelle, une heure).
--
-- Indépendant de « Questions en direct » (tables direct_*) : rien de l'existant n'est modifié.
-- Sécurité : aucune table n'est accessible directement, sauf la lecture/suppression de SES bilans par l'enseignant
-- (et la lecture de tous par l'administrateur). Tout le reste passe par des fonctions.
-- Prérequis : 01 à 56 déjà exécutés. Sans risque, peut être relancé.

create table if not exists public.conf_seances (
  id          uuid primary key default gen_random_uuid(),
  prof_id     uuid not null default auth.uid() references public.professeurs (user_id) on delete cascade,
  classe      text not null check (char_length(classe) between 1 and 60),
  questions   jsonb not null,                       -- [{enonce, choix[], bonne, explication}] (copie figée au lancement)
  courante    smallint not null default -1,         -- question affichée aux élèves (-1 : aucune pour l'instant)
  ouverte     boolean not null default false,       -- les réponses sont-elles acceptées ?
  corrigees   smallint[] not null default '{}',     -- questions dont l'enseignant a choisi d'afficher la correction aux élèves
  code        text check (code is null or code ~ '^[0-9]{6}$'),
  active      boolean not null default true,
  cree_le     timestamptz not null default now(),
  terminee_le timestamptz
);
create unique index if not exists conf_seances_code_actif on public.conf_seances (code) where active and code is not null;
create unique index if not exists conf_seances_une_active on public.conf_seances (prof_id) where active;

create table if not exists public.conf_invites (
  id        uuid primary key default gen_random_uuid(),
  seance_id uuid not null references public.conf_seances (id) on delete cascade,
  numero    smallint not null check (numero between 1 and 999),
  jeton     uuid not null unique default gen_random_uuid(),     -- secret : seul le navigateur de l'élève le connaît
  cree_le   timestamptz not null default now(),
  unique (seance_id, numero)
);
create table if not exists public.conf_reponses (
  invite_id uuid not null references public.conf_invites (id) on delete cascade,
  seance_id uuid not null references public.conf_seances (id) on delete cascade,
  num_q     smallint not null check (num_q between 0 and 19),
  choix     smallint not null check (choix between 0 and 4),
  est_sur   boolean not null,
  maj       timestamptz not null default now(),
  primary key (invite_id, num_q)
);
create index if not exists conf_reponses_seance_idx on public.conf_reponses (seance_id, num_q);

-- Bilans anonymes conservés pour les intervenants
create table if not exists public.conf_bilans (
  id               uuid primary key default gen_random_uuid(),
  prof_id          uuid not null references public.professeurs (user_id) on delete cascade,
  classe           text not null check (char_length(classe) between 1 and 60),
  cree_le          timestamptz not null default now(),
  nb_eleves        integer not null,
  questions        jsonb not null,
  stats            jsonb not null,                  -- [{n, rep:[par choix], sur:[par choix, parmi ceux qui ont répondu « sûr »]}]
  questions_classe jsonb not null default '[]'::jsonb   -- questions que la classe veut poser aux intervenants (texte libre de l'enseignant)
);
create index if not exists conf_bilans_prof_idx on public.conf_bilans (prof_id, cree_le desc);

alter table public.conf_seances  enable row level security;
alter table public.conf_invites  enable row level security;
alter table public.conf_reponses enable row level security;
alter table public.conf_bilans   enable row level security;
revoke all on public.conf_seances, public.conf_invites, public.conf_reponses, public.conf_bilans from public, anon, authenticated;
grant select, delete on public.conf_bilans to authenticated;
drop policy if exists conf_bilans_lecture on public.conf_bilans;
create policy conf_bilans_lecture on public.conf_bilans for select to authenticated using (prof_id = auth.uid() or public.est_admin());
drop policy if exists conf_bilans_suppression on public.conf_bilans;
create policy conf_bilans_suppression on public.conf_bilans for delete to authenticated using (prof_id = auth.uid());

-- ── Utilitaires internes ────────────────────────────────────────────────────

-- Effacement : élèves sans compte et réponses d'une séance terminée ou vieille de plus de 24 h ; séances closes depuis 7 jours
create or replace function public.conf_purge() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.conf_seances set active = false, code = null, terminee_le = now() where active and cree_le < now() - interval '24 hours';
  -- les numéros d'élèves (sans aucune donnée personnelle) restent 1 h après la fin pour que chacun voie « c'est terminé »
  delete from public.conf_invites i using public.conf_seances s where s.id = i.seance_id
    and ((not s.active and coalesce(s.terminee_le, s.cree_le) < now() - interval '1 hour') or i.cree_le < now() - interval '24 hours');
  delete from public.conf_seances where not active and coalesce(terminee_le, cree_le) < now() - interval '7 days';
end $$;
revoke all on function public.conf_purge() from public, anon, authenticated;

create or replace function public.conf_code_libre() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c text; i integer := 0;
begin
  loop
    c := (100000 + floor(random() * 900000))::integer::text;
    exit when not exists (select 1 from public.conf_seances where code = c and active);
    i := i + 1;
    if i > 50 then raise exception 'Aucun code libre pour le moment, réessayez.' using errcode = 'P0001'; end if;
  end loop;
  return c;
end $$;
revoke all on function public.conf_code_libre() from public, anon, authenticated;

-- Totaux par question : n (répondants), rep (par choix), sur (par choix, élèves « sûrs »)
create or replace function public.conf_stats(p_seance uuid, p_questions jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare res jsonb := '[]'::jsonb; iq integer; ic integer; nq integer; nc integer; tot_rep jsonb; tot_sur jsonb; nb integer;
begin
  nq := jsonb_array_length(p_questions);
  for iq in 0 .. nq - 1 loop
    nc := jsonb_array_length(p_questions -> iq -> 'choix');
    tot_rep := '[]'::jsonb; tot_sur := '[]'::jsonb; nb := 0;
    for ic in 0 .. nc - 1 loop
      tot_rep := tot_rep || to_jsonb((select count(*) from public.conf_reponses r where r.seance_id = p_seance and r.num_q = iq and r.choix = ic)::integer);
      tot_sur := tot_sur || to_jsonb((select count(*) from public.conf_reponses r where r.seance_id = p_seance and r.num_q = iq and r.choix = ic and r.est_sur)::integer);
    end loop;
    select count(*) into nb from public.conf_reponses r where r.seance_id = p_seance and r.num_q = iq;
    res := res || jsonb_build_object('n', nb, 'rep', tot_rep, 'sur', tot_sur);
  end loop;
  return res;
end $$;
revoke all on function public.conf_stats(uuid, jsonb) from public, anon, authenticated;

-- Contrôle d'une liste de questions (chaque test est écrit pour qu'une valeur absente soit refusée, jamais acceptée par défaut)
create or replace function public.conf_valider_questions(p_q jsonb) returns void
language plpgsql immutable set search_path = '' as $$
declare i integer; c jsonb; nc integer; ok boolean;
begin
  if p_q is null or jsonb_typeof(p_q) <> 'array' or jsonb_array_length(p_q) not between 1 and 20 then
    raise exception 'Il faut entre 1 et 20 questions.' using errcode = 'P0001';
  end if;
  for i in 0 .. jsonb_array_length(p_q) - 1 loop
    c := p_q -> i;
    ok := jsonb_typeof(c) = 'object'
          and coalesce(jsonb_typeof(c -> 'enonce'), '') = 'string'
          and coalesce(jsonb_typeof(c -> 'choix'), '') = 'array'
          and coalesce(jsonb_typeof(c -> 'bonne'), '') = 'number';
    if ok then
      ok := char_length(c ->> 'enonce') between 1 and 400 and jsonb_array_length(c -> 'choix') between 2 and 5;
    end if;
    if ok then
      nc := jsonb_array_length(c -> 'choix');
      ok := (c ->> 'bonne') ~ '^[0-9]+$' and (c ->> 'bonne')::integer < nc
            and not exists (select 1 from jsonb_array_elements(c -> 'choix') e where jsonb_typeof(e) <> 'string' or char_length(e #>> '{}') not between 1 and 200);
    end if;
    if ok and jsonb_exists(c, 'explication') then
      ok := jsonb_typeof(c -> 'explication') = 'string' and char_length(c ->> 'explication') <= 800;
    end if;
    if not coalesce(ok, false) then raise exception 'Question % invalide.', i + 1 using errcode = 'P0001'; end if;
  end loop;
end $$;
revoke all on function public.conf_valider_questions(jsonb) from public, anon, authenticated;

-- ── Fonctions de l'enseignant (connecté, autorisé à Energy@School) ──────────

create or replace function public.conf_creer(p_classe text, p_questions jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; c text;
begin
  if not public.acces_energy() then raise exception 'Votre compte n''est pas autorisé à utiliser Energy@School.' using errcode = 'P0001'; end if;
  p_classe := btrim(coalesce(p_classe, ''));
  if char_length(p_classe) not between 1 and 60 then raise exception 'Donnez un nom à la classe (60 caractères au plus).' using errcode = 'P0001'; end if;
  perform public.conf_valider_questions(p_questions);
  perform public.conf_purge();
  if exists (select 1 from public.conf_seances where prof_id = auth.uid() and active) then
    raise exception 'Une préparation est déjà ouverte : reprenez-la ou terminez-la.' using errcode = 'P0001';
  end if;
  c := public.conf_code_libre();
  insert into public.conf_seances (prof_id, classe, questions, code) values (auth.uid(), p_classe, p_questions, c) returning * into s;
  return jsonb_build_object('id', s.id, 'code', s.code);
end $$;

-- La préparation en cours de l'enseignant (pour la reprendre après un rechargement de la page)
create or replace function public.conf_en_cours() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.conf_seances where prof_id = auth.uid() and active and public.acces_energy();
$$;

create or replace function public.conf_etat(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable.' using errcode = 'P0001'; end if;
  return jsonb_build_object('id', s.id, 'classe', s.classe, 'code', s.code, 'active', s.active, 'courante', s.courante, 'ouverte', s.ouverte,
    'corrigees', to_jsonb(s.corrigees), 'questions', s.questions, 'stats', public.conf_stats(s.id, s.questions),
    'nb_eleves', (select count(*) from public.conf_invites where seance_id = s.id));
end $$;

create or replace function public.conf_piloter(p_id uuid, p_courante smallint, p_ouverte boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_courante < -1 or p_courante >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  update public.conf_seances set courante = p_courante, ouverte = (coalesce(p_ouverte, false) and p_courante >= 0) where id = s.id;
end $$;

-- Afficher (ou masquer) la correction d'une question aux élèves
create or replace function public.conf_corriger(p_id uuid, p_num smallint, p_afficher boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_num < 0 or p_num >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  update public.conf_seances set corrigees = case when p_afficher then (select array_agg(distinct x order by x) from unnest(s.corrigees || p_num) x)
                                                  else array_remove(s.corrigees, p_num) end where id = s.id;
end $$;

-- Clôture : crée le bilan anonyme, efface les réponses
create or replace function public.conf_cloturer(p_id uuid, p_questions_classe jsonb) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; b uuid; nb integer; qc jsonb;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou déjà terminée.' using errcode = 'P0001'; end if;
  -- questions de la classe : au plus 3 textes de 300 caractères
  select coalesce(jsonb_agg(left(btrim(t), 300)), '[]'::jsonb) into qc
    from (select e #>> '{}' as t from jsonb_array_elements(case when jsonb_typeof(p_questions_classe) = 'array' then p_questions_classe else '[]'::jsonb end) e
          where btrim(coalesce(e #>> '{}', '')) <> '' limit 3) z;
  select count(*) into nb from public.conf_invites where seance_id = s.id;
  insert into public.conf_bilans (prof_id, classe, nb_eleves, questions, stats, questions_classe)
    values (s.prof_id, s.classe, nb, s.questions, public.conf_stats(s.id, s.questions), qc) returning id into b;
  update public.conf_seances set active = false, code = null, ouverte = false, terminee_le = now() where id = s.id;
  delete from public.conf_reponses where seance_id = s.id;      -- les réponses sont effacées tout de suite ; seuls restent les totaux du bilan
  return b;
end $$;

-- Abandon sans bilan (tout est effacé)
create or replace function public.conf_abandonner(p_id uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from public.conf_seances where id = p_id and prof_id = auth.uid() and public.acces_energy();
end $$;

-- ── Fonctions des élèves (sans connexion) ───────────────────────────────────

create or replace function public.conf_rejoindre(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; n integer; m integer; inv public.conf_invites;
begin
  perform public.conf_purge();
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select * into s from public.conf_seances where code = p_code and active;
  if s.id is null then raise exception 'Aucune préparation ouverte avec ce code. Vérifie le code affiché au tableau.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('conf_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.conf_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.conf_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'classe', s.classe);
end $$;

-- Ce que voit un élève : la question courante, sa réponse ; la bonne réponse SEULEMENT si l'enseignant a choisi de l'afficher
create or replace function public.conf_courante(p_jeton uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare inv public.conf_invites; s public.conf_seances; r public.conf_reponses; q jsonb; res jsonb; corr boolean;
begin
  select * into inv from public.conf_invites where jeton = p_jeton;
  if inv.id is null then return jsonb_build_object('inconnu', true); end if;
  select * into s from public.conf_seances where id = inv.seance_id;
  if not s.active then return jsonb_build_object('fin', true, 'classe', s.classe, 'numero', inv.numero); end if;
  if s.courante < 0 then
    return jsonb_build_object('seance', true, 'classe', s.classe, 'numero', inv.numero, 'nb_questions', jsonb_array_length(s.questions), 'question', null);
  end if;
  q := s.questions -> s.courante;
  select * into r from public.conf_reponses where invite_id = inv.id and num_q = s.courante;
  corr := s.courante = any (s.corrigees);
  res := jsonb_build_object('indice', s.courante, 'enonce', q -> 'enonce', 'choix', q -> 'choix', 'ouverte', s.ouverte, 'corrigee', corr,
    'ma_reponse', case when r.invite_id is null then null else jsonb_build_object('choix', r.choix, 'sur', r.est_sur) end);
  if corr then res := res || jsonb_build_object('bonne', q -> 'bonne', 'explication', q -> 'explication'); end if;
  return jsonb_build_object('seance', true, 'classe', s.classe, 'numero', inv.numero, 'nb_questions', jsonb_array_length(s.questions), 'question', res);
end $$;

create or replace function public.conf_repondre(p_jeton uuid, p_num smallint, p_choix smallint, p_sur boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare inv public.conf_invites; s public.conf_seances;
begin
  select * into inv from public.conf_invites where jeton = p_jeton;
  if inv.id is null then raise exception 'Ta place dans la séance a expiré : retape le code.' using errcode = 'P0001'; end if;
  select * into s from public.conf_seances where id = inv.seance_id and active and ouverte and courante = p_num;
  if s.id is null then raise exception 'Cette question n''est pas (ou plus) ouverte.' using errcode = 'P0001'; end if;
  if p_choix is null or p_choix < 0 or p_choix >= jsonb_array_length(s.questions -> p_num -> 'choix') or p_sur is null then
    raise exception 'Réponse invalide.' using errcode = 'P0001';
  end if;
  insert into public.conf_reponses (invite_id, seance_id, num_q, choix, est_sur, maj) values (inv.id, s.id, p_num, p_choix, p_sur, now())
    on conflict (invite_id, num_q) do update set choix = excluded.choix, est_sur = excluded.est_sur, maj = now();
end $$;

revoke all on function public.conf_creer(text, jsonb), public.conf_en_cours(), public.conf_etat(uuid), public.conf_piloter(uuid, smallint, boolean),
  public.conf_corriger(uuid, smallint, boolean), public.conf_cloturer(uuid, jsonb), public.conf_abandonner(uuid) from public, anon;
grant execute on function public.conf_creer(text, jsonb), public.conf_en_cours(), public.conf_etat(uuid), public.conf_piloter(uuid, smallint, boolean),
  public.conf_corriger(uuid, smallint, boolean), public.conf_cloturer(uuid, jsonb), public.conf_abandonner(uuid) to authenticated;
revoke all on function public.conf_rejoindre(text), public.conf_courante(uuid), public.conf_repondre(uuid, smallint, smallint, boolean) from public;
grant execute on function public.conf_rejoindre(text), public.conf_courante(uuid), public.conf_repondre(uuid, smallint, smallint, boolean) to anon, authenticated;
