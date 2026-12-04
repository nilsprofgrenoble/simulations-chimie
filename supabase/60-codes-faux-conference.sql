-- ═════════════════════════════════════════════════════════════════
--  « PRÉPARER LA CONFÉRENCE » (Energy@School) : même limite des codes faux que pour les questions en direct (script 59).
--  Depuis un même réseau : 200 codes faux en 10 minutes ou 1 000 en 24 h → blocage jusqu'à ce que ça redescende.
--  Une classe de 35 qui recopie mal le code (environ 105 essais) passe sans problème ; le code juste n'est jamais compté.
--  Le site d'Energy@School n'a pas à changer : même message, même type de réponse (400).
--  Prérequis : 57 et 59 déjà exécutés (on réutilise la fonction direct_cle_appelant). Relançable sans risque.
--  Retour en arrière : 60-codes-faux-conference-retour.sql.
-- ═════════════════════════════════════════════════════════════════
create table if not exists public.conf_codes_faux (
  id      bigint generated always as identity primary key,
  cle     text not null,
  source  text not null,
  cree_le timestamptz not null default now()
);
create index if not exists conf_codes_faux_cle_idx on public.conf_codes_faux (cle, cree_le desc);
alter table public.conf_codes_faux enable row level security;
revoke all on public.conf_codes_faux from public, anon, authenticated;

create or replace function public.conf_rejoindre(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; n integer; m integer; inv public.conf_invites; k text; src text; recents integer; du_jour integer;
begin
  perform public.conf_purge();
  delete from public.conf_codes_faux where cree_le < now() - interval '24 hours';
  p_code := regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  if length(p_code) <> 6 then raise exception 'Le code compte 6 chiffres.' using errcode = 'P0001'; end if;
  select c.cle, c.source into k, src from public.direct_cle_appelant() c;
  select count(*) filter (where cree_le > now() - interval '10 minutes'), count(*) into recents, du_jour
    from public.conf_codes_faux where cle = k;
  if recents >= 200 or du_jour >= 1000 then
    raise exception 'Trop de codes essayés depuis ce réseau. Patientez 10 minutes, puis vérifiez le code affiché au tableau.' using errcode = 'P0001';
  end if;
  select * into s from public.conf_seances where code = p_code and active;
  if s.id is null then
    -- Un code faux doit être NOTÉ : réponse sans « raise » (qui annulerait l'écriture), avec le statut 400 et le même message qu'avant.
    insert into public.conf_codes_faux (cle, source) values (k, src);
    perform set_config('response.status', '400', true);
    return jsonb_build_object('message', 'Aucune préparation ouverte avec ce code. Vérifie le code affiché au tableau.');
  end if;
  perform pg_advisory_xact_lock(hashtext('conf_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.conf_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.conf_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'classe', s.classe);
end $$;

-- Vérification : doit afficher « conf_rejoindre »
select proname as verification from pg_proc where pronamespace = 'public'::regnamespace and proname = 'conf_rejoindre';
