-- Retour en arrière du script 71 : retire l'auteur des devoirs de simulation et la liste des professeurs vue par l'élève.
-- (Le site s'en passe : « Donné par » et « Tes professeurs sur la Paillasse » disparaissent simplement ; les devoirs restent.)
drop function if exists public.mes_professeurs();
alter table public.devoirs drop column if exists prof_id;
