-- Retour en arrière du script 58 : remet les trois fonctions comme avant (30 par minute seulement, une alerte par signalement)
-- et supprime la tâche programmée. La petite table « signalements_etat » peut rester sans effet.
create or replace function public.signalements_plafond() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.signalements where cree_le > now() - interval '1 minute') >= 30 then
    raise exception 'Trop de signalements en ce moment, réessayez dans une minute.' using errcode = '54000';
  end if;
  return new;
end $$;
create or replace function public.signalements_depots_plafond() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.bucket_id = 'signalements'
     and (select count(*) from storage.objects where bucket_id = 'signalements' and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Trop d’images en ce moment, réessayez dans une minute.' using errcode = '54000';
  end if;
  return new;
end $$;
create or replace function public.trg_alerte_signalement() returns trigger
language plpgsql security definer set search_path = 'public', 'extensions', 'net' as $$
begin
  perform public.alerte_ntfy(
    'Nouveau signalement (' || new.motif || ')',
    coalesce(new.code_exo, new.sim_titre, new.page, '?') || ' - signalement n°' || new.id,
    'warning');
  return new;
end $$;
select cron.unschedule('signalements-alerte-resume') from cron.job where jobname = 'signalements-alerte-resume';
