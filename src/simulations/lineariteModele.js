// Modèle de la simulation BTS « Linéarité d'une méthode : écart à la droite et test de Fisher » (sim 442).
// Situation fictive : dosage du fer par spectrophotométrie (complexe fer(II)-phénanthroline, 510 nm, cuve de 1 cm).
//  - Absorbance « vraie » : loi de Beer-Lambert, A₀ = k × C, k = 0,199 L/mg (ε ≈ 1,11 × 10⁴ L·mol⁻¹·cm⁻¹, M(Fe) = 55,85 g/mol, ℓ = 1 cm).
//  - Lumière parasite (fraction s de la lumière qui atteint le détecteur sans traverser l'échantillon, valeur illustrative) :
//    A = −log₁₀( (10^(−A₀) + s) / (1 + s) ). Pour s = 0, A = A₀ (droite) ; pour s > 0, la courbe s'infléchit aux fortes absorbances.
//  - Répétitions : fioles indépendantes ; chaque mesure = A + σ × z (z : loi normale centrée réduite), arrondie au millième (affichage du spectrophotomètre).
//    La dispersion σ est la même à tous les niveaux (hypothèse d'homoscédasticité).
// Test de linéarité (analyse de variance, écart à la linéarité contre erreur de répétabilité) :
//  - droite des moindres carrés sur les N = p × n mesures ;
//  - SCE_rep = Σ (y_ij − ȳ_i)² (N − p ddl) ; SCE_lin = Σ n × (ȳ_i − ŷ_i)² (p − 2 ddl) ; SCE_rés = SCE_lin + SCE_rep ;
//  - Fexp = (SCE_lin / (p − 2)) / (SCE_rep / (N − p)), comparé à Ftable (quantile 1 − α de la loi de Fisher).
import { rng, gauss, fQuantile, fCdf, lnGamma } from './etalonnageModele.js';

export { rng, gauss };
export const NB = ' ';
export const nbf = (v, d = 2) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
// Nombre avec n chiffres significatifs, écrit à la française (jamais de notation « e »)
export function nbs(v, n = 3) {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v))), d = Math.max(0, n - 1 - e);
  return nbf(Number(v.toPrecision(n)), d);
}
// Notation scientifique lisible : 3,6 × 10⁻⁵
const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function sci(v, n = 2) {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e <= 3) return nbs(v, n);
  let m = Number((v / 10 ** e).toPrecision(n));
  if (Math.abs(m) >= 10) { m = Number((m / 10).toPrecision(n)); e += 1; }
  return `${nbf(m, n - 1)} × 10${String(e).replace(/./g, ch => EXP[ch])}`;
}

export const PENTE = 0.199;               // L/mg (absorbance par mg/L de fer, cuve de 1 cm)
export const NIVEAUX = [1, 2, 3, 4, 5, 6, 7, 8];   // mg/L de fer
export const NMAX = 8;                     // répétitions au plus (tirages gardés)
export const MIN_NIVEAUX = 5;              // convention de ce site : on juge la linéarité sur 5 niveaux au moins
export const ALPHA = 0.05;

export const absorbance = (C, s = 0) => (s <= 0 ? PENTE * C : -Math.log10((10 ** (-PENTE * C) + s) / (1 + s)));

// Tirages normaux gardés : Z[i * NMAX + j] pour le niveau i, la répétition j
export const tiragesZ = (r, nb = NIVEAUX.length * NMAX) => Array.from({ length: nb }, () => gauss(r));

// Gamme : x (mg/L) et y (absorbance mesurée) de chaque fiole. niveaux : concentrations ; n : répétitions par niveau.
export function gamme({ niveaux = NIVEAUX, n = 3, sigma = 0.006, s = 0, Z, hetero = false }) {
  const x = [], y = [];
  const cm = niveaux.reduce((a, c) => a + c, 0) / niveaux.length;
  niveaux.forEach(c => {
    const iN = NIVEAUX.indexOf(c) >= 0 ? NIVEAUX.indexOf(c) : niveaux.indexOf(c);
    const sg = hetero ? sigma * c / cm : sigma;
    for (let j = 0; j < n; j++) {
      const z = Z ? Z[(iN * NMAX + j) % Z.length] : 0;
      x.push(c);
      y.push(Math.round((absorbance(c, s) + sg * z) * 1000) / 1000);
    }
  });
  return { x, y };
}

// Analyse complète : droite, R², moyennes par niveau, tableau d'analyse de variance, test de Fisher.
export function analyse(x, y, alpha = ALPHA) {
  const N = x.length;
  if (N < 3) return null;
  const mx = x.reduce((a, b) => a + b, 0) / N, my = y.reduce((a, b) => a + b, 0) / N;
  let Sxx = 0, Sxy = 0, Syy = 0;
  x.forEach((v, i) => { Sxx += (v - mx) ** 2; Sxy += (v - mx) * (y[i] - my); Syy += (y[i] - my) ** 2; });
  if (Sxx <= 0) return null;
  const a = Sxy / Sxx, b = my - a * mx;
  const pred = c => a * c + b;
  const residus = y.map((v, i) => v - pred(x[i]));
  const SCEres = residus.reduce((s, e) => s + e * e, 0);
  const lv = [...new Set(x)].sort((p, q) => p - q);
  const niveaux = lv.map(c => {
    const ys = y.filter((_, i) => x[i] === c), m = ys.reduce((s, v) => s + v, 0) / ys.length;
    return { c, ys, n: ys.length, moy: m, pred: pred(c), ecart: m - pred(c), min: Math.min(...ys), max: Math.max(...ys) };
  });
  const SCErep = niveaux.reduce((s, nv) => s + nv.ys.reduce((t, v) => t + (v - nv.moy) ** 2, 0), 0);
  const SCElin = niveaux.reduce((s, nv) => s + nv.n * nv.ecart ** 2, 0);
  const p = lv.length, ddlLin = p - 2, ddlRep = N - p;
  const R2 = Syy > 0 ? 1 - SCEres / Syy : 1;
  const base = { a, b, R2, N, p, niveaux, residus, SCEres, SCErep, SCElin, ddlLin, ddlRep, Syy, alpha };
  if (ddlLin < 1) return { ...base, test: null, raison: 'Il faut au moins 3 niveaux de concentration.' };
  if (ddlRep < 1) return { ...base, test: null, raison: 'Sans répétition, rien ne mesure la dispersion du hasard : le test est impossible.' };
  if (SCErep <= 0) return { ...base, test: null, raison: 'Répétitions toutes identiques : dispersion nulle, le test est impossible.' };
  const s2lin = SCElin / ddlLin, s2rep = SCErep / ddlRep, F = s2lin / s2rep, Ft = fTable(ddlLin, ddlRep, alpha);
  return { ...base, s2lin, s2rep, test: { F, Ft, rejet: F > Ft, p: 1 - fCdf(F, ddlLin, ddlRep) } };
}

// Densité de la loi de Fisher (pour le tracé de la courbe)
export const densiteF = (v, d1, d2) => (v <= 0 ? 0 : Math.exp(lnGamma((d1 + d2) / 2) - lnGamma(d1 / 2) - lnGamma(d2 / 2) + (d1 / 2) * Math.log(d1 / d2) + (d1 / 2 - 1) * Math.log(v) - ((d1 + d2) / 2) * Math.log(1 + d1 * v / d2)));

const CACHE = new Map();
export function fTable(d1, d2, alpha = ALPHA) {
  const k = `${d1}|${d2}|${alpha}`;
  if (!CACHE.has(k)) CACHE.set(k, fQuantile(1 - alpha, d1, d2));
  return CACHE.get(k);
}

// Garder les niveaux jusqu'à cMax (domaine étudié)
export function restreindre(x, y, cMax) {
  const xi = [], yi = [];
  x.forEach((c, i) => { if (c <= cMax + 1e-9) { xi.push(c); yi.push(y[i]); } });
  return { x: xi, y: yi };
}

// Test pour chaque domaine [1 ; cMax], cMax = 5e niveau … dernier niveau
export function domaines(x, y, alpha = ALPHA, niveaux = NIVEAUX) {
  return niveaux.slice(MIN_NIVEAUX - 1).map(cMax => { const g = restreindre(x, y, cMax), A = analyse(g.x, g.y, alpha); return { cMax, A }; });
}
// Plus grand domaine accepté si les domaines acceptés forment un début (5, 6, … L) ; sinon null
export function domaineLineaire(x, y, alpha = ALPHA) {
  const d = domaines(x, y, alpha), ok = d.map(e => e.A && e.A.test && !e.A.test.rejet);
  const L = ok.lastIndexOf(true);
  if (L < 0) return null;
  if (ok.slice(0, L + 1).some(v => !v)) return null;
  return d[L].cMax;
}

// Part des gammes où le test rejette la linéarité (N gammes simulées)
export function tauxRejet({ niveaux = NIVEAUX, n = 3, sigma = 0.006, s = 0, alpha = ALPHA, hetero = false }, N = 1000, r = rng(1)) {
  let rej = 0, ok = 0;
  const Fs = [];
  for (let k = 0; k < N; k++) {
    const Z = tiragesZ(r);
    const g = gamme({ niveaux, n, sigma, s, Z, hetero }), A = analyse(g.x, g.y, alpha);
    if (!A || !A.test) continue;
    ok++; if (A.test.rejet) rej++;
    Fs.push(A.test.F);
  }
  return { taux: ok ? rej / ok : null, N: ok, Fs };
}

// ── Jeux du parcours guidé (graines choisies et vérifiées par le test) ──
export const SIG_FAIBLE = 0.006, SIG_FORT = 0.03, S_PARASITE = 0.005;
export const GRAINE_COURBE = 27;
export const Z_GUIDE = tiragesZ(rng(GRAINE_COURBE));
export const JEU_COURBE = gamme({ n: 3, sigma: SIG_FAIBLE, s: S_PARASITE, Z: Z_GUIDE });   // courbure nette, dispersion faible
export const JEU_FORT = gamme({ n: 3, sigma: SIG_FORT, s: S_PARASITE, Z: Z_GUIDE });       // même courbure, dispersion forte
export const JEU_UNE = gamme({ n: 1, sigma: SIG_FAIBLE, s: S_PARASITE, Z: Z_GUIDE });      // une seule fiole par niveau

// ── Défi 1 : trouver le domaine de linéarité (par le test donné) ──
export function tirageDomaine(r = Math.random) {
  for (let k = 0; k < 400; k++) {
    const s = [0.002, 0.003, 0.004, 0.005, 0.006, 0.008][Math.floor(r() * 6)], sigma = [0.004, 0.005, 0.006][Math.floor(r() * 3)];
    const Z = tiragesZ(r), g = gamme({ n: 3, sigma, s, Z });
    const L = domaineLineaire(g.x, g.y);
    if (L == null || L === NIVEAUX[NIVEAUX.length - 1] && r() < 0.7) continue;   // domaine complet : rare, pour garder du suspense
    // on écarte les tirages où F_exp est à moins de 5 % de F_table (lecture ambiguë à 3 chiffres significatifs)
    if (domaines(g.x, g.y).some(e => e.A && e.A.test && Math.abs(e.A.test.F / e.A.test.Ft - 1) < 0.05)) continue;
    return { s, sigma, Z, ...g, L };
  }
  const Z = tiragesZ(rng(GRAINE_COURBE)), g = gamme({ n: 3, sigma: SIG_FAIBLE, s: S_PARASITE, Z });
  return { s: S_PARASITE, sigma: SIG_FAIBLE, Z, ...g, L: domaineLineaire(g.x, g.y) };
}

// ── Défi 2 : combien de répétitions pour voir la courbure ? ──
export const CHOIX_N = [2, 3, 4, 6, 8];
export const CIBLE = 0.8;
export function tirageRepetitions(r = Math.random) {
  const cas = [[0.005, 0.015], [0.005, 0.02], [0.004, 0.012], [0.006, 0.02], [0.008, 0.03], [0.003, 0.01]];
  const ordre = cas.map(c => [r(), c]).sort((p, q) => p[0] - q[0]).map(e => e[1]);
  for (const [s, sigma] of ordre) {
    const graine = 1 + Math.floor(r() * 100000);
    const taux = CHOIX_N.map(n => tauxRejet({ n, sigma, s }, 1000, rng(graine + n)).taux);
    const i = taux.findIndex(t => t >= CIBLE);
    if (i <= 0) continue;                                         // jamais atteint, ou dès 2 répétitions : pas de défi
    if (taux.some(t => Math.abs(t - CIBLE) < 0.05)) continue;     // trop près de la cible : réponse fragile
    return { s, sigma, graine, taux, nBon: CHOIX_N[i] };
  }
  return null;
}
