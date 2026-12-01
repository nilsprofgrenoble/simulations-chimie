-- 44 : (1) fermer aux visiteurs sans connexion trois fonctions de l'ancien système « modèles » ;
--      (2) cours_devoirs_prof renvoie aussi `commences` : nombre d'élèves concernés ayant ouvert au moins une copie du devoir.
revoke execute on function public.grapheur_mes_classes() from public, anon;
revoke execute on function public.grapheur_modele_prendre(uuid) from public, anon;
revoke execute on function public.grapheur_modele_retirer(uuid) from public, anon;
grant execute on function public.grapheur_mes_classes() to authenticated;
grant execute on function public.grapheur_modele_prendre(uuid) to authenticated;
grant execute on function public.grapheur_modele_retirer(uuid) to authenticated;

drop function if exists public.cours_devoirs_prof(uuid);
create function public.cours_devoirs_prof(p_classe uuid)
 returns table(id uuid, titre text, consigne text, echeance timestamptz, publie_le timestamptz, cree_le timestamptz, auteur text, toute_classe boolean, eleves integer, rendus integer, corriges integer, docs jsonb, commences integer)
 language sql stable security definer set search_path to ''
as $function$
  select d.id, d.titre, d.consigne, d.echeance, d.publie_le, d.cree_le, coalesce(p.nom, '?'), d.cibles is null,
         (select count(*)::int from public.cours_eleves_cibles(d.id)),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.rendu_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.retour_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
         (select count(distinct e.proprietaire)::int from public.grapheur_espaces e join public.cours_devoir_docs x on x.id = e.devoir_doc
            where x.devoir = d.id and e.proprietaire in (select public.cours_eleves_cibles(d.id)))
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  where public.est_prof() and public.prof_de_classe(p_classe) and d.classe_id = p_classe
  order by coalesce(d.publie_le, d.cree_le) desc;
$function$;
revoke execute on function public.cours_devoirs_prof(uuid) from public, anon;
grant execute on function public.cours_devoirs_prof(uuid) to authenticated;
