// ═══════════════════════════════════════════════════════════════════════════
//  APRÈS UNE SÉANCE AVEC CODE (élève sans compte) : refaire ses questions, en faire d'autres, ouvrir le chapitre.
//  Calculs purs (aucune dépendance au serveur ni à React), testés dans directRejouer.test.mjs.
//
//  Ce que le téléphone garde : les questions de la séance reçues CORRIGÉES (énoncé, propositions, bonne réponse, explication,
//  réponse de l'élève), dans une seule entrée de localStorage, effacée le soir même (au plus tard à 3 h du matin le lendemain).
//  Rien n'est envoyé au serveur. Le stockage est toujours protégé par try/catch : en navigation privée, tout reste muet.
// ═══════════════════════════════════════════════════════════════════════════
import { estJuste, TOLERANCE_DEFAUT_PCT } from './directCalculs.js';

export const CLE_GARDEES = 'paillasse-direct-gardees';
export const NB_ENCORE_MAX = 5;

const stockParDefaut = () => { try { return window.localStorage; } catch { return null; } };

// Fin de la validité : le lendemain à 3 h (heure locale du téléphone) → « le soir même, au plus tard le lendemain »
export const finDeValidite = (t = Date.now()) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 3, 0, 0).getTime(); };

// Lecture : une entrée périmée ou abîmée est effacée au passage (jamais d'erreur)
export function lireGardees(stock = stockParDefaut(), maintenant = Date.now()) {
  if (!stock) return null;
  try {
    const brut = stock.getItem(CLE_GARDEES);
    if (!brut) return null;
    const e = JSON.parse(brut);
    if (!e || typeof e.exp !== 'number' || maintenant > e.exp || !Array.isArray(e.questions)) { stock.removeItem(CLE_GARDEES); return null; }
    return e;
  } catch {
    try { stock?.removeItem(CLE_GARDEES); } catch { /* stockage indisponible : rien à effacer */ }
    return null;
  }
}

export function effacerGardees(stock = stockParDefaut()) {
  try { stock?.removeItem(CLE_GARDEES); } catch { /* sans importance */ }
}

// Garde une question reçue corrigée. `seance` identifie la séance (code + numéro de l'élève) : une autre séance repart d'une entrée vide.
// Renvoie true si c'est écrit, false si le stockage refuse (navigation privée, stockage plein…).
export function garderQuestion(q, seance, stock = stockParDefaut(), maintenant = Date.now()) {
  if (!stock || !q || q.etat !== 'corrigee' || !q.id) return false;
  try {
    let e = lireGardees(stock, maintenant);
    if (!e || e.seance !== seance) e = { seance, exp: finDeValidite(maintenant), questions: [] };
    const fiche = {
      id: q.id, type: q.type, enonce: q.enonce, donnee: q.donnee ?? null, figure: q.figure ?? null,
      choix: q.type === 'qcm' ? q.choix : null, unite: q.unite ?? null,
      bonne: q.type === 'qcm' ? q.bonne : null, attendue: q.type === 'num' ? q.attendue : null,
      explication: q.explication ?? null,
      ma_reponse: q.ma_reponse ? { choix: q.ma_reponse.choix ?? null, valeur: q.ma_reponse.valeur ?? null } : null,
      juste: q.juste === true,
    };
    const i = e.questions.findIndex(x => x.id === fiche.id);
    if (i >= 0) e.questions[i] = fiche; else e.questions.push(fiche);
    stock.setItem(CLE_GARDEES, JSON.stringify(e));
    return true;
  } catch { return false; }
}

// ── Les questions ratées ou restées sans réponse ──
export const ratees = e => (e?.questions || []).filter(g => !g.juste);

// ── Rejeu : une question gardée → question « ouverte » pour l'écran de l'élève, puis sa version corrigée ──
export const ouvrirRejeu = g => ({
  id: g.id, type: g.type, enonce: g.enonce, donnee: null, figure: g.figure, choix: g.choix, unite: g.unite,
  etat: 'ouverte', ma_reponse: null, nb_reponses: 0,
});
// tolRel : tolérance relative des réponses numériques (celle de la banque si on la connaît, sinon la valeur par défaut du site)
export function corrigerRejeu(g, rep, tolRel = TOLERANCE_DEFAUT_PCT / 100) {
  const juste = estJuste({ type: g.type, bonne: g.bonne, attendue: g.attendue, tol_rel: tolRel }, rep);
  return { ...ouvrirRejeu(g), etat: 'corrigee', donnee: g.donnee, ma_reponse: rep, juste, bonne: g.bonne, attendue: g.attendue, explication: g.explication };
}

// ── Retrouver la banque : énoncé reçu (sans la ligne « On donne ») → question de la banque ──
export function indexerBanque(BANQUE, separerDonnee) {
  const index = new Map();
  for (const [chapitre, B] of Object.entries(BANQUE)) for (const bq of B.questions) index.set(separerDonnee(bq.enonce).enonce, { chapitre, bq });
  return index;
}
export const retrouver = (index, gardees) => (gardees || []).map(g => ({ g, trouve: index.get(g.enonce) || null }));

// Chapitre de la séance = celui qui revient le plus parmi les questions retrouvées (les questions écrites à la main n'en ont pas)
export function chapitreDeLaSeance(index, gardees) {
  const n = new Map();
  for (const { trouve } of retrouver(index, gardees)) if (trouve) n.set(trouve.chapitre, (n.get(trouve.chapitre) || 0) + 1);
  let best = null;
  for (const [c, k] of n) if (!best || k > best[1]) best = [c, k];
  return best ? best[0] : null;
}

// Points du programme (thèmes du chapitre, ceux du filtre de la banque) couverts par les questions de la séance
export function pointsDeLaSeance(BANQUE, index, gardees, chapitre) {
  const B = BANQUE[chapitre];
  if (!B) return new Set();
  const capTheme = Object.fromEntries(B.capacites.map(c => [c[0], c[2]]));
  const pts = new Set();
  for (const { trouve } of retrouver(index, gardees)) if (trouve && trouve.chapitre === chapitre && capTheme[trouve.bq.cap]) pts.add(capTheme[trouve.bq.cap]);
  return pts;
}

// « Encore quelques questions » : uniquement dans les points déjà vus en classe (ceux des questions de la séance), jamais une question déjà
// vue (séance ou « encore » précédents). Renvoie les questions de la banque à poser : 5 au plus, ou ce qui reste s'il y en a moins ;
// liste vide = pas de bouton. `selection` (le tirage de directExpress) et `separer` (separerDonnee de la banque) sont injectés pour
// garder ce fichier sans dépendance.
export function encoreQuestions(BANQUE, index, gardees, { deja = new Set(), selection, separer, hasard = Math.random, n = NB_ENCORE_MAX } = {}) {
  const chapitre = chapitreDeLaSeance(index, gardees);
  if (!chapitre) return { chapitre: null, questions: [], nbDisponibles: 0 };
  const B = BANQUE[chapitre], points = pointsDeLaSeance(BANQUE, index, gardees, chapitre);
  const capTheme = Object.fromEntries(B.capacites.map(c => [c[0], c[2]]));
  const vues = new Set([...deja, ...(gardees || []).map(g => g.enonce)]);
  const libres = B.questions.filter(q => points.has(capTheme[q.cap]) && !vues.has(separer(q.enonce).enonce));
  const questions = libres.length ? selection({ capacites: B.capacites, questions: libres }, { n, hasard }) : [];
  return { chapitre, questions, nbDisponibles: libres.length };
}
