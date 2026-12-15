-- 69 : « Questions en direct » : savoir quels élèves AVEC compte sont réellement connectés à la séance (15/12/2026).
--
-- Problème : le total « n / N ont répondu » comptait toute la classe, même quand les élèves rejoignaient avec le code (sans compte)
-- et que personne ne se connectait avec son identifiant.
-- Solution : l'écran de l'élève connecté signale sa présence toutes les 10 s pendant une séance (une ligne par élève et par séance,
-- heure de dernier signe seulement, aucune autre donnée). L'enseignant ne lit que les élèves vus dans les 30 dernières secondes.
-- Rien n'est modifié dans les fonctions existantes. Retour en arrière : 69-direct-presence-retour.sql.

create table if not exists public.direct_presence (
  seance_id uuid not null references public.direct_seances (id) on delete cascade,
  user_id   uuid not null,
  vu        timestamptz not null default now(),
  primary key (seance_id, user_id)
);
alter table public.direct_presence enable row level security;      -- aucune règle : personne n'y accède directement, seulement par les deux fonctions ci-dessous
revoke all on public.direct_presence from public, anon, authenticated;

-- Élève avec compte : « je suis là » (séance active de sa classe). Écrit au plus toutes les 8 s ; efface au passage les signes de plus d'un jour.
create or replace function public.direct_presence_ping() returns void
language plpgsql volatile security definer set search_path = '' as $$
declare cl uuid; sid uuid;
begin
  if not public.est_eleve() then return; end if;
  select classe_id into cl from public.eleves where user_id = auth.uid();
  select id into sid from public.direct_seances where classe_id = cl and active and not coalesce(preparee, false);
  if sid is null then return; end if;
  insert into public.direct_presence (seance_id, user_id, vu) values (sid, auth.uid(), now())
    on conflict (seance_id, user_id) do update set vu = excluded.vu where public.direct_presence.vu < now() - interval '8 seconds';
  delete from public.direct_presence where vu < now() - interval '1 day';
end $$;
revoke all on function public.direct_presence_ping() from public, anon;
grant execute on function public.direct_presence_ping() to authenticated;

-- Enseignant : élèves vus dans les 30 dernières secondes (identifiants seulement)
create or replace function public.direct_presents(p_seance uuid) returns uuid[]
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.direct_prof_de_seance(p_seance) then return '{}'::uuid[]; end if;
  return coalesce((select array_agg(user_id) from public.direct_presence where seance_id = p_seance and vu > now() - interval '30 seconds'), '{}'::uuid[]);
end $$;
revoke all on function public.direct_presents(uuid) from public, anon;
grant execute on function public.direct_presents(uuid) to authenticated;
