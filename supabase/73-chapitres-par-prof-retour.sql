-- Retour en arrière du script 73 : un seul « chapitre en cours » par classe (celui du propriétaire, ou les 3 premiers de la réunion).
drop trigger if exists classes_profs_depart on public.classes_profs;
drop function if exists public.classes_profs_depart();
drop trigger if exists classes_chapitres_prof_maj on public.classes;
drop function if exists public.classes_chapitres_prof_maj();
update public.classes c set chapitres = coalesce((select ccp.chapitres from public.classes_chapitres_prof ccp where ccp.classe_id = c.id and ccp.prof_id = c.prof_id), c.chapitres[1:3]);
alter table public.classes drop constraint if exists classes_chapitres_valides;
alter table public.classes add constraint classes_chapitres_valides check (public.chapitres_valides(chapitres));
drop function if exists public.chapitres_reunion(uuid);
drop function if exists public.chapitres_union_valides(text[]);
drop table if exists public.classes_chapitres_prof;
