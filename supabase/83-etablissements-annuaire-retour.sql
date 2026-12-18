-- Retour en arrière du script 83 : supprime le rattachement des classes puis l'annuaire (les noms d'établissements saisis restent intacts).
alter table public.classes drop column if exists etablissement_uai;
drop table if exists public.etablissements;
