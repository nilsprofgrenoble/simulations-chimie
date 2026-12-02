-- ════════════════════════════════════════════════════════════════════════════
--  PURGE ANNUELLE, ÉTAPE 2 — ESSAI À BLANC (lecture seule : ce script ne supprime RIEN).
--  Compte ce que la purge du 1er septembre supprimerait si elle tournait maintenant.
--  Prérequis : 52-classes-conservees.sql.
--
--  Règles proposées (à valider par Nils avant d'écrire la vraie fonction de suppression) :
--   • sont supprimés : les comptes élèves (auth.users) des classes NON épargnées pour la prochaine purge
--     (épargnées : conservées par le professeur, classe d'essai, créées depuis le 1er juillet, ou sur deux ans à leur 1re purge) ;
--     la suppression du compte efface en cascade : eleves, activites, etats_parcours, pseudos, questions en direct,
--     Energy@School, jeux, copies rendues, documents et dossiers de l'élève, ET les sessions de connexion (adresses IP) ;
--   • restent : les classes (vides), les devoirs et documents des professeurs, les comptes professeurs ;
--   • à nettoyer à part (pas de lien en cascade) : lignes de cours_groupes et auteur des versions de documents qui pointent vers un élève supprimé.
-- ════════════════════════════════════════════════════════════════════════════

with an as (select extract(year from public.prochaine_purge())::int a),
-- classe épargnée : conservée par le professeur pour cette purge, classe d'essai, créée depuis le 1er juillet,
-- ou « classe sur deux ans » à sa première purge (créée depuis le 1er juillet de l'année précédente)
epargnee as (select c.id from public.classes c, an
             where c.conservee_purge = an.a or c.jamais_purgee
                or (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an.a, 7, 1)
                or (c.deux_ans and (c.cree_le at time zone 'Europe/Paris')::date >= make_date(an.a - 1, 7, 1))),
cible as (select e.user_id, c.site from public.eleves e join public.classes c on c.id = e.classe_id where c.id not in (select id from epargnee)),
garde as (select e.user_id from public.eleves e where e.classe_id in (select id from epargnee))
select jsonb_build_object(
  'prochaine_purge',           (select public.prochaine_purge()),
  'classes_total',             (select count(*) from public.classes),
  'classes_epargnees',         (select count(*) from epargnee),
  'eleves_total',              (select count(*) from public.eleves),
  'eleves_a_supprimer',        (select count(*) from cible),
  'dont_paillasse',            (select count(*) from cible where coalesce(site, 'paillasse') = 'paillasse'),
  'dont_energy',               (select count(*) from cible where site = 'energy'),
  'dont_deux_sites',           (select count(*) from cible where site = 'deux'),
  'eleves_gardes',             (select count(*) from garde),
  'profs',                     (select count(*) from public.professeurs),
  'comptes_ni_eleve_ni_prof',  (select count(*) from auth.users u where not exists (select 1 from public.eleves e where e.user_id = u.id) and not exists (select 1 from public.professeurs p where p.user_id = u.id)),
  'sessions_ip_eleves',        (select count(*) from auth.sessions s join cible using (user_id)),
  'activites',                 (select count(*) from public.activites join cible using (user_id)),
  'etats_parcours',            (select count(*) from public.etats_parcours join cible using (user_id)),
  'pseudos',                   (select count(*) from public.pseudos join cible using (user_id)),
  'direct_reponses',           (select count(*) from public.direct_reponses join cible using (user_id)),
  'direct_bilans',             (select count(*) from public.direct_bilans join cible using (user_id)),
  'direct_a_revoir',           (select count(*) from public.direct_a_revoir join cible using (user_id)),
  'energy_progres',            (select count(*) from public.energy_progres join cible using (user_id)),
  'jeux_parties',              (select count(*) from public.jeux_parties join cible using (user_id)),
  'jeux_scores',               (select count(*) from public.jeux_scores join cible using (user_id)),
  'copies_rendues',            (select count(*) from public.cours_rendus r join cible on cible.user_id = r.eleve),
  'documents_eleves',          (select count(*) from public.grapheur_espaces g join cible on cible.user_id = g.proprietaire),
  'versions_documents_eleves', (select count(*) from public.grapheur_versions v join public.grapheur_espaces g on g.id = v.espace join cible on cible.user_id = g.proprietaire),
  'cours_groupes_a_nettoyer',  (select count(*) from public.cours_groupes g join cible on cible.user_id = g.eleve),
  'classes_videes',            (select count(distinct e.classe_id) from public.eleves e join cible using (user_id))
) as essai_a_blanc;
