-- ═════════════════════════════════════════════════════════════════
--  SIGNALEMENTS : plafonds par jour, plafond de taille des images, une seule alerte téléphone par tranche de 10 minutes.
--  Avant : seul plafond = 30 envois par minute pour tout le site.
--  Après (pour tout le site, pas par visiteur, donc une classe entière peut signaler le même bug) :
--    - 100 signalements au plus par période de 24 h ;
--    - 60 images au plus par période de 24 h, et 100 Mo d'images au plus en tout dans le dossier « signalements »
--      (une image refusée n'empêche JAMAIS le signalement lui-même : le site l'envoie alors sans l'image) ;
--    - au plus une alerte sur le téléphone par tranche de 10 minutes : la première part tout de suite, les suivantes sont
--      regroupées dans un message récapitulatif (« 3 signalements de plus ») envoyé par une tâche programmée toutes les 10 minutes ;
--      la même tâche prévient une fois si un plafond du jour est atteint.
--  Prérequis : 21, 22 déjà exécutés, et la fonction alerte_ntfy (déjà en place). Relançable sans risque.
-- ═════════════════════════════════════════════════════════════════
create table if not exists public.signalements_etat (
  id                int primary key check (id = 1),
  derniere_alerte   timestamptz not null default 'epoch',
  en_attente        integer not null default 0,
  plafond_alerte_le timestamptz not null default 'epoch'
);
insert into public.signalements_etat (id) values (1) on conflict (id) do nothing;
alter table public.signalements_etat enable row level security;
revoke all on public.signalements_etat from public, anon, authenticated;

-- Plafonds sur les textes : 30 par minute (inchangé) + 100 par 24 h
create or replace function public.signalements_plafond() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.signalements where cree_le > now() - interval '1 minute') >= 30 then
    raise exception 'Trop de signalements en ce moment, réessayez dans une minute.' using errcode = '54000';
  end if;
  if (select count(*) from public.signalements where cree_le > now() - interval '24 hours') >= 100 then
    raise exception 'Le formulaire a reçu beaucoup de signalements aujourd’hui. Réessayez demain, ou prévenez votre professeur.' using errcode = '54000';
  end if;
  return new;
end $$;

-- Plafonds sur les images : 30 par minute (inchangé) + 60 par 24 h + 100 Mo en tout (on compte 400 Ko pour l'image qui arrive)
create or replace function public.signalements_depots_plafond() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.bucket_id = 'signalements' then
    if (select count(*) from storage.objects where bucket_id = 'signalements' and created_at > now() - interval '1 minute') >= 30 then
      raise exception 'Trop d’images en ce moment, réessayez dans une minute.' using errcode = '54000';
    end if;
    if (select count(*) from storage.objects where bucket_id = 'signalements' and created_at > now() - interval '24 hours') >= 60 then
      raise exception 'Trop d’images aujourd’hui : le signalement peut être envoyé sans image.' using errcode = '54000';
    end if;
    if (select coalesce(sum(coalesce((metadata ->> 'size')::bigint, 400000)), 0) from storage.objects where bucket_id = 'signalements') + 400000 > 100000000 then
      raise exception 'Le dossier des images est plein : le signalement peut être envoyé sans image.' using errcode = '54000';
    end if;
  end if;
  return new;
end $$;

-- Alerte téléphone : la première part tout de suite ; les suivantes dans les 10 minutes sont comptées, pas envoyées
create or replace function public.trg_alerte_signalement() returns trigger
language plpgsql security definer set search_path = 'public', 'extensions', 'net' as $$
begin
  update public.signalements_etat set derniere_alerte = now(), en_attente = 0
   where id = 1 and derniere_alerte <= now() - interval '10 minutes';
  if found then
    perform public.alerte_ntfy(
      'Nouveau signalement (' || new.motif || ')',
      coalesce(new.code_exo, new.sim_titre, new.page, '?') || ' - signalement n°' || new.id,
      'warning');
  else
    update public.signalements_etat set en_attente = en_attente + 1 where id = 1;
  end if;
  return new;
end $$;

-- Message récapitulatif, appelé toutes les 10 minutes par la tâche programmée ci-dessous
create or replace function public.signalements_alerte_resume() returns void
language plpgsql security definer set search_path = 'public', 'extensions', 'net' as $$
declare n integer; plein text := '';
begin
  update public.signalements_etat set derniere_alerte = now(), en_attente = 0
   where id = 1 and en_attente > 0 and derniere_alerte <= now() - interval '10 minutes'
  returning 1 into n;
  if n is not null then
    perform public.alerte_ntfy('Signalements en attente',
      'Un ou plusieurs signalements de plus sont arrivés depuis la dernière alerte. Ouvrez la liste des signalements.', 'warning');
  end if;
  if (select count(*) from public.signalements where cree_le > now() - interval '24 hours') >= 100 then plein := plein || 'textes (100 par jour) '; end if;
  if (select count(*) from storage.objects where bucket_id = 'signalements' and created_at > now() - interval '24 hours') >= 60 then plein := plein || 'images (60 par jour) '; end if;
  if (select coalesce(sum(coalesce((metadata ->> 'size')::bigint, 400000)), 0) from storage.objects where bucket_id = 'signalements') + 400000 > 100000000 then plein := plein || 'dossier des images plein (100 Mo) '; end if;
  if plein <> '' then
    update public.signalements_etat set plafond_alerte_le = now() where id = 1 and plafond_alerte_le <= now() - interval '12 hours' returning 1 into n;
    if n is not null then
      perform public.alerte_ntfy('Formulaire de signalement : limite atteinte', 'Limite atteinte : ' || trim(plein) || '. Si ce n''est pas un vrai afflux d''élèves, quelqu''un abuse peut-être du formulaire.', 'rotating_light');
    end if;
  end if;
end $$;
revoke all on function public.signalements_alerte_resume() from public, anon, authenticated;

-- Tâche programmée : toutes les 10 minutes (remplacée si elle existe déjà)
do $$
begin
  perform cron.unschedule('signalements-alerte-resume') from cron.job where jobname = 'signalements-alerte-resume';
  perform cron.schedule('signalements-alerte-resume', '*/10 * * * *', 'select public.signalements_alerte_resume()');
end $$;

-- Vérification : doit afficher 3 lignes (fonctions) puis la ligne de la tâche programmée
select proname as verification from pg_proc where pronamespace = 'public'::regnamespace and proname in ('signalements_plafond', 'signalements_depots_plafond', 'signalements_alerte_resume');
select jobname, schedule from cron.job where jobname = 'signalements-alerte-resume';
