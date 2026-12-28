-- Retour en arrière du script 93. Les bilans de classe gardés sont perdus ; rien d'autre ne change.
drop trigger if exists direct_seances_resume on public.direct_seances;
drop function if exists public.direct_seance_resumer();
drop function if exists public.direct_seance_activites(uuid);
drop function if exists public.direct_paris_resumer(uuid);
alter table public.direct_paris drop column if exists resume;
