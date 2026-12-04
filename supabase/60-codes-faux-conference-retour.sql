-- Retour en arrière du script 60 : remet « conf_rejoindre » comme dans le script 57 (sans limite).
create or replace function public.conf_rejoindre(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; n integer; m integer; inv public.conf_invites;
begin
  perform public.conf_purge();
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select * into s from public.conf_seances where code = p_code and active;
  if s.id is null then raise exception 'Aucune préparation ouverte avec ce code. Vérifie le code affiché au tableau.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('conf_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.conf_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.conf_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'classe', s.classe);
end $$;
