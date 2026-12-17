-- ════════════════════════════════════════════════════════════════════════
--  77 · CAHIER DE PROJET : SCHÉMAS DESSINÉS DANS LES SÉANCES
--  Une séance reçoit, à côté des photos, des schémas faits avec l'éditeur de dessin du site (verrerie, montages, flèches, textes).
--  Un schéma est une ligne de projet_images comme une photo :
--    • image  : son rendu en JPEG (affichage, impression : rien ne change pour eux) ;
--    • dessin : le dessin lui-même (jsonb), gardé pour pouvoir le MODIFIER plus tard. Nul pour une photo.
--  Photos et schémas sont numérotés ensemble dans la séance (figure 1, 2…) par le site, pour être cités dans le texte.
--  Limites relevées : 8 figures par séance (au lieu de 4 photos), 150 par groupe (au lieu de 80).
--  Mêmes principes que les scripts 66 et 67 : accès uniquement par des fonctions SECURITY DEFINER. Peut être relancé sans risque.
--  Retour en arrière : 77-cahier-projet-schemas-retour.sql.
-- ════════════════════════════════════════════════════════════════════════
alter table public.projet_images add column if not exists dessin jsonb;
alter table public.projet_images drop constraint if exists projet_images_dessin_check;
alter table public.projet_images add constraint projet_images_dessin_check
  check (dessin is null or (jsonb_typeof(dessin) = 'object' and dessin ->> 'k' = 'dessin' and pg_column_size(dessin) < 220000));

-- Ajouter une photo (p_dessin nul) ou un schéma (p_dessin = le dessin, p_image = son rendu JPEG)
drop function if exists public.projet_image_ajouter(uuid, smallint, text, text);
create or replace function public.projet_image_ajouter(p_groupe uuid, p_n smallint, p_image text, p_legende text default '', p_dessin jsonb default null) returns uuid
 language plpgsql volatile security definer set search_path = '' as $$
declare nb smallint; i uuid;
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  select nb_seances into nb from public.projet_groupes where id = p_groupe;
  if p_n < 1 or p_n > nb then raise exception 'Séance inconnue.' using errcode = 'P0001'; end if;
  if p_image is null or p_image !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then raise exception 'Image non reconnue : choisissez une photo.' using errcode = 'P0001'; end if;
  if char_length(p_image) > 160000 then raise exception 'Cette image est trop lourde.' using errcode = 'P0001'; end if;
  if p_dessin is not null and not (jsonb_typeof(p_dessin) = 'object' and p_dessin ->> 'k' = 'dessin' and pg_column_size(p_dessin) < 220000) then
    raise exception 'Ce schéma est trop lourd (trop d’images importées ?) : allégez-le.' using errcode = 'P0001'; end if;
  if (select count(*) from public.projet_images where groupe = p_groupe and n = p_n) >= 8 then raise exception 'Une séance accepte 8 photos ou schémas au plus : supprimez-en un d’abord.' using errcode = 'P0001'; end if;
  if (select count(*) from public.projet_images where groupe = p_groupe) >= 150 then raise exception 'Ce groupe a déjà 150 photos ou schémas.' using errcode = 'P0001'; end if;
  insert into public.projet_images (groupe, n, image, legende, auteur, dessin)
  values (p_groupe, p_n, p_image, left(btrim(coalesce(p_legende, '')), 200), auth.uid(), p_dessin) returning id into i;
  return i;
end $$;

-- Modifier un schéma (nouveau dessin et nouveau rendu) : membres du groupe ; une photo ne se modifie pas ainsi
create or replace function public.projet_schema_modifier(p_id uuid, p_image text, p_dessin jsonb) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare g uuid; d jsonb;
begin
  select groupe, dessin into g, d from public.projet_images where id = p_id;
  if g is null or not public.projet_membre(g) then raise exception 'Schéma introuvable.' using errcode = 'P0001'; end if;
  if d is null then raise exception 'Ceci est une photo : elle ne se redessine pas.' using errcode = 'P0001'; end if;
  if p_image is null or p_image !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' or char_length(p_image) > 160000 then raise exception 'Image non reconnue.' using errcode = 'P0001'; end if;
  if p_dessin is null or not (jsonb_typeof(p_dessin) = 'object' and p_dessin ->> 'k' = 'dessin' and pg_column_size(p_dessin) < 220000) then
    raise exception 'Ce schéma est trop lourd (trop d’images importées ?) : allégez-le.' using errcode = 'P0001'; end if;
  update public.projet_images set image = p_image, dessin = p_dessin where id = p_id;
end $$;

-- Images d'une séance (p_n) ou de tout le cahier (p_n nul). Le dessin n'est renvoyé que pour une séance (il ne sert qu'à modifier).
create or replace function public.projet_images(p_groupe uuid, p_n smallint default null) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.projet_membre(p_groupe) or public.projet_prof(p_groupe)) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'n', i.n, 'legende', i.legende, 'image', i.image, 'cree_le', i.cree_le,
            'schema', i.dessin is not null, 'dessin', case when p_n is not null then i.dessin end) order by i.n, i.cree_le, i.id), '[]')
          from public.projet_images i where i.groupe = p_groupe and (p_n is null or i.n = p_n));
end $$;

revoke all on function public.projet_image_ajouter(uuid, smallint, text, text, jsonb), public.projet_schema_modifier(uuid, text, jsonb) from public, anon;
grant execute on function public.projet_image_ajouter(uuid, smallint, text, text, jsonb), public.projet_schema_modifier(uuid, text, jsonb) to authenticated;
