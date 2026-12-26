-- Retour en arrière du script 91 (la liste des interactives des séances préparées est perdue). Publier d'abord le site d'avant.
alter table public.direct_seances drop column if exists interactives;
