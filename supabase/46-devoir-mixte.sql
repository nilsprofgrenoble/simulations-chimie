-- 46 : devoir mixte. Un devoir de TP (« Mes classes ») peut aussi contenir des activités de simulation (parcours guidé, défi, exercices),
-- exactement comme un devoir de simulation : la liste de clés (« sim:12 », « defi:… », exercices) est stockée dans cours_devoirs.cles.
-- Le suivi (fait / pas fait) reste calculé côté navigateur à partir des résultats d'exercices, comme pour les devoirs de simulation :
-- le serveur ne fait que mémoriser la liste et la renvoyer à l'élève et au professeur.

alter table public.cours_devoirs add column if not exists cles text[] not null default '{}';

create or replace function public.cours_devoir_cles(p_id uuid, p_cles text[]) returns void
language plpgsql security definer set search_path to '' as $$
declare l text[];
begin
  if not public.cours_prof_devoir(p_id) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  l := coalesce((select array_agg(c order by o) from (select left(trim(c), 120) as c, min(o) as o from unnest(coalesce(p_cles, '{}')) with ordinality as t(c, o)
                  where trim(c) <> '' group by left(trim(c), 120)) q), '{}');
  if cardinality(l) > 30 then raise exception 'Au plus 30 activités par devoir.' using errcode = 'P0001'; end if;
  update public.cours_devoirs set cles = l, maj = now() where id = p_id;
end $$;
revoke execute on function public.cours_devoir_cles(uuid, text[]) from public, anon;
grant execute on function public.cours_devoir_cles(uuid, text[]) to authenticated;

-- Détail (professeur) : ajoute « cles »
create or replace function public.cours_devoir_detail(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare d public.cours_devoirs;
begin
  if not public.cours_prof_devoir(p_id) then return null; end if;
  select * into d from public.cours_devoirs where id = p_id;
  return jsonb_build_object(
    'id', d.id, 'classe', d.classe_id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'cibles', to_jsonb(d.cibles), 'cles', to_jsonb(d.cles),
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

-- Devoirs de l'élève : ajoute « cles »
create or replace function public.cours_devoirs_eleve()
returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', d.id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'publie_le', d.publie_le, 'cree_le', d.cree_le, 'cles', to_jsonb(d.cles),
           'auteur', coalesce(p.nom, 'votre professeur'),
           'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le,
           'groupe', coalesce((select array_agg(e.identifiant order by e.identifiant) from public.cours_membres(d.id, auth.uid()) m join public.eleves e on e.user_id = m where m <> auth.uid()), '{}'),
           'docs', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre,
                              'copie', case when x.mode = 'copie' then public.cours_espace_copie(x.id, auth.uid()) end,
                              'commence', x.mode = 'copie' and exists (select 1 from public.grapheur_espaces g where g.id = public.cours_espace_copie(x.id, auth.uid()) and g.version > 1))
                              order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb))
           order by d.echeance nulls last, d.publie_le desc), '[]'::jsonb)
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  left join public.cours_rendus r on r.devoir = d.id and r.eleve = auth.uid()
  where public.est_eleve() and public.cours_cible(d.id, auth.uid());
$$;

-- Liste du professeur : ajoute « cles » (le type de retour change : on recrée la fonction)
drop function if exists public.cours_devoirs_prof(uuid);
create function public.cours_devoirs_prof(p_classe uuid)
returns table (id uuid, titre text, consigne text, echeance timestamptz, publie_le timestamptz, cree_le timestamptz, auteur text, toute_classe boolean, eleves integer, rendus integer, corriges integer, docs jsonb, commences integer, cles text[])
language sql stable security definer set search_path to '' as $$
  select d.id, d.titre, d.consigne, d.echeance, d.publie_le, d.cree_le, coalesce(p.nom, '?'), d.cibles is null,
         (select count(*)::int from public.cours_eleves_cibles(d.id)),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.rendu_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.retour_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
         (select count(*)::int from public.cours_eleves_cibles(d.id) c where exists (
            select 1 from public.grapheur_espaces e join public.cours_devoir_docs x on x.id = e.devoir_doc
            where x.devoir = d.id and (e.proprietaire = c or exists (select 1 from public.grapheur_invites i where i.espace = e.id and i.eleve = c)))),
         d.cles
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  where public.est_prof() and public.prof_de_classe(p_classe) and d.classe_id = p_classe
  order by coalesce(d.publie_le, d.cree_le) desc;
$$;
revoke execute on function public.cours_devoirs_prof(uuid) from public, anon;
grant execute on function public.cours_devoirs_prof(uuid) to authenticated;
