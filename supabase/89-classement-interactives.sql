-- 89 : les questions interactives (montrer du doigt, dessine l'invisible, TP raté) comptent au classement de la séance (26/12/2026).
--
-- Au lancement, l'appareil du PROFESSEUR envoie les zones justes de l'activité (« corrigé »). Le serveur les garde sans jamais les
-- montrer aux élèves et juge lui-même chaque réponse au moment du classement : un élève ne peut pas déclarer sa réponse juste.
-- Une bonne réponse vaut un point, comme une question de la banque ; à égalité, le temps le plus court l'emporte.
-- Les paris dessinés n'ont pas de corrigé : ils ne comptent pas. Ajout pur : aucune donnée existante n'est modifiée.
--
-- Prérequis : 51, 87 et 88. Peut être relancé sans risque. Retour en arrière : 89-classement-interactives-retour.sql.

alter table public.direct_paris add column if not exists corrige jsonb;
alter table public.direct_paris_traces add column if not exists maj timestamptz not null default now();

create or replace function public.direct_paris_traces_maj() returns trigger
language plpgsql set search_path = '' as $$ begin new.maj := now(); return new; end $$;
drop trigger if exists direct_paris_traces_maj on public.direct_paris_traces;
create trigger direct_paris_traces_maj before update on public.direct_paris_traces for each row execute function public.direct_paris_traces_maj();

-- Même règle que src/doigtModele.js (situer) : la première zone qui contient le point décide (zones justes d'abord) ;
-- sinon la zone la plus proche, à moins de c.m unités. c = { w, h, m, ok: [polygones], ko: [polygones] }, point en fractions (w, h).
create or replace function public.activite_juste(t jsonb, c jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  px float8; py float8; z jsonb; n integer; i integer; dans boolean; juste boolean;
  x1 float8; y1 float8; x2 float8; y2 float8; l float8; u float8; d float8; meilleur float8 := null; meilleur_juste boolean := false;
begin
  if c is null or t is null or jsonb_typeof(t) <> 'array' or jsonb_array_length(t) <> 2 then return false; end if;
  px := (t ->> 0)::float8 * (c ->> 'w')::float8; py := (t ->> 1)::float8 * (c ->> 'h')::float8;
  for z, juste in
    select a.v, a.ok from (
      select e.v, true as ok, 1 as g, e.o from jsonb_array_elements(c -> 'ok') with ordinality e(v, o)
      union all select e.v, false, 2, e.o from jsonb_array_elements(c -> 'ko') with ordinality e(v, o)) a order by a.g, a.o
  loop
    n := jsonb_array_length(z); dans := false; d := null;
    for i in 0 .. n - 1 loop
      x1 := (z -> i ->> 0)::float8; y1 := (z -> i ->> 1)::float8;
      x2 := (z -> ((i + 1) % n) ->> 0)::float8; y2 := (z -> ((i + 1) % n) ->> 1)::float8;
      if (y1 > py) <> (y2 > py) then
        if px < (x2 - x1) * (py - y1) / (y2 - y1) + x1 then dans := not dans; end if;
      end if;
      l := (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
      u := case when l = 0 then 0 else greatest(0, least(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l)) end;
      l := sqrt((px - x1 - u * (x2 - x1)) ^ 2 + (py - y1 - u * (y2 - y1)) ^ 2);
      if d is null or l < d then d := l; end if;
    end loop;
    if dans then return juste; end if;
    if meilleur is null or d < meilleur then meilleur := d; meilleur_juste := juste; end if;
  end loop;
  return coalesce(meilleur <= (c ->> 'm')::float8 and meilleur_juste, false);
end $$;
revoke all on function public.activite_juste(jsonb, jsonb) from public, anon, authenticated;

-- Professeur : le corrigé de l'activité lancée. Posé une seule fois.
create or replace function public.direct_pari_corriger(p_pari uuid, p_corrige jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.direct_paris;
begin
  select * into p from public.direct_paris where id = p_pari;
  if p.id is null or not coalesce(public.direct_prof_de_seance(p.seance_id), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  if p.cle not like '%-doigt' then return; end if;
  if p_corrige is null or pg_column_size(p_corrige) > 40000 or jsonb_typeof(p_corrige -> 'w') <> 'number' or jsonb_typeof(p_corrige -> 'h') <> 'number'
     or jsonb_typeof(p_corrige -> 'm') <> 'number' or jsonb_typeof(p_corrige -> 'ok') <> 'array' or jsonb_typeof(p_corrige -> 'ko') <> 'array' then
    raise exception 'Corrigé illisible.' using errcode = 'P0001';
  end if;
  update public.direct_paris set corrige = p_corrige where id = p_pari and corrige is null;
end $$;
revoke all on function public.direct_pari_corriger(uuid, jsonb) from public, anon;
grant execute on function public.direct_pari_corriger(uuid, jsonb) to authenticated;

-- Classement : comme au script 51, plus un point par activité réussie (la dernière fois qu'elle a été lancée dans la séance).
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
