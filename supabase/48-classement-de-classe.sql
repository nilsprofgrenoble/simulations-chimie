-- ════════════════════════════════════════════════════════════════════════════
--  CLASSEMENT DE CLASSE (étape 48) : un classement visible UNIQUEMENT par les élèves de la classe (et son professeur),
--  sans établissement à indiquer, ouvert par défaut. Sans risque, peut être relancé.
--
--  Pourquoi : le classement public exige que le professeur indique l'établissement, puis que chaque élève ait un pseudo et
--  coche la case. Résultat au 01/12/2026 : 5 élèves sur 228. Un classement de classe n'a besoin d'aucun réglage du professeur.
--
--  Principes :
--   • même calcul que le classement public (étoiles, cette semaine, défis, régularité, jeux), mêmes plafonds anti-triche
--     (seuls les exercices de « cles_valides », 50 par élève et par jour) ;
--   • n'apparaissent que les élèves qui ont choisi un pseudo ET coché « Montrer mon pseudo dans ma classe » (colonne
--     « visible », éteinte par défaut), et qui n'ont pas été retirés par leur professeur (« exclu ») ;
--   • réservé aux élèves de la classe et à ses professeurs (aucun visiteur, aucune autre classe) ;
--   • ouvert par défaut, le professeur peut le fermer classe par classe (colonne « classement_classe »).
--  Prérequis : 05 (pseudos), 13 et 14 (classement, exclu, cles_valides), 24 (jeux_scores) déjà exécutés.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.classes add column if not exists classement_classe boolean not null default true;
grant update (classement_classe) on public.classes to authenticated;      -- la règle « classes_renommage » limite au professeur de la classe

create or replace function public.classement_classe(c uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ouvert   boolean;
  resultat jsonb;
begin
  -- coalesce : pour un professeur, ma_classe() vaut NULL ; sans cela « NULL ou faux » donnerait NULL et l'accès serait accordé
  if c is null or not (coalesce(c = public.ma_classe(), false) or coalesce(public.prof_de_classe(c), false)) then
    raise exception 'Accès refusé.' using errcode = '42501';
  end if;
  select cl.classement_classe into ouvert from public.classes cl where cl.id = c;
  if not coalesce(ouvert, false) then
    return jsonb_build_object('actif', false);
  end if;

  with debut as (
    select date_trunc('week', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris' as lundi
  ), part as (
    select ps.user_id, ps.adj, ps.nom
    from public.pseudos ps
    where ps.classe_id = c and ps.visible and not ps.exclu
  ), seance as (
    select a.user_id, a.cle, a.maj, a.reussi,
           case when not a.reussi then 0
                when a.corrections_vues > 0 then 1
                when a.essais <= 1 then 3
                when a.essais = 2 then 2
                else 1 end as et
    from public.activites a
    join part p on p.user_id = a.user_id
    join public.cles_valides v on v.cle = a.cle
  ), parcle as (
    select user_id, cle, max(et) as et, max(maj) filter (where reussi) as dernier
    from seance group by user_id, cle
  ), retenu as (
    select user_id, cle, et, dernier,
           row_number() over (partition by user_id, (dernier at time zone 'Europe/Paris')::date order by et desc, cle) as rn
    from parcle where et > 0
  ), lames as (
    select 'etoiles'::text as code, user_id, sum(et)::int as score from retenu where rn <= 50 group by user_id
    union all
    select 'semaine', r.user_id, count(*)::int from retenu r, debut d where r.rn <= 50 and r.dernier >= d.lundi group by r.user_id
    union all
    select 'defis', user_id, count(*)::int from retenu where rn <= 50 and cle ~ '^[0-9]{1,3}:defi\.' group by user_id
    union all
    select 'regularite', t.user_id, count(distinct date_trunc('week', t.moment at time zone 'Europe/Paris'))::int
      from (select a.user_id, unnest(array[a.debut, a.maj]) as moment
            from public.activites a join part p on p.user_id = a.user_id) t group by t.user_id
    union all
    select 'laser', j.user_id, sum(j.etoiles)::int from public.jeux_scores j join part p on p.user_id = j.user_id where j.jeu = 'laser' group by j.user_id
    union all
    select 'urgence', j.user_id, sum(j.secondes)::int from public.jeux_scores j join part p on p.user_id = j.user_id where j.jeu = 'urgence' group by j.user_id
  ), rangs as (
    select l.code, l.score, p.adj, p.nom,
           rank() over (partition by l.code order by l.score desc) as rang,
           row_number() over (partition by l.code order by l.score desc, p.adj, p.nom) as ordre
    from lames l join part p on p.user_id = l.user_id
    where l.score > 0
  ), liste as (
    select code,
           jsonb_agg(jsonb_build_object('rang', rang, 'adj', adj, 'nom', nom, 'score', score) order by ordre) as lignes
    from rangs where ordre <= 40 group by code
  )
  select jsonb_build_object(
    'actif', true,
    'lundi', (select lundi from debut),
    'lames', jsonb_build_object(
      'etoiles',    coalesce((select lignes from liste where code = 'etoiles'),    '[]'::jsonb),
      'semaine',    coalesce((select lignes from liste where code = 'semaine'),    '[]'::jsonb),
      'defis',      coalesce((select lignes from liste where code = 'defis'),      '[]'::jsonb),
      'regularite', coalesce((select lignes from liste where code = 'regularite'), '[]'::jsonb),
      'laser',      coalesce((select lignes from liste where code = 'laser'),      '[]'::jsonb),
      'urgence',    coalesce((select lignes from liste where code = 'urgence'),    '[]'::jsonb)))
  into resultat;
  return resultat;
end $$;

revoke all on function public.classement_classe(uuid) from public, anon;
grant execute on function public.classement_classe(uuid) to authenticated;

-- Vérification : doit afficher « classement_classe » (colonne) puis « classement_classe » (fonction)
select column_name as verification from information_schema.columns where table_schema = 'public' and table_name = 'classes' and column_name = 'classement_classe'
union all select proname from pg_proc where proname = 'classement_classe' and pronamespace = 'public'::regnamespace;
