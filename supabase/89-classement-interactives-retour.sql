-- Retour en arrière du script 89 : classement des seules questions de la banque, comme au script 51.
create or replace function public.direct_top5(s uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with nq as (select count(*)::int as n from public.direct_questions where seance_id = s and etat <> 'prete'),
  comptes as (
    select case when p.visible then p.adj end as adj, case when p.visible then p.nom end as nom, null::int as numero, b.nb_justes::int as nb_justes, b.temps_justes_s::real as temps, b.user_id::text as cle
    from public.direct_bilans b left join public.pseudos p on p.user_id = b.user_id
    where b.seance_id = s and b.nb_justes > 0),
  invites as (
    select null::smallint as adj, null::smallint as nom, i.numero::int as numero, a.justes as nb_justes, a.temps, i.id::text as cle
    from public.direct_invites i
    join (select r.invite_id, (count(*) filter (where public.direct_juste(q, r.valeur, r.choix)))::int as justes,
                 coalesce(sum(greatest(0, extract(epoch from (r.maj - coalesce(q.ouverte_le, r.maj))))) filter (where public.direct_juste(q, r.valeur, r.choix)), 0)::real as temps
          from public.direct_reponses_invites r join public.direct_questions q on q.id = r.question_id
          where q.seance_id = s and q.etat <> 'prete' group by r.invite_id) a on a.invite_id = i.id
    where i.seance_id = s and a.justes > 0),
  tous as (select * from comptes union all select * from invites)
  select coalesce((
    select jsonb_agg(jsonb_build_object('rang', t.rang, 'adj', t.adj, 'nom', t.nom, 'numero', t.numero, 'nb_justes', t.nb_justes, 'nb_questions', (select n from nq), 'temps', round(t.temps::numeric, 1)) order by t.rang)
    from (select row_number() over (order by nb_justes desc, temps asc, cle) as rang, * from tous order by nb_justes desc, temps asc, cle limit 5) t
  ), '[]'::jsonb);
$$;
revoke all on function public.direct_top5(uuid) from public, anon, authenticated;
drop function if exists public.direct_pari_corriger(uuid, jsonb);
drop function if exists public.activite_juste(jsonb, jsonb);
drop trigger if exists direct_paris_traces_maj on public.direct_paris_traces;
drop function if exists public.direct_paris_traces_maj();
alter table public.direct_paris_traces drop column if exists maj;
alter table public.direct_paris drop column if exists corrige;
