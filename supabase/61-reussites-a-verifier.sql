-- ════════════════════════════════════════════════════════════════════════════
--  RÉUSSITES « À VÉRIFIER » (suite de l'audit global, décembre 2026)
--  Rien n'est jamais refusé à l'élève : il voit ses réussites et ses étoiles comme avant.
--  Mais une réussite invraisemblable est marquée « à vérifier » :
--   • elle ne compte plus dans le classement public ni dans le classement de classe ;
--   • le professeur la voit dans son suivi, avec la raison en clair.
--
--  Trois contrôles, choisis parce qu'ils n'auraient touché AUCUN des 311 vrais résultats enregistrés
--  du 14 octobre au 4 décembre 2026 (alors qu'une durée minimale de 10 s en aurait touché 40, chez 7 élèves honnêtes) :
--   1. défi réussi sans aucun temps passé sur la simulation dans les 2 heures autour ;
--   2. exercice enregistré « déjà réussi » dès sa création (un vrai élève crée toujours la ligne avant de réussir) ;
--   3. plus de 10 réussites en 1 minute, ou plus de 60 en 10 minutes (record honnête : 7 et 35).
--  Les contrôles sont faits à la lecture (classement, suivi), jamais à l'enregistrement : ils ne peuvent pas
--  empêcher un résultat de s'enregistrer.
--
--  En plus, un verrou discret : le nombre d'essais, de corrections vues et le temps passé ne peuvent plus
--  redescendre sur une ligne, et une réussite ne peut plus être effacée (un vrai navigateur ne fait que les augmenter).
--  Sans risque, peut être relancé.
-- ════════════════════════════════════════════════════════════════════════════

-- Deux renseignements fixés par la base, jamais par le navigateur (aucun droit d'écriture pour les comptes)
alter table public.activites add column if not exists cree_reussi boolean not null default false;   -- ligne créée déjà « réussie »
alter table public.activites add column if not exists reussi_le timestamptz;                          -- heure (serveur) de la réussite

create or replace function public.activites_controle()
returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    new.debut := now();
    new.maj   := now();
    new.cree_reussi := coalesce(new.reussi, false);
    new.reussi_le   := case when coalesce(new.reussi, false) then now() end;
    select count(*) into n from public.activites where user_id = new.user_id and debut > now() - interval '1 day';
    if n >= 1000 then
      raise exception 'Trop d''enregistrements aujourd''hui pour ce compte.' using errcode = 'P0001';
    end if;
    select count(*) into n from public.activites where user_id = new.user_id;
    if n >= 20000 then
      raise exception 'Nombre maximal d''enregistrements atteint pour ce compte.' using errcode = 'P0001';
    end if;
  else
    new.id      := old.id;
    new.user_id := old.user_id;
    new.cle     := old.cle;
    new.debut   := old.debut;
    new.maj     := now();
    new.cree_reussi := old.cree_reussi;
    -- verrou : ces valeurs ne font que monter
    new.essais           := greatest(coalesce(new.essais, 0), coalesce(old.essais, 0));
    new.corrections_vues := greatest(coalesce(new.corrections_vues, 0), coalesce(old.corrections_vues, 0));
    new.duree_s          := greatest(coalesce(new.duree_s, 0), coalesce(old.duree_s, 0));
    new.reussi           := coalesce(new.reussi, false) or coalesce(old.reussi, false);
    new.reussi_le        := coalesce(old.reussi_le, case when new.reussi then now() end);
  end if;
  return new;
end $$;
revoke all on function public.activites_controle() from public, anon, authenticated;

create index if not exists activites_user_reussi_idx on public.activites (user_id) where reussi;

-- Raison pour laquelle une réussite est « à vérifier » (null = rien à signaler).
-- Lisible comme une colonne : activites?select=cle,reussi,a_verifier
-- Droits de l'appelant (security invoker) : un professeur ne voit que ce que la base lui laisse déjà voir.
create or replace function public.a_verifier(a public.activites)
returns text language sql stable set search_path = '' as $$
  select case
    when not coalesce(a.reussi, false) or a.cle like 'sim:%' then null
    when a.cle ~ '^[0-9]{1,3}:defi\.' and not exists (
           select 1 from public.activites b
           where b.user_id = a.user_id
             and b.cle like 'sim:' || split_part(a.cle, ':', 1) || ':%'
             and b.debut < coalesce(a.reussi_le, a.maj) + interval '2 hours'
             and b.maj   > a.debut - interval '2 hours')
      then 'défi réussi sans aucun temps passé sur la simulation'
    when a.cle !~ '^[0-9]{1,3}:defi\.' and a.cree_reussi
      then 'exercice enregistré déjà réussi, sans essai préalable'
    when (select count(*) from public.activites b
           where b.user_id = a.user_id and b.reussi and b.cle not like 'sim:%'
             and coalesce(b.reussi_le, b.maj) between coalesce(a.reussi_le, a.maj) - interval '1 minute' and coalesce(a.reussi_le, a.maj)) > 10
      or (select count(*) from public.activites b
           where b.user_id = a.user_id and b.reussi and b.cle not like 'sim:%'
             and coalesce(b.reussi_le, b.maj) between coalesce(a.reussi_le, a.maj) - interval '10 minutes' and coalesce(a.reussi_le, a.maj)) > 60
      then 'trop de réussites en très peu de temps'
  end
$$;
revoke all on function public.a_verifier(public.activites) from public, anon;
grant execute on function public.a_verifier(public.activites) to authenticated, service_role;

-- Classement public : les réussites « à vérifier » ne comptent plus
create or replace function public.classement_calcul()
 returns jsonb language sql stable security definer set search_path to '' as $function$
  with debut as (
    select date_trunc('week', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris' as lundi
  ), part as (
    select ps.user_id, ps.adj, ps.nom, btrim(c.etablissement) as etab, c.nom as classe
    from public.pseudos ps
    join public.classes c on c.id = ps.classe_id
    where ps.classement and not ps.exclu and c.site in ('paillasse', 'deux') and c.etablissement is not null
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
    where public.a_verifier(a) is null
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
            from public.activites a join part p on p.user_id = a.user_id
            where public.a_verifier(a) is null) t group by t.user_id
    union all
    select 'laser', j.user_id, sum(j.etoiles)::int from public.jeux_scores j join part p on p.user_id = j.user_id where j.jeu = 'laser' group by j.user_id
    union all
    select 'urgence', j.user_id, sum(j.secondes)::int from public.jeux_scores j join part p on p.user_id = j.user_id where j.jeu = 'urgence' group by j.user_id
  ), rangs as (
    select l.code, l.score, p.adj, p.nom, p.etab, p.classe,
           rank() over (partition by l.code order by l.score desc) as rang,
           row_number() over (partition by l.code order by l.score desc, p.adj, p.nom) as ordre
    from lames l join part p on p.user_id = l.user_id
    where l.score > 0
  ), liste as (
    select code,
           jsonb_agg(jsonb_build_object('rang', rang, 'adj', adj, 'nom', nom, 'etab', etab, 'classe', classe, 'score', score) order by ordre) as lignes
    from rangs where ordre <= 30 group by code
  )
  select jsonb_build_object(
    'lundi', (select lundi from debut),
    'lames', jsonb_build_object(
      'etoiles',    coalesce((select lignes from liste where code = 'etoiles'),    '[]'::jsonb),
      'semaine',    coalesce((select lignes from liste where code = 'semaine'),    '[]'::jsonb),
      'defis',      coalesce((select lignes from liste where code = 'defis'),      '[]'::jsonb),
      'regularite', coalesce((select lignes from liste where code = 'regularite'), '[]'::jsonb),
      'laser',      coalesce((select lignes from liste where code = 'laser'),      '[]'::jsonb),
      'urgence',    coalesce((select lignes from liste where code = 'urgence'),    '[]'::jsonb)));
$function$;

-- Classement de classe : même règle
create or replace function public.classement_classe(c uuid)
 returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare
  ouvert   boolean;
  resultat jsonb;
begin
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
    where public.a_verifier(a) is null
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
            from public.activites a join part p on p.user_id = a.user_id
            where public.a_verifier(a) is null) t group by t.user_id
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
end $function$;

-- Le classement public est recalculé tout de suite
delete from public.classement_cache where id = 1;

-- Vérification : 0 réussite « à vérifier » attendue sur les données de décembre 2026
select count(*) filter (where public.a_verifier(a) is not null) as a_verifier, count(*) filter (where a.reussi) as reussites
from public.activites a;
