-- ════════════════════════════════════════════════════════════════════════════
--  PLANIFICATION (étape 56) : rappels de juin et fin août, purge du 1er septembre.
--  NON APPLIQUÉ au 02/12/2026 : à exécuter seulement avec l'accord explicite de Nils.
--  Prérequis : 54, 55 ; clé Brevo dans le Vault (« brevo_api_key ») pour les rappels.
--  Heures en UTC (pg_cron) : 06:00 UTC = 08:00 à Paris l'été ; 03:00 UTC = 05:00 à Paris.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists pg_cron;

-- Rappels aux professeurs (une fois par an chacun ; refusés hors de leur fenêtre de dates)
select cron.schedule('rappel-purge-juin', '0 6 15 6 *', $$select public.rappel_purge(false, 'juin')$$);
select cron.schedule('rappel-purge-aout', '0 6 25 8 *', $$select public.rappel_purge(false, 'aout')$$);

-- Purge annuelle (refusée hors septembre, avant 2027 et deux fois la même année)
select cron.schedule('purge-annuelle', '0 3 1 9 *', $$select public.purge_annuelle(false)$$);

select jobname, schedule, active from cron.job order by jobid;

-- Pour tout arrêter :  select cron.unschedule('rappel-purge-juin'); select cron.unschedule('rappel-purge-aout'); select cron.unschedule('purge-annuelle');
