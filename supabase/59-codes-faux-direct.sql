-- ═════════════════════════════════════════════════════════════════
--  QUESTIONS EN DIRECT AVEC CODE : limite des codes faux (avant : aucune limite, on pouvait tester 1 000 000 de codes).
--  Chaque code à 6 chiffres qui ne correspond à aucune séance ouverte est noté, avec une empreinte de l'adresse réseau
--  (jamais l'adresse elle-même), effacée au bout de 24 h. Depuis un même réseau :
--    - 200 codes faux en 10 minutes  → blocage jusqu'à ce que ça redescende (environ 10 minutes) ;
--    - 1 000 codes faux en 24 h      → blocage jusqu'à ce que ça redescende.
--  Pourquoi si large : une classe de 35 élèves derrière le même wifi, avec un code mal recopié du tableau, fait
--  35 × 3 essais = environ 105 codes faux. Le code juste n'est jamais compté. Une faute de frappe sur la longueur
--  (5 chiffres au lieu de 6) n'est pas comptée non plus.
--  Le site n'a pas à changer : un code faux reçoit toujours le même message, avec le même type de réponse (400).
--  Prérequis : 51 déjà exécuté. Relançable sans risque. Pour revenir en arrière : 59-codes-faux-direct-retour.sql.
-- ═════════════════════════════════════════════════════════════════
create table if not exists public.direct_codes_faux (
  id      bigint generated always as identity primary key,
  cle     text not null,
  source  text not null,
  cree_le timestamptz not null default now()
);
create index if not exists direct_codes_faux_cle_idx on public.direct_codes_faux (cle, cree_le desc);
alter table public.direct_codes_faux enable row level security;
revoke all on public.direct_codes_faux from public, anon, authenticated;

-- Empreinte de l'appelant. On prend, dans l'ordre, l'adresse fournie par Cloudflare (non falsifiable par le visiteur),
-- puis x-real-ip, puis la DERNIÈRE adresse de x-forwarded-for (la première peut être inventée par le visiteur).
create or replace function public.direct_cle_appelant(out cle text, out source text)
language plpgsql stable set search_path = '' as $$
declare h jsonb; ip text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::jsonb; exception when others then h := null; end;
  ip := nullif(btrim(h ->> 'cf-connecting-ip'), '');
  if ip is not null then source := 'cf';
  else
    ip := nullif(btrim(h ->> 'x-real-ip'), '');
    if ip is not null then source := 'real';
    else
      ip := nullif(btrim((regexp_split_to_array(coalesce(h ->> 'x-forwarded-for', ''), '\s*,\s*'))[array_length(regexp_split_to_array(coalesce(h ->> 'x-forwarded-for', ''), '\s*,\s*'), 1)]), '');
      if ip is not null then source := 'xff'; else ip := 'inconnu'; source := 'inconnu'; end if;
    end if;
  end if;
  cle := left(md5('direct:' || ip), 16);
end $$;
revoke all on function public.direct_cle_appelant() from public, anon, authenticated;

create or replace function public.direct_rejoindre(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.direct_seances; n integer; m integer; inv public.direct_invites; k text; src text; recents integer; du_jour integer;
begin
  perform public.direct_purge_invites();
  delete from public.direct_codes_faux where cree_le < now() - interval '24 hours';
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select c.cle, c.source into k, src from public.direct_cle_appelant() c;
  select count(*) filter (where cree_le > now() - interval '10 minutes'), count(*) into recents, du_jour
    from public.direct_codes_faux where cle = k;
  if recents >= 200 or du_jour >= 1000 then
    raise exception 'Trop de codes essayés depuis ce réseau. Patientez 10 minutes, puis vérifiez le code affiché au tableau.' using errcode = 'P0001';
  end if;
  select * into s from public.direct_seances where code = p_code and active and avec_code;
  if s.id is null then
    -- Un code faux doit être NOTÉ : on répond sans « raise » (un « raise » annulerait l'écriture). Réponse 400 + message, comme avant.
    insert into public.direct_codes_faux (cle, source) values (k, src);
    perform set_config('response.status', '400', true);
    return jsonb_build_object('message', 'Aucune séance ouverte avec ce code. Vérifie le code affiché au tableau.');
  end if;
  perform pg_advisory_xact_lock(hashtext('direct_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.direct_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.direct_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'titre', s.titre);
end $$;

-- Vérification : doit afficher « direct_cle_appelant » et « direct_rejoindre »
select proname as verification from pg_proc where pronamespace = 'public'::regnamespace and proname in ('direct_cle_appelant', 'direct_rejoindre');
