-- Retour en arrière du script 84.
drop function if exists public.etablissements_carte();
alter table public.etablissements drop column if exists masque;
