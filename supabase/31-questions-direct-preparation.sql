-- ═════════════════════════════════════════════════════════════════
--  QUESTIONS EN DIRECT : séances préparées à l'avance (brouillons)
--  Un brouillon = séance non active et non terminée (preparee = true). Le professeur la prépare chez lui, la date si besoin
--  (prevue_le), puis la lance en classe : elle devient la séance active. Les élèves ne voient jamais un brouillon.
--  Prérequis : 26 à 30. Sans risque, peut être relancé.
-- ═════════════════════════════════════════════════════════════════
alter table public.direct_seances add column if not exists preparee boolean not null default false;
alter table public.direct_seances add column if not exists prevue_le date;

create or replace function public.direct_seances_controle() returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    new.cree_le := now();
    if new.preparee then new.active := false; end if;
    select count(*) into n from public.direct_seances where classe_id = new.classe_id;
    if n >= 100 then raise exception 'Trop de séances pour cette classe (100 au maximum).' using errcode = 'P0001'; end if;
  else
    new.id := old.id; new.classe_id := old.classe_id; new.prof_id := old.prof_id; new.cree_le := old.cree_le;
    if not old.preparee then new.preparee := false; new.prevue_le := old.prevue_le;       -- une séance lancée ne redevient jamais brouillon
    elsif new.preparee then new.active := false;                                           -- un brouillon reste inactif
    else new.active := true; end if;                                                       -- lancement : le brouillon devient la séance active
  end if;
  return new;
end $$;
revoke all on function public.direct_seances_controle() from public, anon, authenticated;
