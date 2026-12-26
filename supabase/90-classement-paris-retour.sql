-- Retour en arrière du script 90 : les paris ne comptent plus (classement du script 89).
create or replace function public.direct_top5(s uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with activites as (
    select distinct on (cle) id, cle, corrige, cree_le from public.direct_paris where seance_id = s and corrige is not null order by cle, cree_le desc),
  nq as (select (select count(*) from public.direct_questions where seance_id = s and etat <> 'prete')::int + (select count(*) from activites)::int as n),
  gestes as (
    select t.user_id, t.invite_id, 1 as justes, greatest(0, extract(epoch from (t.maj - a.cree_le)))::real as temps
    from activites a join public.direct_paris_traces t on t.pari_id = a.id
    where public.activite_juste(t.t, a.corrige)),
  points_comptes as (
    select b.user_id, b.nb_justes::int as justes, b.temps_justes_s::real as temps from public.direct_bilans b where b.seance_id = s
    union all select g.user_id, g.justes, g.temps from gestes g where g.user_id is not null),
  points_invites as (
    select r.invite_id, 1 as justes, greatest(0, extract(epoch from (r.maj - coalesce(q.ouverte_le, r.maj))))::real as temps
    from public.direct_reponses_invites r join public.direct_questions q on q.id = r.question_id
    where q.seance_id = s and q.etat <> 'prete' and public.direct_juste(q, r.valeur, r.choix)
    union all select g.invite_id, g.justes, g.temps from gestes g where g.invite_id is not null),
  comptes as (
    select case when p.visible then p.adj end as adj, case when p.visible then p.nom end as nom, null::int as numero, a.justes as nb_justes, a.temps, a.user_id::text as cle
    from (select user_id, sum(justes)::int as justes, sum(temps)::real as temps from points_comptes group by user_id) a
    left join public.pseudos p on p.user_id = a.user_id
    where a.justes > 0),
  invites as (
    select null::smallint as adj, null::smallint as nom, i.numero::int as numero, a.justes as nb_justes, a.temps, i.id::text as cle
    from public.direct_invites i
    join (select invite_id, sum(justes)::int as justes, sum(temps)::real as temps from points_invites group by invite_id) a on a.invite_id = i.id
    where i.seance_id = s and a.justes > 0),
  tous as (select * from comptes union all select * from invites)
  select coalesce((
    select jsonb_agg(jsonb_build_object('rang', t.rang, 'adj', t.adj, 'nom', t.nom, 'numero', t.numero, 'nb_justes', t.nb_justes, 'nb_questions', (select n from nq), 'temps', round(t.temps::numeric, 1)) order by t.rang)
    from (select row_number() over (order by nb_justes desc, temps asc, cle) as rang, * from tous order by nb_justes desc, temps asc, cle limit 5) t
  ), '[]'::jsonb);
$$;
revoke all on function public.direct_top5(uuid) from public, anon, authenticated;

create or replace function public.direct_paris_traces_maj() returns trigger
language plpgsql set search_path = '' as $$ begin new.maj := now(); return new; end $$;
drop function if exists public.direct_pari_a_juger(uuid);
drop function if exists public.direct_pari_juger(uuid, jsonb, jsonb);
update public.direct_paris set corrige = null where cle like '%-pari';
alter table public.direct_paris_traces drop column if exists juste;
