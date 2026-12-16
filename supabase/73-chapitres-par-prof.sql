-- ════════════════════════════════════════════════════════════════════════════
--  73 — UN « CHAPITRE EN COURS » PAR PROFESSEUR DANS UNE CLASSE PARTAGÉE (audit UX du 15 déc. 2026, rang 27 ; accord de Nils le 16 déc.)
--  Avant : un seul réglage par classe (classes.chapitres, 0 à 3 chapitres) : avec 4 professeurs, chacun écrasait celui de l'autre.
--  Maintenant :
--   • classes_chapitres_prof : 0 à 3 chapitres par professeur et par classe ; chacun ne lit et n'écrit que SA ligne ;
--   • classes.chapitres devient la RÉUNION des chapitres de tous les professeurs de la classe (calculée par la base) :
--     c'est ce que lisent les élèves (« Je m'entraîne ») et le site, sans autre changement ;
--   • le site continue d'écrire « classes.chapitres = [mes chapitres] » : la base range cette liste dans la ligne du professeur
--     qui l'écrit, puis recalcule la réunion (les anciennes versions du site restent donc correctes) ;
--   • un co-professeur qui quitte la classe ou en est retiré : ses chapitres disparaissent de la réunion.
--  Reprise : les chapitres actuels de chaque classe deviennent ceux de son propriétaire.
--  Prérequis : 07, 09. Retour en arrière : 73-chapitres-par-prof-retour.sql. Test : tests/73-chapitres-par-prof-test.sql
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.classes_chapitres_prof (
  classe_id uuid not null references public.classes (id) on delete cascade,
  prof_id uuid not null references public.professeurs (user_id) on delete cascade,
  chapitres text[] not null default '{}' check (public.chapitres_valides(chapitres)),
  primary key (classe_id, prof_id)
);
alter table public.classes_chapitres_prof enable row level security;
drop policy if exists ccp_lecture on public.classes_chapitres_prof;
create policy ccp_lecture on public.classes_chapitres_prof for select to authenticated
  using (prof_id = (select auth.uid()) and public.prof_de_classe(classe_id));
revoke all on public.classes_chapitres_prof from public, anon, authenticated;
grant select on public.classes_chapitres_prof to authenticated;
-- (écriture : seulement par la base, quand un professeur règle classes.chapitres)

-- Réunion (au plus 3 chapitres × 6 professeurs) : ordre = propriétaire d'abord, puis l'ordre de chacun, sans doublon
create or replace function public.chapitres_union_valides(c text[])
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(array_length(c, 1), 0) <= 18
     and coalesce((select bool_and(k ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(k) <= 40) from unnest(c) as k), true)
     and (select count(distinct k) from unnest(c) as k) = coalesce(array_length(c, 1), 0);
$$;
revoke all on function public.chapitres_union_valides(text[]) from public, anon;
grant execute on function public.chapitres_union_valides(text[]) to authenticated, service_role;

create or replace function public.chapitres_reunion(c uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(k order by premier), '{}') from (
    select k, min(rang * 10 + pos) as premier
    from (select ccp.chapitres, case when ccp.prof_id = cl.prof_id then 0 else 1 end as rang
          from public.classes_chapitres_prof ccp join public.classes cl on cl.id = ccp.classe_id
          where ccp.classe_id = c
            and (ccp.prof_id = cl.prof_id or exists (select 1 from public.classes_profs cp where cp.classe_id = c and cp.prof_id = ccp.prof_id))) t,
         unnest(t.chapitres) with ordinality as u(k, pos)
    group by k) x;
$$;
revoke all on function public.chapitres_reunion(uuid) from public, anon, authenticated;

alter table public.classes drop constraint if exists classes_chapitres_valides;
alter table public.classes add constraint classes_chapitres_valides check (public.chapitres_union_valides(chapitres));

-- Reprise : les chapitres actuels deviennent ceux du propriétaire
insert into public.classes_chapitres_prof (classe_id, prof_id, chapitres)
select id, prof_id, chapitres from public.classes where coalesce(array_length(chapitres, 1), 0) between 1 and 3
on conflict (classe_id, prof_id) do nothing;

-- Un professeur écrit « classes.chapitres = [ses chapitres] » : rangé dans sa ligne, puis réunion recalculée
create or replace function public.classes_chapitres_prof_maj()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.chapitres is distinct from old.chapitres then
    -- écrit par un professeur (et non par la base elle-même, cf. classes_profs_depart) : c'est SA liste
    if auth.uid() is not null and coalesce(current_setting('paillasse.reunion_chapitres', true), '') <> '1' then
      if not public.chapitres_valides(new.chapitres) then
        raise exception 'Trois chapitres en cours au plus.' using errcode = '23514';
      end if;
      insert into public.classes_chapitres_prof (classe_id, prof_id, chapitres) values (new.id, auth.uid(), new.chapitres)
        on conflict (classe_id, prof_id) do update set chapitres = excluded.chapitres;
    end if;
    new.chapitres := public.chapitres_reunion(new.id);
  end if;
  return new;
end $$;
revoke all on function public.classes_chapitres_prof_maj() from public, anon, authenticated;
drop trigger if exists classes_chapitres_prof_maj on public.classes;
create trigger classes_chapitres_prof_maj before update of chapitres on public.classes
  for each row execute function public.classes_chapitres_prof_maj();

-- Un co-professeur part (retiré ou parti de lui-même) : ses chapitres sortent de la réunion
create or replace function public.classes_profs_depart()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.classes_chapitres_prof where classe_id = old.classe_id and prof_id = old.prof_id
    and prof_id <> (select prof_id from public.classes where id = old.classe_id);
  perform set_config('paillasse.reunion_chapitres', '1', true);
  update public.classes set chapitres = public.chapitres_reunion(old.classe_id) where id = old.classe_id;
  perform set_config('paillasse.reunion_chapitres', '', true);
  return old;
end $$;
revoke all on function public.classes_profs_depart() from public, anon, authenticated;
drop trigger if exists classes_profs_depart on public.classes_profs;
create trigger classes_profs_depart after delete on public.classes_profs
  for each row execute function public.classes_profs_depart();

select 'classes_chapitres_prof' as verification where to_regclass('public.classes_chapitres_prof') is not null;
