-- ════════════════════════════════════════════════════════════════════════════
--  COMPTES ÉLÈVES D'UNE ANNÉE À L'AUTRE (étape 81) — décisions de Nils du 17/12/2026 (claude/rentree_comptes_eleves.md).
--  Prérequis : 52, 54, 55, 56 (purge annuelle), 71 (professeurs d'une classe), 16 (colonne « invite » des professeurs).
--  Retour en arrière : 81-comptes-sans-classe-retour.sql. Test : supabase/tests/81-comptes-sans-classe-test.sql (tout annulé).
--
--  1. Le 1er septembre, un compte élève d'une classe non conservée n'est plus supprimé : il passe « sans classe »
--     (connexion, étoiles, niveau, historique d'exercices, pseudo gardés) ; copies rendues, documents, projets et réponses
--     aux questions en direct de l'ancienne classe sont effacés. La classe vide et les devoirs du professeur restent, comme avant.
--  2. Un compte sans classe est supprimé le 31 octobre qui suit (colonne « sans_classe_jusqu »), tous les jours à 5 h.
--  3. Le professeur affiche un code de classe valable 2 heures ; l'élève sans classe le tape et « demande à rejoindre » ;
--     le professeur accepte (ou refuse) ; il peut aussi « retirer de la classe » (le compte redevient sans classe).
--  4. À l'acceptation : nouvel identifiant automatique au nom de la classe (jamais choisi), mot de passe inchangé, ancien identifiant
--     encore accepté jusqu'au 31 octobre, choix de classement remis à « non ».
--
--  Règles absolues, tenues ici :
--   • un professeur ne peut jamais chercher, lister ni voir un compte qui n'a pas demandé à rejoindre SA classe
--     (un compte sans classe n'a aucune ligne visible : « prof_de_eleve » et la lecture de « eleves » exigent une classe) ;
--   • aucune adresse e-mail, aucun nom d'élève ; les tables ajoutées n'ont AUCUNE règle de lecture : tout passe par des fonctions ;
--   • aucun compte sans classe permanent : échéance obligatoire (contrainte), suppression automatique.
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. Un compte peut être sans classe ─────────────────────────────────────
alter table public.eleves alter column classe_id drop not null;
alter table public.eleves add column if not exists sans_classe_jusqu date;
alter table public.eleves drop constraint if exists eleves_sans_classe_echeance;
alter table public.eleves add constraint eleves_sans_classe_echeance check (classe_id is not null or sans_classe_jusqu is not null);
create index if not exists eleves_sans_classe_idx on public.eleves (sans_classe_jusqu) where classe_id is null;
alter table public.pseudos alter column classe_id drop not null;          -- un pseudo suit son élève, qui peut être sans classe

-- ── 2. Tables ajoutées (aucune règle de lecture : invisibles depuis le site) ─
create table if not exists public.eleves_anciens_identifiants (
  identifiant   text primary key,
  user_id       uuid not null references public.eleves (user_id) on delete cascade,
  valable_jusqu date not null,
  cree_le       timestamptz not null default now()
);
create index if not exists eleves_anciens_user_idx on public.eleves_anciens_identifiants (user_id);

create table if not exists public.classes_codes_rejoindre (
  classe_id uuid primary key references public.classes (id) on delete cascade,
  code      text not null unique check (code ~ '^[0-9]{6}$'),
  expire_le timestamptz not null,
  cree_par  uuid,
  cree_le   timestamptz not null default now()
);

create table if not exists public.demandes_classe (
  user_id    uuid primary key references public.eleves (user_id) on delete cascade,
  classe_id  uuid not null references public.classes (id) on delete cascade,
  demande_le timestamptz not null default now()
);
create index if not exists demandes_classe_classe_idx on public.demandes_classe (classe_id);

create table if not exists public.rejoindre_essais_faux (
  id      bigint generated always as identity primary key,
  user_id uuid not null references public.eleves (user_id) on delete cascade,
  cree_le timestamptz not null default now()
);
create index if not exists rejoindre_essais_faux_idx on public.rejoindre_essais_faux (user_id, cree_le desc);

alter table public.eleves_anciens_identifiants enable row level security;
alter table public.classes_codes_rejoindre     enable row level security;
alter table public.demandes_classe             enable row level security;
alter table public.rejoindre_essais_faux       enable row level security;
revoke all on public.eleves_anciens_identifiants, public.classes_codes_rejoindre, public.demandes_classe, public.rejoindre_essais_faux from public, anon, authenticated;

-- ── 3. Aides internes (aucun droit depuis le site) ────────────────────────
-- Prochain 31 octobre STRICTEMENT après « jour » (heure de Paris)
create or replace function public.prochain_31_octobre(jour date default null)
returns date language sql stable set search_path = '' as $$
  with j as (select coalesce(jour, (now() at time zone 'Europe/Paris')::date) as d)
  select case when d < make_date(extract(year from d)::int, 10, 31) then make_date(extract(year from d)::int, 10, 31)
              else make_date(extract(year from d)::int + 1, 10, 31) end from j;
$$;
revoke all on function public.prochain_31_octobre(date) from public, anon, authenticated;

-- Le professeur appelant gère-t-il les comptes de cette classe ? (propriétaire ou co-professeur, pas un compte « invité »)
create or replace function public.prof_gere_comptes(c uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.est_prof() and public.prof_de_classe(c)
     and not coalesce((select p.invite from public.professeurs p where p.user_id = auth.uid()), false);
$$;
revoke all on function public.prof_gere_comptes(uuid) from public, anon;
grant execute on function public.prof_gere_comptes(uuid) to authenticated;

-- Dernier numéro utilisé pour un préfixe de classe (comptes, anciens identifiants encore valables, adresses de connexion) :
-- la fonction « comptes » s'en sert pour ne jamais recréer un identifiant déjà pris par un élève venu d'ailleurs.
create or replace function public.dernier_numero(p_prefixe text)
returns integer language sql stable security definer set search_path = '' as $$
  select greatest(
    coalesce((select max(substring(e.identifiant from '-([0-9]+)$')::int) from public.eleves e where e.identifiant ~ ('^' || p_prefixe || '-[0-9]+$')), 0),
    coalesce((select max(substring(a.identifiant from '-([0-9]+)$')::int) from public.eleves_anciens_identifiants a where a.identifiant ~ ('^' || p_prefixe || '-[0-9]+$')), 0),
    coalesce((select max(substring(u.email from '-([0-9]+)@')::int) from auth.users u where u.email ~ ('^' || p_prefixe || '-[0-9]+@eleves\.example\.com$')), 0));
$$;
revoke all on function public.dernier_numero(text) from public, anon, authenticated;
grant execute on function public.dernier_numero(text) to service_role;

-- ── 4. Passer sans classe (1er septembre, ou « Retirer de la classe ») ─────
-- Efface ce qui appartient à la classe quittée ; garde ce qui fait la progression de l'élève
-- (activités, états des parcours, pseudo, jeux). L'identifiant ne change pas.
create or replace function public.detacher_eleve(e uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.demandes_classe where user_id = e;
  delete from public.cours_groupes where eleve = e;
  delete from public.cours_rendus where eleve = e;
  delete from public.grapheur_invites where eleve = e;
  delete from public.grapheur_corbeille where proprietaire = e;
  delete from public.grapheur_espaces where proprietaire = e;
  delete from public.grapheur_dossiers where proprietaire = e;
  delete from public.projet_membres where eleve = e;
  delete from public.direct_a_revoir where user_id = e;
  delete from public.direct_bilans where user_id = e;
  delete from public.direct_reponses where user_id = e;
  update public.pseudos set classe_id = null, visible = false, classement = false where user_id = e;
  update auth.sessions set ip = null where user_id = e;                       -- plus d'adresse IP gardée pour un compte sans classe
  update public.eleves set classe_id = null, sans_classe_jusqu = public.prochain_31_octobre() where user_id = e;
end $$;
revoke all on function public.detacher_eleve(uuid) from public, anon, authenticated;

-- ── 5. Rattacher à une classe : nouvel identifiant automatique ─────────────
create or replace function public.rattacher_eleve(e uuid, c uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  pref text; ancien text; n int; nouveau text; mail text;
begin
  select prefixe into pref from public.classes where id = c;
  if pref is null then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  select identifiant into ancien from public.eleves where user_id = e and classe_id is null;
  if ancien is null then raise exception 'Ce compte est déjà dans une classe.' using errcode = 'P0001'; end if;

  n := public.dernier_numero(pref) + 1;
  loop
    nouveau := pref || '-' || lpad(n::text, 2, '0');
    mail := nouveau || '@eleves.example.com';
    exit when not exists (select 1 from public.eleves where identifiant = nouveau)
          and not exists (select 1 from public.eleves_anciens_identifiants where identifiant = nouveau)
          and not exists (select 1 from auth.users where email = mail);
    n := n + 1;
  end loop;
  if n > 999 then raise exception 'Cette classe ne peut plus accueillir de comptes.' using errcode = 'P0001'; end if;

  -- l'ancien identifiant reste accepté à la connexion (jusqu'au 31 octobre, au plus 75 jours)
  insert into public.eleves_anciens_identifiants (identifiant, user_id, valable_jusqu)
    values (ancien, e, least(public.prochain_31_octobre(), (now() at time zone 'Europe/Paris')::date + 75))
    on conflict (identifiant) do update set user_id = excluded.user_id, valable_jusqu = excluded.valable_jusqu;
  -- l'adresse de connexion suit le nouvel identifiant ; le mot de passe ne change pas
  update auth.users set email = mail, updated_at = now() where id = e;
  update auth.identities set identity_data = jsonb_set(identity_data, '{email}', to_jsonb(mail)), updated_at = now() where user_id = e and provider = 'email';
  update public.eleves set classe_id = c, identifiant = nouveau, sans_classe_jusqu = null where user_id = e;
  -- pseudo : suit l'élève, mais choix de classement remis à « non » ; en cas de doublon dans la nouvelle classe, l'élève en choisira un autre
  delete from public.pseudos p where p.user_id = e and exists (select 1 from public.pseudos q where q.classe_id = c and q.adj = p.adj and q.nom = p.nom and q.user_id <> e);
  update public.pseudos set classe_id = c, visible = false, classement = false where user_id = e;
  delete from public.demandes_classe where user_id = e;
  return jsonb_build_object('user_id', e, 'ancien', ancien, 'nouveau', nouveau);
end $$;
revoke all on function public.rattacher_eleve(uuid, uuid) from public, anon, authenticated;

-- ── 6. Côté professeur : code de classe, demandes, retrait ────────────────
-- Code de classe (6 chiffres, 2 heures). « nouveau » : en fabrique un autre. Sans « nouveau », renvoie le code encore valable s'il y en a un.
create or replace function public.code_classe(c uuid, nouveau boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text; i int := 0; ex timestamptz;
begin
  if not public.prof_gere_comptes(c) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  delete from public.classes_codes_rejoindre where expire_le < now();
  if not nouveau then
    select code, expire_le into k, ex from public.classes_codes_rejoindre where classe_id = c;
    if k is not null then return jsonb_build_object('code', k, 'expire_le', ex); end if;
  end if;
  loop
    k := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.classes_codes_rejoindre where code = k and classe_id <> c);
    i := i + 1;
    if i > 50 then raise exception 'Aucun code libre pour le moment, réessayez.' using errcode = 'P0001'; end if;
  end loop;
  ex := now() + interval '2 hours';
  insert into public.classes_codes_rejoindre (classe_id, code, expire_le, cree_par) values (c, k, ex, auth.uid())
    on conflict (classe_id) do update set code = excluded.code, expire_le = excluded.expire_le, cree_par = excluded.cree_par, cree_le = now();
  return jsonb_build_object('code', k, 'expire_le', ex);
end $$;

create or replace function public.fermer_code_classe(c uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.prof_gere_comptes(c) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  delete from public.classes_codes_rejoindre where classe_id = c;
end $$;

-- Élèves qui ont tapé le code de CETTE classe (demandes de moins de 48 h) : rien d'autre n'est jamais visible
create or replace function public.demandes_de_ma_classe(c uuid)
returns table (user_id uuid, identifiant text, demande_le timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.prof_gere_comptes(c) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  return query
    select d.user_id, e.identifiant, d.demande_le
    from public.demandes_classe d join public.eleves e on e.user_id = d.user_id
    where d.classe_id = c and e.classe_id is null and d.demande_le > now() - interval '48 hours'
    order by d.demande_le, e.identifiant;
end $$;

create or replace function public.accepter_demandes(c uuid, ids uuid[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare dm record; n int; res jsonb := '[]'::jsonb;
begin
  if not public.prof_gere_comptes(c) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('accepter_demandes:' || c::text));
  select count(*) into n from public.demandes_classe d join public.eleves e on e.user_id = d.user_id
    where d.classe_id = c and e.classe_id is null and d.demande_le > now() - interval '48 hours' and (ids is null or d.user_id = any (ids));
  if (select count(*) from public.eleves where classe_id = c) + n > 60 then
    raise exception 'Une classe ne peut pas dépasser 60 comptes.' using errcode = 'P0001';
  end if;
  for dm in select dc.user_id from public.demandes_classe dc join public.eleves e on e.user_id = dc.user_id
           where dc.classe_id = c and e.classe_id is null and dc.demande_le > now() - interval '48 hours' and (ids is null or dc.user_id = any (ids))
           order by dc.demande_le, e.identifiant loop
    res := res || jsonb_build_array(public.rattacher_eleve(dm.user_id, c));
  end loop;
  return res;
end $$;

create or replace function public.refuser_demande(c uuid, e uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.prof_gere_comptes(c) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  delete from public.demandes_classe where classe_id = c and user_id = e;
end $$;

-- Retirer un élève de la classe : le compte redevient sans classe (il n'est PAS supprimé)
create or replace function public.retirer_de_la_classe(e uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid; ident text;
begin
  select classe_id, identifiant into c, ident from public.eleves where user_id = e;
  if c is null or not public.prof_gere_comptes(c) then raise exception 'Élève introuvable dans vos classes.' using errcode = 'P0001'; end if;
  perform public.detacher_eleve(e);
  return jsonb_build_object('identifiant', ident);
end $$;

revoke all on function public.code_classe(uuid, boolean), public.fermer_code_classe(uuid), public.demandes_de_ma_classe(uuid),
  public.accepter_demandes(uuid, uuid[]), public.refuser_demande(uuid, uuid), public.retirer_de_la_classe(uuid) from public, anon;
grant execute on function public.code_classe(uuid, boolean), public.fermer_code_classe(uuid), public.demandes_de_ma_classe(uuid),
  public.accepter_demandes(uuid, uuid[]), public.refuser_demande(uuid, uuid), public.retirer_de_la_classe(uuid) to authenticated;

-- ── 7. Côté élève : rejoindre une classe ──────────────────────────────────
-- Un code faux est NOTÉ (réponse 400 sans « raise », qui annulerait l'écriture) : 10 codes faux par heure et par compte au plus.
create or replace function public.rejoindre_classe(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare moi uuid := auth.uid(); k public.classes_codes_rejoindre; faux int; nom_c text;
begin
  if not public.est_eleve() then raise exception 'Réservé aux comptes élèves.' using errcode = 'P0001'; end if;
  if (select classe_id from public.eleves where user_id = moi) is not null then
    raise exception 'Ton compte est déjà dans une classe. Si tu dois en changer, demande à ton professeur de t’en retirer.' using errcode = 'P0001';
  end if;
  delete from public.rejoindre_essais_faux where cree_le < now() - interval '24 hours';
  select count(*) into faux from public.rejoindre_essais_faux where user_id = moi and cree_le > now() - interval '1 hour';
  if faux >= 10 then raise exception 'Trop d’essais. Patiente une heure, puis vérifie le code affiché au tableau.' using errcode = 'P0001'; end if;
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select * into k from public.classes_codes_rejoindre where code = p_code and expire_le > now();
  if k.classe_id is null then
    insert into public.rejoindre_essais_faux (user_id) values (moi);
    perform set_config('response.status', '400', true);
    return jsonb_build_object('message', 'Ce code n’est pas valable ou n’est plus valable (il dure 2 heures). Vérifie le code affiché au tableau, ou demande-en un nouveau.');
  end if;
  insert into public.demandes_classe (user_id, classe_id) values (moi, k.classe_id)
    on conflict (user_id) do update set classe_id = excluded.classe_id, demande_le = now();
  select nom into nom_c from public.classes where id = k.classe_id;
  return jsonb_build_object('classe', nom_c);
end $$;

-- Ma demande en attente (nom de la classe demandée) ; null s'il n'y en a pas
create or replace function public.ma_demande()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('classe', c.nom, 'demande_le', d.demande_le)
  from public.demandes_classe d join public.classes c on c.id = d.classe_id
  where d.user_id = auth.uid() and d.demande_le > now() - interval '48 hours';
$$;

create or replace function public.annuler_demande()
returns void language sql volatile security definer set search_path = '' as $$
  delete from public.demandes_classe where user_id = auth.uid();
$$;

revoke all on function public.rejoindre_classe(text), public.ma_demande(), public.annuler_demande() from public, anon;
grant execute on function public.rejoindre_classe(text), public.ma_demande(), public.annuler_demande() to authenticated;

-- ── 8. Connexion : l'ancien identifiant reste accepté jusqu'à son échéance ─
-- Appelée par le site AVANT la connexion (ouverte à tous, comme direct_rejoindre) : renvoie l'adresse de connexion à utiliser.
-- Un identifiant inconnu reçoit la même réponse qu'avant (« identifiant@eleves.example.com ») : aucune différence visible.
create or replace function public.adresse_connexion(p_id text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare ident text := lower(regexp_replace(coalesce(p_id, ''), '\s+', '', 'g')); mail text;
begin
  if ident = '' or position('@' in ident) > 0 then return ident; end if;
  if not exists (select 1 from public.eleves where identifiant = ident) then
    select u.email into mail
    from public.eleves_anciens_identifiants a join auth.users u on u.id = a.user_id
    where a.identifiant = ident and a.valable_jusqu >= (now() at time zone 'Europe/Paris')::date;
    if mail is not null then return mail; end if;
  end if;
  return ident || '@eleves.example.com';
end $$;
revoke all on function public.adresse_connexion(text) from public;
grant execute on function public.adresse_connexion(text) to anon, authenticated;

-- ── 9. Suppression des comptes encore sans classe à leur échéance (31 octobre) ──
-- « jour » et « seulement » servent aux tests. Écrit au journal seulement s'il y a eu quelque chose à faire (ou en essai).
create or replace function public.purge_sans_classe_moteur(jour date, essai boolean, seulement uuid[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare cibles uuid[]; bilan jsonb; anciens int;
begin
  select coalesce(array_agg(e.user_id), '{}') into cibles from public.eleves e
  where e.classe_id is null and e.sans_classe_jusqu <= jour and (seulement is null or e.user_id = any (seulement));
  select count(*) into anciens from public.eleves_anciens_identifiants a where a.valable_jusqu < jour and (seulement is null or a.user_id = any (seulement));
  bilan := jsonb_build_object(
    'comptes_supprimes', cardinality(cibles),
    'sessions_ip',       (select count(*) from auth.sessions s where s.user_id = any (cibles)),
    'activites',         (select count(*) from public.activites where user_id = any (cibles)),
    'anciens_identifiants_perimes', anciens);
  if not essai then
    update public.grapheur_versions set auteur = null where auteur = any (cibles);
    delete from auth.users where id = any (cibles);
    delete from public.eleves_anciens_identifiants where valable_jusqu < jour and (seulement is null or user_id = any (seulement));
    bilan := bilan || jsonb_build_object('comptes_restants', (select count(*) from auth.users where id = any (cibles)));
  end if;
  if essai or cardinality(cibles) > 0 then
    insert into public.purges_journal (annee, essai, nature, bilan) values (extract(year from jour)::int, essai, 'sans_classe', bilan || jsonb_build_object('limitee', seulement is not null));
  end if;
  return bilan;
end $$;
revoke all on function public.purge_sans_classe_moteur(date, boolean, uuid[]) from public, anon, authenticated;

create or replace function public.purge_sans_classe(essai boolean default true)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.purge_sans_classe_moteur((now() at time zone 'Europe/Paris')::date, essai);
$$;
revoke all on function public.purge_sans_classe(boolean) from public, anon, authenticated;

-- ── 10. La purge du 1er septembre ne supprime plus : elle passe sans classe ──
create or replace function public.purge_annuelle_moteur(an int, essai boolean, seulement uuid[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare cibles uuid[]; bilan jsonb; x uuid;
begin
  with epargnee as (
    select c.id from public.classes c
    where c.conservee_purge = an or c.jamais_purgee
       or (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an, 7, 1)
       or (c.deux_ans and (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an - 1, 7, 1))
  )
  select coalesce(array_agg(e.user_id), '{}') into cibles
  from public.eleves e
  where e.classe_id not in (select id from epargnee)
    and (seulement is null or e.classe_id = any (seulement));

  -- bilan compté AVANT (nombres seulement) : « comptes_eleves » = comptes qui passent sans classe
  select jsonb_build_object(
    'comptes_eleves',     cardinality(cibles),
    'classes_videes',     (select count(distinct classe_id) from public.eleves where user_id = any (cibles)),
    'classes_epargnees',  (select count(*) from public.classes c where (seulement is null or c.id = any (seulement))
                             and (c.conservee_purge = an or c.jamais_purgee
                                  or (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an, 7, 1)
                                  or (c.deux_ans and (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an - 1, 7, 1)))),
    'eleves_gardes',      (select count(*) from public.eleves e where (seulement is null or e.classe_id = any (seulement)) and not (e.user_id = any (cibles))),
    'sessions_ip',        (select count(*) from auth.sessions s where s.user_id = any (cibles)),
    'activites_gardees',  (select count(*) from public.activites where user_id = any (cibles)),
    'documents_eleves',   (select count(*) from public.grapheur_espaces where proprietaire = any (cibles)),
    'copies_rendues',     (select count(*) from public.cours_rendus where eleve = any (cibles)),
    'reponses_direct',    (select count(*) from public.direct_reponses where user_id = any (cibles))
  ) into bilan;

  if not essai and cardinality(cibles) > 0 then
    foreach x in array cibles loop perform public.detacher_eleve(x); end loop;
    bilan := bilan || jsonb_build_object('comptes_restes_dans_la_classe', (select count(*) from public.eleves where user_id = any (cibles) and classe_id is not null));
  end if;

  insert into public.purges_journal (annee, essai, bilan) values (an, essai, bilan || jsonb_build_object('limitee', seulement is not null));
  return bilan;
end $$;
revoke all on function public.purge_annuelle_moteur(int, boolean, uuid[]) from public, anon, authenticated;

-- ── 11. Courriels de rappel (juin, fin août) : le texte ne dit plus « supprimés » ──
create or replace function public.rappel_purge_courriels(an int, quel text)
returns table (email text, nb_classes int, nb_eleves int, sujet text, texte text, html text)
language sql stable security definer set search_path = '' as $$
  with cl as (
    select c.prof_id, c.nom, public.classe_epargnee(c, an) as gardee,
           (select count(*) from public.eleves e where e.classe_id = c.id)::int as n
    from public.classes c
  ), parprof as (
    select prof_id,
           array_agg(nom || ' (' || n || ' élève' || case when n > 1 then 's' else '' end || ')' order by nom) filter (where not gardee and n > 0) as aperdre,
           array_agg(nom order by nom) filter (where gardee and n > 0) as gardees,
           count(*) filter (where not gardee and n > 0)::int as nbc,
           coalesce(sum(n) filter (where not gardee), 0)::int as nbe
    from cl group by prof_id
  ), m as (
    select u.email::text as email, p.nbc, p.nbe, p.aperdre, coalesce(p.gardees, '{}') as gardees,
           case when quel = 'aout' then 'Rappel : ' else '' end || 'vos classes sur la Paillasse virtuelle au 1er septembre ' || an as sujet,
           case when quel = 'aout' then 'Rappel : le' else 'Le' end || ' 1er septembre ' || an || ', les classes non conservées sont vidées : leurs élèves passent « sans classe » (identifiant, mot de passe, étoiles et niveau gardés), puis leurs comptes sont supprimés le 31 octobre s''ils n''ont pas rejoint une nouvelle classe. Les copies rendues, documents et réponses aux questions en direct de ces élèves sont effacés le 1er septembre (voir la page Données personnelles du site). Vos devoirs et vos documents d''enseignant sont conservés.' as intro
    from parprof p join auth.users u on u.id = p.prof_id
    where p.nbc > 0 and u.email is not null
  )
  select email, nbc, nbe, sujet,
    'Bonjour,' || E'\n\n' || intro || E'\n\n'
    || 'Classes qui seront vidées :' || E'\n' || array_to_string(array(select '- ' || x from unnest(aperdre) x), E'\n')
    || case when cardinality(gardees) > 0 then E'\n\nClasses déjà gardées : ' || array_to_string(gardees, ', ') else '' end
    || E'\n\n' || 'Avant l''été, rappelez à vos élèves de noter leur identifiant et leur mot de passe, et téléchargez les résultats (CSV) si vous voulez en garder une trace. Si vous suivez ces élèves l''an prochain, gardez leur classe d''un clic : Mes classes, onglet Réglages, « Conserver cette classe une année de plus ». À la rentrée, vos nouveaux élèves qui ont déjà un compte rejoignent votre classe avec un code (onglet Élèves).'
    || E'\n\n' || 'Mes classes : https://paillasse-virtuelle.fr/?sim=40' || E'\n\n' || 'Nils Aronssohn, Paillasse virtuelle'
    || E'\n' || '(Courriel automatique : merci de ne pas y répondre. Une question ? Bouton « Contact » du site.)',
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0c1a2e;max-width:560px">'
    || '<p>Bonjour,</p><p>' || replace(replace(replace(intro, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>'
    || '<p><b>Classes qui seront vidées :</b></p><ul>'
    || array_to_string(array(select '<li>' || replace(replace(replace(x, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</li>' from unnest(aperdre) x), '')
    || '</ul>'
    || case when cardinality(gardees) > 0 then '<p>Classes déjà gardées : ' || replace(replace(replace(array_to_string(gardees, ', '), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>' else '' end
    || '<p>Avant l''été, rappelez à vos élèves de noter leur identifiant et leur mot de passe, et téléchargez les résultats (CSV) si vous voulez en garder une trace. Si vous suivez ces élèves l''an prochain, gardez leur classe d''un clic : <b>Mes classes</b>, onglet <b>Réglages</b>, « Conserver cette classe une année de plus ». À la rentrée, vos nouveaux élèves qui ont déjà un compte rejoignent votre classe avec un code (onglet <b>Élèves</b>).</p>'
    || '<p><a href="https://paillasse-virtuelle.fr/?sim=40" style="display:inline-block;background:#0b4f94;color:#fff;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:999px">Ouvrir Mes classes</a></p>'
    || '<p>Nils Aronssohn, Paillasse virtuelle</p>'
    || '<p style="font-size:12px;color:#4a5b73">Courriel automatique : merci de ne pas y répondre. Une question ? Bouton « Contact » du site.</p></div>'
  from m;
$$;
revoke all on function public.rappel_purge_courriels(int, text) from public, anon, authenticated;

-- ── 12. Planification : tous les jours à 3 h UTC (5 h à Paris l'été) ; ne supprime que les comptes dont l'échéance est atteinte ──
select cron.schedule('purge-sans-classe', '0 3 * * *', $$select public.purge_sans_classe(false)$$);

select 'comptes sans classe prêts : colonnes, tables, fonctions et planification (purge-sans-classe)' as ok;
