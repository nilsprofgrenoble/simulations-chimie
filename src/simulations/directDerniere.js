// ═══════════════════════════════════════════════════════════════════════════
//  « Les questions les moins réussies de la dernière séance » (P2, 16 déc. 2026).
//  Fonctions pures (testées) : taux de réussite par question, choix des 2 moins réussies (sous 60 %), questions déjà posées à la classe.
//  Aucune donnée sur un élève : seuls des pourcentages par question circulent. Rien de nouveau n'est envoyé au serveur.
//  Séance avec code et sans classe : seul un pourcentage par question (sans aucun élève) est gardé dans le navigateur de l'enseignant.
// ═══════════════════════════════════════════════════════════════════════════
import { estJuste } from './directCalculs.js';
import { separerDonnee } from './directBanque.js';

export const SEUIL_REUSSITE = 60;       // une question est « peu réussie » sous ce pourcentage de bonnes réponses
export const MIN_REPONSES = 3;           // en dessous, le pourcentage ne dit rien (une seule erreur = 0 %)
export const NB_MAX_RATEES = 2;

// { nb, justes, pct } d'une question de séance et des réponses reçues (même règle de correction que le serveur)
export function tauxQuestion(q, reponses) {
  const nb = (reponses || []).length, justes = (reponses || []).filter(r => estJuste(q, r)).length;
  return { nb, justes, pct: nb ? Math.round((100 * justes) / nb) : null };
}

// Une question de banque (forme brute) ↔ la question enregistrée dans une séance (énoncé séparé de sa donnée)
export const enonceEnregistre = bq => separerDonnee(bq.enonce).enonce;

// stats : [{ enonce (enregistré), pct, nb }] → au plus 2 questions de la banque du chapitre, les moins réussies sous 60 %, de la plus ratée à la moins ratée.
// Les questions écrites à la main (absentes de la banque) sont ignorées : on ne peut pas les reposer telles quelles.
export function moinsReussies(stats, B) {
  if (!B || !Array.isArray(B.questions)) return [];
  const parEnonce = new Map(B.questions.map(q => [enonceEnregistre(q), q]));
  return (stats || [])
    .filter(s => s && s.nb >= MIN_REPONSES && s.pct !== null && s.pct < SEUIL_REUSSITE && parEnonce.has(s.enonce))
    .map((s, i) => ({ bq: parEnonce.get(s.enonce), pct: s.pct, i }))
    .sort((a, b) => a.pct - b.pct || a.i - b.i)
    .slice(0, NB_MAX_RATEES)
    .map(({ bq, pct }) => ({ bq, pct }));
}

// Questions du chapitre déjà posées à la classe : { deja : Set des énoncés bruts de la banque, vues : Map énoncé brut → date (ms) de la dernière fois }
// poses : [{ enonce (enregistré), t (ms) }]
export function dejaPosees(poses, B) {
  const deja = new Set(), vues = new Map();
  if (!B || !Array.isArray(B.questions)) return { deja, vues };
  const parEnregistre = new Map(B.questions.map(q => [enonceEnregistre(q), q.enonce]));
  for (const p of poses || []) {
    const brut = parEnregistre.get(p.enonce);
    if (brut === undefined) continue;
    deja.add(brut);
    vues.set(brut, Math.max(vues.get(brut) || 0, p.t || 0));
  }
  return { deja, vues };
}

// ── Mémoire locale d'une séance avec code sans classe : un pourcentage par question, par chapitre (aucun élève) ──
const cleCode = chapitre => `paillasse-direct-derniere:code:${chapitre}`;
export function memoriserCode(ecrire, chapitre, stats, quand = Date.now()) {
  const q = (stats || []).filter(s => s && s.pct !== null).map(s => [s.enonce, s.pct, s.nb, s.justes ?? Math.round(s.pct * s.nb / 100)]);
  ecrire(cleCode(chapitre), q.length ? JSON.stringify({ t: quand, q }) : null);
}
export function lireCode(lire, chapitre) {
  try {
    const o = JSON.parse(lire(cleCode(chapitre)) || 'null');
    if (!o || !Array.isArray(o.q)) return null;
    return { t: Number(o.t) || 0, stats: o.q.map(([enonce, pct, nb, justes]) => ({ enonce, pct, nb, justes: justes ?? Math.round(pct * nb / 100) })) };
  } catch { return null; }
}

// Date courte « jj/mm »
export const jjmm = t => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

// ── Progrès de la classe (P5) : pourcentage de bonnes réponses de toute la séance, jamais un nom ──
export function pctClasse(stats) {
  let j = 0, n = 0;
  for (const s of stats || []) if (s && s.nb > 0) { j += s.justes ?? Math.round(s.pct * s.nb / 100); n += s.nb; }
  return n ? Math.round((100 * j) / n) : null;
}
// « La classe : 72 % de bonnes réponses (dernière séance sur ce chapitre : 58 %) » ; la parenthèse seulement si la séance précédente existe et que le résultat est meilleur ou égal
export function phraseClasse(pct, precedent) {
  if (pct === null || pct === undefined) return null;
  const base = `La classe : ${pct} % de bonnes réponses`;
  return precedent !== null && precedent !== undefined && pct >= precedent ? `${base} (dernière séance sur ce chapitre : ${precedent} %)` : base;
}
