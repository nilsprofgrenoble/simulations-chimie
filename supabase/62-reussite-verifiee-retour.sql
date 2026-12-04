-- Retour en arrière du script 62 : enlève le bouton « C'est vérifié » et remet les règles du script 61.
-- Les réussites marquées « vérifiées » redeviennent « à vérifier » si elles remplissent une règle.
drop function if exists public.verifier_reussite(bigint, boolean);

create or replace function public.activites_controle()
returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    new.debut := now();
    new.maj   := now();
    new.cree_reussi := coalesce(new.reussi, false);
    new.reussi_le   := case when coalesce(new.reussi, false) then now() end;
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
    new.maj     := now();
    new.cree_reussi := old.cree_reussi;
    -- verrou : ces valeurs ne font que monter
    new.essais           := greatest(coalesce(new.essais, 0), coalesce(old.essais, 0));
    new.corrections_vues := greatest(coalesce(new.corrections_vues, 0), coalesce(old.corrections_vues, 0));
    new.duree_s          := greatest(coalesce(new.duree_s, 0), coalesce(old.duree_s, 0));
    new.reussi           := coalesce(new.reussi, false) or coalesce(old.reussi, false);
    new.reussi_le        := coalesce(old.reussi_le, case when new.reussi then now() end);
  end if;
  return new;
end $$;
revoke all on function public.activites_controle() from public, anon, authenticated;

create or replace function public.a_verifier(a public.activites)
returns text language sql stable set search_path = '' as $$
  select case
    when not coalesce(a.reussi, false) or a.cle like 'sim:%' then null
    when a.cle ~ '^[0-9]{1,3}:defi\.' and not exists (
           select 1 from public.activites b
           where b.user_id = a.user_id
             and b.cle like 'sim:' || split_part(a.cle, ':', 1) || ':%'
             and b.debut < coalesce(a.reussi_le, a.maj) + interval '2 hours'
             and b.maj   > a.debut - interval '2 hours')
      then 'défi réussi sans aucun temps passé sur la simulation'
    when a.cle !~ '^[0-9]{1,3}:defi\.' and a.cree_reussi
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

alter table public.activites drop column if exists verifie_le;
delete from public.classement_cache where id = 1;
