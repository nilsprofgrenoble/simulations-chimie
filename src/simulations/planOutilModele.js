// Modèle pur de l'outil « Plan factoriel » (sim 604) : plan complet 2^k (k = 2 à 5), saisie de mesures avec répétitions,
// effets, seuils de significativité, modèle, prévision, recherche de compromis. Sans interface (testé par planOutilModele.test.mjs).
//
// Convention (Goupy, programme) : le coefficient d'un terme est la demi-différence a = (Moy⁺ − Moy⁻)/2 ; la variation de la réponse
// quand on passe du niveau −1 au niveau +1 vaut donc 2a.
import { termes, colonne, predit } from './planFactorielModele.js';
export { termes, colonne, predit };

export const LETTRES = ['A', 'B', 'C', 'D', 'E'];
export const nomTermeL = t => t.map(i => LETTRES[i]).join('');
export const cleTerme = t => t.join('');

// Matrice codée. ordre 'AC' : A varie le plus lentement (--- , --+, -+- …) ; 'CA' : ordre de Yates, A varie le plus vite.
export function matrice(k, ordre = 'AC') {
  return Array.from({ length: 2 ** k }, (_, i) => Array.from({ length: k }, (_, j) => (((i >> (ordre === 'AC' ? k - 1 - j : j)) & 1) ? 1 : -1)));
}

// ---------- lecture des saisies ----------
export function nombre(s) {
  const t = String(s ?? '').trim().replace(/−/g, '-').replace(',', '.');
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return NaN;
  return Number(t);
}
// Une case peut contenir plusieurs mesures séparées par « ; » ou des espaces (répétitions). null : case vide ; undefined : illisible.
export function lireMesures(s) {
  const t = String(s ?? '').trim();
  if (!t) return null;
  const v = t.split(/[;\s]+/).filter(Boolean).map(nombre);
  return v.every(Number.isFinite) && v.length ? v : undefined;
}
export const moyenne = a => a.reduce((s, v) => s + v, 0) / a.length;

// memeEchantillon : les mesures d'une case viennent du même échantillon (même film, même éprouvette). Elles ne montrent que la
// dispersion de l'appareil : l'essai n'a été fait qu'une fois. On garde leur moyenne, comme une seule mesure, et aucun seuil n'en sort.
export function resumeReponse(cases, memeEchantillon = false) {
  const lus = cases.map(lireMesures);
  const manquants = [], illisibles = [];
  lus.forEach((v, i) => { if (v === null) manquants.push(i + 1); else if (v === undefined) illisibles.push(i + 1); });
  const complet = !manquants.length && !illisibles.length;
  if (!complet) return { complet, manquants, illisibles, lus };
  const y = lus.map(moyenne), multiples = lus.filter(v => v.length > 1).length;
  if (memeEchantillon) return { complet, manquants, illisibles, lus, y, r: lus.map(() => 1), ddlPur: 0, sPur: null, multiples };
  const r = lus.map(v => v.length);
  const ddlPur = r.reduce((s, n) => s + n - 1, 0);
  const scePur = lus.reduce((s, v, i) => s + v.reduce((t, x) => t + (x - y[i]) ** 2, 0), 0);
  return { complet, manquants, illisibles, lus, y, r, ddlPur, sPur: ddlPur > 0 ? Math.sqrt(scePur / ddlPur) : null, multiples };
}

// ---------- loi de Student (quantile exact, degrés de liberté quelconques) ----------
function lnGamma(x) {
  const c = [76.180091729471, -86.505320329417, 24.014098240831, -1.23173957245016, 0.00120865097386618, -0.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
  let s = 1.000000000190015;
  for (let j = 0; j < 6; j++) s += c[j] / ++y;
  return -t + Math.log(2.506628274631 * s / x);
}
function fractionBeta(a, b, x) {
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    for (const aa of [m * (b - m) * x / ((qam + m2) * (a + m2)), -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))]) {
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      h *= d * c;
    }
    if (Math.abs(d * c - 1) < 1e-12) break;
  }
  return h;
}
export function betaI(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * fractionBeta(a, b, x) / a : 1 - bt * fractionBeta(b, a, 1 - x) / b;
}
// t tel que P(|T| > t) = 0,05
export function student(ddl) {
  if (!(ddl > 0)) return NaN;
  let lo = 0, hi = 1000;
  for (let i = 0; i < 100; i++) { const t = (lo + hi) / 2; if (betaI(ddl / 2, 0.5, ddl / (ddl + t * t)) > 0.05) lo = t; else hi = t; }
  return (lo + hi) / 2;
}

// ---------- Lenth : pseudo-erreur-type d'un plan non répété ----------
const mediane = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export function lenth(coefs) {
  const c = coefs.map(Math.abs), s0 = 1.5 * mediane(c);
  const gardes = c.filter(v => v < 2.5 * s0);
  const pse = gardes.length ? 1.5 * mediane(gardes) : 0;
  return { pse, ddl: c.length / 3 };
}

// ---------- analyse d'une réponse ----------
// methode : 'auto' | 'repetitions' | 'sigma' | 'lenth' | 'residus' | 'aucun'
export function analyse(X, res, cles = null, { methode = 'auto', sigma = null } = {}) {
  const k = X[0].length, n = X.length, tous = termes(k, k);
  const gardes = cles == null ? tous : tous.filter(t => cles.includes(cleTerme(t)));
  const a0 = moyenne(res.y);
  const effets = tous.map(t => {
    const c = colonne(X, t);
    const a = c.reduce((s, v, i) => s + v * res.y[i], 0) / n;
    const plus = res.y.filter((_, i) => c[i] > 0), moins = res.y.filter((_, i) => c[i] < 0);
    return { t, cle: cleTerme(t), nom: nomTermeL(t), a, plus: moyenne(plus), moins: moyenne(moins), garde: gardes.some(g => cleTerme(g) === cleTerme(t)) };
  });
  const coefs = [a0, ...gardes.map(t => effets.find(e => e.cle === cleTerme(t)).a)];
  const pred = X.map(x => predit(coefs, gardes, x));
  const residus = res.y.map((v, i) => v - pred[i]);
  const sce = residus.reduce((s, v) => s + v * v, 0), sct = res.y.reduce((s, v) => s + (v - a0) ** 2, 0);
  const ddlRes = n - gardes.length - 1;
  const r2 = sct > 0 ? 1 - sce / sct : null;
  const r2aj = sct > 0 && ddlRes > 0 ? 1 - (sce / ddlRes) / (sct / (n - 1)) : null;
  const sRes = ddlRes > 0 ? Math.sqrt(sce / ddlRes) : null;
  // R² prévisionnel (PRESS) : chaque essai est prévu par le modèle recalculé sans lui. Pour un plan complet orthogonal, tous les
  // essais ont le même levier p/n : l'écart de prévision vaut eᵢ / (1 − p/n), sans avoir à recalculer n modèles.
  const press = ddlRes > 0 ? sce / (1 - (gardes.length + 1) / n) ** 2 : null;
  const r2pred = sct > 0 && press != null ? 1 - press / sct : null;

  const invR = Math.sqrt(res.r.reduce((s, v) => s + 1 / v, 0)) / n;   // erreur-type d'un coefficient pour σ = 1
  const sig = nombre(sigma);
  // Une dispersion nulle (répétitions toutes identiques, modèle exact, effets presque tous nuls) n'est pas une mesure de la
  // dispersion : un seuil nul déclarerait « significatif » le moindre écart. La méthode est alors écartée.
  const nul = 1e-9 * Math.max(1e-300, ...res.y.map(Math.abs));
  const possibles = {
    repetitions: res.ddlPur > 0 && res.sPur > nul,
    sigma: sig > 0,
    lenth: tous.length >= 7 && lenth(effets.map(e => e.a)).pse > nul,
    residus: ddlRes > 0 && sRes > nul,
    aucun: true,
  };
  const choix = methode !== 'auto' && possibles[methode] ? methode
    : ['repetitions', 'sigma', 'lenth', 'residus'].find(m => possibles[m]) || 'aucun';
  let seuil = null;
  if (choix === 'repetitions') seuil = { se: res.sPur * invR, ddl: res.ddlPur, s: res.sPur };
  else if (choix === 'sigma') seuil = { se: sig * invR, ddl: Infinity, s: sig };
  else if (choix === 'lenth') { const l = lenth(effets.map(e => e.a)); seuil = { se: l.pse, ddl: l.ddl, s: null }; }
  else if (choix === 'residus') seuil = { se: sRes / Math.sqrt(n), ddl: ddlRes, s: sRes };   // s : écart-type résiduel des moyennes
  if (seuil) { seuil.t = seuil.ddl === Infinity ? 1.96 : student(seuil.ddl); seuil.demi = seuil.t * seuil.se; }
  effets.forEach(e => { e.significatif = seuil ? Math.abs(e.a) > seuil.demi + 1e-12 : null; });

  return { k, n, a0, effets, gardes, coefs, pred, residus, sce, sct, ddlRes, r2, r2aj, r2pred, press, sRes, methode: choix, possibles, seuil,
    predire: x => predit(coefs, gardes, x) };
}

// Effet arête par arête : pour chaque réglage des autres facteurs, l'écart de réponse quand f passe de −1 à +1. g sert à trier les
// arêtes en deux groupes ; la moyenne d'un groupe vaut 2(a_f ± a_fg), celle de toutes les arêtes 2·a_f.
export function aretes(X, y, f, g) {
  return X.map((x, i) => ({ x, i })).filter(e => e.x[f] < 0).map(({ x, i }) => {
    const j = X.findIndex(z => z.every((v, n) => (n === f ? v > 0 : v === x[n])));
    return { bas: i, haut: j, ecart: y[j] - y[i], g: x[g] };
  });
}

// Variance de la réponse moyenne prévue en x, pour un écart-type de mesure égal à 1 : Ŷ(x) = Σ hᵢ ȳᵢ avec
// hᵢ = (1 + Σ signe_t(i)·x_t)/n, et ȳᵢ moyenne de rᵢ mesures. Exact aussi quand les répétitions sont inégales.
export function variancePred(X, gardes, r, x) {
  const xt = t => t.reduce((p, i) => p * x[i], 1);
  return X.reduce((s, ligne, n) => {
    const h = (1 + gardes.reduce((a, t) => a + t.reduce((p, i) => p * ligne[i], 1) * xt(t), 0)) / X.length;
    return s + h * h / r[n];
  }, 0);
}

// Modèle proposé : termes significatifs, complétés par les effets principaux et interactions qu'ils contiennent (hiérarchie).
export function hierarchie(k, cles) {
  const L = new Set(cles);
  return termes(k, k).map(cleTerme).filter(c => [...L].some(g => [...c].every(ch => g.includes(ch))));
}

// ---------- niveaux réels ----------
export const estQuanti = f => Number.isFinite(nombre(f.bas)) && Number.isFinite(nombre(f.haut)) && nombre(f.bas) !== nombre(f.haut);
export const reel = (f, x) => (nombre(f.bas) + nombre(f.haut)) / 2 + x * (nombre(f.haut) - nombre(f.bas)) / 2;

// ---------- compromis ----------
// Note d'une réponse entre 0 et 100 : but 'max' | 'min' | 'cible' ; l'échelle va du plus faible au plus fort résultat mesuré.
export function note(v, but, mini, maxi, cible) {
  const borne = x => Math.max(0, Math.min(1, x));
  if (but === 'cible') { const d = Math.max(Math.abs(maxi - cible), Math.abs(mini - cible)); return d > 0 ? 100 * borne(1 - Math.abs(v - cible) / d) : 100; }
  if (maxi - mini <= 0) return 100;
  return 100 * borne(but === 'min' ? (maxi - v) / (maxi - mini) : (v - mini) / (maxi - mini));
}
// objectifs : [{ predire, but, poids, mini, maxi, cible }]
export function notesDe(x, objectifs) {
  const notes = objectifs.map(o => { const v = o.predire(x); return { v, n: note(v, o.but, o.mini, o.maxi, o.cible) }; });
  const P = objectifs.reduce((s, o) => s + o.poids, 0);
  return { x, notes, total: notes.reduce((s, d, i) => s + objectifs[i].poids * d.n, 0) / P };
}
// Points du domaine explorés : pour chaque facteur quantitatif −1, −0,5, 0, 0,5, 1 ; pour un facteur qualitatif −1 et 1.
export function grille(quanti) {
  return quanti.reduce((L, q) => L.flatMap(p => (q ? [-1, -0.5, 0, 0.5, 1] : [-1, 1]).map(v => [...p, v])), [[]]);
}
