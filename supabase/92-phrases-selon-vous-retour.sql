-- Retour en arrière du script 92 : supprime les deux fonctions, la table et les phrases écrites.
drop function if exists public.direct_phrase_ecrire(uuid, text, uuid);
drop function if exists public.direct_phrases_lire(uuid);
drop table if exists public.direct_phrases;
