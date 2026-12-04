-- Retour en arrière du script 59 : remet la fonction « direct_rejoindre » telle qu'elle était dans le script 51 (sans limite).
create or replace function public.direct_rejoindre(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.direct_seances; n integer; m integer; inv public.direct_invites;
begin
  perform public.direct_purge_invites();
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select * into s from public.direct_seances where code = p_code and active and avec_code;
  if s.id is null then raise exception 'Aucune séance ouverte avec ce code. Vérifie le code affiché au tableau.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('direct_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.direct_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.direct_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'titre', s.titre);
end $$;
