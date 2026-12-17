// ====================================================================================
//  Justesse d'une méthode et valeurs aberrantes (BTS Métiers de la chimie, S5 « Valider la justesse d'une méthode selon un critère fourni » ;
//  maths : tests d'hypothèse sur une moyenne, test de Student, test de Dixon simple). Modèle pur, testé par justesseModele.test.mjs.
//  Hypothèses : mesures indépendantes, issues d'une loi normale de moyenne (valeur de référence + biais) et d'écart-type s inconnu ;
//  la valeur de référence est prise comme exacte (son incertitude est négligée) ; risque α choisi AVANT l'analyse ; valeurs critiques lues dans des tables.
//  Student : t = |x̄ − x_ref| / (s / √n), comparé à la valeur critique bilatérale à ν = n − 1 degrés de liberté ; rejet si t > t_c.
//  Dixon (simple, r10) : r = (écart entre la valeur suspecte et sa voisine) / (étendue) ; valeur jugée aberrante si r > Q_c(n, α), pour 3 ≤ n ≤ 10.
// ====================================================================================
export { NB, nbf, mulberry32, hasard, gauss } from './capabiliteModele.js';
import { gauss } from './capabiliteModele.js';

export const moyenne = x => x.reduce((a, b) => a + b, 0) / x.length;
export const ecartType = x => { const m = moyenne(x); return x.length > 1 ? Math.sqrt(x.reduce((a, v) => a + (v - m) ** 2, 0) / (x.length - 1)) : 0; };
export const uMoyenne = (s, n) => (n > 0 ? s / Math.sqrt(n) : NaN);
export const tExp = (m, xref, s, n) => (s > 0 && n > 1 ? Math.abs(m - xref) / (s / Math.sqrt(n)) : Infinity);

// ---------- Student : valeurs critiques bilatérales (table usuelle) ----------
export const NIVEAUX = [0.10, 0.05, 0.01];
export const NU_TABLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 19, 29];
export const T_STUDENT = {
  0.10: [6.314, 2.920, 2.353, 2.132, 2.015, 1.943, 1.895, 1.860, 1.833, 1.812, 1.753, 1.729, 1.699],
  0.05: [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.131, 2.093, 2.045],
  0.01: [63.657, 9.925, 5.841, 4.604, 4.032, 3.707, 3.499, 3.355, 3.250, 3.169, 2.947, 2.861, 2.756],
};
export const Z_NORMAL = { 0.10: 1.645, 0.05: 1.960, 0.01: 2.576 };
export const tCrit = (alpha, nu) => { const r = T_STUDENT[alpha], k = NU_TABLE.indexOf(nu); return r && k >= 0 ? r[k] : NaN; };
export const nomRisque = a => `${Math.round(a * 100)} %`;

// Test de justesse sur une série x (valeurs mesurées d'un matériau de référence de valeur xref)
export function justesse(x, xref, alpha) {
  const n = x.length, m = moyenne(x), s = ecartType(x), u = uMoyenne(s, n), t = tExp(m, xref, s, n), tc = tCrit(alpha, n - 1);
  return { n, m, s, u, ecart: m - xref, t, tc, rejet: t > tc };
}
export const justesseDepuis = (m, s, n, xref, alpha) => { const t = tExp(m, xref, s, n), tc = tCrit(alpha, n - 1); return { n, m, s, u: uMoyenne(s, n), ecart: m - xref, t, tc, rejet: t > tc }; };

// ---------- densité de la loi de Student (pour les schémas) ----------
const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export function lgamma(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z);
  z -= 1; let a = 0.99999999999980993; const t = z + 7.5;
  for (let i = 0; i < 8; i++) a += LG[i] / (z + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}
export const densiteT = (t, nu) => Math.exp(lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - ((nu + 1) / 2) * Math.log(1 + t * t / nu));
export const densiteN = t => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);

// ---------- tirages ----------
export const serie = (n, centre, s, rnd) => Array.from({ length: n }, () => centre + s * gauss(rnd));
// Part des séries rejetées par le test de Student quand le biais réel vaut `biais` (0 : fausses alarmes ≈ α ; sinon : puissance du test)
export function tauxRejet({ n, biais, s, alpha, N = 1000 }, rnd) {
  let r = 0;
  for (let i = 0; i < N; i++) { const x = serie(n, biais, s, rnd); if (justesse(x, 0, alpha).rejet) r++; }
  return r / N;
}

// ---------- Dixon simple (r10) ----------
export const N_DIXON = [3, 4, 5, 6, 7, 8, 9, 10];
export const Q_DIXON = {
  0.10: [0.941, 0.765, 0.642, 0.560, 0.507, 0.468, 0.437, 0.412],
  0.05: [0.970, 0.829, 0.710, 0.625, 0.568, 0.526, 0.493, 0.466],
  0.01: [0.994, 0.926, 0.821, 0.740, 0.680, 0.634, 0.598, 0.568],
};
export const qCrit = (alpha, n) => { const r = Q_DIXON[alpha]; return r && n >= 3 && n <= 10 ? r[n - 3] : NaN; };
export function r10(x, cote) {
  const s = [...x].sort((a, b) => a - b), n = s.length, e = s[n - 1] - s[0];
  if (n < 3 || !(e > 0)) return 0;
  return cote === 'haut' ? (s[n - 1] - s[n - 2]) / e : (s[1] - s[0]) / e;
}
// cote : 'haut' (valeur supérieure suspecte) ou 'bas' (valeur inférieure suspecte) ; sans cote, on prend le côté de plus grand r
export function dixon(x, alpha, cote) {
  const n = x.length; if (n < 3 || n > 10) return null;
  const s = [...x].sort((a, b) => a - b), c = cote || (r10(x, 'haut') >= r10(x, 'bas') ? 'haut' : 'bas');
  const r = r10(x, c), qc = qCrit(alpha, n);
  return { n, cote: c, suspect: c === 'haut' ? s[n - 1] : s[0], voisine: c === 'haut' ? s[n - 2] : s[1], etendue: s[n - 1] - s[0], r, qc, aberrante: r > qc };
}
// Part de séries (sans valeur aberrante) où le test signale quand même le côté le plus extrême (fausses alarmes)
export function tauxDixon({ n, alpha, N = 2000 }, rnd) {
  let r = 0;
  for (let i = 0; i < N; i++) { const x = serie(n, 0, 1, rnd); if (dixon(x, alpha).aberrante) r++; }
  return r / N;
}

// ---------- défis ----------
const CONTEXTES = [
  { quoi: 'teneur en calcium d’une eau de référence', unite: 'mg/L', xref: 80.0, dm: 1, s0: 0.6 },
  { quoi: 'concentration en fluorure d’un matériau de référence', unite: 'mg/L', xref: 1.50, dm: 2, s0: 0.06 },
  { quoi: 'teneur en caféine d’un comprimé de référence', unite: 'mg', xref: 50.0, dm: 1, s0: 0.9 },
  { quoi: 'concentration en nitrate d’une eau certifiée', unite: 'mg/L', xref: 25.0, dm: 1, s0: 0.4 },
];
const arr = (v, d) => Math.round(v * 10 ** d) / 10 ** d;
// Justesse : moyenne, s, n et valeur de référence affichées ; on demande t puis la décision. Jamais à moins de 15 % de la valeur critique.
export function tirageJustesse(rnd) {
  const c = CONTEXTES[Math.floor(rnd() * CONTEXTES.length)], n = [4, 5, 6, 8][Math.floor(rnd() * 4)], alpha = rnd() < 0.7 ? 0.05 : 0.01;
  for (let i = 0; i < 2000; i++) {
    const s = Math.max(10 ** -c.dm, arr(c.s0 * (0.7 + rnd() * 0.7), c.dm)), signe = rnd() < 0.5 ? -1 : 1;
    const m = arr(c.xref + signe * (0.4 + rnd() * 5.2) * s / Math.sqrt(n), c.dm), j = justesseDepuis(m, s, n, c.xref, alpha);
    if (Number.isFinite(j.t) && Math.abs(j.t / j.tc - 1) >= 0.15 && j.t >= 0.3) return { ...c, n, alpha, m, s, ...j };
  }
  return null;
}
// Dixon : série de 5 à 8 valeurs (parfois avec une valeur éloignée) ; côté suspect sans ambiguïté, r jamais à moins de 10 % de Q_c
export function tirageDixon(rnd) {
  const c = CONTEXTES[Math.floor(rnd() * CONTEXTES.length)], n = 5 + Math.floor(rnd() * 4), alpha = 0.05;
  const vouloir = rnd() < 0.5;   // 17 déc. : une série sur deux a une valeur aberrante (avant : environ une sur cinq, le défi finissait par « toujours non »)
  for (let i = 0; i < 6000; i++) {
    const x = serie(n, c.xref, c.s0, rnd);
    if (rnd() < (vouloir ? 0.9 : 0.4)) x[Math.floor(rnd() * n)] += (rnd() < 0.5 ? -1 : 1) * c.s0 * (2.5 + rnd() * 4);
    const v = x.map(a => arr(a, c.dm)), s = [...v].sort((a, b) => a - b);
    if (new Set(v).size < n || !(s[n - 1] > s[0])) continue;
    if (Math.abs(r10(v, 'haut') - r10(v, 'bas')) < 0.06) continue;
    const d = dixon(v, alpha);
    if (d.aberrante === vouloir && Math.abs(d.r / d.qc - 1) >= 0.1) return { ...c, alpha, vals: v, ...d };
  }
  return null;
}
