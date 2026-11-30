-- ════════════════════════════════════════════════════════════════════════════
--  PAILLASSE VIRTUELLE — GRAPHEUR ET TABLEUR « À LA GOOGLE CLASSROOM » (étape 34)
--  • Les fonctions « grapheur_* » servent aussi au Tableur (colonne « outil » : 'grapheur' ou 'tableur').
--  • « Mon grapheur » : la fenêtre de calcul d'un élève est enregistrée dans son compte ; son professeur peut l'ouvrir et voir où il en est.
--  • Fenêtres partagées : un élève crée une fenêtre, invite des camarades DE SA CLASSE, et ils la modifient ensemble (le serveur
--    refuse une écriture faite sur une version périmée ; le site fusionne alors les deux modifications, voir src/grapheurFusion.js).
--
--  Principes :
--   • aucune lecture ni écriture directe des tables : tout passe par des fonctions qui vérifient qui demande (élève propriétaire,
--     élève invité de la même classe, professeur de la classe) ;
--   • un professeur LIT seulement : il ne peut rien écrire dans la fenêtre d'un élève ;
--   • aucun nom, aucun email : seulement les identifiants déjà existants (ex. tstl1-07) ;
--   • les données d'un élève disparaissent avec son compte (suppression en cascade) ;
--   • si ce script n'est pas exécuté, le grapheur continue de fonctionner en local, comme avant.
--
--  Prérequis : 01 à 33 déjà exécutés. À coller dans Supabase → SQL Editor → « Run ». Peut être relancé sans risque.
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.grapheur_espaces (
  id           uuid primary key default gen_random_uuid(),
  proprietaire uuid not null references public.eleves (user_id) on delete cascade,
  outil        text not null default 'grapheur' check (outil in ('grapheur', 'tableur')),
  cle          text check (cle is null or char_length(cle) between 1 and 40),     -- « principal » : « Mon grapheur » ; null : fenêtre partagée
  titre        text not null default 'Fenêtre de calcul' check (char_length(titre) between 1 and 60),
  etat         jsonb not null check (pg_column_size(etat) < 200000),
  version      integer not null default 1,
  maj          timestamptz not null default now(),
  cree_le      timestamptz not null default now()
);
alter table public.grapheur_espaces add column if not exists outil text not null default 'grapheur' check (outil in ('grapheur', 'tableur'));
create unique index if not exists grapheur_espaces_cle_idx on public.grapheur_espaces (proprietaire, cle) where cle is not null;
create index if not exists grapheur_espaces_proprio_idx on public.grapheur_espaces (proprietaire);

create table if not exists public.grapheur_invites (
  espace  uuid not null references public.grapheur_espaces (id) on delete cascade,
  eleve   uuid not null references public.eleves (user_id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (espace, eleve)
);
create index if not exists grapheur_invites_eleve_idx on public.grapheur_invites (eleve);

-- Aucune règle d'accès direct : tout passe par les fonctions ci-dessous
alter table public.grapheur_espaces enable row level security;
alter table public.grapheur_invites enable row level security;
revoke all on public.grapheur_espaces, public.grapheur_invites from anon, authenticated;
grant all on public.grapheur_espaces, public.grapheur_invites to service_role;

-- ── Fonctions ───────────────────────────────────────────────────────────────
-- (anciennes signatures sans « outil » : retirées si une version précédente de ce script avait été exécutée)
drop function if exists public.grapheur_sauver_principal(jsonb);
drop function if exists public.grapheur_creer(text, jsonb);
drop function if exists public.grapheur_liste();
drop function if exists public.grapheur_liste_eleve(uuid);

-- « Mon grapheur » : enregistrement automatique (une seule fenêtre principale par élève)
create or replace function public.grapheur_sauver_principal(p_etat jsonb, p_outil text default 'grapheur') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, cle, titre, etat, outil)
  values (auth.uid(), case p_outil when 'tableur' then 'tableur' else 'principal' end, case p_outil when 'tableur' then 'Mon tableur' else 'Mon grapheur' end, p_etat, p_outil)
  on conflict (proprietaire, cle) where cle is not null
  do update set etat = excluded.etat, version = public.grapheur_espaces.version + 1, maj = now();
end $$;

-- Créer une fenêtre partagée (copie de l'état courant) : au plus 10 par élève
create or replace function public.grapheur_creer(p_titre text, p_etat jsonb, p_outil text default 'grapheur') returns uuid
language plpgsql security definer set search_path = '' as $$
declare nouvel uuid;
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_espaces where proprietaire = auth.uid() and cle is null and outil = p_outil) >= 10 then
    raise exception 'Vous avez déjà 10 fenêtres partagées : supprimez-en une.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, titre, etat, outil)
  values (auth.uid(), left(coalesce(nullif(trim(p_titre), ''), 'Fenêtre partagée'), 60), p_etat, p_outil) returning id into nouvel;
  return nouvel;
end $$;

-- Camarades de ma classe (identifiants seulement)
create or replace function public.grapheur_camarades() returns table (identifiant text)
language sql stable security definer set search_path = '' as $$
  select e.identifiant from public.eleves e
  where public.est_eleve() and e.classe_id = public.ma_classe() and e.user_id <> auth.uid() order by e.identifiant;
$$;

-- Inviter un camarade de ma classe : réservé au propriétaire, 4 invités au plus
create or replace function public.grapheur_inviter(p_id uuid, p_identifiant text) returns void
language plpgsql security definer set search_path = '' as $$
declare cible uuid;
begin
  if not exists (select 1 from public.grapheur_espaces where id = p_id and proprietaire = auth.uid() and cle is null) then
    raise exception 'Seul le propriétaire de la fenêtre peut inviter.' using errcode = 'P0001'; end if;
  select user_id into cible from public.eleves
    where identifiant = lower(trim(p_identifiant)) and classe_id = public.ma_classe() and user_id <> auth.uid();
  if cible is null then raise exception 'Cet identifiant n''est pas celui d''un camarade de votre classe.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_invites where espace = p_id) >= 4 then
    raise exception 'Une fenêtre partagée accueille 4 invités au plus.' using errcode = 'P0001'; end if;
  insert into public.grapheur_invites (espace, eleve) values (p_id, cible) on conflict do nothing;
end $$;

-- Retirer un invité (propriétaire) ou quitter la fenêtre (invité : p_eleve null)
create or replace function public.grapheur_retirer(p_id uuid, p_identifiant text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.grapheur_espaces where id = p_id and proprietaire = auth.uid()) and p_identifiant is not null then
    delete from public.grapheur_invites where espace = p_id and eleve = (select user_id from public.eleves where identifiant = lower(trim(p_identifiant)));
  else
    delete from public.grapheur_invites where espace = p_id and eleve = auth.uid();
  end if;
end $$;

-- Supprimer une fenêtre partagée : propriétaire seulement
create or replace function public.grapheur_supprimer(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.grapheur_espaces where id = p_id and proprietaire = auth.uid() and cle is null;
$$;

-- Mes fenêtres partagées (les miennes et celles où je suis invité)
create or replace function public.grapheur_liste(p_outil text default 'grapheur') returns table (id uuid, titre text, proprietaire text, moi_proprio boolean, version integer, maj timestamptz, membres text[])
language sql stable security definer set search_path = '' as $$
  select g.id, g.titre, p.identifiant, (g.proprietaire = auth.uid()), g.version, g.maj,
         coalesce((select array_agg(ie.identifiant order by ie.identifiant) from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id), '{}')
  from public.grapheur_espaces g join public.eleves p on p.user_id = g.proprietaire
  where public.est_eleve() and g.cle is null and g.outil = p_outil
    and (g.proprietaire = auth.uid() or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = auth.uid()))
  order by g.maj desc;
$$;

-- Lire une fenêtre : son propriétaire, un invité, ou un professeur de la classe de l'élève propriétaire (lecture seule)
create or replace function public.grapheur_lire(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g public.grapheur_espaces; ident text; mem text[];
begin
  select * into g from public.grapheur_espaces where id = p_id;
  if g.id is null then return null; end if;
  if not (g.proprietaire = auth.uid()
          or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())
          or public.prof_de_eleve(g.proprietaire)) then return null; end if;
  select identifiant into ident from public.eleves where user_id = g.proprietaire;
  select coalesce(array_agg(ie.identifiant order by ie.identifiant), '{}') into mem
    from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id;
  return jsonb_build_object('id', g.id, 'titre', g.titre, 'principal', g.cle is not null, 'etat', g.etat, 'version', g.version, 'maj', g.maj,
                            'proprietaire', ident, 'membres', to_jsonb(mem), 'moi_proprio', g.proprietaire = auth.uid());
end $$;

-- Écrire dans une fenêtre partagée : seulement si la version envoyée est la version actuelle (sinon on renvoie l'état actuel pour fusion)
create or replace function public.grapheur_ecrire(p_id uuid, p_version integer, p_etat jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_id for update;
  if g.id is null or not (g.proprietaire = auth.uid()
       or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())) then
    raise exception 'Fenêtre introuvable.' using errcode = 'P0001'; end if;
  if g.version <> p_version then
    return jsonb_build_object('ok', false, 'version', g.version, 'etat', g.etat);
  end if;
  update public.grapheur_espaces set etat = p_etat, version = g.version + 1, maj = now() where id = p_id;
  return jsonb_build_object('ok', true, 'version', g.version + 1);
end $$;

-- Professeur : les fenêtres d'un élève de ses classes (la sienne, et celles où il est propriétaire ou invité)
create or replace function public.grapheur_liste_eleve(p_eleve uuid, p_outil text default 'grapheur') returns table (id uuid, titre text, principal boolean, version integer, maj timestamptz, partagee boolean)
language sql stable security definer set search_path = '' as $$
  select g.id, g.titre, g.cle is not null, g.version, g.maj, exists (select 1 from public.grapheur_invites i where i.espace = g.id)
  from public.grapheur_espaces g
  where public.prof_de_eleve(p_eleve) and g.outil = p_outil
    and (g.proprietaire = p_eleve or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = p_eleve))
  order by (g.cle is not null) desc, g.maj desc;
$$;

revoke all on function public.grapheur_sauver_principal(jsonb, text), public.grapheur_creer(text, jsonb, text), public.grapheur_camarades(),
  public.grapheur_inviter(uuid, text), public.grapheur_retirer(uuid, text), public.grapheur_supprimer(uuid), public.grapheur_liste(text),
  public.grapheur_lire(uuid), public.grapheur_ecrire(uuid, integer, jsonb), public.grapheur_liste_eleve(uuid, text) from public, anon;
grant execute on function public.grapheur_sauver_principal(jsonb, text), public.grapheur_creer(text, jsonb, text), public.grapheur_camarades(),
  public.grapheur_inviter(uuid, text), public.grapheur_retirer(uuid, text), public.grapheur_supprimer(uuid), public.grapheur_liste(text),
  public.grapheur_lire(uuid), public.grapheur_ecrire(uuid, integer, jsonb), public.grapheur_liste_eleve(uuid, text) to authenticated;

-- Contrôle : doit afficher deux lignes avec « t » (règles de sécurité actives)
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename in ('grapheur_espaces', 'grapheur_invites');
