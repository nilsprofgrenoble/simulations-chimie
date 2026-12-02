-- ════════════════════════════════════════════════════════════════════════════
--  PURGE ANNUELLE (étape 54) : suppression, chaque 1er septembre, des comptes élèves des classes non épargnées.
--  Prérequis : 52-classes-conservees.sql.
--
--  CE SCRIPT NE SUPPRIME RIEN : il crée les fonctions et le journal. Rien n'est planifié ici.
--  La planification (pg_cron, 1er septembre) se fera plus tard, avec l'accord explicite de Nils.
--
--  Classes épargnées (toutes leurs données restent) :
--   • conservées par leur professeur pour cette purge (conservee_purge = année) ;
--   • classe d'essai (jamais_purgee) ;
--   • créées depuis le 1er juillet de l'année de la purge (classes de la rentrée) ;
--   • « sur deux ans » (deux_ans) et créées depuis le 1er juillet de l'année précédente (première purge du cycle).
--  Classes non épargnées : leurs comptes élèves sont supprimés (auth.users). Par cascade disparaissent : eleves, activites,
--  etats_parcours, pseudos, questions en direct, Energy@School, jeux, copies rendues, documents et dossiers de l'élève,
--  ET les sessions de connexion (adresses IP). La classe elle-même, ses devoirs et les documents du professeur restent.
--
--  Journal (purges_journal) : nombres seulement, aucun identifiant d'élève.
--  Personne ne peut appeler ces fonctions depuis le site (ni élève, ni professeur) : seulement le serveur (SQL Editor, pg_cron).
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.purges_journal (
  id          bigint generated always as identity primary key,
  lancee_le   timestamptz not null default now(),
  annee       int not null,
  essai       boolean not null,
  bilan       jsonb not null
);
alter table public.purges_journal enable row level security;   -- aucune règle : invisible depuis le site
revoke all on public.purges_journal from anon, authenticated;

-- Moteur : « an » = année de la purge ; « essai » = compter sans rien supprimer ;
-- « seulement » = limiter à ces classes (tests sur classes fictives) ; NULL = toutes les classes.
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

-- Point d'entrée.
--  • essai (par défaut) : compte ce que supprimerait la PROCHAINE purge, sans rien supprimer ;
--  • vraie purge (essai => false) : refusée sauf en septembre (heure de Paris), à partir de 2027, et une seule fois par an.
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
  if exists (select 1 from public.purges_journal where annee = an and not essai and not coalesce((bilan->>'limitee')::boolean, false)) then
    raise exception 'Purge refusée : la purge % a déjà eu lieu.', an;
  end if;
  return public.purge_annuelle_moteur(an, false);
end $$;

revoke all on function public.purge_annuelle_moteur(int, boolean, uuid[]) from public, anon, authenticated;
revoke all on function public.purge_annuelle(boolean) from public, anon, authenticated;

select 'purge_annuelle prête (rien n''est planifié, rien n''a été supprimé)' as ok;
