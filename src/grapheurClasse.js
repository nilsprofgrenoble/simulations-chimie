import { useState, useEffect, useRef, useCallback } from "react";
import { rest } from "./serveur";
import { fusionner } from "./grapheurFusion";

// ====================================================
//  GRAPHEUR ET TABLEUR « DE CLASSE » (paramètre « outil ») : enregistrement de la fenêtre de l'élève (vue du professeur), fenêtres partagées entre camarades de la classe.
//  Côté serveur : supabase/34-grapheur-classe.sql (aucun accès direct aux tables, tout passe par des fonctions qui vérifient les droits).
//  Hypothèses de travail (explicites) :
//   • « Mon grapheur » est enregistré automatiquement (quelques secondes après chaque modification) ; le professeur voit le dernier état enregistré ;
//   • le professeur ne fait que lire : ce qu'il manipule dans la fenêtre d'un élève reste dans son navigateur ;
//   • une fenêtre partagée se synchronise toutes les ~2,5 s ; deux modifications simultanées sont fusionnées (voir grapheurFusion.js) ;
//   • on ne partage qu'avec des camarades de sa classe (le serveur le vérifie) ; hors connexion ou sans le script SQL, le grapheur marche en local.
// ====================================================

const appel = (nom, corps = {}) => rest(`rpc/${nom}`, { method: 'POST', corps });
export const API = {
  sauverPrincipal: (etat, outil = 'grapheur') => appel('grapheur_sauver_principal', { p_etat: etat, p_outil: outil }),
  creer: (titre, etat, outil = 'grapheur') => appel('grapheur_creer', { p_titre: titre, p_etat: etat, p_outil: outil }),
  liste: (outil = 'grapheur') => appel('grapheur_liste', { p_outil: outil }),
  camarades: () => appel('grapheur_camarades'),
  inviter: (id, identifiant) => appel('grapheur_inviter', { p_id: id, p_identifiant: identifiant }),
  retirer: (id, identifiant = null) => appel('grapheur_retirer', { p_id: id, p_identifiant: identifiant }),
  supprimer: id => appel('grapheur_supprimer', { p_id: id }),
  // corbeille (supabase/64-corbeille.sql) : documents supprimés gardés 30 jours
  corbeille: () => appel('grapheur_corbeille_liste'),
  restaurer: id => appel('grapheur_restaurer', { p_id: id }),
  viderCorbeille: (id = null) => appel('grapheur_corbeille_vider', { p_id: id }),
  // documents nommés (supabase/41-documents-nommes.sql) : un compte (élève ou professeur) a plusieurs documents par outil
  assurer: (outil, etat) => appel('grapheur_doc_assurer', { p_outil: outil, p_etat: etat }),
  documents: outil => appel('grapheur_documents', { p_outil: outil }),
  renommer: (id, titre) => appel('grapheur_renommer', { p_id: id, p_titre: titre }),
  // dossiers dans « Mes documents » (supabase/42-dossiers.sql)
  dossiers: () => appel('grapheur_dossiers_liste'),
  dossierCreer: (nom, parent = null) => appel('grapheur_dossier_creer', { p_nom: nom, p_parent: parent }),
  dossierRenommer: (id, nom) => appel('grapheur_dossier_renommer', { p_id: id, p_nom: nom }),
  dossierSupprimer: id => appel('grapheur_dossier_supprimer', { p_id: id }),
  deplacer: (id, dossier) => appel('grapheur_deplacer', { p_id: id, p_dossier: dossier }),
  lire: id => appel('grapheur_lire', { p_id: id }),
  // relecture légère (supabase/78-grapheur-lire-leger.sql) : sans le contenu (« etat ») si la version n'a pas changé ; { inchange: true } dans ce cas
  lireSiChange: (id, version) => appel('grapheur_lire_si_change', { p_id: id, p_version: version }),
  ecrire: (id, version, etat) => appel('grapheur_ecrire', { p_id: id, p_version: version, p_etat: etat }),
  // modèles déposés par l'enseignant (supabase/36-modeles-enseignant.sql)
  mesClasses: () => appel('grapheur_mes_classes'),
  deposerModele: (outil, titre, consigne, etat, classes, echeance = null) => appel('grapheur_modele_deposer', { p_outil: outil, p_titre: titre, p_consigne: consigne, p_etat: etat, p_classes: classes, p_echeance: echeance }),
  modelesProf: outil => appel('grapheur_modeles_prof', { p_outil: outil }),
  dupliquerModele: (id, classes, echeance = null) => appel('grapheur_modele_dupliquer', { p_id: id, p_classes: classes, p_echeance: echeance }),
  retirerModele: id => appel('grapheur_modele_retirer', { p_id: id }),
  modelesRecus: outil => appel('grapheur_modeles_recus', { p_outil: outil }),
  prendreModele: id => appel('grapheur_modele_prendre', { p_id: id }),
  // devoirs : suivi, rendu, retour (supabase/37-devoirs.sql)
  devoirSuivi: id => appel('grapheur_devoir_suivi', { p_modele: id }),
  devoirRendre: (copie, rendre) => appel('grapheur_devoir_rendre', { p_copie: copie, p_rendre: rendre }),
  devoirRetour: (copie, retour, niveau, renvoyer) => appel('grapheur_devoir_retour', { p_copie: copie, p_retour: retour, p_niveau: niveau, p_renvoyer: renvoyer }),
  versionsListe: id => appel('grapheur_versions_liste', { p_espace: id }),
  versionRestaurer: (id, version) => appel('grapheur_version_restaurer', { p_espace: id, p_version: version }),
  remarqueAjouter: (copie, ancre, texte) => appel('grapheur_remarque_ajouter', { p_copie: copie, p_ancre: ancre, p_texte: texte }),
  remarqueRetirer: (copie, id) => appel('grapheur_remarque_retirer', { p_copie: copie, p_id: id }),
  devoirEcheance: (id, echeance) => appel('grapheur_devoir_echeance', { p_id: id, p_echeance: echeance }),
  listeEleve: (eleve, outil = 'grapheur') => appel('grapheur_liste_eleve', { p_eleve: eleve, p_outil: outil }),
};

// « Ma classe » à la Classroom (supabase/43-classe-devoirs.sql) : devoirs à plusieurs documents, un mode par document
//   mode 'lecture' (document du professeur, toujours à jour, lecture seule) · 'copie' (une copie par élève) · 'commun' (un document modifié par tous)
//   cibles : null = toute la classe, sinon liste d'élèves (user_id)
export const COURS = {
  eleves: classe => appel('cours_eleves_classe', { p_classe: classe }),
  devoirs: classe => appel('cours_devoirs_prof', { p_classe: classe }),
  detail: id => appel('cours_devoir_detail', { p_id: id }),
  creer: (classe, titre, consigne = '', echeance = null, cibles = null) => appel('cours_devoir_creer', { p_classe: classe, p_titre: titre, p_consigne: consigne, p_echeance: echeance, p_cibles: cibles }),
  modifier: (id, titre, consigne, echeance, cibles) => appel('cours_devoir_modifier', { p_id: id, p_titre: titre, p_consigne: consigne, p_echeance: echeance, p_cibles: cibles }),
  cles: (id, cles) => appel('cours_devoir_cles', { p_id: id, p_cles: cles }),   // activités de simulation du devoir (devoir mixte, supabase/46)
  sansCorrection: (id, oui = true) => appel('cours_devoir_sans_correction', { p_id: id, p_oui: oui }),   // support de TP que le professeur ne corrige pas (supabase/47)
  publier: (id, publier = true) => appel('cours_devoir_publier', { p_id: id, p_publier: publier }),
  supprimer: id => appel('cours_devoir_supprimer', { p_id: id }),
  docAjouter: (devoir, source, mode) => appel('cours_doc_ajouter', { p_devoir: devoir, p_source: source, p_mode: mode }),
  docMode: (doc, mode) => appel('cours_doc_mode', { p_doc: doc, p_mode: mode }),
  docRetirer: doc => appel('cours_doc_retirer', { p_doc: doc }),
  docOrdre: (devoir, ids) => appel('cours_doc_ordre', { p_devoir: devoir, p_ids: ids }),
  retour: (devoir, eleve, retour, niveau, renvoyer = false) => appel('cours_retour', { p_devoir: devoir, p_eleve: eleve, p_retour: retour, p_niveau: niveau, p_renvoyer: renvoyer }),
  groupes: (devoir, groupes, gardes = []) => appel('cours_groupes_definir', { p_devoir: devoir, p_groupes: groupes, p_gardes: gardes }),
  niveau: (devoir, eleve, niveau) => appel('cours_niveau', { p_devoir: devoir, p_eleve: eleve, p_niveau: niveau }),
  // élève
  mesDevoirs: () => appel('cours_devoirs_eleve'),
  ouvrir: doc => appel('cours_doc_ouvrir', { p_doc: doc }),
  rendre: (devoir, rendre = true) => appel('cours_rendre', { p_devoir: devoir, p_rendre: rendre }),
};
export const MODES = {
  lecture: { nom: 'Lecture seule', court: 'Lire', aide: 'Les élèves consultent votre document, toujours à jour, sans pouvoir le modifier.' },
  copie: { nom: 'Une copie par élève', court: 'Ma copie', aide: 'Chaque élève reçoit sa propre copie, qu’il complète puis rend.' },
  commun: { nom: 'Modifiable par tous', court: 'Document commun', aide: 'Un seul document que tous les élèves choisis modifient ensemble.' },
};
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const TAILLE_MAX = 400000;
export const NOM_OUTIL = { grapheur: 'grapheur', tableur: 'tableur', texte: 'document' };   // pour les messages (« Mon document »)

// ── « Mon grapheur » : copie automatique dans le compte de l'élève ──
export function useSauvegardePrincipal(etat, actif, outil = 'grapheur') {
  const dernier = useRef(null), indispo = useRef(false);
  const [statut, setStatut] = useState('');
  useEffect(() => {
    if (!actif || indispo.current) return undefined;
    const brut = JSON.stringify(etat);
    if (brut === dernier.current || brut.length > TAILLE_MAX) return undefined;
    const t = setTimeout(async () => {
      try { await API.sauverPrincipal(etat, outil); dernier.current = brut; setStatut('ok'); }
      catch (e) { if (e.statut === 404) indispo.current = true; setStatut('echec'); }
    }, 2500);
    return () => clearTimeout(t);
  }, [etat, actif, outil]);
  return statut;   // '' : rien d'envoyé, 'ok' : enregistré, 'echec' : pas enregistré (hors ligne, ou script SQL absent)
}

// Relecture d'un document déjà affiché en version « version » : sans son contenu s'il n'a pas changé ({ inchange: true }).
// Tant que le script SQL 78 n'est pas installé (réponse 404), on relit tout le document, comme avant.
let legerDispo = true;
export async function relire(id, version) {
  if (legerDispo && version > 0) {
    try { return await API.lireSiChange(id, version); } catch (e) { if (e.statut !== 404) throw e; legerDispo = false; }
  }
  return API.lire(id);
}

// Outil auquel correspond le contenu d'un document : 'texte' (paragraphes), 'tableur' (feuilles), 'grapheur' (courbes) ; null si on ne sait pas
export function formeEtat(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
  if (Array.isArray(e.ordre) && e.b && typeof e.b === 'object') return 'texte';
  if ((e.o && typeof e.o === 'object') || (e.c && typeof e.c === 'object' && 'nl' in e)) return 'tableur';
  if ('lignes' in e || 'modeP' in e || 'ptsP' in e) return 'grapheur';
  return null;
}

// ── Une fenêtre partagée : état local + synchronisation avec le serveur ──
// outil : outil qui ouvre le document. Si le contenu est celui d'un AUTRE outil (un tableur ouvert à la place d'un compte rendu, par exemple),
// le document n'est ni affiché ni jamais réécrit (« etranger » : outil du contenu trouvé). Le 17/12/2026, un tableur ouvert par erreur sur un
// compte rendu y avait enregistré ses cases à la place du texte. Les « versions précédentes » restent accessibles pour le restaurer.
export function useEspacePartage(id, outil = null) {
  const [etat, setEtatBrut] = useState(null), [meta, setMeta] = useState(null), [statut, setStatut] = useState('chargement'), [etranger, setEtranger] = useState(null);
  const r = useRef({ base: null, local: null, version: 0, sale: false, envoi: false, timer: null, vivant: true, lecture: false, etranger: null });
  const verifier = useCallback(e => {
    const f = outil ? formeEtat(e) : null, x = f && f !== outil ? f : null;
    r.current.etranger = x; setEtranger(x);
    return x;
  }, [outil]);
  const adopter = useCallback((rep, fusion) => {
    const s = r.current;
    if (fusion && !s.etranger) s.local = fusionner(s.base, s.local, rep.etat); else s.local = rep.etat;
    s.base = rep.etat; s.version = rep.version;
    setEtatBrut(verifier(s.local) ? null : s.local);
  }, [verifier]);
  const pousser = useCallback(async () => {
    const s = r.current;
    if (s.envoi || !s.sale) return;
    s.envoi = true;
    try {
      for (let essai = 0; essai < 5 && s.sale && s.vivant; essai++) {
        const envoye = s.local;
        const rep = await API.ecrire(id, s.version, envoye);
        if (!s.vivant) return;
        if (rep.ok) { s.version = rep.version; s.base = envoye; s.sale = !egal(s.local, envoye); setStatut(s.sale ? 'envoi' : 'ok'); }
        else { adopter(rep, true); setStatut('fusion'); }   // l'autre élève a écrit entre-temps : on fusionne puis on réessaie
      }
    } catch { setStatut('hors-ligne'); }
    finally { s.envoi = false; }
  }, [id, adopter]);
  const planifier = useCallback(() => { clearTimeout(r.current.timer); r.current.timer = setTimeout(pousser, 600); }, [pousser]);

  // le document ouvert est mémorisé le temps de la page : le bouton « Donner en devoir » du professeur sait ainsi lequel proposer
  useEffect(() => {
    if (!meta || !meta.id || !meta.moi_proprio) return undefined;
    try { window.sessionStorage.setItem('doc-ouvert-v1', JSON.stringify({ id: meta.id, titre: meta.titre || '' })); } catch { /* rien */ }
    return () => { try { window.sessionStorage.removeItem('doc-ouvert-v1'); } catch { /* rien */ } };
  }, [meta && meta.id, meta && meta.titre, meta && meta.moi_proprio]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const s = r.current; s.vivant = true;
    let arret = false;
    const charger = async () => {
      try {
        const rep = await API.lire(id);
        if (arret) return;
        if (!rep) { setStatut('inaccessible'); return; }
        s.base = rep.etat; s.local = rep.etat; s.version = rep.version; s.sale = false; s.lecture = !!rep.lecture_seule;
        setEtatBrut(verifier(rep.etat) ? null : rep.etat); setMeta(rep); setStatut('ok');
      } catch { if (!arret) setStatut('hors-ligne'); }
    };
    charger();
    // Relecture toutes les 2,5 s : seulement les informations du document (titre, devoir, retour…) tant que sa version n'a pas changé ;
    // le contenu n'est téléchargé que s'il a été modifié ailleurs (camarade, autre onglet). Sans le script SQL 78 : relecture complète, comme avant.
    let enCours = false, cleMeta = '';
    const veille = setInterval(async () => {
      if (document.hidden || s.version === 0 || enCours) return;
      enCours = true;   // réseau lent : on n'empile pas les relectures
      try {
        const rep = await relire(id, s.version);
        if (arret || !rep) return;
        const { etat: _e, inchange: _i, ...m } = rep; void _e; void _i;
        const cle = JSON.stringify(m);
        if (cle !== cleMeta) { cleMeta = cle; setMeta(rep.inchange ? { ...m } : rep); }   // nouvel affichage seulement si quelque chose a changé
        if (rep.inchange) return;
        if (rep.version > s.version) {
          if (!s.sale && !s.envoi) { adopter(rep, false); setStatut('ok'); }
          else { adopter(rep, true); planifier(); }
        }
      } catch { /* on réessaie au prochain passage */ }
      finally { enCours = false; }
    }, 2500);
    return () => { arret = true; s.vivant = false; clearInterval(veille); clearTimeout(s.timer); if (s.sale) API.ecrire(id, s.version, s.local).catch(() => {}); };
  }, [id, adopter, planifier, verifier]);

  const setEtat = useCallback(f => {
    const s = r.current;
    if (s.local === null || s.lecture || s.etranger) return;   // document en lecture seule, ou contenu d'un autre outil : rien n'est jamais écrit
    s.local = typeof f === 'function' ? f(s.local) : f; s.sale = true;
    setEtatBrut(s.local); setStatut('envoi'); planifier();
  }, [planifier]);
  return { etat, setEtat, meta, statut, etranger };
}
export const NOM_CONTENU = { texte: 'un compte rendu (traitement de texte)', tableur: 'une feuille du tableur', grapheur: 'un graphique du grapheur' };

const TEXTE_STATUT = { chargement: 'Chargement…', ok: '✔ Enregistré dans votre compte', envoi: 'Enregistrement…', fusion: 'Fusion avec la modification d’un camarade…', 'hors-ligne': '⚠ hors ligne : vos modifications seront envoyées au retour du réseau', inaccessible: '⚠ document introuvable ou accès retiré' };
export const texteStatut = s => TEXTE_STATUT[s] || '';


// ── Document ouvert d'un outil pour un compte connecté (élève ou professeur) ──
// Au premier passage, l'ancien « Mon tableur / Mon document / Mon grapheur » est converti en document ordinaire et le contenu gardé sur l'appareil y est versé.
// Ensuite on rouvre le dernier document utilisé (mémorisé sur l'appareil, sinon le plus récent du compte).
// « indispo » : le serveur ne répond pas (hors ligne, script SQL 41 absent) → l'outil retombe sur le mode « gardé sur cet appareil ».
const cleDernier = outil => `doc-courant-${outil}-v1`;
function lireLocal(cle) { try { const b = window.localStorage.getItem(cle); return b ? JSON.parse(b) : null; } catch { return null; } }
export function useDocumentCourant(outil, actif, demande, cleLocale, initial) {
  const [id, setId] = useState(() => { if (demande) return demande; try { return window.localStorage.getItem(cleDernier(outil)) || null; } catch { return null; } });
  const [indispo, setIndispo] = useState(false);
  useEffect(() => {
    if (!actif || id || indispo) return undefined;
    let vivant = true;
    API.assurer(outil, lireLocal(cleLocale) ?? initial()).then(r => { if (vivant) setId(r); }).catch(() => { if (vivant) setIndispo(true); });
    return () => { vivant = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actif, id, indispo, outil, cleLocale]);
  useEffect(() => { if (id) try { window.localStorage.setItem(cleDernier(outil), id); } catch { /* stockage indisponible */ } }, [id, outil]);
  const ouvrir = useCallback(v => {
    setId(v || null);
    if (!v) try { window.localStorage.removeItem(cleDernier(outil)); } catch { /* rien */ }
  }, [outil]);
  return { id, ouvrir, indispo };
}
