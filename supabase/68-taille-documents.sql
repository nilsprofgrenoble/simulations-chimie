-- ═════════════════════════════════════════════════════════════════════════════
--  68 — Documents plus volumineux (traitement de texte, compte rendu, tableur, grapheur)
--  Avant : un document enregistré pouvait peser au plus 200 ko. Après : 600 ko (le site limite à 400 ko, avec de la marge).
--  Prérequis : 34 déjà exécuté. À coller dans Supabase → SQL Editor → « Run ». Peut être relancé sans risque.
--  Aucune donnée n'est modifiée : on desserre seulement une limite.
-- ═════════════════════════════════════════════════════════════════════════════
alter table public.grapheur_espaces drop constraint if exists grapheur_espaces_etat_check;
alter table public.grapheur_espaces add constraint grapheur_espaces_etat_check check (pg_column_size(etat) < 600000);
alter table public.grapheur_modeles drop constraint if exists grapheur_modeles_etat_check;
alter table public.grapheur_modeles add constraint grapheur_modeles_etat_check check (pg_column_size(etat) < 600000);
