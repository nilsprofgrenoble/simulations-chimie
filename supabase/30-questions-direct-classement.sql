-- Questions en direct : classement des 5 premiers à la fin de la séance (nombre de réponses justes ; à égalité, temps de réponse cumulé
-- des réponses justes, le plus court d'abord). Les élèves apparaissent par leur pseudo s'ils ont choisi de le rendre visible
-- (supabase/05), sinon sous « Élève anonyme ». Aucun classement des derniers : seuls les 5 premiers sont communiqués.
alter table public.direct_bilans add column if not exists temps_justes_s real not null default 0;

drop function if exists public.direct_resultats(uuid, uuid);
create or replace function public.direct_resultats(s uuid, cl uuid) returns table (user_id uuid, chapitre text, theme text, juste boolean, delai real)
language sql stable security definer set search_path = '' as $$
  select r.user_id, q.chapitre, q.theme, public.direct_juste(q, r.valeur, r.choix),
         greatest(0, extract(epoch from (r.maj - coalesce(q.ouverte_le, r.maj))))::real
  from public.direct_questions q
  join public.direct_reponses r on r.question_id = q.id
  join public.eleves e on e.user_id = r.user_id and e.classe_id = cl
  where q.seance_id = s and q.etat <> 'prete';
$$;
revoke all on function public.direct_resultats(uuid, uuid) from public, anon, authenticated;

create or replace function public.direct_seance_fin() returns trigger language plpgsql security definer set search_path = '' as $$
declare nq integer;
begin
  if old.active and not new.active then
    update public.direct_questions set etat = 'fermee' where seance_id = new.id and etat = 'ouverte';
    select count(*) into nq from public.direct_questions where seance_id = new.id and etat <> 'prete';
    if nq > 0 then
      insert into public.direct_bilans (seance_id, user_id, classe_id, titre, nb_questions, nb_repondues, nb_justes, etoiles, temps_justes_s)
        select new.id, a.user_id, new.classe_id, new.titre, nq, a.rep, a.justes,
               case when a.justes * 4 >= nq * 3 then 3 when a.justes * 2 >= nq then 2 when a.rep * 2 >= nq then 1 else 0 end, a.temps
        from (select user_id, count(*)::int as rep, (count(*) filter (where juste))::int as justes,
                     coalesce(sum(delai) filter (where juste), 0)::real as temps
              from public.direct_resultats(new.id, new.classe_id) group by user_id) a
        on conflict (seance_id, user_id) do update set nb_questions = excluded.nb_questions, nb_repondues = excluded.nb_repondues, nb_justes = excluded.nb_justes,
                                                       etoiles = excluded.etoiles, titre = excluded.titre, temps_justes_s = excluded.temps_justes_s;
      insert into public.direct_a_revoir (seance_id, user_id, classe_id, chapitre, theme, nb_reponses, nb_ratees)
        select new.id, t.user_id, new.classe_id, t.chapitre, t.theme, t.rep, t.rat
        from (select user_id, chapitre, theme, count(*)::int as rep, (count(*) filter (where not juste))::int as rat,
                     row_number() over (partition by user_id order by (count(*) filter (where not juste))::float / count(*) desc, count(*) filter (where not juste) desc, theme) as rang
              from public.direct_resultats(new.id, new.classe_id) where chapitre is not null and theme is not null group by user_id, chapitre, theme
              having count(*) filter (where not juste) > 0 and (count(*) filter (where not juste)) * 2 >= count(*)) t
        where t.rang <= 3
        on conflict (seance_id, user_id, chapitre, theme) do nothing;
    end if;
  end if;
  return new;
end $$;
revoke all on function public.direct_seance_fin() from public, anon, authenticated;

-- Les 5 premiers d'une séance terminée : réservé aux élèves de la classe et à son professeur
create or replace function public.direct_classement(s uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare cl uuid;
begin
  select classe_id into cl from public.direct_seances where id = s and not active;
  if cl is null then return '[]'::jsonb; end if;
  if not (public.prof_de_classe(cl) or (public.est_eleve() and exists (select 1 from public.eleves where user_id = auth.uid() and classe_id = cl))) then
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('rang', t.rang, 'adj', t.adj, 'nom', t.nom, 'nb_justes', t.nb_justes, 'nb_questions', t.nb_questions) order by t.rang)
    from (select row_number() over (order by b.nb_justes desc, b.temps_justes_s asc, b.user_id) as rang,
                 case when p.visible then p.adj end as adj, case when p.visible then p.nom end as nom, b.nb_justes, b.nb_questions
          from public.direct_bilans b left join public.pseudos p on p.user_id = b.user_id
          where b.seance_id = s and b.nb_justes > 0
          order by b.nb_justes desc, b.temps_justes_s asc, b.user_id limit 5) t
  ), '[]'::jsonb);
end $$;
revoke all on function public.direct_classement(uuid) from public, anon;
grant execute on function public.direct_classement(uuid) to authenticated;
