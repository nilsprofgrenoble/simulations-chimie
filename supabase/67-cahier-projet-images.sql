-- 67 : cahier de projet, images des séances (photos de montage, de résultats…) et auteur de la dernière modification d'une séance.
--  • Table projet_images : jusqu'à 4 images JPEG par séance (réduites par le navigateur, 160 ko au plus chacune), avec une légende.
--    Les images ne passent PAS par l'enregistrement du texte de la séance : ajouter une photo ne peut pas entrer en conflit avec un camarade qui écrit.
--  • projet_cahier : chaque séance indique en plus le nombre d'images (nb_images) et le pseudo du dernier élève qui l'a modifiée (par).
--  Mêmes principes que le script 66 : RLS sans règle, accès uniquement par des fonctions SECURITY DEFINER.
create table if not exists public.projet_images (
  id      uuid primary key default gen_random_uuid(),
  groupe  uuid not null references public.projet_groupes (id) on delete cascade,
  n       smallint not null check (n between 1 and 30),
  image   text not null check (char_length(image) <= 160000 and image ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'),
  legende text not null default '' check (char_length(legende) <= 200),
  auteur  uuid,
  cree_le timestamptz not null default now()
);
create index if not exists projet_images_groupe_idx on public.projet_images (groupe, n, cree_le);
alter table public.projet_images enable row level security;
revoke all on public.projet_images from anon, authenticated;
grant all on public.projet_images to service_role;

-- Ajouter une image à une séance (membres seulement)
create or replace function public.projet_image_ajouter(p_groupe uuid, p_n smallint, p_image text, p_legende text default '') returns uuid
 language plpgsql volatile security definer set search_path = '' as $$
declare nb smallint; i uuid;
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  select nb_seances into nb from public.projet_groupes where id = p_groupe;
  if p_n < 1 or p_n > nb then raise exception 'Séance inconnue.' using errcode = 'P0001'; end if;
  if p_image is null or p_image !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then raise exception 'Image non reconnue : choisissez une photo.' using errcode = 'P0001'; end if;
  if char_length(p_image) > 160000 then raise exception 'Cette image est trop lourde.' using errcode = 'P0001'; end if;
  if (select count(*) from public.projet_images where groupe = p_groupe and n = p_n) >= 4 then raise exception 'Une séance accepte 4 images au plus : supprimez-en une d’abord.' using errcode = 'P0001'; end if;
  if (select count(*) from public.projet_images where groupe = p_groupe) >= 80 then raise exception 'Ce groupe a déjà 80 images.' using errcode = 'P0001'; end if;
  insert into public.projet_images (groupe, n, image, legende, auteur) values (p_groupe, p_n, p_image, left(btrim(coalesce(p_legende, '')), 200), auth.uid()) returning id into i;
  return i;
end $$;

create or replace function public.projet_image_legende(p_id uuid, p_legende text) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare g uuid;
begin
  select groupe into g from public.projet_images where id = p_id;
  if g is null or not public.projet_membre(g) then raise exception 'Image introuvable.' using errcode = 'P0001'; end if;
  update public.projet_images set legende = left(btrim(coalesce(p_legende, '')), 200) where id = p_id;
end $$;

create or replace function public.projet_image_supprimer(p_id uuid) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare g uuid;
begin
  select groupe into g from public.projet_images where id = p_id;
  if g is null or not (public.projet_membre(g) or public.projet_prof(g)) then raise exception 'Image introuvable.' using errcode = 'P0001'; end if;
  delete from public.projet_images where id = p_id;
end $$;

-- Images d'une séance (p_n) ou de tout le cahier (p_n nul) : membre du groupe ou professeur de la classe
create or replace function public.projet_images(p_groupe uuid, p_n smallint default null) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.projet_membre(p_groupe) or public.projet_prof(p_groupe)) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'n', i.n, 'legende', i.legende, 'image', i.image, 'cree_le', i.cree_le) order by i.n, i.cree_le), '[]')
          from public.projet_images i where i.groupe = p_groupe and (p_n is null or i.n = p_n));
end $$;

-- Le cahier entier : comme au script 66, avec nb_images et par (pseudo du dernier élève qui a modifié la séance)
create or replace function public.projet_cahier(p_groupe uuid) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
declare g record;
begin
  if not (public.projet_membre(p_groupe) or public.projet_prof(p_groupe)) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  select pg.*, c.nom as classe into g from public.projet_groupes pg join public.classes c on c.id = pg.classe_id where pg.id = p_groupe;
  return jsonb_build_object(
    'id', g.id, 'numero', g.numero, 'classe', g.classe, 'thematique', g.thematique, 'problematique', g.problematique, 'nb_seances', g.nb_seances, 'maj', g.maj,
    'prof', public.projet_prof(p_groupe),
    'membres', (select coalesce(jsonb_agg(e.identifiant order by e.identifiant), '[]') from public.projet_membres m join public.eleves e on e.user_id = m.eleve where m.groupe = p_groupe),
    'seances', (select coalesce(jsonb_agg(jsonb_build_object('n', s.n, 'date', s.date_s, 'objectifs', s.objectifs, 'travail', s.travail, 'sources', s.sources,
        'ia', s.ia, 'ia_verifie', s.ia_verifie, 'pense', s.pense, 'retour', s.retour, 'retour_le', s.retour_le, 'maj', s.maj,
        'nb_images', (select count(*) from public.projet_images i where i.groupe = s.groupe and i.n = s.n),
        'par', (select e.identifiant from public.eleves e where e.user_id = s.maj_par)) order by s.n), '[]')
      from public.projet_seances s where s.groupe = p_groupe),
    'demandes', (select coalesce(jsonb_agg(to_jsonb(d) - 'groupe' order by d.cree_le), '[]') from public.projet_demandes d where d.groupe = p_groupe));
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'projet_image_ajouter(uuid, smallint, text, text)', 'projet_image_legende(uuid, text)', 'projet_image_supprimer(uuid)', 'projet_images(uuid, smallint)',
    'projet_cahier(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

select 'projet_images' as table_creee;
