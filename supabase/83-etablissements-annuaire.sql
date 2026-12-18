-- Annuaire des établissements (18/12/2026) : lycées et EREA ouverts, issus de l'Annuaire de l'éducation nationale
-- (data.education.gouv.fr, Licence Ouverte Etalab 2.0). Sert à choisir son établissement à la saisie (nom exact, commune, position)
-- et, plus tard, à une carte publique des établissements. Données publiques d'établissements : aucune donnée de classe, de professeur ou d'élève.
-- Les lignes sont chargées par des « insert » séparés (83-etablissements-annuaire-donnees-N.sql) APRÈS ce script.
create table if not exists public.etablissements (
  uai text primary key check (uai ~ '^[0-9]{7}[A-Z]$'),
  nom text not null,
  statut text not null default '',
  commune text not null default '',
  departement text not null default '',
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  recherche text not null                       -- nom + commune, sans accents ni majuscules (pour la recherche à la saisie)
);
create index if not exists etablissements_recherche_idx on public.etablissements (recherche text_pattern_ops);
alter table public.etablissements enable row level security;
drop policy if exists etablissements_lecture on public.etablissements;
create policy etablissements_lecture on public.etablissements for select to authenticated using (true);   -- lecture : professeurs connectés ; aucune écriture depuis le site
revoke all on public.etablissements from public, anon;
grant select on public.etablissements to authenticated;

-- Rattachement d'une classe à un établissement de l'annuaire (facultatif : un établissement hors annuaire reste saisissable à la main)
alter table public.classes add column if not exists etablissement_uai text references public.etablissements(uai) on delete set null;
grant update (etablissement_uai) on public.classes to authenticated;      -- la règle « classes_renommage » limite déjà la modification aux professeurs de la classe
