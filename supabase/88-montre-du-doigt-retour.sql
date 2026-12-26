-- Retour en arrière du script 88 : efface les réponses « Montre du doigt » (rien d'autre). Les paris dessinés sont gardés.
-- À lancer AVANT de relancer le script 87, qui remet les deux fonctions dans leur version d'origine.
delete from public.direct_paris where cle like '%-doigt';
alter table public.direct_paris drop constraint if exists direct_paris_cle_check;
alter table public.direct_paris add constraint direct_paris_cle_check check (cle ~ '^[a-z0-9-]{1,110}-pari$');
-- puis : 87-pari-direct.sql, puis : drop function if exists public.doigt_valide(jsonb);
