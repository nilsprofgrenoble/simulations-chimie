-- Retour en arrière du script 69 : supprime le suivi de présence (le total « n / N » revient à toute la classe).
drop function if exists public.direct_presence_ping();
drop function if exists public.direct_presents(uuid);
drop table if exists public.direct_presence;
