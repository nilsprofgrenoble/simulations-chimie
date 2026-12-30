-- 96 : les étoiles des exercices dans le cristal de la classe (30/12/2026).
--
-- Donne, pour une classe, le TOTAL des étoiles gagnées par ses élèves à chaque exercice depuis la rentrée : [{ k: exercice, e: étoiles }].
-- Aucun lien avec un élève : ni nom, ni pseudo, ni compte, ni nombre d'élèves, ni date. Rien tant que moins de 3 élèves ont une étoile.
-- Mêmes règles que le classement de classe (scripts 48 et 61) : 3, 2 ou 1 étoiles, meilleur résultat par exercice, exercices du site seulement,
-- 50 exercices par jour et par élève au plus, réussites « à vérifier » écartées.
-- Lecture : les professeurs de la classe, ses élèves, et les élèves sans compte d'une séance de cette classe (comme cristaux(), script 94). Sinon, rien.
--
-- Ajout pur : une fonction de lecture. Aucune table, aucune donnée, aucune règle modifiée. Peut être relancé sans risque.
-- Prérequis : 14, 61, 94. Test : tests/96-cristal-etoiles-test.sql. Retour en arrière : 96-cristal-etoiles-retour.sql.

create or replace function public.cristal_etoiles(c uuid, p_jeton uuid default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  with permis as (
    select k.id from public.classes k
    where k.id = c and case
      when p_jeton is not null then k.id = (select s.classe_id from public.direct_invites i join public.direct_seances s on s.id = i.seance_id where i.jeton = p_jeton)
      else k.prof_id = auth.uid()
        or exists (select 1 from public.classes_profs p where p.classe_id = k.id and p.prof_id = auth.uid())
        or exists (select 1 from public.eleves e where e.classe_id = k.id and e.user_id = auth.uid()) end),
  rentree as (select make_date(extract(year from current_date)::int - case when extract(month from current_date) < 8 then 1 else 0 end, 8, 1) as d),
  -- a_verifier() relit toutes les réussites de l'élève : on ne l'appelle que pour les lignes qu'une de ses règles peut viser
  -- (défi, ligne créée déjà réussie, plus de 10 réussites en 1 minute ou de 60 en 10 minutes). Résultat identique, calcul bien plus court.
  reussites as (
    select a.id, a.user_id, a.cle, a.maj,
           case when a.corrections_vues > 0 then 1 when a.essais <= 1 then 3 when a.essais = 2 then 2 else 1 end as et,
           a.verifie_le is null and (a.cle ~ '^[0-9]{1,3}:defi\.' or a.cree_reussi
             or count(*) over (partition by a.user_id order by coalesce(a.reussi_le, a.maj) range between interval '1 minute' preceding and current row) > 10
             or count(*) over (partition by a.user_id order by coalesce(a.reussi_le, a.maj) range between interval '10 minutes' preceding and current row) > 60) as douteuse
    from permis join public.eleves e on e.classe_id = permis.id
    join public.activites a on a.user_id = e.user_id and a.reussi and a.cle not like 'sim:%'),
  parcle as (
    select r.user_id, r.cle, max(r.maj) as dernier, max(r.et) as et
    from reussites r join public.cles_valides v on v.cle = r.cle
    where not r.douteuse or (select public.a_verifier(a) is null from public.activites a where a.id = r.id)
    group by r.user_id, r.cle),
  retenu as (
    select p.user_id, p.cle, p.et, row_number() over (partition by p.user_id, (p.dernier at time zone 'Europe/Paris')::date order by p.et desc, p.cle) as rn
    from parcle p, rentree where p.dernier >= rentree.d),
  parexo as (select r.cle, sum(r.et)::int as e from retenu r where r.rn <= 50 group by r.cle)
  select case when (select count(distinct r.user_id) from retenu r) < 3 then '[]'::jsonb
    else coalesce((select jsonb_agg(jsonb_build_object('k', x.cle, 'e', x.e) order by x.cle) from parexo x), '[]'::jsonb) end;
$$;
revoke all on function public.cristal_etoiles(uuid, uuid) from public;
grant execute on function public.cristal_etoiles(uuid, uuid) to anon, authenticated;
