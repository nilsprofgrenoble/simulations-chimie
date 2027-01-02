// ════════════════════════════════════════════════════════════════════════════
//  SUIVI D'ACTIVITÉ D'UN ÉLÈVE CONNECTÉ, sur un exercice d'un atelier « je m'entraîne ».
//  useSuivi(cle, reussi) :
//   • note la réussite sur l'appareil (progression locale, toujours) ;
//   • si un élève est connecté : enregistre sur le serveur le temps actif, le nombre d'essais
//     (clics sur « Corriger »), le nombre de corrections demandées et la réussite.
//  Temps actif = onglet visible ET une action de l'élève (clic, frappe, défilement) dans la dernière minute.
//  Un enseignant ou un visiteur non connecté n'envoie rien.
// ════════════════════════════════════════════════════════════════════════════
import { Papier } from './papier.js';
import { useLayoutEffect, useEffect, useRef, useState, useCallback, useSyncExternalStore, useContext } from 'react';
import { noterReussite } from './commun';
import { annoncerReussite, etoilesReussite } from './carnet';
import { DEFIS_DECLARES } from './defisDeclares.js';
import { getSession, estEleve, rest, restaurer } from './serveur';
import { marquerTermine } from './fiches';

const INACTIVITE_MS = 60_000;     // au-delà, le temps n'est plus compté
const SEUIL_CREATION_S = 10;      // une ligne n'est créée qu'après une action, ou 10 s d'activité

const nouvelEtat = cle => ({ cle, id: null, creation: null, duree: 0, essais: 0, vues: 0, reussi: false, sale: false, dernier: Date.now(), echec: 0, force: false });
const pret = s => s.id != null || s.essais || s.vues || s.reussi || s.force || s.duree >= SEUIL_CREATION_S;

// Temps passé sur la simulation ouverte (SuiviTemps) : quand un défi est réussi, ce temps est envoyé tout de suite,
// même s'il fait moins de 10 s, pour que la base voie toujours le passage sur la simulation avant ou avec la réussite
// (sinon la réussite serait signalée « défi réussi sans aucun temps passé sur la simulation », supabase/61).
let envoyerTempsSim = null;

// Date de la dernière réussite de chaque exercice ou défi (sur l'appareil).
export const CLE_HORODATAGE = 'defi-horodatage-v1';
function horodaterReussite(cle) {
  try {
    const t = JSON.parse(window.localStorage.getItem(CLE_HORODATAGE) || '{}');
    t[cle] = Date.now();
    window.localStorage.setItem(CLE_HORODATAGE, JSON.stringify(t));
  } catch { /* stockage indisponible : la mission ne pourra pas voir la réussite */ }
}

export function useSuivi(cle, reussi, { temps = false } = {}) {
  const papier = useContext(Papier);   // cahier à imprimer : rien n’est noté ni envoyé
  const e = useRef(null);                      // état de l'exercice courant ; remplacé (et non modifié) quand on change d'exercice
  if (e.current == null) e.current = nouvelEtat(cle);
  const vuNonReussi = useRef(new Set());       // clés vues au moins une fois « non réussies » pendant cette visite

  // Envoi : crée la ligne au premier envoi, puis la met à jour avec les valeurs cumulées (idempotent)
  const envoyer = useCallback(async (fin = false, etat = null) => {
    const s = etat || e.current;
    const sess = getSession();
    if (!estEleve(sess) || !s.sale) return;
    if (s.creation) { try { await s.creation; } catch { /* réessayé plus tard */ } }
    if (!s.sale) return;
    s.sale = false;
    const valeurs = { duree_s: Math.min(s.duree, 86400), essais: s.essais, corrections_vues: s.vues, reussi: s.reussi };
    try {
      if (s.id == null) {
        if (!s.creation) {
          // Une ligne est créée « non réussie », puis passée à « réussie » : une ligne créée d'emblée réussie est signalée
          // au professeur (supabase/61). Cas d'un premier envoi qui a échoué (réseau lent) : on recrée en deux temps,
          // sauf à la fermeture de la page, où un second envoi n'aurait pas le temps de partir (la réussite passe en un seul).
          const enDeuxTemps = valeurs.reussi && !fin;
          s.creation = rest('activites?select=id', { method: 'POST', corps: { cle: s.cle, ...valeurs, ...(enDeuxTemps ? { reussi: false } : {}) }, entetes: { Prefer: 'return=representation' }, keepalive: fin })
            .then(r => { s.id = r[0].id; if (enDeuxTemps) s.sale = true; }).finally(() => { s.creation = null; });
        }
        await s.creation;
        if (s.sale && s.id != null && !fin) {   // second temps : la réussite (et ce qui a changé pendant la création)
          s.sale = false;
          await rest(`activites?id=eq.${s.id}`, { method: 'PATCH', corps: { duree_s: Math.min(s.duree, 86400), essais: s.essais, corrections_vues: s.vues, reussi: s.reussi, maj: new Date().toISOString() } });
        }
      } else {
        await rest(`activites?id=eq.${s.id}`, { method: 'PATCH', corps: { ...valeurs, maj: new Date().toISOString() }, keepalive: fin });
      }
      s.echec = 0;
    } catch (err) {
      s.sale = true; s.echec += 1;                   // on réessaiera au prochain tick
      if (err.statut === 401) restaurer();
    }
  }, []);

  const marquer = useCallback(() => {
    const s = e.current;
    s.sale = true;
    if (pret(s)) envoyer();
  }, [envoyer]);

  // Changement d'exercice : on envoie ce qui reste de l'ancien, puis on repart de zéro
  useEffect(() => {
    if (e.current.cle !== cle) {
      const ancien = e.current;
      e.current = nouvelEtat(cle);
      envoyer(true, ancien);
    }
  }, [cle, envoyer]);

  // Horloge du temps actif + envoi toutes les 30 s
  useEffect(() => {
    if (papier) return undefined;
    const action = () => { e.current.dernier = Date.now(); };
    const evts = ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'];
    evts.forEach(n => window.addEventListener(n, action, { passive: true }));
    let tic = 0;
    const horloge = setInterval(() => {
      const s = e.current;
      if (document.visibilityState === 'visible' && Date.now() - s.dernier < INACTIVITE_MS && estEleve(getSession())) {
        s.duree += 1; s.sale = true;
      }
      tic += 1;
      if (tic % 30 === 0 || (s.sale && s.echec && tic % 10 === 0)) {
        if (pret(s)) envoyer();
      }
    }, 1000);
    const sortie = () => { if (document.visibilityState === 'hidden') envoyer(true); };
    const fermeture = () => envoyer(true);
    document.addEventListener('visibilitychange', sortie);
    window.addEventListener('pagehide', fermeture);
    return () => {
      clearInterval(horloge);
      evts.forEach(n => window.removeEventListener(n, action));
      document.removeEventListener('visibilitychange', sortie);
      window.removeEventListener('pagehide', fermeture);
      envoyer(true);
    };
  }, [envoyer, papier]);

  // Temps de simulation : peut être envoyé sur demande (réussite d'un défi)
  useEffect(() => {
    if (!temps) return undefined;
    const f = () => { const s = e.current; if (s.id == null) { s.force = true; s.sale = true; } envoyer(); };
    envoyerTempsSim = f;
    return () => { if (envoyerTempsSim === f) envoyerTempsSim = null; };
  }, [temps, envoyer]);

  // Une réussite déjà acquise quand l'exercice s'affiche (exercice ou défi réaffiché, état gardé sur l'appareil,
  // travail fait avant la connexion) n'est pas renvoyée au serveur : seule compte une réussite obtenue pendant la visite.
  useEffect(() => { if (!reussi) vuNonReussi.current.add(cle); }, [cle, reussi]);

  // Réussite : progression locale + serveur
  useEffect(() => {
    if (!reussi) return;
    noterReussite(cle);
    if (!vuNonReussi.current.has(cle)) return;
    const mDefi = /^(\d+):defi/.exec(cle || '');
    if (mDefi) marquerTermine(Number(mDefi[1]));   // un défi réussi débloque aussi la fiche de révision de la simulation
    const s = e.current;
    if (s.cle === cle && !s.reussi) {
      if (mDefi && envoyerTempsSim) envoyerTempsSim();   // le temps passé sur la simulation part avec la réussite du défi
      s.reussi = true; horodaterReussite(cle); annoncerReussite({ cle, etoiles: etoilesReussite(s.essais, s.vues) }); marquer();
    }
  }, [reussi, cle, marquer]);

  return {
    essai: useCallback(() => { e.current.essais += 1; e.current.dernier = Date.now(); marquer(); }, [marquer]),
    // Exercice à plusieurs étapes : 1 essai de base au premier clic, puis +1 par correction fausse (une étape juste ne coûte rien).
    etape: useCallback(ok => { const s = e.current; if (s.essais === 0) s.essais = 1; if (!ok) s.essais += 1; s.dernier = Date.now(); marquer(); }, [marquer]),
    vue: useCallback(() => { e.current.vues += 1; e.current.dernier = Date.now(); marquer(); }, [marquer]),
  };
}

// ════════════════════════════════════════════════════════════════════════════
//  TEMPS PASSÉ SUR LES SIMULATIONS, par simulation et par mode (guidé / exploration / défi).
//  Chaque simulation signale son mode avec useSignalerMode(mode) ; <SuiviTemps simId> (dans App)
//  mesure le temps actif avec les mêmes règles que les exercices et l'enregistre sous la clé
//  « sim:<id>:<mode> » (durée seulement : ni essais ni réussite).
// ════════════════════════════════════════════════════════════════════════════
let modeSim = null;
const abonnes = new Set();
const fixerMode = m => { if (m !== modeSim) { modeSim = m; abonnes.forEach(f => f()); } };
export const simsCachees = new Set();   // pages sans parcours guidé (Mon compte, page d'un chapitre, Mes fiches…), remplie par App
export const nomsSim = {};     // id → titre, rempli par App (pour l'affichage)

// ── Mode d'ouverture d'une simulation (selon l'historique de l'élève dans ce navigateur) ──
//  • première visite, ou parcours guidé commencé mais pas terminé → parcours guidé (on reprend à l'étape où l'élève s'était arrêté) ;
//  • parcours guidé terminé (drapeau « fini » posé par CarteParcours à la dernière étape) → exploration libre ;
//  • un lien de devoir vers un défi demande explicitement l'exploration (« mode-demande », valable 5 secondes) → exploration libre.
//  L'état du parcours est celui que la simulation sauvegarde déjà (useEtatPersistant, clé « …-guide-… »).
//  • « ?tp-rate » dans l'adresse d'une simulation qui a ce mode (avecRate) → « Le TP raté » : lien à donner à une classe.
export function modeOuverture(cleGuide, avecRate = false) {
  const r = avecRate && tpRateDemande() ? 'rate' : choisirMode(cleGuide);
  window.__modeOuverture = r === 'rate' ? 'defi' : r;   // lu par ModeParDefaut : si la simulation s'ouvre déjà sur l'exploration, on ne la bascule pas sur le parcours guidé
  return r;
}
const tpRateDemande = () => { try { return new URLSearchParams(window.location.search).has('tp-rate'); } catch { return false; } };
function choisirMode(cleGuide) {
  try {
    const d = JSON.parse(window.sessionStorage.getItem('mode-demande') || 'null');
    if (d && (d.mode === 'explore' || d.mode === 'defi') && Date.now() - d.t < 5000) return d.mode;
  } catch { /* pas de demande */ }
  try {
    const brut = window.localStorage.getItem(cleGuide);
    if (brut && JSON.parse(brut)?.fini) return 'explore';
  } catch { /* état illisible : on ouvre le parcours */ }
  return 'guide';
}

export const modeSimCourant = () => modeSim;   // « guide », « explore », « defi » ou null (lu par le bouton « Un problème ? »)

export function useSignalerMode(mode) {
  const m = mode === 'exercice' || mode === 'rate' ? 'defi' : (mode || 'explore');
  useEffect(() => { fixerMode(m); return () => fixerMode(null); }, [m]);
}

export function SuiviTemps({ simId }) {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('recolte')) return null;   // cadre de récolte des fiches : aucun temps compté
  const mode = useSyncExternalStore(f => { abonnes.add(f); return () => abonnes.delete(f); }, () => modeSim);
  useSuivi(`sim:${simId}:${mode || 'libre'}`, false, { temps: true });
  return null;
}

export const estSimulation = cle => typeof cle === 'string' && cle.startsWith('sim:');

// Fin d'un parcours guidé : quand l'élève arrive au bilan du parcours « rang » (sur « total » parcours de la simulation), une ligne
// « sim:<id>:fin<rang>sur<total> » est marquée réussie. Elle n'est ni un exercice ni un défi : elle ne compte ni dans les étoiles,
// ni dans les classements, ni dans le temps passé. Elle sert seulement à savoir si l'élève a fini TOUS les parcours (devoirs, bandeau).
export function SuiviFinParcours({ simId, rang, total }) { useSuivi(`sim:${simId}:fin${rang}sur${total}`, true); return null; }
export const MODES = [['guide', 'Guidé'], ['explore', 'Exploration libre'], ['defi', 'Défi']];
// (une simulation sans choix de mode compte comme exploration libre)
// lignes de type « sim:… » → [{ id, nom, total, guide, explore, defi, libre }] trié par temps décroissant
export function tempsParSimulation(lignes) {
  const m = new Map();
  for (const l of lignes) {
    if (!estSimulation(l.cle)) continue;
    const [, id, mode] = l.cle.split(':');
    const a = m.get(id) || { id, nom: nomsSim[id] || `Simulation ${id}`, total: 0, guide: 0, explore: 0, defi: 0 };
    a[mode === 'libre' || !(mode in a) ? 'explore' : mode] += l.duree_s; a.total += l.duree_s;
    m.set(id, a);
  }
  return [...m.values()].sort((x, y) => y.total - x.total);
}

// ════════════════════════════════════════════════════════════════════════════
//  DÉFIS DES SIMULATIONS
//  Une simulation déclare ses défis avec declarerDefis(id, [[nom, titre], …]). Chaque défi est suivi comme un
//  exercice (useSuivi, clé « <id>:defi.<nom> ») : temps actif, essais (clics sur « Vérifier »), solutions vues, réussite.
//  Les pages « Mon compte » et « Suivi professeur » les affichent à part des exercices « je m'entraîne ».
// ════════════════════════════════════════════════════════════════════════════
// Les défis sont connus d'avance (liste générée par scripts/defis.mjs) : une simulation ne se déclare qu'une fois chargée,
// or « Mon compte » doit compter les défis de TOUTES les simulations, même non visitées pendant la session.
export const DEFIS = DEFIS_DECLARES.map(([sim, nom, titre]) => ({ cle: `${sim}:defi.${nom}`, sim, comp: 'DÉFI', titre }));
export function declarerDefis(simId, liste) {
  liste.forEach(([nom, titre]) => {
    const cle = `${simId}:defi.${nom}`;
    if (!DEFIS.some(d => d.cle === cle)) DEFIS.push({ cle, sim: simId, comp: 'DÉFI', titre });
  });
}
export const estDefi = cle => typeof cle === 'string' && /^[0-9]{1,3}:defi\./.test(cle);
// Libellés des défis : « Nom de la simulation — défi »
export const etiquettesDefis = () => DEFIS.map(d => ({ ...d, titre: `${nomsSim[d.sim] || `Simulation ${d.sim}`} — ${d.titre}` }));

// ── Suivi d'un défi « une question, un bouton Vérifier » ────────────────────────────────────────────────
//  Dans la simulation :  const [sd, noterDefi] = useCompteurDefi();
//                        au clic sur « Vérifier » :  noterDefi(toutEstJuste)
//                        dans le rendu, en mode défi :  <SuiviDefi cle={`${SIM}:defi.principal`} etat={sd} />
//  (et, au niveau du module :  declarerDefis(SIM, [['principal', 'Titre du défi']]) ).
//  Le défi est « réussi » quand une vérification trouve tout juste. Le composant n'existe qu'en mode défi : le temps compté
//  est donc celui passé sur le défi, comme pour les exercices.
export function useCompteurDefi() {
  const [etat, setEtat] = useState({ essais: 0, reussi: false, vues: 0 });
  const noter = useCallback(ok => setEtat(x => ({ ...x, essais: x.essais + 1, reussi: x.reussi || !!ok })), []);
  const noterVue = useCallback(() => setEtat(x => ({ ...x, vues: x.vues + 1 })), []);   // l'élève a ouvert « voir la solution »
  return [etat, noter, noterVue];
}

export function SuiviDefi({ cle, etat }) {
  const s = useSuivi(cle, etat.reussi);
  const deja = useRef(etat.essais), dejaVues = useRef(etat.vues || 0);
  // Effet « de mise en page » : la tentative doit être comptée AVANT l'effet de réussite de useSuivi (qui calcule les étoiles).
  // Sinon la réponse juste donnée après une erreur n'était pas encore comptée et rapportait 3 étoiles au lieu de 2.
  useLayoutEffect(() => { if (etat.essais > deja.current) s.essai(); deja.current = etat.essais; }, [etat.essais, s]);
  useLayoutEffect(() => { if ((etat.vues || 0) > dejaVues.current) s.vue(); dejaVues.current = etat.vues || 0; }, [etat.vues, s]);
  return null;
}

// Défi sans bouton « Vérifier » (critères affichés en direct) : réussi dès que tous les critères sont remplis.
export function SuiviDefiDirect({ cle, reussi }) { useSuivi(cle, reussi); return null; }
