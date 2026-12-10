-- Retour en arrière du script 67 : supprime les images des séances (ATTENTION : toutes les images enregistrées sont effacées)
-- et remet la fonction projet_cahier dans sa version du script 66.
drop function if exists public.projet_image_ajouter(uuid, smallint, text, text);
drop function if exists public.projet_image_legende(uuid, text);
drop function if exists public.projet_image_supprimer(uuid);
drop function if exists public.projet_images(uuid, smallint);
drop table if exists public.projet_images;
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
        'ia', s.ia, 'ia_verifie', s.ia_verifie, 'pense', s.pense, 'retour', s.retour, 'retour_le', s.retour_le, 'maj', s.maj) order by s.n), '[]')
      from public.projet_seances s where s.groupe = p_groupe),
    'demandes', (select coalesce(jsonb_agg(to_jsonb(d) - 'groupe' order by d.cree_le), '[]') from public.projet_demandes d where d.groupe = p_groupe));
end $$;
