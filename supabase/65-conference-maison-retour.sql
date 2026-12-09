-- Retour en arrière du script 65 : supprime le mode « à la maison » et remet les fonctions des scripts 57 et 60.
-- ATTENTION : les préparations à la maison encore ouvertes sont supprimées (sans bilan). Les bilans déjà créés sont gardés.
delete from public.conf_seances where mode = 'maison';
drop function if exists public.conf_creer_maison(text, jsonb, date);
drop function if exists public.conf_prolonger(uuid, date);
drop function if exists public.conf_maison_liste();
drop index if exists public.conf_seances_une_active_classe;
create unique index if not exists conf_seances_une_active on public.conf_seances (prof_id) where active;

create or replace function public.conf_purge() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.conf_seances set active = false, code = null, terminee_le = now() where active and cree_le < now() - interval '24 hours';
  -- les numéros d'élèves (sans aucune donnée personnelle) restent 1 h après la fin pour que chacun voie « c'est terminé »
  delete from public.conf_invites i using public.conf_seances s where s.id = i.seance_id
    and ((not s.active and coalesce(s.terminee_le, s.cree_le) < now() - interval '1 hour') or i.cree_le < now() - interval '24 hours');
  delete from public.conf_seances where not active and coalesce(terminee_le, cree_le) < now() - interval '7 days';
end $$;

create or replace function public.conf_creer(p_classe text, p_questions jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; c text;
begin
  if not public.acces_energy() then raise exception 'Votre compte n''est pas autorisé à utiliser Energy@School.' using errcode = 'P0001'; end if;
  p_classe := btrim(coalesce(p_classe, ''));
  if char_length(p_classe) not between 1 and 60 then raise exception 'Donnez un nom à la classe (60 caractères au plus).' using errcode = 'P0001'; end if;
  perform public.conf_valider_questions(p_questions);
  perform public.conf_purge();
  if exists (select 1 from public.conf_seances where prof_id = auth.uid() and active) then
    raise exception 'Une préparation est déjà ouverte : reprenez-la ou terminez-la.' using errcode = 'P0001';
  end if;
  c := public.conf_code_libre();
  insert into public.conf_seances (prof_id, classe, questions, code) values (auth.uid(), p_classe, p_questions, c) returning * into s;
  return jsonb_build_object('id', s.id, 'code', s.code);
end $$;

create or replace function public.conf_en_cours() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.conf_seances where prof_id = auth.uid() and active and public.acces_energy();
$$;

create or replace function public.conf_etat(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable.' using errcode = 'P0001'; end if;
  return jsonb_build_object('id', s.id, 'classe', s.classe, 'code', s.code, 'active', s.active, 'courante', s.courante, 'ouverte', s.ouverte,
    'corrigees', to_jsonb(s.corrigees), 'questions', s.questions, 'stats', public.conf_stats(s.id, s.questions),
    'nb_eleves', (select count(*) from public.conf_invites where seance_id = s.id));
end $$;

create or replace function public.conf_piloter(p_id uuid, p_courante smallint, p_ouverte boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_courante < -1 or p_courante >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  update public.conf_seances set courante = p_courante, ouverte = (coalesce(p_ouverte, false) and p_courante >= 0) where id = s.id;
end $$;

create or replace function public.conf_corriger(p_id uuid, p_num smallint, p_afficher boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_num < 0 or p_num >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  update public.conf_seances set corrigees = case when p_afficher then (select array_agg(distinct x order by x) from unnest(s.corrigees || p_num) x)
                                                  else array_remove(s.corrigees, p_num) end where id = s.id;
end $$;

create or replace function public.conf_cloturer(p_id uuid, p_questions_classe jsonb) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; b uuid; nb integer; qc jsonb;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou déjà terminée.' using errcode = 'P0001'; end if;
  -- questions de la classe : au plus 3 textes de 300 caractères
  select coalesce(jsonb_agg(left(btrim(t), 300)), '[]'::jsonb) into qc
    from (select e #>> '{}' as t from jsonb_array_elements(case when jsonb_typeof(p_questions_classe) = 'array' then p_questions_classe else '[]'::jsonb end) e
          where btrim(coalesce(e #>> '{}', '')) <> '' limit 3) z;
  select count(*) into nb from public.conf_invites where seance_id = s.id;
  insert into public.conf_bilans (prof_id, classe, nb_eleves, questions, stats, questions_classe)
    values (s.prof_id, s.classe, nb, s.questions, public.conf_stats(s.id, s.questions), qc) returning id into b;
  update public.conf_seances set active = false, code = null, ouverte = false, terminee_le = now() where id = s.id;
  delete from public.conf_reponses where seance_id = s.id;      -- les réponses sont effacées tout de suite ; seuls restent les totaux du bilan
  return b;
end $$;

create or replace function public.conf_courante(p_jeton uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare inv public.conf_invites; s public.conf_seances; r public.conf_reponses; q jsonb; res jsonb; corr boolean;
begin
  select * into inv from public.conf_invites where jeton = p_jeton;
  if inv.id is null then return jsonb_build_object('inconnu', true); end if;
  select * into s from public.conf_seances where id = inv.seance_id;
  if not s.active then return jsonb_build_object('fin', true, 'classe', s.classe, 'numero', inv.numero); end if;
  if s.courante < 0 then
    return jsonb_build_object('seance', true, 'classe', s.classe, 'numero', inv.numero, 'nb_questions', jsonb_array_length(s.questions), 'question', null);
  end if;
  q := s.questions -> s.courante;
  select * into r from public.conf_reponses where invite_id = inv.id and num_q = s.courante;
  corr := s.courante = any (s.corrigees);
  res := jsonb_build_object('indice', s.courante, 'enonce', q -> 'enonce', 'choix', q -> 'choix', 'ouverte', s.ouverte, 'corrigee', corr,
    'ma_reponse', case when r.invite_id is null then null else jsonb_build_object('choix', r.choix, 'sur', r.est_sur) end);
  if corr then res := res || jsonb_build_object('bonne', q -> 'bonne', 'explication', q -> 'explication'); end if;
  return jsonb_build_object('seance', true, 'classe', s.classe, 'numero', inv.numero, 'nb_questions', jsonb_array_length(s.questions), 'question', res);
end $$;

create or replace function public.conf_repondre(p_jeton uuid, p_num smallint, p_choix smallint, p_sur boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare inv public.conf_invites; s public.conf_seances;
begin
  select * into inv from public.conf_invites where jeton = p_jeton;
  if inv.id is null then raise exception 'Ta place dans la séance a expiré : retape le code.' using errcode = 'P0001'; end if;
  select * into s from public.conf_seances where id = inv.seance_id and active and ouverte and courante = p_num;
  if s.id is null then raise exception 'Cette question n''est pas (ou plus) ouverte.' using errcode = 'P0001'; end if;
  if p_choix is null or p_choix < 0 or p_choix >= jsonb_array_length(s.questions -> p_num -> 'choix') or p_sur is null then
    raise exception 'Réponse invalide.' using errcode = 'P0001';
  end if;
  insert into public.conf_reponses (invite_id, seance_id, num_q, choix, est_sur, maj) values (inv.id, s.id, p_num, p_choix, p_sur, now())
    on conflict (invite_id, num_q) do update set choix = excluded.choix, est_sur = excluded.est_sur, maj = now();
end $$;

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

drop function if exists public.conf_cloturer_interne(uuid, jsonb);
revoke all on function public.conf_purge() from public, anon, authenticated;
alter table public.conf_seances drop constraint if exists conf_seances_mode_check;
alter table public.conf_seances drop column if exists limite;
alter table public.conf_seances drop column if exists mode;
alter table public.conf_bilans drop constraint if exists conf_bilans_mode_check;
alter table public.conf_bilans drop column if exists mode;
