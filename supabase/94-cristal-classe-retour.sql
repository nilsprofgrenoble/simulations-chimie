-- Retour en arrière du script 94 : le cristal de la classe disparaît (les comptes gardés aussi). Remet le déclencheur du script 90.
drop trigger if exists direct_seances_cristal on public.direct_seances;
drop function if exists public.cristaux(uuid);
drop function if exists public.cristal_grandir();
drop function if exists public.cristal_compter(uuid);
drop table if exists public.cristal_couches;
create or replace function public.direct_paris_traces_maj() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.t is distinct from old.t then new.maj := now(); new.juste := null; end if;
  return new;
end $$;
alter table public.direct_paris_traces drop column if exists etait_faux;
