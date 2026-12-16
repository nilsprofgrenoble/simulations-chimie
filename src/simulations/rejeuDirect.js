// ═══════════════════════════════════════════════════════════════════════════
//  REJOUER APRÈS UNE SÉANCE AVEC CODE (P1 du 16 déc. 2026) : fonctions pures, testées dans rejeuDirect.test.mjs.
//  La banque de questions (~1 Mo) n'est JAMAIS importée ici : les appelants la chargent au clic (import dynamique) et la passent en argument.
//  Principe : le serveur ne renvoie pas le chapitre ni le thème d'une question reçue par un élève sans compte ; on retrouve la question
//  de la banque en comparant les énoncés (et, pour un QCM, l'ensemble des propositions). Une question écrite à la main ne s'y trouve pas.
// ═══════════════════════════════════════════════════════════════════════════
import { selectionExpress } from './directExpress.js';
import { melanger } from './directCalculs.js';

export const NB_ENCORE_MAX = 5;       // « Encore quelques questions » : 3 à 5 (moins s'il en reste moins de 3)
export const TOL_REL_DEFAUT = 0.02;   // tolérance d'une réponse numérique quand la question n'est pas retrouvée dans la banque (433 questions sur 438 : 2 %)

export const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const cleBq = bq => `${bq.chapitre}/${bq.id}`;
const memesPropositions = (a, b) => { const f = t => (t || []).map(norm).sort().join('\u0001'); return f(a) === f(b); };

// Énoncé (sans la ligne « On donne : », voir separerDonnee) → questions de la banque qui le portent
export function indexBanque(BANQUE, separerDonnee) {
  const idx = new Map();
  for (const B of Object.values(BANQUE)) for (const bq of B.questions) {
    const k = norm(separerDonnee(bq.enonce).enonce);
    if (!idx.has(k)) idx.set(k, []);
    idx.get(k).push(bq);
  }
  return idx;
}

// Questions gardées sur le téléphone → { mq, bq } pour celles qui viennent de la banque (les autres sont ignorées)
export function apparier(questionsMemo, idx, BANQUE, titreSeance = '') {
  const res = [];
  for (const mq of questionsMemo || []) {
    let c = (idx.get(norm(mq.enonce)) || []).filter(bq => bq.type === mq.type && (mq.type !== 'qcm' || memesPropositions(bq.choix, mq.choix)));
    if (c.length > 1) { const t = c.filter(bq => BANQUE[bq.chapitre]?.titre === titreSeance); if (t.length) c = t; }
    if (c.length) res.push({ mq, bq: c[0] });
  }
  return res;
}

// Chapitre le plus présent parmi les questions de la séance (à égalité : le premier rencontré) ; null si aucun n'est connu du site
export function chapitreDominant(appariees, chapitreExiste = () => true) {
  const n = new Map();
  for (const { bq } of appariees) if (chapitreExiste(bq.chapitre)) n.set(bq.chapitre, (n.get(bq.chapitre) || 0) + 1);
  let best = null, nb = 0;
  for (const [c, k] of n) if (k > nb) { best = c; nb = k; }
  return best;
}

// « Encore quelques questions » : mêmes chapitres et mêmes thèmes que les questions de la séance, hors questions déjà posées (ou déjà offertes).
// Rend { questions: [questions de la banque], reste } ; questions vide s'il n'en reste aucune.
export function choisirEncore(BANQUE, appariees, { offertes = new Set(), hasard = Math.random } = {}) {
  const themes = new Map();
  for (const { bq } of appariees) { if (!bq.theme) continue; if (!themes.has(bq.chapitre)) themes.set(bq.chapitre, new Set()); themes.get(bq.chapitre).add(bq.theme); }
  const posees = new Set([...appariees.map(a => cleBq(a.bq)), ...offertes]);
  const enoncesPoses = new Set(appariees.map(a => a.bq.enonce));
  const pool = [], capacites = [];
  for (const [chap, ths] of themes) {
    const B = BANQUE[chap]; if (!B) continue;
    capacites.push(...(B.capacites || []));
    for (const q of B.questions) if (ths.has(q.theme) && !posees.has(cleBq(q)) && !enoncesPoses.has(q.enonce)) pool.push(q);
  }
  const n = Math.min(NB_ENCORE_MAX, pool.length);
  if (!n) return { questions: [], reste: 0 };
  const questions = selectionExpress({ questions: pool, capacites }, { n, hasard });
  return { questions, reste: pool.length - questions.length };
}

// Forme attendue par l'écran de question (Panneau) : une question « rejouée » n'a pas de serveur, la correction est locale
export function questionRejeuMemo(mq, bq, hasard = Math.random) {
  const base = { id: mq.id, type: mq.type, enonce: mq.enonce, donnee: mq.donnee, figure: mq.figure, explication: mq.explication, unite: mq.unite };
  if (mq.type === 'qcm') {
    const m = bq && !bq.fixe ? melanger(mq.choix, mq.bonne, hasard) : { choix: mq.choix, bonne: mq.bonne };   // propositions mélangées pour ne pas répondre à la lettre
    return { ...base, choix: m.choix, bonne: m.bonne };
  }
  return { ...base, attendue: mq.attendue, tol_rel: bq?.tol_rel ?? TOL_REL_DEFAUT };
}
export function questionRejeuBanque(bq, versQuestion, hasard = Math.random) {
  const q = versQuestion(bq, hasard);
  return { ...q, id: cleBq(bq), tol_rel: q.tol_rel ?? TOL_REL_DEFAUT };
}
