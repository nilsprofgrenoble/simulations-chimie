-- Relecture « légère » d'un document ouvert (traitement de texte, tableur, grapheur, compte rendu).
-- Un document ouvert est relu toutes les 2,5 s (modifications d'un camarade, retour du professeur). grapheur_lire renvoie chaque fois
-- tout le document, images comprises (souvent 70 à 170 ko) : le 17/12/2026, 7 élèves ont ainsi téléchargé environ 600 Mo en une heure,
-- alors que le document n'avait le plus souvent pas changé (réseau du lycée chargé, quota mensuel de Supabase entamé).
-- grapheur_lire_si_change renvoie la même chose que grapheur_lire, mais SANS le contenu (« etat ») quand la version n'a pas changé
-- depuis p_version : le site garde alors le contenu qu'il a déjà. Mêmes droits que grapheur_lire (c'est elle qui est appelée).
create or replace function public.grapheur_lire_si_change(p_id uuid, p_version integer)
 returns jsonb
 language sql stable set search_path to ''
as $$
  select case when x.r is null then null
              when coalesce((x.r->>'version')::integer, 0) > coalesce(p_version, 0) then x.r
              else (x.r - 'etat') || jsonb_build_object('inchange', true) end
  from (select public.grapheur_lire(p_id) as r) x
$$;
revoke all on function public.grapheur_lire_si_change(uuid, integer) from public, anon;
grant execute on function public.grapheur_lire_si_change(uuid, integer) to authenticated;
