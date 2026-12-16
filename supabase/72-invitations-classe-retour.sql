-- Retour en arrière du script 72 : plus d'invitation par mail ni d'invitation par un co-professeur (le partage par la fonction « comptes » reste).
drop function if exists public.accepter_invitations();
drop function if exists public.annuler_invitation(uuid);
drop function if exists public.mes_invitations(uuid);
drop function if exists public.inviter_collegue(uuid, text, boolean);
drop function if exists public.html_sur(text);
drop function if exists public.adresse_academique(text);
drop table if exists public.invitations_classe;
