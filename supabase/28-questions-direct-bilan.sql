-- Questions en direct : étoiles de séance et « à retravailler », calculés par le serveur quand le professeur termine la séance.
-- Règle d'étoiles (bienveillante, choisie par le professeur) : 1 étoile s'il a répondu à au moins la moitié des questions, 2 s'il en réussit
-- au moins la moitié, 3 s'il en réussit au moins les trois quarts (sur les questions ouvertes de la séance ; une question sans réponse compte comme non réussie).
-- « À retravailler » : au plus 3 sous-thèmes par élève, ceux où au moins la moitié de ses réponses sont fausses (une question libre, sans sous-thème, n'en génère pas).

alter table public.direct_questions add column if not exists chapitre text;
alter table public.direct_questions add column if not exists theme text;
alter table public.direct_questions drop constraint if exists direct_questions_chapitre_check;
alter table public.direct_questions add constraint direct_questions_chapitre_check check (chapitre is null or (chapitre ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(chapitre) <= 40));
alter table public.direct_questions drop constraint if exists direct_questions_theme_check;
alter table public.direct_questions add constraint direct_questions_theme_check check (theme is null or (theme ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(theme) <= 40));

create or replace function public.direct_questions_controle() returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    select count(*) into n from public.direct_questions where seance_id = new.seance_id;
    if n >= 40 then raise exception 'Trop de questions dans cette séance (40 au maximum).' using errcode = 'P0001'; end if;
    new.etat := 'prete'; new.ouverte_le := null;
  else
    new.id := old.id; new.seance_id := old.seance_id;
    if old.etat <> 'prete' then
      new.type := old.type; new.enonce := old.enonce; new.choix := old.choix; new.bonne := old.bonne; new.attendue := old.attendue;
      new.tol_rel := old.tol_rel; new.tol_abs := old.tol_abs; new.unite := old.unite; new.ordre := old.ordre; new.figure := old.figure; new.chapitre := old.chapitre; new.theme := old.theme;
      if old.etat = 'corrigee' then new.etat := 'corrigee'; new.explication := old.explication; end if;
    end if;
    if new.etat <> old.etat then
      if not ((old.etat = 'prete' and new.etat = 'ouverte') or (old.etat = 'ouverte' and new.etat = 'fermee')
              or (old.etat = 'fermee' and new.etat in ('ouverte', 'corrigee')) or (old.etat = 'ouverte' and new.etat = 'corrigee')) then
        raise exception 'Changement d''état impossible (% → %).', old.etat, new.etat using errcode = 'P0001';
      end if;
      if new.etat = 'ouverte' then new.ouverte_le := clock_timestamp(); end if;
    else
      new.ouverte_le := old.ouverte_le;
    end if;
    new.maj := now();
  end if;
  return new;
end $$;

create table if not exists public.direct_bilans (
  seance_id    uuid not null references public.direct_seances (id) on delete cascade,
  user_id      uuid not null references public.eleves (user_id) on delete cascade,
  classe_id    uuid not null,
  titre        text not null,
  nb_questions smallint not null,
  nb_repondues smallint not null,
  nb_justes    smallint not null,
  etoiles      smallint not null check (etoiles between 0 and 3),
  cree_le      timestamptz not null default now(),
  primary key (seance_id, user_id)
);
create index if not exists direct_bilans_user_idx on public.direct_bilans (user_id, cree_le desc);
create index if not exists direct_bilans_classe_idx on public.direct_bilans (classe_id, cree_le desc);

create table if not exists public.direct_a_revoir (
  id           bigint generated always as identity primary key,
  seance_id    uuid not null references public.direct_seances (id) on delete cascade,
  user_id      uuid not null references public.eleves (user_id) on delete cascade,
  classe_id    uuid not null,
  chapitre     text not null,
  theme        text not null,
  nb_reponses  smallint not null,
  nb_ratees    smallint not null,
  retire       boolean not null default false,       -- le professeur peut retirer un conseil (l'élève ne le voit plus)
  cree_le      timestamptz not null default now(),
  unique (seance_id, user_id, chapitre, theme)
);
create index if not exists direct_a_revoir_user_idx on public.direct_a_revoir (user_id, cree_le desc);
create index if not exists direct_a_revoir_classe_idx on public.direct_a_revoir (classe_id, cree_le desc);

alter table public.direct_bilans enable row level security;
alter table public.direct_a_revoir enable row level security;
revoke all on public.direct_bilans, public.direct_a_revoir from public, anon, authenticated;
grant select on public.direct_bilans to authenticated;
grant select on public.direct_a_revoir to authenticated;
grant update (retire) on public.direct_a_revoir to authenticated;     -- seule colonne modifiable, et seulement par le professeur de la classe

drop policy if exists direct_bilans_lecture on public.direct_bilans;
create policy direct_bilans_lecture on public.direct_bilans for select to authenticated using (user_id = auth.uid() or public.prof_de_classe(classe_id));
drop policy if exists direct_a_revoir_lecture on public.direct_a_revoir;
create policy direct_a_revoir_lecture on public.direct_a_revoir for select to authenticated using ((user_id = auth.uid() and not retire) or public.prof_de_classe(classe_id));
drop policy if exists direct_a_revoir_retrait on public.direct_a_revoir;
create policy direct_a_revoir_retrait on public.direct_a_revoir for update to authenticated using (public.prof_de_classe(classe_id)) with check (public.prof_de_classe(classe_id));

-- Une ligne par réponse d'un élève de la classe à une question ouverte de la séance : juste ou non
create or replace function public.direct_resultats(s uuid, cl uuid) returns table (user_id uuid, chapitre text, theme text, juste boolean)
language sql stable security definer set search_path = '' as $$
  select r.user_id, q.chapitre, q.theme, public.direct_juste(q, r.valeur, r.choix)
  from public.direct_questions q
  join public.direct_reponses r on r.question_id = q.id
  join public.eleves e on e.user_id = r.user_id and e.classe_id = cl
  where q.seance_id = s and q.etat <> 'prete';
$$;
revoke all on function public.direct_resultats(uuid, uuid) from public, anon, authenticated;

-- Fin de séance : ferme la question ouverte, puis calcule étoiles et conseils de chaque élève de la classe qui a répondu
create or replace function public.direct_seance_fin() returns trigger language plpgsql security definer set search_path = '' as $$
declare nq integer;
begin
  if old.active and not new.active then
    update public.direct_questions set etat = 'fermee' where seance_id = new.id and etat = 'ouverte';
    select count(*) into nq from public.direct_questions where seance_id = new.id and etat <> 'prete';
    if nq > 0 then
      insert into public.direct_bilans (seance_id, user_id, classe_id, titre, nb_questions, nb_repondues, nb_justes, etoiles)
        select new.id, a.user_id, new.classe_id, new.titre, nq, a.rep, a.justes,
               case when a.justes * 4 >= nq * 3 then 3 when a.justes * 2 >= nq then 2 when a.rep * 2 >= nq then 1 else 0 end
        from (select user_id, count(*)::int as rep, (count(*) filter (where juste))::int as justes from public.direct_resultats(new.id, new.classe_id) group by user_id) a
        on conflict (seance_id, user_id) do update set nb_questions = excluded.nb_questions, nb_repondues = excluded.nb_repondues, nb_justes = excluded.nb_justes, etoiles = excluded.etoiles, titre = excluded.titre;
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
