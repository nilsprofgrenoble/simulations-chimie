-- Corbeille de « Mes documents » (comme Google Drive) : un document supprimé est gardé 30 jours, restaurable.
-- Le document est recopié tel quel (ligne complète, invités, devoirs dont il est le modèle) dans grapheur_corbeille, puis supprimé
-- comme avant : aucune autre fonction du site n'est modifiée. Restaurer le remet avec le même identifiant (liens, devoirs, dossier).
-- Hypothèse : l'historique des versions du document n'est pas gardé (il repart de la version restaurée).
create table if not exists public.grapheur_corbeille (
  id           uuid primary key,
  proprietaire uuid not null references auth.users (id) on delete cascade,
  outil        text not null,
  titre        text not null default '',
  supprime_le  timestamptz not null default now(),
  ligne        jsonb not null,
  invites      uuid[] not null default '{}',
  modele_de    uuid[] not null default '{}'
);
create index if not exists grapheur_corbeille_proprio_idx on public.grapheur_corbeille (proprietaire, supprime_le desc);
alter table public.grapheur_corbeille enable row level security;   -- aucune politique : accès par les fonctions ci-dessous seulement

create or replace function public.grapheur_supprimer(p_id uuid) returns void
 language plpgsql security definer set search_path to ''
as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_id and proprietaire = auth.uid() and cle is null;
  if g.id is null then return; end if;
  insert into public.grapheur_corbeille (id, proprietaire, outil, titre, ligne, invites, modele_de)
  values (g.id, g.proprietaire, g.outil, g.titre, to_jsonb(g),
          coalesce((select array_agg(eleve) from public.grapheur_invites where espace = g.id), '{}'),
          coalesce((select array_agg(id) from public.cours_devoir_docs where source = g.id), '{}'))
  on conflict (id) do update set ligne = excluded.ligne, supprime_le = now(), invites = excluded.invites, modele_de = excluded.modele_de, titre = excluded.titre;
  delete from public.grapheur_espaces where id = g.id;
end $$;

-- Liste de ma corbeille (et effacement définitif de ce qui a plus de 30 jours)
create or replace function public.grapheur_corbeille_liste()
 returns table(id uuid, outil text, titre text, supprime_le timestamptz, dossier uuid)
 language plpgsql security definer set search_path to ''
as $$
begin
  delete from public.grapheur_corbeille c where c.proprietaire = auth.uid() and c.supprime_le < now() - interval '30 days';
  return query select c.id, c.outil, c.titre, c.supprime_le, nullif(c.ligne->>'dossier', '')::uuid
    from public.grapheur_corbeille c where c.proprietaire = auth.uid() order by c.supprime_le desc;
end $$;

create or replace function public.grapheur_restaurer(p_id uuid) returns uuid
 language plpgsql security definer set search_path to ''
as $$
declare c public.grapheur_corbeille; g public.grapheur_espaces;
begin
  select * into c from public.grapheur_corbeille where id = p_id and proprietaire = auth.uid();
  if c.id is null then raise exception 'Ce document n''est plus dans la corbeille.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.grapheur_espaces where id = c.id) then raise exception 'Ce document existe déjà.' using errcode = 'P0001'; end if;
  g := jsonb_populate_record(null::public.grapheur_espaces, c.ligne);
  if g.dossier is not null and not exists (select 1 from public.grapheur_dossiers where id = g.dossier) then g.dossier := null; end if;
  if g.modele is not null and not exists (select 1 from public.grapheur_modeles where id = g.modele) then g.modele := null; end if;
  if g.devoir_doc is not null and not exists (select 1 from public.cours_devoir_docs where id = g.devoir_doc) then g.devoir_doc := null; end if;
  g.maj := now();
  insert into public.grapheur_espaces select g.*;
  insert into public.grapheur_invites (espace, eleve) select c.id, u from unnest(c.invites) u where exists (select 1 from auth.users where id = u) on conflict do nothing;
  update public.cours_devoir_docs set source = c.id where id = any(c.modele_de) and source is null;
  delete from public.grapheur_corbeille where id = c.id;
  return c.id;
end $$;

-- Supprimer définitivement (un document, ou toute ma corbeille si p_id est nul)
create or replace function public.grapheur_corbeille_vider(p_id uuid default null) returns void
 language sql security definer set search_path to ''
as $$
  delete from public.grapheur_corbeille where proprietaire = auth.uid() and (p_id is null or id = p_id);
$$;

revoke execute on function public.grapheur_corbeille_liste(), public.grapheur_restaurer(uuid), public.grapheur_corbeille_vider(uuid) from public, anon;
grant execute on function public.grapheur_corbeille_liste(), public.grapheur_restaurer(uuid), public.grapheur_corbeille_vider(uuid) to authenticated;
