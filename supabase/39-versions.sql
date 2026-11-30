-- 39 · Historique des versions d'une fenêtre partagée / copie de devoir.
-- Une sauvegarde de l'état précédent est conservée au plus toutes les 10 minutes (20 versions gardées par fenêtre, les plus anciennes sont effacées).
-- Restaurer garde d'abord l'état actuel (on peut donc revenir en arrière sur une restauration). Impossible tant que la copie est rendue.
create table if not exists public.grapheur_versions (
  id uuid primary key default gen_random_uuid(),
  espace uuid not null references public.grapheur_espaces(id) on delete cascade,
  etat jsonb not null,
  cree_le timestamptz not null default clock_timestamp(),
  auteur uuid
);
create index if not exists grapheur_versions_espace_idx on public.grapheur_versions (espace, cree_le desc);
alter table public.grapheur_versions enable row level security;   -- aucun accès direct : tout passe par les fonctions ci-dessous

create or replace function public.grapheur_ecrire(p_id uuid, p_version integer, p_etat jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_id for update;
  if g.id is null or not (g.proprietaire = auth.uid()
       or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())) then
    raise exception 'Fenêtre introuvable.' using errcode = 'P0001'; end if;
  if g.rendu_le is not null then raise exception 'Copie rendue : elle ne peut plus être modifiée (annulez le rendu pour la rouvrir).' using errcode = 'P0001'; end if;
  if g.version <> p_version then
    return jsonb_build_object('ok', false, 'version', g.version, 'etat', g.etat);
  end if;
  if g.etat is distinct from p_etat and not exists (select 1 from public.grapheur_versions v where v.espace = g.id and v.cree_le > clock_timestamp() - interval '10 minutes') then
    insert into public.grapheur_versions (espace, etat, auteur) values (g.id, g.etat, auth.uid());
    delete from public.grapheur_versions where id in (select id from public.grapheur_versions where espace = g.id order by cree_le desc offset 20);
  end if;
  update public.grapheur_espaces set etat = p_etat, version = g.version + 1, maj = now() where id = p_id;
  return jsonb_build_object('ok', true, 'version', g.version + 1);
end $$;

create or replace function public.grapheur_versions_liste(p_espace uuid) returns table (id uuid, cree_le timestamptz, taille integer, auteur text)
language sql stable security definer set search_path = '' as $$
  select v.id, v.cree_le, length(v.etat::text), e.identifiant
  from public.grapheur_versions v left join public.eleves e on e.user_id = v.auteur
  where v.espace = p_espace
    and exists (select 1 from public.grapheur_espaces g where g.id = p_espace and (g.proprietaire = auth.uid()
                or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = auth.uid())))
  order by v.cree_le desc;
$$;

create or replace function public.grapheur_version_restaurer(p_espace uuid, p_version uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces; v public.grapheur_versions;
begin
  select * into g from public.grapheur_espaces where id = p_espace for update;
  if g.id is null or not (g.proprietaire = auth.uid()
       or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())) then
    raise exception 'Fenêtre introuvable.' using errcode = 'P0001'; end if;
  if g.rendu_le is not null then raise exception 'Copie rendue : annulez le rendu avant de restaurer une version.' using errcode = 'P0001'; end if;
  select * into v from public.grapheur_versions where id = p_version and espace = g.id;
  if v.id is null then raise exception 'Version introuvable.' using errcode = 'P0001'; end if;
  insert into public.grapheur_versions (espace, etat, auteur) values (g.id, g.etat, auth.uid());
  delete from public.grapheur_versions where id in (select id from public.grapheur_versions where espace = g.id order by cree_le desc offset 20);
  update public.grapheur_espaces set etat = v.etat, version = g.version + 1, maj = now() where id = g.id;
  return g.version + 1;
end $$;

revoke all on function public.grapheur_ecrire(uuid, integer, jsonb), public.grapheur_versions_liste(uuid), public.grapheur_version_restaurer(uuid, uuid) from public, anon;
grant execute on function public.grapheur_ecrire(uuid, integer, jsonb), public.grapheur_versions_liste(uuid), public.grapheur_version_restaurer(uuid, uuid) to authenticated;
