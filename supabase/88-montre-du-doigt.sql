-- 88 : « Montre du doigt » pendant une séance de questions en direct (26/12/2026).
--
-- Le professeur affiche une question sur un schéma ; chaque élève touche un endroit du schéma sur son téléphone ; le professeur
-- projette les points de la classe SANS AUCUN NOM (carte de chaleur), puis montre la bonne zone, qui apparaît aussi chez les élèves.
-- Réutilise les tables et les fonctions du pari en direct (script 87) : une activité dont la clé finit par « -doigt » attend un point
-- [x, y] (fractions de la largeur et de la hauteur du schéma, entre 0 et 1) au lieu d'un tracé. Les garanties du script 87 restent :
-- aucun accès direct aux tables, ni identifiant ni heure, rien en dessous de 3 réponses, une seule activité en cours par séance.
-- Aucune donnée existante n'est modifiée ; les paris dessinés marchent comme avant.
--
-- Prérequis : 87. Peut être relancé sans risque. Retour en arrière : 88-montre-du-doigt-retour.sql.

alter table public.direct_paris drop constraint if exists direct_paris_cle_check;
alter table public.direct_paris add constraint direct_paris_cle_check check (cle ~ '^[a-z0-9-]{1,110}-(pari|doigt)$');

create or replace function public.doigt_valide(t jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case when t is null or jsonb_typeof(t) <> 'array' then false
              when jsonb_array_length(t) <> 2 or pg_column_size(t) > 200 then false
              when jsonb_typeof(t -> 0) <> 'number' or jsonb_typeof(t -> 1) <> 'number' then false
              else (t ->> 0)::numeric between 0 and 1 and (t ->> 1)::numeric between 0 and 1 end;
$$;
revoke all on function public.doigt_valide(jsonb) from public, anon, authenticated;

-- Identique au script 87, sauf la clé (« -pari » ou « -doigt »).
create or replace function public.direct_pari_lancer(p_seance uuid, p_cle text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare nouveau uuid;
begin
  if p_seance is null or not coalesce(public.direct_prof_de_seance(p_seance), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.direct_seances where id = p_seance and active) then raise exception 'La séance n''est pas ouverte.' using errcode = 'P0001'; end if;
  if p_cle is null or p_cle !~ '^[a-z0-9-]{1,110}-(pari|doigt)$' then raise exception 'Cette activité n''existe pas.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('direct_paris:' || p_seance::text));
  if (select count(*) from public.direct_paris where seance_id = p_seance) >= 40 then raise exception 'Trop d''activités dans cette séance (40 au maximum).' using errcode = 'P0001'; end if;
  update public.direct_paris set etat = 'clos' where seance_id = p_seance and etat <> 'clos';
  insert into public.direct_paris (seance_id, cle) values (p_seance, p_cle) returning id into nouveau;
  return nouveau;
end $$;

-- Identique au script 87, sauf la vérification de la réponse (tracé ou point, selon la clé).
create or replace function public.direct_pari_repondre(p_pari uuid, p_trace jsonb, p_jeton uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare s uuid; inv uuid; p public.direct_paris;
begin
  if p_jeton is not null then
    select i.id, i.seance_id into inv, s from public.direct_invites i where i.jeton = p_jeton;
  elsif public.est_eleve() then
    select d.id into s from public.direct_seances d join public.eleves e on e.classe_id = d.classe_id where e.user_id = auth.uid() and d.active;
  end if;
  select q.* into p from public.direct_paris q join public.direct_seances d on d.id = q.seance_id where q.id = p_pari and q.seance_id = s and d.active and q.etat = 'ouvert';
  if p.id is null then raise exception 'Cette activité n''est plus ouverte.' using errcode = 'P0001'; end if;
  if p.cle like '%-doigt' then
    if not public.doigt_valide(p_trace) then raise exception 'Réponse illisible, réessaie.' using errcode = 'P0001'; end if;
  elsif not public.pari_valide(p_trace) then raise exception 'Tracé incomplet.' using errcode = 'P0001'; end if;
  if inv is not null then
    insert into public.direct_paris_traces (pari_id, invite_id, t) values (p.id, inv, p_trace)
      on conflict (pari_id, invite_id) where invite_id is not null do update set t = excluded.t;
  else
    insert into public.direct_paris_traces (pari_id, user_id, t) values (p.id, auth.uid(), p_trace)
      on conflict (pari_id, user_id) where user_id is not null do update set t = excluded.t;
  end if;
end $$;

revoke all on function public.direct_pari_lancer(uuid, text) from public, anon;
grant execute on function public.direct_pari_lancer(uuid, text) to authenticated;
revoke all on function public.direct_pari_repondre(uuid, jsonb, uuid) from public;
grant execute on function public.direct_pari_repondre(uuid, jsonb, uuid) to anon, authenticated;
