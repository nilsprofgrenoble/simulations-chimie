-- 47 : « devoir sans correction ». Un devoir de TP peut n'être qu'un SUPPORT de travail (les élèves exploitent des données, le professeur ne corrige pas) :
-- le professeur le marque « sans correction » pour ne plus le voir dans « copies à corriger » ni dans « devoirs en cours » de son accueil.
-- Rien ne change pour les élèves (ils peuvent toujours rendre). Réglage par devoir, commun aux professeurs de la classe.

alter table public.cours_devoirs add column if not exists sans_correction boolean not null default false;

create or replace function public.cours_devoir_sans_correction(p_id uuid, p_oui boolean) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.cours_prof_devoir(p_id) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  update public.cours_devoirs set sans_correction = coalesce(p_oui, false), maj = now() where id = p_id;
end $$;
revoke execute on function public.cours_devoir_sans_correction(uuid, boolean) from public, anon;
grant execute on function public.cours_devoir_sans_correction(uuid, boolean) to authenticated;

-- Détail (professeur) : ajoute « sans_correction »
create or replace function public.cours_devoir_detail(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare d public.cours_devoirs;
begin
  if not public.cours_prof_devoir(p_id) then return null; end if;
  select * into d from public.cours_devoirs where id = p_id;
  return jsonb_build_object(
    'id', d.id, 'classe', d.classe_id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'cibles', to_jsonb(d.cibles), 'cles', to_jsonb(d.cles), 'sans_correction', d.sans_correction,
    'publie_le', d.publie_le, 'cree_le', d.cree_le,
    'docs', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre, 'source', x.source,
                        'source_existe', x.source is not null, 'commun', x.commun) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
    'eleves', coalesce((select jsonb_agg(jsonb_build_object('eleve', e.user_id, 'identifiant', e.identifiant, 'groupe', gr.groupe,
                        'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le,
                        'copies', coalesce((select jsonb_object_agg(g.devoir_doc, jsonb_build_object('id', g.id, 'version', g.version, 'maj', g.maj))
                                            from public.grapheur_espaces g join public.cours_devoir_docs x on x.id = g.devoir_doc
                                            where x.devoir = d.id and x.mode = 'copie'
                                              and (g.proprietaire = e.user_id or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = e.user_id))), '{}'::jsonb))
                        order by e.identifiant)
                       from public.eleves e left join public.cours_rendus r on r.devoir = d.id and r.eleve = e.user_id
                       left join public.cours_groupes gr on gr.devoir = d.id and gr.eleve = e.user_id
                       where e.user_id in (select public.cours_eleves_cibles(d.id))), '[]'::jsonb));
end $$;

-- Liste du professeur : ajoute « sans_correction » (le type de retour change : on recrée la fonction)
drop function if exists public.cours_devoirs_prof(uuid);
create function public.cours_devoirs_prof(p_classe uuid)
returns table (id uuid, titre text, consigne text, echeance timestamptz, publie_le timestamptz, cree_le timestamptz, auteur text, toute_classe boolean, eleves integer, rendus integer, corriges integer, docs jsonb, commences integer, cles text[], sans_correction boolean)
language sql stable security definer set search_path to '' as $$
  select d.id, d.titre, d.consigne, d.echeance, d.publie_le, d.cree_le, coalesce(p.nom, '?'), d.cibles is null,
         (select count(*)::int from public.cours_eleves_cibles(d.id)),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.rendu_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.retour_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
         (select count(*)::int from public.cours_eleves_cibles(d.id) c where exists (
            select 1 from public.grapheur_espaces e join public.cours_devoir_docs x on x.id = e.devoir_doc
            where x.devoir = d.id and (e.proprietaire = c or exists (select 1 from public.grapheur_invites i where i.espace = e.id and i.eleve = c)))),
         d.cles, d.sans_correction
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  where public.est_prof() and public.prof_de_classe(p_classe) and d.classe_id = p_classe
  order by coalesce(d.publie_le, d.cree_le) desc;
$$;
revoke execute on function public.cours_devoirs_prof(uuid) from public, anon;
grant execute on function public.cours_devoirs_prof(uuid) to authenticated;
