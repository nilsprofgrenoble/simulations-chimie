-- Retour en arrière du script 81 (comptes sans classe).
-- Refuse de s'exécuter tant qu'un compte élève est sans classe (il faudrait le supprimer ou le rattacher d'abord) :
-- pour les supprimer tous, lancer  select public.purge_sans_classe_moteur(date '2999-01-01', false);  AVANT ce script.
do $$
begin
  if exists (select 1 from public.eleves where classe_id is null) then
    raise exception 'Retour en arrière refusé : des comptes élèves sont sans classe. Supprimez-les (purge_sans_classe_moteur) ou rattachez-les d''abord.';
  end if;
end $$;

select cron.unschedule('purge-sans-classe') where exists (select 1 from cron.job where jobname = 'purge-sans-classe');

-- La purge du 1er septembre redevient une suppression (script 54)
create or replace function public.purge_annuelle_moteur(an int, essai boolean, seulement uuid[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  cibles uuid[];
  bilan jsonb;
begin
  with epargnee as (
    select c.id from public.classes c
    where c.conservee_purge = an or c.jamais_purgee
       or (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an, 7, 1)
       or (c.deux_ans and (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an - 1, 7, 1))
  )
  select coalesce(array_agg(e.user_id), '{}') into cibles
  from public.eleves e
  where e.classe_id not in (select id from epargnee)
    and (seulement is null or e.classe_id = any (seulement));

  -- bilan compté AVANT suppression (nombres seulement)
  select jsonb_build_object(
    'comptes_eleves',     cardinality(cibles),
    'classes_videes',     (select count(distinct classe_id) from public.eleves where user_id = any (cibles)),
    'classes_epargnees',  (select count(*) from public.classes c where (seulement is null or c.id = any (seulement))
                             and (c.conservee_purge = an or c.jamais_purgee
                                  or (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an, 7, 1)
                                  or (c.deux_ans and (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an - 1, 7, 1)))),
    'eleves_gardes',      (select count(*) from public.eleves e where (seulement is null or e.classe_id = any (seulement)) and not (e.user_id = any (cibles))),
    'sessions_ip',        (select count(*) from auth.sessions s where s.user_id = any (cibles)),
    'activites',          (select count(*) from public.activites where user_id = any (cibles)),
    'etats_parcours',     (select count(*) from public.etats_parcours where user_id = any (cibles)),
    'documents_eleves',   (select count(*) from public.grapheur_espaces where proprietaire = any (cibles)),
    'copies_rendues',     (select count(*) from public.cours_rendus where eleve = any (cibles)),
    'reponses_direct',    (select count(*) from public.direct_reponses where user_id = any (cibles))
  ) into bilan;

  if not essai and cardinality(cibles) > 0 then
    -- lignes sans lien en cascade vers l'élève : nettoyées d'abord
    delete from public.cours_groupes where eleve = any (cibles);
    update public.grapheur_versions set auteur = null where auteur = any (cibles);
    -- la suppression du compte efface tout le reste en cascade (dont les sessions et leurs adresses IP)
    delete from auth.users where id = any (cibles);
    bilan := bilan || jsonb_build_object('comptes_restants', (select count(*) from auth.users where id = any (cibles)));
  end if;

  insert into public.purges_journal (annee, essai, bilan) values (an, essai, bilan || jsonb_build_object('limitee', seulement is not null));
  return bilan;
end $$;
revoke all on function public.purge_annuelle_moteur(int, boolean, uuid[]) from public, anon, authenticated;

-- Texte des rappels de juin et d'août tel qu'avant (script 55)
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

drop function if exists public.purge_sans_classe(boolean);
drop function if exists public.purge_sans_classe_moteur(date, boolean, uuid[]);
drop function if exists public.adresse_connexion(text);
drop function if exists public.rejoindre_classe(text);
drop function if exists public.ma_demande();
drop function if exists public.annuler_demande();
drop function if exists public.code_classe(uuid, boolean);
drop function if exists public.fermer_code_classe(uuid);
drop function if exists public.demandes_de_ma_classe(uuid);
drop function if exists public.accepter_demandes(uuid, uuid[]);
drop function if exists public.refuser_demande(uuid, uuid);
drop function if exists public.retirer_de_la_classe(uuid);
drop function if exists public.rattacher_eleve(uuid, uuid);
drop function if exists public.detacher_eleve(uuid);
drop function if exists public.dernier_numero(text);
drop function if exists public.prof_gere_comptes(uuid);
drop function if exists public.prochain_31_octobre(date);

drop table if exists public.rejoindre_essais_faux;
drop table if exists public.demandes_classe;
drop table if exists public.classes_codes_rejoindre;
drop table if exists public.eleves_anciens_identifiants;

-- NB : les identifiants et adresses de connexion déjà changés par des élèves RESTENT ceux du nouvel identifiant (rien à défaire).
alter table public.eleves drop constraint if exists eleves_sans_classe_echeance;
drop index if exists public.eleves_sans_classe_idx;
alter table public.eleves drop column if exists sans_classe_jusqu;
alter table public.eleves alter column classe_id set not null;
delete from public.pseudos where classe_id is null;
alter table public.pseudos alter column classe_id set not null;

select 'script 81 annulé' as ok;
