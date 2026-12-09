-- ═════════════════════════════════════════════════════════════════
--  65 : « Préparer la conférence » (Energy@School) : mode « à la maison » (09/12/2026).
--
--  En plus du mode « en classe » (l'enseignant affiche les questions une par une, script 57), l'enseignant peut lancer
--  une préparation « à la maison » : il choisit une date limite (14 jours au plus) ; chaque élève tape le code quand il veut
--  et répond seul, à son rythme, aux questions. Le bilan est créé quand l'enseignant clôt la préparation ; s'il oublie,
--  il est créé automatiquement 3 jours après la date limite (pour ne rien perdre), puis les réponses sont effacées.
--  Réserve affichée à l'enseignant et rappelée dans le bilan : à la maison, les élèves peuvent chercher les réponses.
--
--  Ce qui change :
--   • conf_seances : colonnes mode ('classe' | 'maison') et limite ; un enseignant garde UNE préparation en classe à la fois,
--     mais peut avoir jusqu'à 8 préparations à la maison ouvertes (une par classe) ;
--   • conf_bilans : colonne mode (pour que le bilan rappelle la réserve) ;
--   • nouvelles fonctions : conf_creer_maison, conf_maison_liste, conf_prolonger ;
--   • fonctions modifiées : conf_purge, conf_creer, conf_en_cours, conf_etat, conf_piloter, conf_corriger, conf_cloturer,
--     conf_rejoindre (reprend la limite des codes faux du script 60), conf_courante, conf_repondre.
--  Le mode « en classe » fonctionne exactement comme avant.
--  Vie privée : élèves toujours sans compte (un numéro) ; à la maison, les réponses sont gardées jusqu'à la clôture
--  (date limite + 3 jours au plus), puis effacées : seul le bilan (totaux anonymes) est conservé.
--  Prérequis : 57 et 60 déjà exécutés. Relançable sans risque. Retour en arrière : 65-conference-maison-retour.sql.
-- ═════════════════════════════════════════════════════════════════

alter table public.conf_seances add column if not exists mode text not null default 'classe';
alter table public.conf_seances add column if not exists limite timestamptz;
alter table public.conf_seances drop constraint if exists conf_seances_mode_check;
alter table public.conf_seances add constraint conf_seances_mode_check
  check ((mode = 'classe' and limite is null) or (mode = 'maison' and limite is not null));
alter table public.conf_bilans add column if not exists mode text not null default 'classe';
alter table public.conf_bilans drop constraint if exists conf_bilans_mode_check;
alter table public.conf_bilans add constraint conf_bilans_mode_check check (mode in ('classe', 'maison'));

-- une seule préparation EN CLASSE ouverte par enseignant (les préparations à la maison sont comptées à part)
drop index if exists public.conf_seances_une_active;
create unique index if not exists conf_seances_une_active_classe on public.conf_seances (prof_id) where active and mode = 'classe';

-- ── Utilitaires internes ────────────────────────────────────────────────────

-- Clôture (bilan anonyme + effacement des réponses), sans contrôle d'identité : appelée par conf_cloturer et par la purge
create or replace function public.conf_cloturer_interne(p_id uuid, p_questions_classe jsonb) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; b uuid; nb integer; qc jsonb;
begin
  select * into s from public.conf_seances where id = p_id and active for update;
  if s.id is null then return null; end if;
  -- questions de la classe : au plus 3 textes de 300 caractères
  select coalesce(jsonb_agg(left(btrim(t), 300)), '[]'::jsonb) into qc
    from (select e #>> '{}' as t from jsonb_array_elements(case when jsonb_typeof(p_questions_classe) = 'array' then p_questions_classe else '[]'::jsonb end) e
          where btrim(coalesce(e #>> '{}', '')) <> '' limit 3) z;
  -- élèves comptés : en classe, tous ceux qui ont rejoint ; à la maison, ceux qui ont répondu à au moins une question
  if s.mode = 'maison' then
    select count(distinct invite_id) into nb from public.conf_reponses where seance_id = s.id;
  else
    select count(*) into nb from public.conf_invites where seance_id = s.id;
  end if;
  insert into public.conf_bilans (prof_id, classe, nb_eleves, questions, stats, questions_classe, mode)
    values (s.prof_id, s.classe, nb, s.questions, public.conf_stats(s.id, s.questions), qc, s.mode) returning id into b;
  update public.conf_seances set active = false, code = null, ouverte = false, terminee_le = now() where id = s.id;
  delete from public.conf_reponses where seance_id = s.id;      -- les réponses sont effacées tout de suite ; seuls restent les totaux du bilan
  return b;
end $$;
revoke all on function public.conf_cloturer_interne(uuid, jsonb) from public, anon, authenticated;

create or replace function public.conf_purge() returns void
language plpgsql volatile security definer set search_path = '' as $$
declare x uuid;
begin
  -- en classe : une préparation oubliée est fermée au bout de 24 h (sans bilan, comme avant)
  update public.conf_seances set active = false, code = null, terminee_le = now()
    where active and mode = 'classe' and cree_le < now() - interval '24 hours';
  -- à la maison : bilan créé automatiquement 3 jours après la date limite si l'enseignant ne l'a pas fait
  for x in select id from public.conf_seances where active and mode = 'maison' and limite < now() - interval '3 days' loop
    perform public.conf_cloturer_interne(x, '[]'::jsonb);
  end loop;
  -- numéros d'élèves (sans aucune donnée personnelle) : gardés 1 h après la fin pour que chacun voie « c'est terminé » ;
  -- en classe, 24 h au plus ; à la maison, jusqu'à la fin de la préparation
  delete from public.conf_invites i using public.conf_seances s where s.id = i.seance_id
    and ((not s.active and coalesce(s.terminee_le, s.cree_le) < now() - interval '1 hour')
         or (s.mode = 'classe' and i.cree_le < now() - interval '24 hours'));
  delete from public.conf_seances where not active and coalesce(terminee_le, cree_le) < now() - interval '7 days';
end $$;
revoke all on function public.conf_purge() from public, anon, authenticated;

-- ── Fonctions de l'enseignant ───────────────────────────────────────────────

create or replace function public.conf_creer(p_classe text, p_questions jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; c text;
begin
  if not public.acces_energy() then raise exception 'Votre compte n''est pas autorisé à utiliser Energy@School.' using errcode = 'P0001'; end if;
  p_classe := btrim(coalesce(p_classe, ''));
  if char_length(p_classe) not between 1 and 60 then raise exception 'Donnez un nom à la classe (60 caractères au plus).' using errcode = 'P0001'; end if;
  perform public.conf_valider_questions(p_questions);
  perform public.conf_purge();
  if exists (select 1 from public.conf_seances where prof_id = auth.uid() and active and mode = 'classe') then
    raise exception 'Une préparation en classe est déjà ouverte : reprenez-la ou terminez-la.' using errcode = 'P0001';
  end if;
  c := public.conf_code_libre();
  insert into public.conf_seances (prof_id, classe, questions, code) values (auth.uid(), p_classe, p_questions, c) returning * into s;
  return jsonb_build_object('id', s.id, 'code', s.code);
end $$;

-- Préparation à la maison : réponses ouvertes jusqu'à la fin du jour p_limite (heure de Paris), 14 jours au plus
create or replace function public.conf_creer_maison(p_classe text, p_questions jsonb, p_limite date) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; c text; auj date := (now() at time zone 'Europe/Paris')::date;
begin
  if not public.acces_energy() then raise exception 'Votre compte n''est pas autorisé à utiliser Energy@School.' using errcode = 'P0001'; end if;
  p_classe := btrim(coalesce(p_classe, ''));
  if char_length(p_classe) not between 1 and 60 then raise exception 'Donnez un nom à la classe (60 caractères au plus).' using errcode = 'P0001'; end if;
  if p_limite is null or p_limite < auj or p_limite > auj + 14 then
    raise exception 'Choisissez une date limite entre aujourd''hui et dans 14 jours.' using errcode = 'P0001';
  end if;
  perform public.conf_valider_questions(p_questions);
  perform public.conf_purge();
  if (select count(*) from public.conf_seances where prof_id = auth.uid() and active and mode = 'maison') >= 8 then
    raise exception 'Vous avez déjà 8 préparations à la maison ouvertes : terminez-en une avant d''en lancer une autre.' using errcode = 'P0001';
  end if;
  c := public.conf_code_libre();
  insert into public.conf_seances (prof_id, classe, questions, code, mode, limite, ouverte)
    values (auth.uid(), p_classe, p_questions, c, 'maison', ((p_limite + 1)::timestamp at time zone 'Europe/Paris'), true) returning * into s;
  return jsonb_build_object('id', s.id, 'code', s.code, 'limite', s.limite);
end $$;

-- Repousser (ou avancer) la date limite d'une préparation à la maison
create or replace function public.conf_prolonger(p_id uuid, p_limite date) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances; auj date := (now() at time zone 'Europe/Paris')::date;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and mode = 'maison' and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_limite is null or p_limite < auj or p_limite > (s.cree_le at time zone 'Europe/Paris')::date + 21 then
    raise exception 'La date limite doit être au plus tôt aujourd''hui, et au plus tard 3 semaines après le lancement.' using errcode = 'P0001';
  end if;
  update public.conf_seances set limite = ((p_limite + 1)::timestamp at time zone 'Europe/Paris') where id = s.id;
end $$;

-- La préparation EN CLASSE en cours (pour la reprendre après un rechargement de la page)
create or replace function public.conf_en_cours() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.conf_seances where prof_id = auth.uid() and active and mode = 'classe' and public.acces_energy();
$$;

-- Les préparations à la maison ouvertes de l'enseignant
create or replace function public.conf_maison_liste() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'classe', s.classe, 'code', s.code, 'limite', s.limite, 'cree_le', s.cree_le,
           'nb_eleves', (select count(*) from public.conf_invites i where i.seance_id = s.id),
           'nb_termines', (select count(*) from (select r.invite_id from public.conf_reponses r where r.seance_id = s.id
                                                 group by r.invite_id having count(*) >= jsonb_array_length(s.questions)) z))
         order by s.limite), '[]'::jsonb)
    from public.conf_seances s where s.prof_id = auth.uid() and s.active and s.mode = 'maison' and public.acces_energy();
$$;

create or replace function public.conf_etat(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable.' using errcode = 'P0001'; end if;
  return jsonb_build_object('id', s.id, 'classe', s.classe, 'code', s.code, 'active', s.active, 'courante', s.courante, 'ouverte', s.ouverte,
    'mode', s.mode, 'limite', s.limite,
    'corrigees', to_jsonb(s.corrigees), 'questions', s.questions, 'stats', public.conf_stats(s.id, s.questions),
    'nb_eleves', (select count(*) from public.conf_invites where seance_id = s.id),
    'nb_termines', (select count(*) from (select r.invite_id from public.conf_reponses r where r.seance_id = s.id
                                          group by r.invite_id having count(*) >= jsonb_array_length(s.questions)) z));
end $$;

create or replace function public.conf_piloter(p_id uuid, p_courante smallint, p_ouverte boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and mode = 'classe' and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_courante < -1 or p_courante >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  update public.conf_seances set courante = p_courante, ouverte = (coalesce(p_ouverte, false) and p_courante >= 0) where id = s.id;
end $$;

-- Afficher (ou masquer) la correction d'une question aux élèves : en classe seulement
create or replace function public.conf_corriger(p_id uuid, p_num smallint, p_afficher boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare s public.conf_seances;
begin
  select * into s from public.conf_seances where id = p_id and prof_id = auth.uid() and active and mode = 'classe' and public.acces_energy();
  if s.id is null then raise exception 'Préparation introuvable ou terminée.' using errcode = 'P0001'; end if;
  if p_num < 0 or p_num >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  update public.conf_seances set corrigees = case when p_afficher then (select array_agg(distinct x order by x) from unnest(s.corrigees || p_num) x)
                                                  else array_remove(s.corrigees, p_num) end where id = s.id;
end $$;

create or replace function public.conf_cloturer(p_id uuid, p_questions_classe jsonb) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.conf_seances where id = p_id and prof_id = auth.uid() and active and public.acces_energy()) then
    raise exception 'Préparation introuvable ou déjà terminée.' using errcode = 'P0001';
  end if;
  return public.conf_cloturer_interne(p_id, p_questions_classe);
end $$;

-- ── Fonctions des élèves (sans connexion) ───────────────────────────────────

-- Même limite des codes faux que le script 60 ; en plus : refus après la date limite d'une préparation à la maison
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
  if s.mode = 'maison' and now() >= s.limite then
    raise exception 'La date limite de ce questionnaire est passée : il n''accepte plus de réponses.' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('conf_invites:' || s.id::text));
  select count(*), coalesce(max(numero), 0) into n, m from public.conf_invites where seance_id = s.id;
  if n >= 80 then raise exception 'Cette séance est complète (80 élèves au maximum).' using errcode = 'P0001'; end if;
  insert into public.conf_invites (seance_id, numero) values (s.id, m + 1) returning * into inv;
  return jsonb_build_object('jeton', inv.jeton, 'numero', inv.numero, 'classe', s.classe, 'mode', s.mode);
end $$;

-- Ce que voit un élève.
--  En classe : la question courante, sa réponse ; la bonne réponse SEULEMENT si l'enseignant a choisi de l'afficher (comme avant).
--  À la maison : toutes les questions (énoncés et choix, JAMAIS la bonne réponse), ses réponses, la date limite.
create or replace function public.conf_courante(p_jeton uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare inv public.conf_invites; s public.conf_seances; r public.conf_reponses; q jsonb; res jsonb; corr boolean; mes jsonb;
begin
  select * into inv from public.conf_invites where jeton = p_jeton;
  if inv.id is null then return jsonb_build_object('inconnu', true); end if;
  select * into s from public.conf_seances where id = inv.seance_id;
  if not s.active then return jsonb_build_object('fin', true, 'classe', s.classe, 'numero', inv.numero, 'mode', s.mode); end if;
  if s.mode = 'maison' then
    select coalesce(jsonb_object_agg(x.num_q::text, jsonb_build_object('choix', x.choix, 'sur', x.est_sur)), '{}'::jsonb) into mes
      from public.conf_reponses x where x.invite_id = inv.id;
    return jsonb_build_object('seance', true, 'mode', 'maison', 'classe', s.classe, 'numero', inv.numero, 'nb_questions', jsonb_array_length(s.questions),
      'limite', s.limite, 'ouverte', now() < s.limite, 'mes_reponses', mes,
      'questions', (select jsonb_agg(jsonb_build_object('enonce', e -> 'enonce', 'choix', e -> 'choix') order by o) from jsonb_array_elements(s.questions) with ordinality t(e, o)));
  end if;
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
  select * into s from public.conf_seances where id = inv.seance_id and active;
  if s.id is null then raise exception 'Ce questionnaire est terminé.' using errcode = 'P0001'; end if;
  if s.mode = 'maison' then
    if now() >= s.limite then raise exception 'La date limite est passée : les réponses sont fermées.' using errcode = 'P0001'; end if;
    if p_num is null or p_num < 0 or p_num >= jsonb_array_length(s.questions) then raise exception 'Question inconnue.' using errcode = 'P0001'; end if;
  elsif not (s.ouverte and s.courante = p_num) then
    raise exception 'Cette question n''est pas (ou plus) ouverte.' using errcode = 'P0001';
  end if;
  if p_choix is null or p_choix < 0 or p_choix >= jsonb_array_length(s.questions -> p_num -> 'choix') or p_sur is null then
    raise exception 'Réponse invalide.' using errcode = 'P0001';
  end if;
  insert into public.conf_reponses (invite_id, seance_id, num_q, choix, est_sur, maj) values (inv.id, s.id, p_num, p_choix, p_sur, now())
    on conflict (invite_id, num_q) do update set choix = excluded.choix, est_sur = excluded.est_sur, maj = now();
end $$;

revoke all on function public.conf_creer(text, jsonb), public.conf_creer_maison(text, jsonb, date), public.conf_prolonger(uuid, date),
  public.conf_en_cours(), public.conf_maison_liste(), public.conf_etat(uuid), public.conf_piloter(uuid, smallint, boolean),
  public.conf_corriger(uuid, smallint, boolean), public.conf_cloturer(uuid, jsonb) from public, anon;
grant execute on function public.conf_creer(text, jsonb), public.conf_creer_maison(text, jsonb, date), public.conf_prolonger(uuid, date),
  public.conf_en_cours(), public.conf_maison_liste(), public.conf_etat(uuid), public.conf_piloter(uuid, smallint, boolean),
  public.conf_corriger(uuid, smallint, boolean), public.conf_cloturer(uuid, jsonb) to authenticated;
revoke all on function public.conf_rejoindre(text), public.conf_courante(uuid), public.conf_repondre(uuid, smallint, smallint, boolean) from public;
grant execute on function public.conf_rejoindre(text), public.conf_courante(uuid), public.conf_repondre(uuid, smallint, smallint, boolean) to anon, authenticated;

-- Vérification : doit afficher 3 lignes (conf_creer_maison, conf_maison_liste, conf_prolonger)
select proname as verification from pg_proc where pronamespace = 'public'::regnamespace and proname in ('conf_creer_maison', 'conf_maison_liste', 'conf_prolonger') order by 1;
