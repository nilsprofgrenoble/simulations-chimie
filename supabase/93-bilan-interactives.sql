-- 93 : le bilan de classe des activités interactives reste consultable après la séance (28/12/2026).
--
-- À la fin d'une séance, on garde, pour chaque activité lancée, les réponses de la classe SANS AUCUN LIEN avec un élève : ni nom,
-- ni compte, ni numéro, ni heure ; la liste est triée par son contenu, et rien n'est gardé des réponses en dessous de 3 (même seuil
-- que pendant la séance), seulement leur nombre. Les phrases écrites par les élèves ne sont pas gardées.
-- Seul le professeur de la séance les relit. Supprimer la séance les supprime.
--
-- Ajout pur (une colonne, deux fonctions, un déclencheur). Peut être relancé sans risque.
-- Retour en arrière : 93-bilan-interactives-retour.sql.

alter table public.direct_paris add column if not exists resume jsonb;

create or replace function public.direct_paris_resumer(p_seance uuid) returns void
language sql volatile security definer set search_path = '' as $$
  update public.direct_paris p set resume = jsonb_build_object('recus', x.n, 'traces', case when x.n >= 3 then x.liste else '[]'::jsonb end)
  from (select t.pari_id, count(*)::int as n, jsonb_agg(t.t order by t.t::text) as liste
        from public.direct_paris_traces t join public.direct_paris q on q.id = t.pari_id where q.seance_id = p_seance group by t.pari_id) x
  where p.id = x.pari_id;
$$;
revoke all on function public.direct_paris_resumer(uuid) from public, anon, authenticated;

create or replace function public.direct_seance_resumer() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.active and not new.active then perform public.direct_paris_resumer(new.id); end if;
  return new;
end $$;
revoke all on function public.direct_seance_resumer() from public, anon, authenticated;
create or replace trigger direct_seances_resume after update of active on public.direct_seances
  for each row execute function public.direct_seance_resumer();

create or replace function public.direct_seance_activites(p_seance uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_seance is null or not coalesce(public.direct_prof_de_seance(p_seance), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'cle', p.cle, 'recus', p.resume->'recus', 'traces', p.resume->'traces') order by p.cree_le)
                   from public.direct_paris p where p.seance_id = p_seance and p.resume is not null), '[]'::jsonb);
end $$;
revoke all on function public.direct_seance_activites(uuid) from public, anon;
grant execute on function public.direct_seance_activites(uuid) to authenticated;

-- Séances déjà terminées dont les réponses n'ont pas encore été effacées : elles sont reprises.
select public.direct_paris_resumer(s.id) from public.direct_seances s where not s.active;
