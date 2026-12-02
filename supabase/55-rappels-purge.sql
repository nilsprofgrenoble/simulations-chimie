-- ════════════════════════════════════════════════════════════════════════════
--  RAPPELS DE LA PURGE ANNUELLE (étape 55) : courriels aux professeurs mi-juin et fin août.
--  Prérequis : 52, 54. Envoi par l'API de Brevo (expéditeur no-reply@mail.paillasse-virtuelle.fr).
--
--  La clé d'API Brevo est rangée par Nils lui-même dans le coffre de Supabase (Vault), sous le nom « brevo_api_key ».
--  Elle n'est jamais écrite dans ce dépôt ni montrée à Claude. Sans elle, aucun courriel ne part.
--
--  Qui reçoit quoi : chaque professeur propriétaire d'au moins une classe NON épargnée qui a des élèves reçoit la liste
--  de ces classes (nom, nombre d'élèves), la liste de ses classes déjà gardées, et le chemin vers « Mes classes ».
--  Rien n'est envoyé à un professeur dont toutes les classes sont gardées.
--
--  Garde-fous : envoi réel seulement du 10 au 30 juin (« juin ») ou du 20 au 31 août (« aout »), une seule fois par an
--  et par rappel ; « seulement_a » = envoi d'essai à une seule adresse (ses propres classes), à tout moment.
--  Personne ne peut appeler ces fonctions depuis le site.
-- ════════════════════════════════════════════════════════════════════════════

-- Journal commun : « nature » distingue la purge des rappels (la purge ne compte que ses propres lignes).
alter table public.purges_journal add column if not exists nature text not null default 'purge';

-- Même règle que la purge (54) : classe épargnée à la purge de l'année « an ».
create or replace function public.classe_epargnee(c public.classes, an int)
returns boolean language sql stable set search_path = '' as $$
  select coalesce(c.conservee_purge = an, false) or c.jamais_purgee
      or (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an, 7, 1)
      or (c.deux_ans and (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an - 1, 7, 1));
$$;
revoke all on function public.classe_epargnee(public.classes, int) from public, anon, authenticated;

-- La purge (54) ne regarde plus que ses propres lignes du journal
create or replace function public.purge_annuelle(essai boolean default true)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  jour date := (now() at time zone 'Europe/Paris')::date;
  an int;
begin
  if essai then
    return public.purge_annuelle_moteur(extract(year from public.prochaine_purge())::int, true);
  end if;
  an := extract(year from jour)::int;
  if an < 2027 or extract(month from jour) <> 9 then
    raise exception 'Purge refusée : elle ne peut tourner qu''en septembre, à partir de 2027 (aujourd''hui : %).', jour;
  end if;
  if exists (select 1 from public.purges_journal where nature = 'purge' and annee = an and not essai and not coalesce((bilan->>'limitee')::boolean, false)) then
    raise exception 'Purge refusée : la purge % a déjà eu lieu.', an;
  end if;
  return public.purge_annuelle_moteur(an, false);
end $$;
revoke all on function public.purge_annuelle(boolean) from public, anon, authenticated;

-- Texte du courriel pour chaque professeur concerné (sans rien envoyer)
create or replace function public.rappel_purge_courriels(an int, quel text)
returns table (email text, nb_classes int, nb_eleves int, sujet text, texte text, html text)
language sql stable security definer set search_path = '' as $$
  with cl as (
    select c.prof_id, c.nom, public.classe_epargnee(c, an) as gardee,
           (select count(*) from public.eleves e where e.classe_id = c.id)::int as n
    from public.classes c
  ), parprof as (
    select prof_id,
           array_agg(nom || ' (' || n || ' élève' || case when n > 1 then 's' else '' end || ')' order by nom) filter (where not gardee and n > 0) as aperdre,
           array_agg(nom order by nom) filter (where gardee and n > 0) as gardees,
           count(*) filter (where not gardee and n > 0)::int as nbc,
           coalesce(sum(n) filter (where not gardee), 0)::int as nbe
    from cl group by prof_id
  ), m as (
    select u.email::text as email, p.nbc, p.nbe, p.aperdre, coalesce(p.gardees, '{}') as gardees,
           case when quel = 'aout' then 'Rappel : ' else '' end || 'vos classes sur la Paillasse virtuelle au 1er septembre ' || an as sujet,
           case when quel = 'aout' then 'Rappel : le' else 'Le' end || ' 1er septembre ' || an || ', les comptes élèves de la Paillasse virtuelle seront supprimés, avec leurs résultats et leurs documents (voir la page Données personnelles du site). Vos devoirs et vos documents d''enseignant sont conservés.' as intro
    from parprof p join auth.users u on u.id = p.prof_id
    where p.nbc > 0 and u.email is not null
  )
  select email, nbc, nbe, sujet,
    'Bonjour,' || E'\n\n' || intro || E'\n\n'
    || 'Classes dont les comptes seront supprimés :' || E'\n' || array_to_string(array(select '- ' || x from unnest(aperdre) x), E'\n')
    || case when cardinality(gardees) > 0 then E'\n\nClasses déjà gardées : ' || array_to_string(gardees, ', ') else '' end
    || E'\n\n' || 'Si vous suivez certains de ces élèves l''an prochain (par exemple de Première en Terminale), gardez leur classe d''un clic : Mes classes, onglet Réglages, « Conserver cette classe une année de plus ». Sinon, vous n''avez rien à faire.'
    || E'\n\n' || 'Mes classes : https://paillasse-virtuelle.fr/?sim=40' || E'\n\n' || 'Nils Aronssohn, Paillasse virtuelle'
    || E'\n' || '(Courriel automatique : merci de ne pas y répondre. Une question ? Bouton « Contact » du site.)',
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0c1a2e;max-width:560px">'
    || '<p>Bonjour,</p><p>' || replace(replace(replace(intro, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>'
    || '<p><b>Classes dont les comptes seront supprimés :</b></p><ul>'
    || array_to_string(array(select '<li>' || replace(replace(replace(x, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</li>' from unnest(aperdre) x), '')
    || '</ul>'
    || case when cardinality(gardees) > 0 then '<p>Classes déjà gardées : ' || replace(replace(replace(array_to_string(gardees, ', '), '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>' else '' end
    || '<p>Si vous suivez certains de ces élèves l''an prochain (par exemple de Première en Terminale), gardez leur classe d''un clic : <b>Mes classes</b>, onglet <b>Réglages</b>, « Conserver cette classe une année de plus ». Sinon, vous n''avez rien à faire.</p>'
    || '<p><a href="https://paillasse-virtuelle.fr/?sim=40" style="display:inline-block;background:#0b4f94;color:#fff;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:999px">Ouvrir Mes classes</a></p>'
    || '<p>Nils Aronssohn, Paillasse virtuelle</p>'
    || '<p style="font-size:12px;color:#4a5b73">Courriel automatique : merci de ne pas y répondre. Une question ? Bouton « Contact » du site.</p></div>'
  from m;
$$;
revoke all on function public.rappel_purge_courriels(int, text) from public, anon, authenticated;

-- Point d'entrée.
--  essai (par défaut) : compte les destinataires, sans rien envoyer ;
--  essai => false : envoie (fenêtres de dates, une fois par an) ; seulement_a : un seul courriel d'essai à cette adresse.
create or replace function public.rappel_purge(essai boolean default true, quel text default null, seulement_a text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  jour date := (now() at time zone 'Europe/Paris')::date;
  an int := extract(year from public.prochaine_purge())::int;
  cle text;
  m record;
  envoyes int := 0;
  nature_j text;
begin
  quel := coalesce(quel, case when extract(month from jour) = 8 then 'aout' else 'juin' end);
  if quel not in ('juin', 'aout') then raise exception 'Rappel inconnu : % (juin ou aout).', quel; end if;
  nature_j := case when seulement_a is not null then 'rappel_test' else 'rappel_' || quel end;

  if essai then
    return (select jsonb_build_object('rappel', quel, 'annee', an, 'professeurs', count(*), 'classes', coalesce(sum(nb_classes), 0), 'eleves', coalesce(sum(nb_eleves), 0))
            from public.rappel_purge_courriels(an, quel) r where seulement_a is null or lower(r.email) = lower(seulement_a));
  end if;

  if seulement_a is null then
    if not ((quel = 'juin' and extract(month from jour) = 6 and extract(day from jour) between 10 and 30)
         or (quel = 'aout' and extract(month from jour) = 8 and extract(day from jour) >= 20)) then
      raise exception 'Envoi refusé : le rappel « % » ne part que % (aujourd''hui : %).', quel, case when quel = 'juin' then 'du 10 au 30 juin' else 'du 20 au 31 août' end, jour;
    end if;
    if exists (select 1 from public.purges_journal where nature = nature_j and annee = an and not essai) then
      raise exception 'Envoi refusé : le rappel « % » % est déjà parti.', quel, an;
    end if;
  end if;

  select decrypted_secret into cle from vault.decrypted_secrets where name = 'brevo_api_key' limit 1;
  if cle is null or cle = '' then
    raise exception 'Clé Brevo absente : ajoutez le secret « brevo_api_key » dans Supabase (Integrations, Vault).';
  end if;

  for m in select * from public.rappel_purge_courriels(an, quel) r where seulement_a is null or lower(r.email) = lower(seulement_a) loop
    perform net.http_post(
      url := 'https://api.brevo.com/v3/smtp/email',
      headers := jsonb_build_object('api-key', cle, 'Content-Type', 'application/json', 'Accept', 'application/json'),
      body := jsonb_build_object(
        'sender', jsonb_build_object('name', 'Paillasse virtuelle', 'email', 'no-reply@mail.paillasse-virtuelle.fr'),
        'to', jsonb_build_array(jsonb_build_object('email', m.email)),
        'subject', m.sujet, 'textContent', m.texte, 'htmlContent', m.html));
    envoyes := envoyes + 1;
  end loop;

  insert into public.purges_journal (annee, essai, nature, bilan)
    values (an, false, nature_j, jsonb_build_object('courriels', envoyes));
  return jsonb_build_object('rappel', quel, 'annee', an, 'courriels', envoyes);
end $$;
revoke all on function public.rappel_purge(boolean, text, text) from public, anon, authenticated;

select 'rappels prêts (rien n''est envoyé tant que la clé Brevo n''est pas dans le Vault)' as ok;
