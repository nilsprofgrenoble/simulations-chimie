-- 90 : les paris dessinés comptent aussi au classement de la séance (26/12/2026).
--
-- Un point si TOUS les traits jugés sont réussis (choix de Nils). Les critères sont ceux du site (src/pariModele.js) : c'est
-- l'appareil du PROFESSEUR qui juge les courbes, puis le serveur garde le verdict. Un élève ne peut pas déclarer sa courbe réussie,
-- et une courbe renvoyée est jugée de nouveau. Les courbes à juger sont transmises sans identifiant, numéro ni heure ; elles ne
-- sont pas affichées en dessous de 3 courbes. Ajout pur : aucune donnée existante n'est modifiée.
--
-- Prérequis : 89. Peut être relancé sans risque. Retour en arrière : 90-classement-paris-retour.sql.

alter table public.direct_paris_traces add column if not exists juste boolean;

-- L'heure de réponse ne change que si la réponse change (et non quand le verdict est posé) ; une nouvelle courbe n'est plus jugée.
create or replace function public.direct_paris_traces_maj() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.t is distinct from old.t then new.maj := now(); new.juste := null; end if;
  return new;
end $$;

-- Professeur : les courbes pas encore jugées. Le premier appel inscrit le pari parmi les questions qui comptent.
create or replace function public.direct_pari_a_juger(p_pari uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.direct_paris;
begin
  select * into p from public.direct_paris where id = p_pari;
  if p.id is null or not coalesce(public.direct_prof_de_seance(p.seance_id), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  if p.cle not like '%-pari' then return '[]'::jsonb; end if;
  update public.direct_paris set corrige = '{}'::jsonb where id = p_pari and corrige is null;
  return coalesce((select jsonb_agg(x.t order by x.t::text) from (select distinct t from public.direct_paris_traces where pari_id = p_pari and juste is null) x), '[]'::jsonb);
end $$;
revoke all on function public.direct_pari_a_juger(uuid) from public, anon;
grant execute on function public.direct_pari_a_juger(uuid) to authenticated;

-- Professeur : le verdict, courbe par courbe (désignée par son tracé).
create or replace function public.direct_pari_juger(p_pari uuid, p_justes jsonb, p_faux jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.direct_paris;
begin
  select * into p from public.direct_paris where id = p_pari;
  if p.id is null or not coalesce(public.direct_prof_de_seance(p.seance_id), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  if p.cle not like '%-pari' then return; end if;
  if jsonb_typeof(p_justes) is distinct from 'array' or jsonb_typeof(p_faux) is distinct from 'array' then raise exception 'Verdict illisible.' using errcode = 'P0001'; end if;
  update public.direct_paris_traces set juste = true where pari_id = p_pari and t in (select value from jsonb_array_elements(p_justes));
  update public.direct_paris_traces set juste = false where pari_id = p_pari and t in (select value from jsonb_array_elements(p_faux));
end $$;
revoke all on function public.direct_pari_juger(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.direct_pari_juger(uuid, jsonb, jsonb) to authenticated;

-- Classement : comme au script 89, plus les paris réussis.
create or replace function public.direct_top5(s uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with activites as (
    select distinct on (cle) id, cle, corrige, cree_le from public.direct_paris where seance_id = s and corrige is not null order by cle, cree_le desc),
  nq as (select (select count(*) from public.direct_questions where seance_id = s and etat <> 'prete')::int + (select count(*) from activites)::int as n),
  gestes as (
    select t.user_id, t.invite_id, 1 as justes, greatest(0, extract(epoch from (t.maj - a.cree_le)))::real as temps
    from activites a join public.direct_paris_traces t on t.pari_id = a.id
    where case when a.cle like '%-pari' then coalesce(t.juste, false) else public.activite_juste(t.t, a.corrige) end),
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
