-- 87 : le « pari dessiné » lancé pendant une séance de questions en direct (26/12/2026).
--
-- Le professeur choisit un pari dans sa séance ; les élèves connectés (compte, ou code de séance) dessinent sur leur téléphone ;
-- le professeur projette tous les tracés superposés SANS AUCUN NOM, puis montre la vraie courbe, qui apparaît aussi chez les élèves.
-- Ajout pur : deux nouvelles tables et cinq fonctions. Les questions, réponses, notes, bilans et classements ne sont pas touchés.
--
-- Garanties :
--   • aucun accès direct aux tables (ni élèves, ni professeurs) : tout passe par les fonctions ;
--   • le professeur ne reçoit ni identifiant, ni numéro, ni heure ; rien en dessous de 3 tracés (seulement leur nombre) ;
--   • un élève ne lit jamais les tracés des autres ; il n'envoie que dans la séance ACTIVE où il est, tant que le pari est ouvert ;
--   • les tracés sont effacés avec la séance, avec l'élève, ou avec l'élève sans compte (une heure après la séance).
--
-- Prérequis : 26, 51 et 86. Peut être relancé sans risque. Retour en arrière : 87-pari-direct-retour.sql.

create table if not exists public.direct_paris (
  id        uuid primary key default gen_random_uuid(),
  seance_id uuid not null references public.direct_seances (id) on delete cascade,
  cle       text not null check (cle ~ '^[a-z0-9-]{1,110}-pari$'),
  etat      text not null default 'ouvert' check (etat in ('ouvert', 'revele', 'clos')),
  cree_le   timestamptz not null default now()
);
create unique index if not exists direct_paris_un_en_cours on public.direct_paris (seance_id) where etat <> 'clos';
create index if not exists direct_paris_seance_idx on public.direct_paris (seance_id);

create table if not exists public.direct_paris_traces (
  pari_id   uuid not null references public.direct_paris (id) on delete cascade,
  user_id   uuid references public.eleves (user_id) on delete cascade,
  invite_id uuid references public.direct_invites (id) on delete cascade,
  t         jsonb not null,
  check (num_nonnulls(user_id, invite_id) = 1)
);
create unique index if not exists direct_paris_traces_eleve on public.direct_paris_traces (pari_id, user_id) where user_id is not null;
create unique index if not exists direct_paris_traces_invite on public.direct_paris_traces (pari_id, invite_id) where invite_id is not null;
create index if not exists direct_paris_traces_user_idx on public.direct_paris_traces (user_id);
create index if not exists direct_paris_traces_invite_idx on public.direct_paris_traces (invite_id);

alter table public.direct_paris enable row level security;
alter table public.direct_paris_traces enable row level security;
revoke all on public.direct_paris, public.direct_paris_traces from public, anon, authenticated;

-- ── Professeur ─────────────────────────────────────────────────────────────

create or replace function public.direct_pari_lancer(p_seance uuid, p_cle text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare nouveau uuid;
begin
  if p_seance is null or not coalesce(public.direct_prof_de_seance(p_seance), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.direct_seances where id = p_seance and active) then raise exception 'La séance n''est pas ouverte.' using errcode = 'P0001'; end if;
  if p_cle is null or p_cle !~ '^[a-z0-9-]{1,110}-pari$' then raise exception 'Ce parcours n''est pas un pari.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('direct_paris:' || p_seance::text));
  if (select count(*) from public.direct_paris where seance_id = p_seance) >= 40 then raise exception 'Trop de paris dans cette séance (40 au maximum).' using errcode = 'P0001'; end if;
  update public.direct_paris set etat = 'clos' where seance_id = p_seance and etat <> 'clos';
  insert into public.direct_paris (seance_id, cle) values (p_seance, p_cle) returning id into nouveau;
  return nouveau;
end $$;

create or replace function public.direct_pari_changer(p_pari uuid, p_etat text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.direct_paris;
begin
  select * into p from public.direct_paris where id = p_pari;
  if p.id is null or not coalesce(public.direct_prof_de_seance(p.seance_id), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  if p.etat = 'clos' or p_etat is null or p_etat not in ('ouvert', 'revele', 'clos') then return; end if;
  update public.direct_paris set etat = p_etat where id = p_pari;
end $$;

-- Le pari en cours de la séance et ses tracés, rangés d'après leur seul contenu.
create or replace function public.direct_pari_traces(p_seance uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.direct_paris; n integer; liste jsonb;
begin
  if p_seance is null or not coalesce(public.direct_prof_de_seance(p_seance), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  select * into p from public.direct_paris where seance_id = p_seance and etat <> 'clos';
  if p.id is null then return null; end if;
  select count(*), coalesce(jsonb_agg(t order by t::text), '[]'::jsonb) into n, liste from public.direct_paris_traces where pari_id = p.id;
  return jsonb_build_object('id', p.id, 'cle', p.cle, 'etat', p.etat, 'recus', n, 'traces', case when n >= 3 then liste else '[]'::jsonb end);
end $$;

-- ── Élèves (compte : p_jeton vide ; code de séance : jeton) ────────────────

create or replace function public.direct_pari_courant(p_jeton uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s uuid; inv uuid; p public.direct_paris; envoye boolean;
begin
  if p_jeton is not null then
    select i.id, i.seance_id into inv, s from public.direct_invites i where i.jeton = p_jeton;
  elsif public.est_eleve() then
    select d.id into s from public.direct_seances d join public.eleves e on e.classe_id = d.classe_id where e.user_id = auth.uid() and d.active;
  end if;
  if s is null then return null; end if;
  select q.* into p from public.direct_paris q join public.direct_seances d on d.id = q.seance_id where q.seance_id = s and q.etat <> 'clos' and d.active;
  if p.id is null then return null; end if;
  select exists (select 1 from public.direct_paris_traces x where x.pari_id = p.id
                 and (x.invite_id = inv or (inv is null and x.user_id = auth.uid()))) into envoye;
  return jsonb_build_object('id', p.id, 'cle', p.cle, 'etat', p.etat, 'envoye', envoye);
end $$;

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
  if p.id is null then raise exception 'Ce pari n''est plus ouvert.' using errcode = 'P0001'; end if;
  if not public.pari_valide(p_trace) then raise exception 'Tracé incomplet.' using errcode = 'P0001'; end if;
  if inv is not null then
    insert into public.direct_paris_traces (pari_id, invite_id, t) values (p.id, inv, p_trace)
      on conflict (pari_id, invite_id) where invite_id is not null do update set t = excluded.t;
  else
    insert into public.direct_paris_traces (pari_id, user_id, t) values (p.id, auth.uid(), p_trace)
      on conflict (pari_id, user_id) where user_id is not null do update set t = excluded.t;
  end if;
end $$;

revoke all on function public.direct_pari_lancer(uuid, text), public.direct_pari_changer(uuid, text), public.direct_pari_traces(uuid) from public, anon;
grant execute on function public.direct_pari_lancer(uuid, text), public.direct_pari_changer(uuid, text), public.direct_pari_traces(uuid) to authenticated;
revoke all on function public.direct_pari_courant(uuid), public.direct_pari_repondre(uuid, jsonb, uuid) from public;
grant execute on function public.direct_pari_courant(uuid), public.direct_pari_repondre(uuid, jsonb, uuid) to anon, authenticated;
