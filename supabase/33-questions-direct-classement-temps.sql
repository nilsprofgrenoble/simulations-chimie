-- Classement : renvoie aussi le temps cumulé (secondes) des bonnes réponses, utilisé pour départager les égalités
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
    select jsonb_agg(jsonb_build_object('rang', t.rang, 'adj', t.adj, 'nom', t.nom, 'nb_justes', t.nb_justes, 'nb_questions', t.nb_questions, 'temps', t.temps) order by t.rang)
    from (select row_number() over (order by b.nb_justes desc, b.temps_justes_s asc, b.user_id) as rang,
                 case when p.visible then p.adj end as adj, case when p.visible then p.nom end as nom, b.nb_justes, b.nb_questions,
                 round(b.temps_justes_s::numeric, 1) as temps
          from public.direct_bilans b left join public.pseudos p on p.user_id = b.user_id
          where b.seance_id = s and b.nb_justes > 0
          order by b.nb_justes desc, b.temps_justes_s asc, b.user_id limit 5) t
  ), '[]'::jsonb);
end $$;
revoke all on function public.direct_classement(uuid) from public, anon;
grant execute on function public.direct_classement(uuid) to authenticated;
