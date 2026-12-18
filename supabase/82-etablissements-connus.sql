-- Liste des établissements déjà indiqués sur les classes du site (18/12/2026).
-- Sert à PROPOSER, à la création d'une classe et dans le bandeau « Ouvrir le classement », les établissements déjà utilisés par des collègues
-- (un enseignant qui ne voit pas le sien l'ajoute en le tapant). Évite aussi les doublons d'orthographe (« Lycée » / « Lycee »).
-- Ne renvoie QUE des noms d'établissements (jamais une classe, un professeur ou un élève), triés du plus utilisé au moins utilisé, 100 au plus.
-- Réservée aux professeurs connectés. Lecture seule : rien n'est modifié.
create or replace function public.etablissements_connus()
 returns text[]
 language sql stable security definer set search_path to ''
as $$
  select coalesce(array_agg(e order by n desc, e), '{}'::text[])
  from (
    select btrim(etablissement) as e, count(*) as n
    from public.classes
    where etablissement is not null and char_length(btrim(etablissement)) >= 2
      and public.est_prof()
    group by btrim(etablissement)
    order by n desc, btrim(etablissement)
    limit 100
  ) t
$$;
revoke all on function public.etablissements_connus() from public, anon;
grant execute on function public.etablissements_connus() to authenticated;
