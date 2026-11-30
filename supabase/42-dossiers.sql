-- 42 · Dossiers dans « Mes documents » (élèves et professeurs) : un dossier peut contenir des documents de tous les outils et des sous-dossiers (3 niveaux au plus).
--  • chaque compte ne voit que ses dossiers ; supprimer un dossier ne supprime JAMAIS de document (ils remontent dans le dossier parent) ;
--  • seul le propriétaire d'un document le range ; un document partagé reste à la racine pour les invités ;
--  • aucun accès direct aux tables : tout passe par des fonctions qui vérifient les droits. Peut être relancé sans risque.
create table if not exists public.grapheur_dossiers (
  id           uuid primary key default gen_random_uuid(),
  proprietaire uuid not null references auth.users (id) on delete cascade,
  parent       uuid references public.grapheur_dossiers (id) on delete cascade,
  nom          text not null check (char_length(nom) between 1 and 40),
  cree_le      timestamptz not null default now()
);
create index if not exists grapheur_dossiers_prop_idx on public.grapheur_dossiers (proprietaire);
alter table public.grapheur_dossiers enable row level security;
revoke all on public.grapheur_dossiers from anon, authenticated;
grant all on public.grapheur_dossiers to service_role;
alter table public.grapheur_espaces add column if not exists dossier uuid references public.grapheur_dossiers (id) on delete set null;

create or replace function public.grapheur_dossiers_liste() returns table (id uuid, nom text, parent uuid)
language sql stable security definer set search_path = '' as $$
  select d.id, d.nom, d.parent from public.grapheur_dossiers d
  where (public.est_eleve() or public.est_prof()) and d.proprietaire = auth.uid() order by lower(d.nom);
$$;

create or replace function public.grapheur_dossier_creer(p_nom text, p_parent uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare n text := left(trim(coalesce(p_nom, '')), 40); prof int := 1; cur uuid := p_parent; nouveau uuid;
begin
  if not (public.est_eleve() or public.est_prof()) then raise exception 'Réservé aux comptes connectés.' using errcode = 'P0001'; end if;
  if n = '' then raise exception 'Le nom du dossier ne peut pas être vide.' using errcode = 'P0001'; end if;
  if p_parent is not null and not exists (select 1 from public.grapheur_dossiers where id = p_parent and proprietaire = auth.uid()) then
    raise exception 'Dossier introuvable.' using errcode = 'P0001'; end if;
  while cur is not null loop prof := prof + 1; select parent into cur from public.grapheur_dossiers where id = cur; end loop;
  if prof > 3 then raise exception 'Les dossiers peuvent contenir des sous-dossiers sur 3 niveaux au plus.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_dossiers where proprietaire = auth.uid()) >= 100 then raise exception 'Vous avez déjà 100 dossiers.' using errcode = 'P0001'; end if;
  insert into public.grapheur_dossiers (proprietaire, parent, nom) values (auth.uid(), p_parent, n) returning id into nouveau;
  return nouveau;
end $$;

create or replace function public.grapheur_dossier_renommer(p_id uuid, p_nom text) returns void
language plpgsql security definer set search_path = '' as $$
declare n text := left(trim(coalesce(p_nom, '')), 40);
begin
  if n = '' then raise exception 'Le nom du dossier ne peut pas être vide.' using errcode = 'P0001'; end if;
  update public.grapheur_dossiers set nom = n where id = p_id and proprietaire = auth.uid();
  if not found then raise exception 'Dossier introuvable.' using errcode = 'P0001'; end if;
end $$;

-- Supprimer un dossier : documents et sous-dossiers remontent d'un niveau (rien n'est perdu)
create or replace function public.grapheur_dossier_supprimer(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare d public.grapheur_dossiers;
begin
  select * into d from public.grapheur_dossiers where id = p_id and proprietaire = auth.uid();
  if d.id is null then raise exception 'Dossier introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set dossier = d.parent where dossier = d.id and proprietaire = auth.uid();
  update public.grapheur_dossiers set parent = d.parent where parent = d.id and proprietaire = auth.uid();
  delete from public.grapheur_dossiers where id = d.id;
end $$;

-- Ranger un de mes documents dans un dossier (null = racine)
create or replace function public.grapheur_deplacer(p_id uuid, p_dossier uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_dossier is not null and not exists (select 1 from public.grapheur_dossiers where id = p_dossier and proprietaire = auth.uid()) then
    raise exception 'Dossier introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set dossier = p_dossier where id = p_id and proprietaire = auth.uid();
  if not found then raise exception 'Document introuvable.' using errcode = 'P0001'; end if;
end $$;

-- Déplacer un dossier dans un autre (sans boucle, 3 niveaux au plus)
create or replace function public.grapheur_dossier_deplacer(p_id uuid, p_parent uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare cur uuid := p_parent; prof int := 1; fils uuid[] := array[p_id]; niv int := 0; suivants uuid[];
begin
  if not exists (select 1 from public.grapheur_dossiers where id = p_id and proprietaire = auth.uid()) then raise exception 'Dossier introuvable.' using errcode = 'P0001'; end if;
  if p_parent is not null and not exists (select 1 from public.grapheur_dossiers where id = p_parent and proprietaire = auth.uid()) then raise exception 'Dossier introuvable.' using errcode = 'P0001'; end if;
  while cur is not null loop
    if cur = p_id then raise exception 'Un dossier ne peut pas être placé dans lui-même.' using errcode = 'P0001'; end if;
    prof := prof + 1; select parent into cur from public.grapheur_dossiers where id = cur;
  end loop;
  loop
    select coalesce(array_agg(id), '{}') into suivants from public.grapheur_dossiers where parent = any(fils);
    exit when coalesce(array_length(suivants, 1), 0) = 0 or niv > 5;
    niv := niv + 1; fils := suivants;
  end loop;
  if prof + niv > 3 then raise exception 'Les dossiers peuvent contenir des sous-dossiers sur 3 niveaux au plus.' using errcode = 'P0001'; end if;
  update public.grapheur_dossiers set parent = p_parent where id = p_id;
end $$;

-- Mes documents d'un outil : ajoute le dossier où je les ai rangés (les documents des autres sont à la racine)
drop function if exists public.grapheur_documents(text);
create or replace function public.grapheur_documents(p_outil text) returns table (id uuid, titre text, proprietaire text, moi_proprio boolean, membres text[], maj timestamptz, devoir boolean, rendu_le timestamptz, dossier uuid)
language sql stable security definer set search_path = '' as $$
  select g.id, g.titre, coalesce(el.identifiant, pr.nom, '?'), (g.proprietaire = auth.uid()),
         coalesce((select array_agg(ie.identifiant order by ie.identifiant) from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id), '{}'),
         g.maj, (g.modele is not null), g.rendu_le, case when g.proprietaire = auth.uid() then g.dossier else null end
  from public.grapheur_espaces g
  left join public.eleves el on el.user_id = g.proprietaire left join public.professeurs pr on pr.user_id = g.proprietaire
  where (public.est_eleve() or public.est_prof()) and g.outil = p_outil
    and (g.proprietaire = auth.uid() or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = auth.uid()))
  order by g.maj desc;
$$;

revoke all on function public.grapheur_dossiers_liste(), public.grapheur_dossier_creer(text, uuid), public.grapheur_dossier_renommer(uuid, text), public.grapheur_dossier_supprimer(uuid),
  public.grapheur_deplacer(uuid, uuid), public.grapheur_dossier_deplacer(uuid, uuid), public.grapheur_documents(text) from public, anon;
grant execute on function public.grapheur_dossiers_liste(), public.grapheur_dossier_creer(text, uuid), public.grapheur_dossier_renommer(uuid, text), public.grapheur_dossier_supprimer(uuid),
  public.grapheur_deplacer(uuid, uuid), public.grapheur_dossier_deplacer(uuid, uuid), public.grapheur_documents(text) to authenticated;
