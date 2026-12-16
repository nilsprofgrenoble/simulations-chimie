-- ════════════════════════════════════════════════════════════════════════════
--  72 — INVITER UN COLLÈGUE DANS UNE CLASSE, MÊME SANS COMPTE (audit UX du 15 déc. 2026, rang 26 ; accord de Nils le 16 déc.)
--  • Tout professeur de la classe (propriétaire OU co-professeur) peut inviter. Retirer un collègue reste réservé au propriétaire.
--  • inviter_collegue(classe, adresse, envoyer) :
--      – le collègue a déjà un compte professeur → il rejoint la classe tout de suite (aucun mail) ;
--      – sinon, adresse ACADÉMIQUE seulement (même liste que l'inscription libre) : « envoyer = false » ne fait que répondre
--        « pas de compte » ; « envoyer = true » (clic explicite sur « Envoyer l'invitation ») enregistre l'invitation et envoie
--        UN mail qui dit qui invite et dans quelle classe, avec le lien de création du compte.
--      Limites : 5 co-professeurs par classe, 10 invitations par professeur et par jour, une seule par adresse et par classe en 7 jours.
--  • accepter_invitations() : à la première visite de « Mes classes », le nouveau professeur rejoint les classes où on l'a invité
--    (adresse de connexion CONFIRMÉE : il a cliqué le lien reçu, l'adresse est bien à lui). Invitations valables 14 jours.
--  • L'adresse invitée n'est visible que par le professeur qui a invité (mes_invitations) ; elle est effacée à l'acceptation,
--    à l'annulation ou au bout de 14 jours.
--  Prérequis : 09, 55 (clé Brevo dans le Vault). Retour en arrière : 72-invitations-classe-retour.sql. Test : tests/72-invitations-classe-test.sql
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.invitations_classe (
  id uuid primary key default gen_random_uuid(),
  classe_id uuid not null references public.classes (id) on delete cascade,
  email text not null check (email = lower(email) and char_length(email) <= 200),
  invite_par uuid not null references public.professeurs (user_id) on delete cascade,
  cree_le timestamptz not null default now()
);
create index if not exists invitations_classe_email on public.invitations_classe (email);
alter table public.invitations_classe enable row level security;
-- aucune règle : la table ne se lit et ne s'écrit que par les fonctions ci-dessous
revoke all on public.invitations_classe from public, anon, authenticated;

create or replace function public.adresse_academique(e text)
returns boolean language sql immutable set search_path = '' as $$
  select lower(e) ~ '^[a-z0-9._-]+@(ac-aix-marseille|ac-amiens|ac-besancon|ac-bordeaux|ac-caen|ac-clermont|ac-corse|ac-creteil|ac-dijon|ac-grenoble|ac-guadeloupe|ac-guyane|ac-lille|ac-limoges|ac-lyon|ac-martinique|ac-mayotte|ac-montpellier|ac-nancy-metz|ac-nantes|ac-nice|ac-normandie|ac-orleans-tours|ac-paris|ac-poitiers|ac-reims|ac-rennes|ac-reunion|ac-rouen|ac-strasbourg|ac-toulouse|ac-versailles)\.fr$'
      or lower(e) ~ '^[a-z0-9._-]+@(ac-noumea\.nc|ac-wf\.wf)$';
$$;
revoke all on function public.adresse_academique(text) from public, anon;
grant execute on function public.adresse_academique(text) to authenticated;

create or replace function public.html_sur(t text)
returns text language sql immutable set search_path = '' as $$
  select replace(replace(replace(replace(coalesce(t, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;');
$$;
revoke all on function public.html_sur(text) from public, anon, authenticated;

-- Réponse : statut = 'ajoute' | 'deja' | 'sans_compte' | 'invite' ; message en français pour le professeur
create or replace function public.inviter_collegue(c uuid, e text, envoyer boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  moi uuid := auth.uid();
  adr text := lower(trim(coalesce(e, '')));
  cl record; nom_moi text; co uuid; n int; cle text; lien text := 'https://paillasse-virtuelle.fr/?sim=39&profil=prof&invitation=1';
  sujet text; texte text; html text;
begin
  if moi is null or not public.prof_de_classe(c) then
    raise exception 'Seuls les professeurs de la classe peuvent inviter un collègue.' using errcode = '42501';
  end if;
  if adr !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' or char_length(adr) > 200 then
    raise exception 'Adresse email invalide.' using errcode = '22023';
  end if;
  select id, nom, prof_id into cl from public.classes where id = c;
  select p.nom into nom_moi from public.professeurs p where p.user_id = moi;

  -- 1. le collègue a déjà un compte professeur : il rejoint la classe
  co := public.prof_par_email(adr);
  if co is not null then
    if co = cl.prof_id or exists (select 1 from public.classes_profs where classe_id = c and prof_id = co) then
      return jsonb_build_object('statut', 'deja', 'message', 'Ce collègue fait déjà partie de la classe.');
    end if;
    select count(*) into n from public.classes_profs where classe_id = c;
    if n >= 5 then raise exception 'Une classe peut avoir 5 co-professeurs au plus.' using errcode = 'P0001'; end if;
    insert into public.classes_profs (classe_id, prof_id) values (c, co) on conflict do nothing;
    return jsonb_build_object('statut', 'ajoute', 'message', 'Votre collègue fait maintenant partie de la classe : il la voit dans « Mes classes ».');
  end if;

  -- 2. pas de compte : seulement une adresse académique
  if not public.adresse_academique(adr) then
    return jsonb_build_object('statut', 'sans_compte', 'academique', false,
      'message', 'Aucun compte enseignant avec cette adresse, et ce n’est pas une adresse académique : votre collègue doit d’abord créer son compte (ou écrivez à l’administrateur du site).');
  end if;
  if not envoyer then
    return jsonb_build_object('statut', 'sans_compte', 'academique', true,
      'message', 'Votre collègue n’a pas encore de compte enseignant.');
  end if;

  -- 3. invitation par mail, sur clic explicite
  delete from public.invitations_classe where cree_le < now() - interval '14 days';
  if exists (select 1 from public.invitations_classe where classe_id = c and email = adr and cree_le > now() - interval '7 days') then
    raise exception 'Une invitation est déjà partie vers cette adresse cette semaine.' using errcode = 'P0001';
  end if;
  select count(*) into n from public.invitations_classe where invite_par = moi and cree_le > now() - interval '1 day';
  if n >= 10 then raise exception 'Vous avez déjà envoyé 10 invitations aujourd’hui : réessayez demain.' using errcode = 'P0001'; end if;
  select count(*) into n from public.classes_profs where classe_id = c;
  if n >= 5 then raise exception 'Une classe peut avoir 5 co-professeurs au plus.' using errcode = 'P0001'; end if;

  select decrypted_secret into cle from vault.decrypted_secrets where name = 'brevo_api_key' limit 1;
  if cle is null or cle = '' then raise exception 'Envoi des mails indisponible pour le moment.' using errcode = 'P0001'; end if;

  insert into public.invitations_classe (classe_id, email, invite_par) values (c, adr, moi);
  sujet := coalesce(nom_moi, 'Un collègue') || ' vous invite dans la classe « ' || cl.nom || ' » sur la Paillasse virtuelle';
  texte := 'Bonjour,' || E'\n\n' || coalesce(nom_moi, 'Un collègue') || ' utilise la Paillasse virtuelle avec la classe « ' || cl.nom || ' » et vous invite à la suivre avec lui ou elle : '
        || 'vous verrez les mêmes élèves (un seul identifiant pour eux) et leurs résultats, et vous pourrez leur donner vos devoirs et lancer vos questions en direct.' || E'\n\n'
        || '1. Créez votre compte enseignant avec CETTE adresse (gratuit, deux minutes) : ' || lien || E'\n'
        || '2. Cliquez sur le lien de confirmation que vous recevrez, choisissez votre mot de passe.' || E'\n'
        || '3. Ouvrez « Mes classes » : la classe « ' || cl.nom || ' » y est déjà.' || E'\n\n'
        || 'Cette invitation est valable 14 jours. Si vous ne connaissez pas ' || coalesce(nom_moi, 'cette personne') || ', ignorez ce message : sans action de votre part, rien n’est créé.' || E'\n\n'
        || 'La Paillasse virtuelle : site personnel, conçu bénévolement, non officiel.';
  html := '<p>Bonjour,</p><p><b>' || public.html_sur(nom_moi) || '</b> utilise la Paillasse virtuelle avec la classe <b>« ' || public.html_sur(cl.nom) || ' »</b> et vous invite à la suivre avec lui ou elle : '
        || 'vous verrez les mêmes élèves (un seul identifiant pour eux) et leurs résultats, et vous pourrez leur donner vos devoirs et lancer vos questions en direct.</p>'
        || '<ol><li><a href="' || lien || '">Créez votre compte enseignant</a> avec <b>cette adresse</b> (gratuit, deux minutes).</li>'
        || '<li>Cliquez sur le lien de confirmation que vous recevrez, choisissez votre mot de passe.</li>'
        || '<li>Ouvrez « Mes classes » : la classe « ' || public.html_sur(cl.nom) || ' » y est déjà.</li></ol>'
        || '<p>Cette invitation est valable 14 jours. Si vous ne connaissez pas ' || public.html_sur(coalesce(nom_moi, 'cette personne')) || ', ignorez ce message : sans action de votre part, rien n’est créé.</p>'
        || '<p style="color:#64748b;font-size:13px">La Paillasse virtuelle : site personnel, conçu bénévolement, non officiel.</p>';
  perform net.http_post(
    url := 'https://api.brevo.com/v3/smtp/email',
    headers := jsonb_build_object('api-key', cle, 'Content-Type', 'application/json', 'Accept', 'application/json'),
    body := jsonb_build_object(
      'sender', jsonb_build_object('name', 'Paillasse virtuelle', 'email', 'no-reply@mail.paillasse-virtuelle.fr'),
      'to', jsonb_build_array(jsonb_build_object('email', adr)),
      'subject', sujet, 'textContent', texte, 'htmlContent', html));
  return jsonb_build_object('statut', 'invite', 'message', 'Invitation envoyée. Dès que votre collègue aura créé son compte, il trouvera la classe dans « Mes classes ».');
end $$;
revoke all on function public.inviter_collegue(uuid, text, boolean) from public, anon;
grant execute on function public.inviter_collegue(uuid, text, boolean) to authenticated;

-- Mes invitations en attente pour une classe (adresse visible seulement par celui qui a invité)
create or replace function public.mes_invitations(c uuid)
returns table (id uuid, email text, cree_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select i.id, i.email, i.cree_le from public.invitations_classe i
  where i.classe_id = c and i.invite_par = auth.uid() and i.cree_le > now() - interval '14 days'
  order by i.cree_le desc;
$$;
revoke all on function public.mes_invitations(uuid) from public, anon;
grant execute on function public.mes_invitations(uuid) to authenticated;

create or replace function public.annuler_invitation(i uuid)
returns void language sql volatile security definer set search_path = '' as $$
  delete from public.invitations_classe where id = i and invite_par = auth.uid();
$$;
revoke all on function public.annuler_invitation(uuid) from public, anon;
grant execute on function public.annuler_invitation(uuid) to authenticated;

-- Le nouveau professeur rejoint les classes où on l'a invité (adresse de connexion confirmée seulement)
create or replace function public.accepter_invitations()
returns table (classe text, invite_par text)
language plpgsql volatile security definer set search_path = '' as $$
declare moi uuid := auth.uid(); adr text; inv record;
begin
  if moi is null or not exists (select 1 from public.professeurs where user_id = moi) then return; end if;
  select lower(u.email) into adr from auth.users u where u.id = moi and u.email_confirmed_at is not null;
  if adr is null then return; end if;
  for inv in select i.id, i.classe_id, cl.nom as nom_classe, cl.prof_id as proprio, coalesce(p.nom, 'un collègue') as nom_invite
             from public.invitations_classe i join public.classes cl on cl.id = i.classe_id
             left join public.professeurs p on p.user_id = i.invite_par
             where i.email = adr and i.cree_le > now() - interval '14 days' loop
    if inv.proprio <> moi and not exists (select 1 from public.classes_profs where classe_id = inv.classe_id and prof_id = moi)
       and (select count(*) from public.classes_profs where classe_id = inv.classe_id) < 5 then
      insert into public.classes_profs (classe_id, prof_id) values (inv.classe_id, moi) on conflict do nothing;
      classe := inv.nom_classe; invite_par := inv.nom_invite; return next;
    end if;
  end loop;
  delete from public.invitations_classe where email = adr;
end $$;
revoke all on function public.accepter_invitations() from public, anon;
grant execute on function public.accepter_invitations() to authenticated;

select 'invitations_classe' as verification where to_regclass('public.invitations_classe') is not null
union all select 'inviter_collegue' where to_regprocedure('public.inviter_collegue(uuid,text,boolean)') is not null
union all select 'accepter_invitations' where to_regprocedure('public.accepter_invitations()') is not null;
