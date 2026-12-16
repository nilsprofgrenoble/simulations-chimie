-- 75 — Mail d'invitation d'un collègue dans une classe : texte reformulé (demande de Nils, 16 déc. 2026).
-- Seul le texte du mail change ; comportement, droits et grants identiques au script 72. Retour : 75-mail-invitation-retour.sql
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
  texte := 'Bonjour,' || E'\n\n' || coalesce(nom_moi, 'Un collègue') || ' vous invite à rejoindre l’équipe de la classe « ' || cl.nom || ' » sur la Paillasse virtuelle. '
        || 'Vous travaillerez sur les mêmes comptes élèves : vous verrez leurs résultats, vous pourrez leur donner vos devoirs et lancer vos propres questions en direct.' || E'\n\n'
        || '1. Créez votre compte enseignant avec CETTE adresse (gratuit, deux minutes) : ' || lien || E'\n'
        || '2. Cliquez sur le lien de confirmation que vous recevrez, choisissez votre mot de passe.' || E'\n'
        || '3. Ouvrez « Mes classes » : la classe « ' || cl.nom || ' » y est déjà.' || E'\n\n'
        || 'Cette invitation est valable 14 jours. Si vous ne connaissez pas ' || coalesce(nom_moi, 'cette personne') || ', ignorez ce message : sans action de votre part, rien n’est créé.' || E'\n\n'
        || 'La Paillasse virtuelle : site personnel, conçu bénévolement, non officiel.';
  html := '<p>Bonjour,</p><p><b>' || public.html_sur(nom_moi) || '</b> vous invite à rejoindre l’équipe de la classe <b>« ' || public.html_sur(cl.nom) || ' »</b> sur la Paillasse virtuelle. '
        || 'Vous travaillerez sur les mêmes comptes élèves : vous verrez leurs résultats, vous pourrez leur donner vos devoirs et lancer vos propres questions en direct.</p>'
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
