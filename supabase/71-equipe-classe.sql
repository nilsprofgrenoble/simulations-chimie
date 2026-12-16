-- ════════════════════════════════════════════════════════════════════════════
--  71 — ÉQUIPE D'UNE CLASSE VISIBLE (audit UX du 15 déc. 2026, rang 25)
--  • Devoirs de simulation : on retient le professeur qui a donné le devoir (colonne prof_id, remplie par la base,
--    jamais par le site : le site n'a pas le droit d'écrire cette colonne). Les devoirs de TP (cours_devoirs) l'ont déjà (« auteur »).
--    Anciens devoirs : rattachés au propriétaire seulement dans les classes SANS co-professeur (sinon on ne sait pas : laissés vides).
--  • Élève : mes_professeurs() donne les noms des professeurs de SA classe (propriétaire + co-professeurs), sans adresse.
--    Rien d'autre : un élève ne voit aucun autre professeur, un professeur n'obtient rien par cette fonction.
--  Prérequis : 06, 07, 09. Peut être relancé sans risque. Retour en arrière : 71-equipe-classe-retour.sql. Test : tests/71-equipe-classe-test.sql
-- ════════════════════════════════════════════════════════════════════════════

alter table public.devoirs add column if not exists prof_id uuid references public.professeurs (user_id) on delete set null;
alter table public.devoirs alter column prof_id set default auth.uid();

-- Anciens devoirs : seulement là où le propriétaire est le seul professeur possible
update public.devoirs d set prof_id = c.prof_id
from public.classes c
where c.id = d.classe_id and d.prof_id is null
  and not exists (select 1 from public.classes_profs cp where cp.classe_id = c.id);

-- (aucun « grant insert/update (prof_id) » : la valeur vient toujours du défaut auth.uid(), le site ne peut pas la choisir)

create or replace function public.mes_professeurs()
returns table (prof_id uuid, nom text, proprietaire boolean)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.nom, (p.user_id = cl.prof_id)
  from public.eleves el
  join public.classes cl on cl.id = el.classe_id
  join public.professeurs p on p.user_id = cl.prof_id
       or p.user_id in (select cp.prof_id from public.classes_profs cp where cp.classe_id = cl.id)
  where el.user_id = auth.uid()
  order by (p.user_id = cl.prof_id) desc, p.nom;
$$;
revoke all on function public.mes_professeurs() from public, anon;
grant execute on function public.mes_professeurs() to authenticated;

-- Vérification : doit afficher « prof_id » puis « mes_professeurs »
select column_name as verification from information_schema.columns where table_schema = 'public' and table_name = 'devoirs' and column_name = 'prof_id'
union all select 'mes_professeurs' where to_regprocedure('public.mes_professeurs()') is not null;
