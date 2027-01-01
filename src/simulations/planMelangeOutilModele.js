// Modèle pur de l'outil « Plan de mélange » (sim 606) : trois constituants, domaine triangulaire (proportions minimales), modèles de
// Scheffé ajustés par moindres carrés sur toutes les mesures, validité, intervalles, cahier des charges. Sans interface.
// z : pseudo-proportions (0 à 1, somme 1) dans le domaine étudié ; x = min + s·z : proportions réelles.
import { PLAN7, AXIAUX, termes, inverse } from './planMelangeModele.js';
import { student, betaI, nombre } from './planOutilModele.js';
import { fmt } from './planOutilFormat.js';

export const COUL = ['#b45309', '#0f766e', '#7c3aed'];
export const L3 = ['A', 'B', 'C'];
// masse à peser, écrite avec trois chiffres significatifs environ
export const masseTexte = m => (m < 1e-9 ? '0' : m.toFixed(m < 10 ? 2 : m < 100 ? 1 : 0).replace('.', ','));
// proportion écrite en %, avec une décimale quand elle est utile
export const pc = v => fmt(Math.round(1000 * v) / 10);

export const PLANS = {
  6: { nom: 'Essentiel', texte: '3 sommets et 3 milieux' },
  7: { nom: 'Centré', texte: 'avec un essai au centre' },
  10: { nom: 'Complet', texte: 'avec 3 essais intérieurs de plus' },
};
export const essais = n => [...PLAN7, ...AXIAUX].slice(0, n);
export const DEGRES = ['lineaire', 'quadratique', 'cubique'];
export const TERMES = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]];

// ---------- domaine : minimums en % → { L, s } (fractions) ; null si impossible ----------
export function domaine(mins) {
  const L = mins.map(m => (String(m ?? '').trim() ? nombre(m) / 100 : 0));
  const s = 1 - L.reduce((a, b) => a + b, 0);
  return L.every(v => v >= 0 && v < 1) && s > 1e-6 ? { L, s } : null;
}
export const reel = (z, dom) => z.map((v, i) => dom.L[i] + dom.s * v);

// Changer la part d'un constituant : les deux autres gardent leur rapport
export function regler(z, i, v) {
  const reste = 1 - z[i], t = Math.max(0, Math.min(1, v));
  return z.map((w, j) => (j === i ? t : reste > 1e-9 ? w / reste * (1 - t) : (1 - t) / 2));
}
// Parcours d'un constituant, de son minimum à son maximum, les deux autres restant à parts égales (direction de Piepel)
export const parcours = (i, t) => [0, 1, 2].map(j => (j === i ? t : (1 - t) / 2));

// ---------- analyse d'une réponse ----------
// res : résultat de resumeReponse. Essais refaits : chaque mesure compte. Sinon : une valeur (la moyenne) par essai.
export function analyse(Z, res, degre) {
  const obs = [], nul = 1e-9 * Math.max(1e-300, ...res.y.map(Math.abs)), refaits = res.ddlPur > 0 && res.sPur > nul;   // refaits identiques : aucune dispersion mesurée
  Z.forEach((z, i) => { if (refaits) res.lus[i].forEach(v => obs.push({ i, y: v })); else obs.push({ i, y: res.y[i] }); });
  const T = Z.map(z => termes(z, degre)), p = T[0].length, n = obs.length, m = Z.length;
  if (m < p) return null;
  const XtX = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => obs.reduce((s, o) => s + T[o.i][a] * T[o.i][b], 0)));
  const inv = inverse(XtX);
  if (!inv) return null;
  const Xty = Array.from({ length: p }, (_, a) => obs.reduce((s, o) => s + T[o.i][a] * o.y, 0));
  const coefs = inv.map(r => r.reduce((s, v, b) => s + v * Xty[b], 0));
  const predire = z => termes(z, degre).reduce((s, t, a) => s + t * coefs[a], 0);
  const levier = z => { const t = termes(z, degre); return t.reduce((s, u, a) => s + u * inv[a].reduce((q, v, b) => q + v * t[b], 0), 0); };
  const pred = Z.map(predire), residus = res.y.map((v, i) => v - pred[i]);
  const moy = obs.reduce((s, o) => s + o.y, 0) / n;
  const sce = obs.reduce((s, o) => s + (o.y - pred[o.i]) ** 2, 0), sct = obs.reduce((s, o) => s + (o.y - moy) ** 2, 0);
  const ddl = n - p, ddlModele = m - p;
  const r2 = sct > 0 ? 1 - sce / sct : null;
  const r2aj = sct > 0 && ddl > 0 ? 1 - (sce / ddl) / (sct / (n - 1)) : null;
  // R² prévisionnel : chaque mesure est prévue sans elle. Avec un seul degré de liberté, retirer un essai laisse un modèle qui
  // n'est plus vérifiable du tout : la valeur n'a pas de sens et n'est pas donnée.
  const h = Z.map(levier);
  const press = ddl > 1 && obs.every(o => h[o.i] < 1 - 1e-9) ? obs.reduce((s, o) => s + ((o.y - pred[o.i]) / (1 - h[o.i])) ** 2, 0) : null;
  const r2pred = sct > 0 && press != null ? 1 - press / sct : null;
  // Dispersion : les essais refaits d'abord, sinon les écarts au modèle
  let dispersion = null;
  if (refaits) dispersion = { source: 'refaits', s: res.sPur, ddl: res.ddlPur };
  else if (ddl > 0 && Math.sqrt(sce / ddl) > nul) dispersion = { source: 'ecarts', s: Math.sqrt(sce / ddl), ddl };
  if (dispersion) dispersion.t = student(dispersion.ddl);
  // Défaut d'ajustement : les écarts au modèle dépassent-ils ce qu'explique la dispersion des essais refaits ?
  let ajustement = null;
  if (dispersion?.source === 'refaits' && ddlModele > 0) {
    const scm = Math.max(0, sce - res.sPur ** 2 * res.ddlPur), F = scm / ddlModele / res.sPur ** 2;
    ajustement = { F, d1: ddlModele, d2: res.ddlPur, p: betaI(res.ddlPur / 2, ddlModele / 2, res.ddlPur / (res.ddlPur + ddlModele * F)) };
  }
  const coef = coefs.map((b, a) => {
    const se = dispersion ? dispersion.s * Math.sqrt(inv[a][a]) : null, demi = se != null ? dispersion.t * se : null;
    return { t: TERMES[a], b, se, demi, significatif: demi != null ? Math.abs(b) > demi : null };
  });
  return { degre, n, m, p, coefs, coef, pred, residus, sce, sct, ddl, ddlModele, r2, r2aj, r2pred, dispersion, ajustement, predire, levier,
    margeMoyenne: z => (dispersion ? dispersion.t * dispersion.s * Math.sqrt(levier(z)) : null),
    margeEssai: z => (dispersion ? dispersion.t * dispersion.s * Math.sqrt(1 + levier(z)) : null) };
}

// ---------- conseil ----------
// Avec des essais refaits : le modèle le plus simple que le test d'ajustement ne rejette pas (un modèle qui a autant de coefficients que
// d'essais n'est pas testable : il n'est proposé que si tous les plus simples sont rejetés). Sans essais refaits : le meilleur R² ajusté
// parmi les modèles qui gardent au moins un degré de liberté ; à moins de 0,01 près, le plus simple.
export function conseil(analyses) {
  const L = DEGRES.map(d => analyses[d]).filter(Boolean);
  if (L[0]?.ajustement) return L.find(a => !a.ajustement || a.ajustement.p >= 0.05)?.degre || L.at(-1).degre;
  const V = L.filter(a => a.ddl > 0);
  return V.length ? V.reduce((m, a) => ((a.r2aj ?? -Infinity) > (m.r2aj ?? -Infinity) + 0.01 ? a : m)).degre : 'lineaire';
}

// nombre de décimales utiles pour une réponse, d'après l'étendue des mesures : trois chiffres sur cette étendue
export function decimales(y) {
  const e = Math.max(...y) - Math.min(...y);
  return e > 0 ? Math.max(0, Math.min(8, 2 - Math.floor(Math.log10(e)))) : undefined;
}

// ---------- grille du triangle ----------
export function grille(n = 50) {
  const L = [];
  for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) L.push([i / n, j / n, (n - i - j) / n]);
  return L;
}
export function etendue(f, n = 50) {
  let min = Infinity, max = -Infinity, zMin = null, zMax = null;
  for (const z of grille(n)) { const v = f(z); if (v < min) { min = v; zMin = z; } if (v > max) { max = v; zMax = z; } }
  return { min, max, zMin, zMax };
}

// petits triangles de remplissage, avec leur centre
export function cellules(n) {
  const L = [], P = (i, j) => [i / n, j / n, (n - i - j) / n];
  const mil = T => [0, 1, 2].map(k => (T[0][k] + T[1][k] + T[2][k]) / 3);
  for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) {
    const t = [P(i, j), P(i + 1, j), P(i, j + 1)]; L.push({ t, c: mil(t) });
    if (i + j < n - 1) { const u = [P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; L.push({ t: u, c: mil(u) }); }
  }
  return L;
}
// ---------- cahier des charges ----------
// limites : [{ predire, mini, maxi }] (mini ou maxi peut être NaN : pas de limite de ce côté)
// marge(z) : distance à la limite la plus proche, en part de l'étendue de la réponse ; négative si une limite est dépassée.
export function cahier(limites, n = 60) {
  const L = limites.filter(l => Number.isFinite(l.mini) || Number.isFinite(l.maxi)).map(l => { const e = etendue(l.predire); return { ...l, e: e.max - e.min > 1e-12 ? e.max - e.min : 1 }; });
  if (!L.length) return null;
  const marge = z => Math.min(...L.map(l => { const v = l.predire(z); return Math.min(Number.isFinite(l.mini) ? v - l.mini : Infinity, Number.isFinite(l.maxi) ? l.maxi - v : Infinity) / l.e; }));
  const G = grille(n).map(z => ({ z, m: marge(z) })), dedans = G.filter(g => g.m >= 0).length, haut = Math.max(...G.map(g => g.m));
  // à égalité de marge (1 % de l'étendue près), on prend le mélange le plus proche du centre : loin des bords, c'est là que le modèle est le plus sûr
  const loin = z => z.reduce((s, v) => s + (v - 1 / 3) ** 2, 0);
  const meilleur = G.filter(g => g.m >= (haut >= 0 ? Math.max(0, haut - 0.01) : haut)).reduce((a, b) => (loin(b.z) < loin(a.z) - 1e-12 ? b : a));
  return { marge, respecte: z => marge(z) >= 0, meilleur: meilleur.z, possible: haut >= 0, part: dedans / G.length };
}
