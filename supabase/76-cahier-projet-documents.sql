-- ════════════════════════════════════════════════════════════════════════
--  76 · CAHIER DE PROJET : DOCUMENTS DU PROJET (tableur, texte, grapheur)
--  Un groupe range dans son cahier les documents de « Mes documents » où il garde ses mesures et ses écrits
--  (titrages, relevés d'expériences… jusqu'ici dans des Google Sheets).
--  Principe : AUCUN nouveau type de document. Un document de projet est un document ordinaire (grapheur_espaces) :
--    • il appartient à l'élève qui l'a créé ou ajouté ;
--    • tous les autres membres du groupe y sont invités (grapheur_invites) : ils l'ouvrent et le modifient avec lui, en direct,
--      avec les mêmes outils, les mêmes versions et la même corbeille que d'habitude ;
--    • le professeur de la classe le lit déjà (grapheur_lire : prof_de_eleve), sans rien de nouveau.
--  projet_docs ne fait que relier un document à un groupe (et retenir la séance où il a été ajouté, simple repère).
--  Pas de clé étrangère vers grapheur_espaces : un document mis à la corbeille puis restauré garde le même identifiant
--  et réapparaît dans le cahier ; un document qui n'existe plus est simplement ignoré.
--  Membres du groupe qui changent : un nouveau membre est invité à tous les documents du projet, un membre retiré
--  perd l'invitation (sauf sur ses propres documents, qui restent à lui).
--  Aucun accès direct à la table : tout passe par des fonctions qui vérifient les droits. Peut être relancé sans risque.
--  Retour en arrière : 76-cahier-projet-documents-retour.sql.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists public.projet_docs (
  groupe     uuid not null references public.projet_groupes (id) on delete cascade,
  espace     uuid not null,
  n          smallint,                      -- séance où le document a été ajouté (repère pour l'affichage)
  ajoute_par uuid,
  cree_le    timestamptz not null default now(),
  primary key (groupe, espace)
);
create index if not exists projet_docs_espace_idx on public.projet_docs (espace);
alter table public.projet_docs enable row level security;
revoke all on public.projet_docs from anon, authenticated;
grant all on public.projet_docs to service_role;

-- Invite les membres du groupe (sauf le propriétaire) à un document du projet
create or replace function public.projet_doc_inviter(p_groupe uuid, p_espace uuid) returns void
 language sql volatile security definer set search_path = '' as $$
  insert into public.grapheur_invites (espace, eleve)
  select p_espace, m.eleve from public.projet_membres m join public.grapheur_espaces g on g.id = p_espace
  where m.groupe = p_groupe and m.eleve <> g.proprietaire
  on conflict do nothing;
$$;
revoke all on function public.projet_doc_inviter(uuid, uuid) from public, anon, authenticated;

-- Relier au projet un document dont l'élève est propriétaire (nouveau ou déjà dans « Mes documents »)
create or replace function public.projet_doc_lier(p_groupe uuid, p_espace uuid, p_n smallint default null) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  select * into g from public.grapheur_espaces where id = p_espace and proprietaire = auth.uid();
  if g.id is null then raise exception 'Document introuvable : seul le propriétaire d’un document peut l’ajouter au projet.' using errcode = 'P0001'; end if;
  if g.cle is not null or g.modele is not null or g.devoir_doc is not null then
    raise exception 'Ce document appartient à un devoir : il ne peut pas être ajouté au projet. Fais-en une copie d’abord.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.projet_docs where groupe = p_groupe and espace = p_espace) then return; end if;
  if (select count(*) from public.projet_docs d join public.grapheur_espaces e on e.id = d.espace where d.groupe = p_groupe) >= 20 then
    raise exception 'Le projet a déjà 20 documents : retirez-en un avant d’en ajouter un autre.' using errcode = 'P0001'; end if;
  insert into public.projet_docs (groupe, espace, n, ajoute_par)
  values (p_groupe, p_espace, case when p_n between 1 and 30 then p_n end, auth.uid());
  perform public.projet_doc_inviter(p_groupe, p_espace);
  update public.projet_groupes set maj = now() where id = p_groupe;
end $$;

-- Retirer un document du projet : il redevient un document de son propriétaire seul (les camarades du groupe ne sont plus invités).
-- Un membre du groupe peut le faire (travail de groupe) ; le document n'est jamais supprimé.
create or replace function public.projet_doc_retirer(p_groupe uuid, p_espace uuid) returns void
 language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  delete from public.projet_docs where groupe = p_groupe and espace = p_espace;
  if not found then return; end if;
  delete from public.grapheur_invites i using public.projet_membres m
   where i.espace = p_espace and m.groupe = p_groupe and i.eleve = m.eleve;
  update public.projet_groupes set maj = now() where id = p_groupe;
end $$;

-- Les documents du projet (membres et professeur de la classe)
create or replace function public.projet_documents(p_groupe uuid) returns jsonb
 language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'outil', e.outil, 'titre', e.titre, 'maj', e.maj, 'n', d.n, 'ajoute_le', d.cree_le,
           'proprietaire', (select x.identifiant from public.eleves x where x.user_id = e.proprietaire),
           'moi_proprio', e.proprietaire = auth.uid()) order by d.cree_le), '[]'::jsonb)
  from public.projet_docs d join public.grapheur_espaces e on e.id = d.espace
  where d.groupe = p_groupe and (public.projet_membre(p_groupe) or public.projet_prof(p_groupe));
$$;

-- Membres qui changent : invitations tenues à jour
create or replace function public.projet_membre_docs() returns trigger
 language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.grapheur_invites (espace, eleve)
    select d.espace, new.eleve from public.projet_docs d join public.grapheur_espaces g on g.id = d.espace
    where d.groupe = new.groupe and g.proprietaire <> new.eleve
    on conflict do nothing;
    return null;
  end if;
  delete from public.grapheur_invites i using public.projet_docs d
   where d.groupe = old.groupe and i.espace = d.espace and i.eleve = old.eleve;
  return null;
end $$;
revoke all on function public.projet_membre_docs() from public, anon, authenticated;
drop trigger if exists projet_membres_docs on public.projet_membres;
create trigger projet_membres_docs after insert or delete on public.projet_membres for each row execute function public.projet_membre_docs();

revoke all on function public.projet_doc_lier(uuid, uuid, smallint), public.projet_doc_retirer(uuid, uuid), public.projet_documents(uuid) from public, anon;
grant execute on function public.projet_doc_lier(uuid, uuid, smallint), public.projet_doc_retirer(uuid, uuid), public.projet_documents(uuid) to authenticated;
