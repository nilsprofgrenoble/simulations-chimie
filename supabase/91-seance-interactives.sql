-- 91 : une séance préparée garde aussi ses questions interactives (26/12/2026).
--
-- Jusqu'ici la liste des interactives n'était gardée que dans le navigateur de l'enseignant : impossible de préparer chez soi
-- et de lancer en classe. On ajoute une colonne à la séance (les clés des activités, 60 au plus). Les règles d'accès de la table
-- ne changent pas : seul le professeur de la séance la lit et l'écrit. Ajout pur : aucune donnée existante n'est modifiée.
--
-- Peut être relancé sans risque. Retour en arrière : 91-seance-interactives-retour.sql.

alter table public.direct_seances add column if not exists interactives text[]
  check (interactives is null or cardinality(interactives) <= 60);
