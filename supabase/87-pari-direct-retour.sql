-- Retour en arrière du script 87 (efface les tracés des paris en direct, rien d'autre).
drop function if exists public.direct_pari_repondre(uuid, jsonb, uuid);
drop function if exists public.direct_pari_courant(uuid);
drop function if exists public.direct_pari_traces(uuid);
drop function if exists public.direct_pari_changer(uuid, text);
drop function if exists public.direct_pari_lancer(uuid, text);
drop table if exists public.direct_paris_traces;
drop table if exists public.direct_paris;
