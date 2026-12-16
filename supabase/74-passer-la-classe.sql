-- ════════════════════════════════════════════════════════════════════════════
--  74 — « PASSER LA CLASSE À… » (audit UX du 15 déc. 2026, rang 29 ; accord de Nils le 16 déc.)
--  Le propriétaire désigne un co-professeur de la classe comme nouveau propriétaire ; il redevient lui-même co-professeur.
--  Rien ne change pour les élèves (mêmes comptes, mêmes résultats). Les mails de fin d'année iront au nouveau propriétaire.
--  Garde-fous : appel par le propriétaire seulement ; le nouveau doit déjà être co-professeur ; pas au-delà de son plafond de classes
--  (8 pour un compte inscrit librement, 30 sinon : mêmes valeurs que la fonction « comptes »).
--  (« Conserver la classe une année de plus » était déjà permis par la base à tout professeur de la classe : rien à changer.)
--  Prérequis : 09. Retour en arrière : 74-passer-la-classe-retour.sql. Test : tests/74-passer-la-classe-test.sql
-- ════════════════════════════════════════════════════════════════════════════
create or replace function public.passer_classe(c uuid, nouveau uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare moi uuid := auth.uid(); n int; plafond int; nom_nouveau text;
begin
  if moi is null or not exists (select 1 from public.classes where id = c and prof_id = moi) then
    raise exception 'Seul le propriétaire de la classe peut la passer à un collègue.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.classes_profs where classe_id = c and prof_id = nouveau) then
    raise exception 'Ce collègue doit d’abord faire partie de la classe.' using errcode = 'P0001';
  end if;
  select case when p.auto_inscrit then 8 else 30 end, p.nom into plafond, nom_nouveau from public.professeurs p where p.user_id = nouveau;
  select count(*) into n from public.classes where prof_id = nouveau;
  if n >= plafond then
    raise exception 'Ce collègue a déjà % classes : il ne peut pas en recevoir une de plus.', plafond using errcode = 'P0001';
  end if;
  -- ordre : d'abord l'ancien propriétaire devient co-professeur (aucun départ : ses chapitres en cours restent)
  insert into public.classes_profs (classe_id, prof_id) values (c, moi) on conflict do nothing;
  update public.classes set prof_id = nouveau where id = c;
  delete from public.classes_profs where classe_id = c and prof_id = nouveau;
  return jsonb_build_object('ok', true, 'message', 'La classe est maintenant à ' || coalesce(nom_nouveau, 'votre collègue') || ' ; vous restez co-professeur.');
end $$;
revoke all on function public.passer_classe(uuid, uuid) from public, anon;
grant execute on function public.passer_classe(uuid, uuid) to authenticated;
select 'passer_classe' as verification where to_regprocedure('public.passer_classe(uuid,uuid)') is not null;
