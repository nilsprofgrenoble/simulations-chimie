-- ════════════════════════════════════════════════════════════════════════════
--  BOUTON « C'EST VÉRIFIÉ » (suite du script 61)
--  Le professeur lève le signalement d'une réussite « à vérifier » : elle revient dans les classements
--  et n'est plus listée. Il peut revenir sur sa décision (« Annuler »).
--  Seul un professeur de la classe de l'élève peut le faire (fonction verifier_reussite) ; l'élève ne le peut pas.
--  Sans risque, peut être relancé. Retour en arrière : 62-reussite-verifiee-retour.sql
-- ════════════════════════════════════════════════════════════════════════════

alter table public.activites add column if not exists verifie_le timestamptz;   -- aucun droit d'écriture pour les comptes

-- Le déclencheur garde tout ce que faisait le script 61. Seule nouveauté : quand seule la marque « vérifié » change
-- (fonction ci-dessous), la date de dernière activité de l'élève n'est pas modifiée.
create or replace function public.activites_controle()
returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    new.debut := now();
    new.maj   := now();
    new.cree_reussi := coalesce(new.reussi, false);
    new.reussi_le   := case when coalesce(new.reussi, false) then now() end;
    new.verifie_le  := null;
    select count(*) into n from public.activites where user_id = new.user_id and debut > now() - interval '1 day';
    if n >= 1000 then
      raise exception 'Trop d''enregistrements aujourd''hui pour ce compte.' using errcode = 'P0001';
    end if;
    select count(*) into n from public.activites where user_id = new.user_id;
    if n >= 20000 then
      raise exception 'Nombre maximal d''enregistrements atteint pour ce compte.' using errcode = 'P0001';
    end if;
  else
    new.id      := old.id;
    new.user_id := old.user_id;
    new.cle     := old.cle;
    new.debut   := old.debut;
    new.cree_reussi := old.cree_reussi;
    if new.verifie_le is distinct from old.verifie_le then
      new.maj := old.maj;                      -- décision du professeur : l'activité de l'élève ne bouge pas
    else
      new.maj := now();
    end if;
    new.essais           := greatest(coalesce(new.essais, 0), coalesce(old.essais, 0));
    new.corrections_vues := greatest(coalesce(new.corrections_vues, 0), coalesce(old.corrections_vues, 0));
    new.duree_s          := greatest(coalesce(new.duree_s, 0), coalesce(old.duree_s, 0));
    new.reussi           := coalesce(new.reussi, false) or coalesce(old.reussi, false);
    new.reussi_le        := coalesce(old.reussi_le, case when new.reussi then now() end);
  end if;
  return new;
end $$;
revoke all on function public.activites_controle() from public, anon, authenticated;

-- Même règle que le script 61, plus : une réussite vérifiée par le professeur n'est plus « à vérifier ».
-- Règle 2 précisée : une ligne créée « déjà réussie » n'est pas signalée si l'élève avait déjà réussi ce même exercice
-- dans une ligne précédente (réaffichage d'un exercice déjà réussi, par d'anciennes versions du site gardées en mémoire).
create or replace function public.a_verifier(a public.activites)
returns text language sql stable set search_path = '' as $$
  select case
    when not coalesce(a.reussi, false) or a.cle like 'sim:%' or a.verifie_le is not null then null
    when a.cle ~ '^[0-9]{1,3}:defi\.' and not exists (
           select 1 from public.activites b
           where b.user_id = a.user_id
             and b.cle like 'sim:' || split_part(a.cle, ':', 1) || ':%'
             and b.debut < coalesce(a.reussi_le, a.maj) + interval '2 hours'
             and b.maj   > a.debut - interval '2 hours')
      then 'défi réussi sans aucun temps passé sur la simulation'
    when a.cle !~ '^[0-9]{1,3}:defi\.' and a.cree_reussi and not exists (
           select 1 from public.activites b
           where b.user_id = a.user_id and b.cle = a.cle and b.reussi and not b.cree_reussi and b.id < a.id)
      then 'exercice enregistré déjà réussi, sans essai préalable'
    when (select count(*) from public.activites b
           where b.user_id = a.user_id and b.reussi and b.cle not like 'sim:%'
             and coalesce(b.reussi_le, b.maj) between coalesce(a.reussi_le, a.maj) - interval '1 minute' and coalesce(a.reussi_le, a.maj)) > 10
      or (select count(*) from public.activites b
           where b.user_id = a.user_id and b.reussi and b.cle not like 'sim:%'
             and coalesce(b.reussi_le, b.maj) between coalesce(a.reussi_le, a.maj) - interval '10 minutes' and coalesce(a.reussi_le, a.maj)) > 60
      then 'trop de réussites en très peu de temps'
  end
$$;
revoke all on function public.a_verifier(public.activites) from public, anon;
grant execute on function public.a_verifier(public.activites) to authenticated, service_role;

-- « C'est vérifié » (verifie = true) ou « Annuler » (verifie = false), pour une ligne d'un élève de ses classes
create or replace function public.verifier_reussite(ligne bigint, verifie boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  select user_id into u from public.activites where id = ligne;
  if u is null or not coalesce(public.prof_de_eleve(u), false) then
    raise exception 'Accès refusé.' using errcode = '42501';
  end if;
  update public.activites set verifie_le = case when coalesce(verifie, true) then now() end where id = ligne;
  delete from public.classement_cache where id = 1;   -- le classement public est recalculé tout de suite
end $$;
revoke all on function public.verifier_reussite(bigint, boolean) from public, anon;
grant execute on function public.verifier_reussite(bigint, boolean) to authenticated;
