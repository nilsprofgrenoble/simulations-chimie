-- 70 : titres du direct (laurier, lièvre, tortue), victoires et séances de direct d'un élève, engagement d'une classe.
-- Aucune table nouvelle, aucune donnée de plus : tout est CALCULÉ à partir des réponses et des bilans déjà enregistrés.
-- Retour en arrière : supabase/70-titres-direct-engagement-retour.sql. Test : supabase/tests/70-titres-direct-engagement-test.sql.
--
-- Règles des titres (une séance de direct avec classe, 5 questions posées au moins ; élèves AVEC compte seulement) :
--   · « participant » : a répondu à au moins la moitié des questions posées.
--   · laurier  : le plus de bonnes réponses (à égalité, le temps cumulé des bonnes réponses le plus court) ; il faut au moins
--                2 participants et au moins la moitié de bonnes réponses.
--   · lièvre   : parmi les participants avec au moins 70 % de bonnes réponses (hors laurier), celui dont le temps de réponse
--                MÉDIAN est le plus court. Il faut au moins 4 participants.
--   · tortue   : parmi les participants de la moitié la plus lente (temps médian au moins égal à la médiane des participants)
--                avec au moins 70 % de bonnes réponses (hors laurier et lièvre), celui qui a le plus de bonnes réponses.
-- Un titre est porté jusqu'au prochain direct de la classe qui en donne. Il n'est montré que si l'élève a choisi de montrer son pseudo
-- dans sa classe (même consentement que le classement de classe).

-- ── 1. Les titres d'une séance (interne) ─────────────────────────────────────
create or replace function public.direct_titres_seance(s uuid) returns table (uid uuid, titre text)
language sql stable security definer set search_path = '' as $$
  with se as (select d.classe_id as cl from public.direct_seances d where d.id = s and d.classe_id is not null),
  nq as (select count(*)::int as n from public.direct_questions q where q.seance_id = s and q.etat <> 'prete'),
  r as (select x.user_id, x.juste, x.delai from se, public.direct_resultats(s, se.cl) x),
  p as (
    select r.user_id as pid, count(*)::int as rep, (count(*) filter (where r.juste))::int as justes,
           coalesce(sum(r.delai) filter (where r.juste), 0)::double precision as tj,
           (percentile_cont(0.5) within group (order by r.delai))::double precision as med
    from r group by r.user_id having count(*) * 2 >= (select n from nq)
  ),
  np as (select count(*)::int as n from p),
  lau as (
    select p.pid from p
    where (select n from nq) >= 5 and (select n from np) >= 2 and p.justes * 2 >= (select n from nq)
    order by p.justes desc, p.tj, p.pid limit 1
  ),
  lie as (
    select p.pid from p
    where (select n from nq) >= 5 and (select n from np) >= 4 and p.justes * 10 >= (select n from nq) * 7
      and p.pid not in (select pid from lau)
    order by p.med, p.pid limit 1
  ),
  tor as (
    select p.pid from p
    where (select n from nq) >= 5 and (select n from np) >= 4 and p.justes * 10 >= (select n from nq) * 7
      and p.med >= (select percentile_cont(0.5) within group (order by p2.med) from p p2)
      and p.pid not in (select pid from lau) and p.pid not in (select pid from lie)
    order by p.justes desc, p.med desc, p.pid limit 1
  )
  select pid, 'laurier'::text from lau
  union all select pid, 'lievre'::text from lie
  union all select pid, 'tortue'::text from tor;
$$;
revoke all on function public.direct_titres_seance(uuid) from public, anon, authenticated;

-- ── 2. Les titres portés dans une classe (élève de la classe ou son professeur) ─────────────────
create or replace function public.titres_classe(c uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_s uuid; v_le timestamptz; res jsonb;
begin
  if c is null or not (coalesce(c = public.ma_classe(), false) or coalesce(public.prof_de_classe(c), false)) then
    raise exception 'Accès refusé.' using errcode = '42501';
  end if;
  select t.id, t.fin into v_s, v_le
  from (select d.id, coalesce(d.terminee_le, d.cree_le) as fin from public.direct_seances d
        where d.classe_id = c and not d.active order by coalesce(d.terminee_le, d.cree_le) desc limit 8) t
  where exists (select 1 from public.direct_titres_seance(t.id) x where x.titre = 'laurier')
  order by t.fin desc limit 1;
  if v_s is null then return jsonb_build_object('seance', null, 'titres', '[]'::jsonb); end if;
  select jsonb_build_object('seance', v_s, 'le', v_le,
           'titres', coalesce(jsonb_agg(jsonb_build_object('adj', p.adj, 'nom', p.nom, 'titre', x.titre) order by x.titre) filter (where p.user_id is not null), '[]'::jsonb))
    into res
  from public.direct_titres_seance(v_s) x
  left join public.pseudos p on p.user_id = x.uid and p.classe_id = c and p.visible and not p.exclu;
  return res;
end $$;
revoke all on function public.titres_classe(uuid) from public, anon;
grant execute on function public.titres_classe(uuid) to authenticated;

-- ── 3. Ce que le direct a donné à l'élève connecté (pour ses badges) ───────────────────────────
create or replace function public.mes_stats_direct() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); res jsonb;
begin
  if u is null then raise exception 'Accès refusé.' using errcode = '42501'; end if;
  select jsonb_build_object(
           'seances',    count(*) filter (where b.nb_questions >= 5 and b.nb_repondues * 2 >= b.nb_questions),
           'sans_faute', count(*) filter (where b.nb_questions >= 5 and b.nb_justes = b.nb_questions),
           'victoires',  count(*) filter (where b.nb_questions >= 5 and exists (select 1 from public.direct_titres_seance(b.seance_id) x where x.uid = u and x.titre = 'laurier')))
    into res
  from public.direct_bilans b where b.user_id = u;
  return coalesce(res, jsonb_build_object('seances', 0, 'sans_faute', 0, 'victoires', 0));
end $$;
revoke all on function public.mes_stats_direct() from public, anon;
grant execute on function public.mes_stats_direct() to authenticated;

-- ── 4. Engagement d'une classe, pour le message du professeur ────────────────────────────────
-- « engagé » : au moins 6 étoiles (mêmes règles que le classement : réussites valides, une étoile par exercice au mieux, 50 par jour au plus).
-- « sans pseudo » : pas de pseudo ; « pseudo caché » : pseudo choisi mais pas montré dans la classe ; « visibles » : montrés.
create or replace function public.engagement_classe(c uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare res jsonb;
begin
  if c is null or not coalesce(public.prof_de_classe(c), false) then
    raise exception 'Accès refusé.' using errcode = '42501';
  end if;
  with el as (select e.user_id from public.eleves e where e.classe_id = c),
  seance as (
    select a.user_id, a.cle, a.maj, a.reussi,
           case when not a.reussi then 0
                when a.corrections_vues > 0 then 1
                when a.essais <= 1 then 3
                when a.essais = 2 then 2
                else 1 end as et
    from public.activites a
    join el on el.user_id = a.user_id
    join public.cles_valides v on v.cle = a.cle
    where public.a_verifier(a) is null
  ), parcle as (
    select user_id, cle, max(et) as et, max(maj) filter (where reussi) as dernier from seance group by user_id, cle
  ), retenu as (
    select user_id, et,
           row_number() over (partition by user_id, (dernier at time zone 'Europe/Paris')::date order by et desc, cle) as rn
    from parcle where et > 0
  ), tot as (
    select user_id, sum(et)::int as et from retenu where rn <= 50 group by user_id
  )
  select jsonb_build_object(
           'nb_eleves',    (select count(*) from el),
           'actifs',       count(*),
           'engages',      count(*) filter (where t.et >= 6),
           'forts',        count(*) filter (where t.et >= 30),
           'sans_pseudo',  count(*) filter (where t.et >= 6 and p.user_id is null),
           'pseudo_cache', count(*) filter (where t.et >= 6 and p.user_id is not null and not p.visible),
           'visibles',     count(*) filter (where t.et >= 6 and p.visible and not p.exclu),
           'etoiles_max',  coalesce(max(t.et), 0))
    into res
  from tot t left join public.pseudos p on p.user_id = t.user_id and p.classe_id = c;
  return res;
end $$;
revoke all on function public.engagement_classe(uuid) from public, anon;
grant execute on function public.engagement_classe(uuid) to authenticated;
