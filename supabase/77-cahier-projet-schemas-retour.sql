-- Retour en arrière du script 77 (schémas dessinés). Les schémas déjà faits restent affichés comme des images (leur rendu JPEG),
-- mais ne sont plus modifiables. Les séances qui ont plus de 4 figures les gardent ; on ne peut plus en ajouter.
drop function if exists public.projet_schema_modifier(uuid, text, jsonb);
drop function if exists public.projet_image_ajouter(uuid, smallint, text, text, jsonb);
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

create or replace function public.projet_images(p_groupe uuid, p_n smallint default null) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.projet_membre(p_groupe) or public.projet_prof(p_groupe)) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'n', i.n, 'legende', i.legende, 'image', i.image, 'cree_le', i.cree_le) order by i.n, i.cree_le), '[]')
          from public.projet_images i where i.groupe = p_groupe and (p_n is null or i.n = p_n));
end $$;
alter table public.projet_images drop constraint if exists projet_images_dessin_check;
alter table public.projet_images drop column if exists dessin;
revoke all on function public.projet_image_ajouter(uuid, smallint, text, text) from public, anon;
grant execute on function public.projet_image_ajouter(uuid, smallint, text, text) to authenticated;
