// ═══════════════════════════════════════════════════════════════════════════
//  QUESTIONS EN DIRECT : calculs purs (aucune dépendance), testés dans direct.test.mjs. L'accès au serveur est dans direct.js.
// ═══════════════════════════════════════════════════════════════════════════
export const LETTRES = ['A', 'B', 'C', 'D', 'E', 'F'];
// Une couleur par lettre, la même sur le téléphone de l'élève et au tableau : « la réponse orange » se repère d'un coup d'œil.
export const COULEURS_LETTRES = ['#2563eb', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#4f46e5'];
export const TOLERANCE_DEFAUT_PCT = 2;

// ── Lecture d'un nombre saisi par un élève : 1,5 · 1.5 · -3 · 1,5e-3 · 1,5×10^-3 · 1,5x10-3 ──
export function lireNombre(texte) {
  if (typeof texte === 'number') return Number.isFinite(texte) ? texte : null;
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  const s = String(texte ?? '').trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => `^${SUP[c]}`).replace(/\^([-+\d])\^/g, '^$1').replace(/\^([-+]?\d)\^(\d)/g, '^$1$2')
    .replace(/[\s\u00a0\u202f]/g, '').replace(/[−–]/g, '-').replace(/,/g, '.').replace(/\^\^/g, '^');
  if (!s) return null;
  // mantissa facultative (10^-3), séparateur × x * · ⋅ ou point, exposant avec ou sans ^ et parenthèses
  const sc = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))[×x*·⋅.]10\^?\(?([+-]?\d+)\)?$/i) || s.match(/^()10\^\(?([+-]?\d+)\)?$/);
  const n = sc ? (sc[1] === '' ? 1 : Number(sc[1])) * 10 ** Number(sc[2]) : /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) ? Number(s) : null;
  return n !== null && Number.isFinite(n) && Math.abs(n) < 1e15 ? n : null;
}

// ── Une réponse est-elle juste ? Même règle que le serveur (direct_juste) : tolérance relative OU absolue, la plus large ──
export function estJuste(q, rep) {
  if (!q || !rep) return false;
  if (q.type === 'qcm') return rep.choix !== null && rep.choix !== undefined && Number(rep.choix) === Number(q.bonne);
  if (rep.valeur === null || rep.valeur === undefined) return false;
  const att = Number(q.attendue);
  return Math.abs(Number(rep.valeur) - att) <= Math.max(Number(q.tol_rel) * Math.abs(att), Number(q.tol_abs) || 0) + 1e-12 * Math.abs(att);
}

// ── Mélange des propositions d'un QCM (la bonne réponse ne doit pas toujours être en tête) : renvoie { choix, bonne } ──
export function melanger(choix, bonne, hasard = Math.random) {
  const idx = choix.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { choix: idx.map(i => choix[i]), bonne: idx.indexOf(bonne) };
}

// ── Statistiques d'une question ──
export function repartitionQcm(reponses, nbChoix) {
  const n = Array(nbChoix).fill(0);
  reponses.forEach(r => { if (r.choix >= 0 && r.choix < nbChoix) n[r.choix]++; });
  return n;
}
export function statsNum(valeurs) {
  const v = valeurs.filter(x => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return { n: 0, min: null, max: null, mediane: null };
  const m = v.length >> 1;
  return { n: v.length, min: v[0], max: v[v.length - 1], mediane: v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2 };
}
// Écriture d'un nombre pour l'écran : virgule décimale, 4 chiffres significatifs au plus
export function ecrireNombre(x) {
  if (x === null || x === undefined || !Number.isFinite(x)) return '';
  const a = Math.abs(x);
  const t = a !== 0 && (a >= 1e6 || a < 1e-3) ? x.toExponential(3).replace(/\.?0+e/, 'e') : String(Number(x.toPrecision(4)));
  return t.replace('.', ',');
}


// Graduations « rondes » d'un axe (pas de 1, 2 ou 5 × 10^n) entre lo et hi : environ n graduations
export function graduations(lo, hi, n = 5) {
  if (!(hi > lo)) return [lo];
  const brut = (hi - lo) / n, e = Math.floor(Math.log10(brut)), f = brut / 10 ** e;
  const pas = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * 10 ** e;
  const res = [];
  for (let k = Math.ceil(lo / pas - 1e-9); k * pas <= hi + 1e-9 * pas; k++) res.push(Number((k * pas).toPrecision(12)));
  return res;
}

// ── Découpage d'un texte de question (indices, exposants, fractions, vecteurs) : le rendu est dans TexteDirect.jsx ──
const MOTIF = /\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}|\\vec\{([^{}]*)\}|_(\{[^{}]*\}|[0-9]+|[A-Za-zÀ-ÿ]+)|\^(\{[^{}]*\}|[0-9]*[+\-−]|[0-9]+)/g;
const sansAccolades = s => (s.startsWith('{') ? s.slice(1, -1) : s);
export function decouperTexte(t) {
  const parts = [];
  let dernier = 0, m;
  MOTIF.lastIndex = 0;
  while ((m = MOTIF.exec(t))) {
    if (m.index > dernier) parts.push({ k: 'txt', v: t.slice(dernier, m.index) });
    if (m[1] !== undefined) parts.push({ k: 'frac', num: m[1], den: m[2] });
    else if (m[3] !== undefined) parts.push({ k: 'vec', v: m[3] });
    else if (m[4] !== undefined) parts.push({ k: 'sub', v: sansAccolades(m[4]) });
    else parts.push({ k: 'sup', v: sansAccolades(m[5]).replace(/-/g, '−') });
    dernier = MOTIF.lastIndex;
  }
  if (dernier < t.length) parts.push({ k: 'txt', v: t.slice(dernier) });
  return parts;
}


// ── Fin de séance : message bienveillant selon les étoiles (jamais de « raté », même à 0 étoile) ──
export function messageBilan(b) {
  if (b.etoiles >= 3) return 'Excellent travail !';
  if (b.etoiles === 2) return 'Bien joué : tu as compris l’essentiel.';
  if (b.etoiles === 1) return 'Merci d’avoir participé ! Chaque question te fait progresser.';
  return 'Tu n’as pas pu répondre à toutes les questions : ce n’est pas grave, on y revient ensemble.';
}
// Un conseil « à retravailler » est fait quand l'élève a réussi, depuis la séance, un exercice du sous-thème (dansTheme(cle) → booléen)
export const conseilFait = (conseil, lignes, dansTheme) => (lignes || []).some(l => l.reussi && l.maj && l.maj > conseil.cree_le && dansTheme(l.cle));

// Cible d'un conseil « à retravailler » : le premier exercice du sous-thème pas encore réussi (niveau croissant) ;
// s'ils sont tous réussis, on propose de refaire le premier ; sans exercice, on renvoie vers le parcours guidé (la simulation du chapitre)
export function cibleConseil(exosTheme, reussis, ordreComp = ["S'APP", 'ANA', 'REA', 'VAL']) {
  const rang = e => { const i = ordreComp.indexOf(e.comp); return i < 0 ? 99 : i; };
  const tries = [...exosTheme].sort((a, b) => (a.niveau || 0) - (b.niveau || 0) || rang(a) - rang(b));
  const restant = tries.find(e => !reussis.has(e.cle));
  if (restant) return { type: 'exercice', exo: restant };
  return tries.length ? { type: 'refaire', exo: tries[0] } : { type: 'parcours' };
}
