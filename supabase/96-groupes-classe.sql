-- 96 : des groupes À L'INTÉRIEUR d'une classe (demi-groupes, groupes de TP), pour garder UN SEUL compte par élève (30/12/2026).
--
-- Jusqu'ici, un demi-groupe demandait une deuxième classe, donc un deuxième compte par élève. Un groupe n'est qu'une liste
-- d'élèves de la classe : il sert à viser ces élèves d'un coup (devoirs) et à filtrer les résultats. Un élève peut être dans
-- plusieurs groupes. Les élèves ne voient pas les groupes. Aucun nom ni prénom : seulement des identifiants de comptes.
--
-- Ajout pur (une table). Peut être relancé sans risque. Retour en arrière : 96-groupes-classe-retour.sql.

create table if not exists public.classe_groupes (
  id        uuid primary key default gen_random_uuid(),
  classe_id uuid not null references public.classes (id) on delete cascade,
  nom       text not null check (char_length(nom) between 1 and 30),
  membres   uuid[] not null default '{}' check (cardinality(membres) <= 60),
  cree_le   timestamptz not null default now()
);
create index if not exists classe_groupes_classe_idx on public.classe_groupes (classe_id, cree_le);

alter table public.classe_groupes enable row level security;
drop policy if exists classe_groupes_equipe on public.classe_groupes;
create policy classe_groupes_equipe on public.classe_groupes for all to authenticated
  using (public.est_prof() and public.prof_de_classe(classe_id))
  with check (public.est_prof() and public.prof_de_classe(classe_id));

revoke all on public.classe_groupes from public, anon, authenticated;
grant select, delete on public.classe_groupes to authenticated;
grant insert (classe_id, nom, membres) on public.classe_groupes to authenticated;
grant update (nom, membres) on public.classe_groupes to authenticated;

-- Vérification : doit afficher « classe_groupes »
select tablename as verification from pg_tables where schemaname = 'public' and tablename = 'classe_groupes';
