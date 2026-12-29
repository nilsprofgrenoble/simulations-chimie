-- 94 : « Le cristal de la classe » (29/12/2026).
--
-- À la fin d'une séance de questions en direct liée à une classe, on garde le NOMBRE de bonnes réponses de la classe, par chapitre :
-- une particule par bonne réponse, plus une pour chaque réponse d'activité passée de faux à juste. Aucun lien avec un élève : ni nom,
-- ni compte, ni numéro, ni heure (seulement le jour), et aucun nombre de participants ni de réponses fausses.
-- Le cristal ne rétrécit jamais : supprimer une séance ne supprime pas ses particules. Supprimer la classe supprime son cristal.
-- Lecture : les professeurs de la classe, ses élèves, et les élèves sans compte d'une séance de cette classe.
--
-- Ajout pur (une table, une colonne, quatre fonctions, un déclencheur). direct_paris_traces_maj (script 90) est complétée.
-- Si le calcul échoue, la séance se termine quand même. Peut être relancé sans risque.
-- Prérequis : 51, 89, 90. Retour en arrière : 94-cristal-classe-retour.sql.

create table if not exists public.cristal_couches (
  id        bigint generated always as identity primary key,
  classe_id uuid not null references public.classes (id) on delete cascade,
  seance_id uuid references public.direct_seances (id) on delete set null,
  chapitre  text not null default '' check (char_length(chapitre) <= 160),   -- chapitre des questions, ou clé de l'activité
  n         integer not null check (n > 0),
  jour      date not null default current_date,
  unique (seance_id, chapitre)
);
create index if not exists cristal_couches_classe_idx on public.cristal_couches (classe_id, id);
alter table public.cristal_couches enable row level security;
revoke all on public.cristal_couches from public, anon, authenticated;

-- Une réponse d'activité a-t-elle été fausse avant d'être changée ? Effacée avec la réponse.
alter table public.direct_paris_traces add column if not exists etait_faux boolean not null default false;

create or replace function public.direct_paris_traces_maj() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c jsonb; k text;
begin
  if new.t is distinct from old.t then
    if not old.etait_faux then
      select p.corrige, p.cle into c, k from public.direct_paris p where p.id = old.pari_id;
      new.etait_faux := case when k like '%-pari' then coalesce(not old.juste, false) else c is not null and not public.activite_juste(old.t, c) end;
    end if;
    new.maj := now(); new.juste := null;
  end if;
  return new;
end $$;
revoke all on function public.direct_paris_traces_maj() from public, anon, authenticated;

-- Les particules d'une séance, par chapitre (mêmes règles de justesse que le classement, scripts 51, 89 et 90).
create or replace function public.cristal_compter(s uuid) returns table (chapitre text, n integer)
language sql stable security definer set search_path = '' as $$
  with activites as (
    select distinct on (cle) id, cle, corrige from public.direct_paris where seance_id = s and corrige is not null order by cle, cree_le desc),
  justes as (
    select coalesce(q.chapitre, '') as chapitre, 1 as n
    from public.direct_questions q join public.direct_reponses r on r.question_id = q.id
    where q.seance_id = s and q.etat <> 'prete' and public.direct_juste(q, r.valeur, r.choix)
    union all
    select coalesce(q.chapitre, ''), 1
    from public.direct_questions q join public.direct_reponses_invites r on r.question_id = q.id
    where q.seance_id = s and q.etat <> 'prete' and public.direct_juste(q, r.valeur, r.choix)
    union all
    select a.cle, case when t.etait_faux then 2 else 1 end
    from activites a join public.direct_paris_traces t on t.pari_id = a.id
    where case when a.cle like '%-pari' then coalesce(t.juste, false) else public.activite_juste(t.t, a.corrige) end)
  select j.chapitre, sum(j.n)::integer from justes j group by j.chapitre;
$$;
revoke all on function public.cristal_compter(uuid) from public, anon, authenticated;

create or replace function public.cristal_grandir() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.active and not new.active and new.classe_id is not null then
    begin
      insert into public.cristal_couches (classe_id, seance_id, chapitre, n)
        select new.classe_id, new.id, c.chapitre, c.n from public.cristal_compter(new.id) c order by c.chapitre
        on conflict (seance_id, chapitre) do update set n = greatest(public.cristal_couches.n, excluded.n);
    exception when others then raise warning 'cristal : %', sqlerrm;
    end;
  end if;
  return new;
end $$;
revoke all on function public.cristal_grandir() from public, anon, authenticated;
create or replace trigger direct_seances_cristal after update of active on public.direct_seances
  for each row execute function public.cristal_grandir();

-- Les cristaux visibles de l'appelant, pour l'année scolaire en cours : [{ id, nom, seance, couches: [{ c, n, j, s }] }]
-- (c : chapitre ou activité, n : particules, j : jour, s : séance ; seance : celle de l'élève sans compte).
create or replace function public.cristaux(p_jeton uuid default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  with visibles as (
    select c.id, c.nom from public.classes c
    where case
      when p_jeton is not null then c.id = (select s.classe_id from public.direct_invites i join public.direct_seances s on s.id = i.seance_id where i.jeton = p_jeton)
      else c.prof_id = auth.uid()
        or exists (select 1 from public.classes_profs p where p.classe_id = c.id and p.prof_id = auth.uid())
        or exists (select 1 from public.eleves e where e.classe_id = c.id and e.user_id = auth.uid()) end),
  rentree as (select make_date(extract(year from current_date)::int - case when extract(month from current_date) < 8 then 1 else 0 end, 8, 1) as d)
  select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'nom', v.nom, 'seance', (select i.seance_id from public.direct_invites i where i.jeton = p_jeton), 'couches', coalesce((
      select jsonb_agg(jsonb_build_object('c', k.chapitre, 'n', k.n, 'j', k.jour, 's', k.seance_id) order by k.jour, k.id)
      from public.cristal_couches k, rentree where k.classe_id = v.id and k.jour >= rentree.d), '[]'::jsonb)) order by v.nom, v.id), '[]'::jsonb)
  from visibles v;
$$;
revoke all on function public.cristaux(uuid) from public;
grant execute on function public.cristaux(uuid) to anon, authenticated;

-- Les séances déjà terminées comptent aussi, à leur date (les réponses des élèves sans compte, déjà effacées, ne reviennent pas).
insert into public.cristal_couches (classe_id, seance_id, chapitre, n, jour)
  select s.classe_id, s.id, c.chapitre, c.n, coalesce(s.terminee_le, s.cree_le)::date
  from public.direct_seances s cross join lateral public.cristal_compter(s.id) c
  where not s.active and s.classe_id is not null order by s.cree_le, c.chapitre
  on conflict (seance_id, chapitre) do nothing;
