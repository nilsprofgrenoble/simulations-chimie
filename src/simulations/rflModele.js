// Modèle pur de la simulation 334 « Réflexion totale et angle limite » (TSTL, SPCL, Ondes, séquence 7 : des ondes pour mesurer).
//  - Optique géométrique : rayons rectilignes, interface plane parfaite entre deux milieux transparents homogènes (indices pour la lumière visible, dispersion ignorée).
//  - Lois de Snell-Descartes : réflexion i′ = i ; réfraction n sin i = n′ sin r (réutilise optiqueModele.js, sans le modifier).
//  - Réfraction limite (n < n′, i = 90°) : r_lim = arcsin(n/n′) ; angle limite d’incidence (n > n′) : i_lim = arcsin(n′/n) ; réflexion totale pour i > i_lim.
//  - Intensités (affichage seulement) : coefficients de Fresnel en lumière non polarisée ; ils ne sont pas au programme.
import { refraction, angleLimite } from './optiqueModele.js';
export { refraction, angleLimite };

const RAD = Math.PI / 180;
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const MILIEUX = [
  { id: 'air', nom: 'air', n: 1.00 },
  { id: 'eau', nom: 'eau', n: 1.33 },
  { id: 'glycerol', nom: 'glycérol', n: 1.47 },
  { id: 'verre', nom: 'verre', n: 1.52 },
  { id: 'flint', nom: 'verre flint', n: 1.62 },
  { id: 'diamant', nom: 'diamant', n: 2.42 },
];
export const milieu = id => MILIEUX.find(m => m.id === id);
// angle de réfraction limite (n < n′, incidence rasante 90°) ; null si n ≥ n′
export const refractionLimite = (n1, n2) => (n1 < n2 ? Math.asin(n1 / n2) / RAD : null);
// indice du milieu 2 qui donne exactement l’angle limite i_lim pour un milieu 1 d’indice n1
export const indiceLimite = (n1, i) => n1 * Math.sin(i * RAD);

// Coefficient de réflexion énergétique de Fresnel, lumière non polarisée (moyenne des polarisations s et p)
export function fresnel(n1, n2, i) {
  const si = Math.sin(i * RAD), ci = Math.cos(i * RAD), s2 = (n1 / n2 * si) ** 2;
  if (s2 >= 1) return { R: 1, T: 0 };
  const cr = Math.sqrt(1 - s2);
  const rs = ((n1 * ci - n2 * cr) / (n1 * ci + n2 * cr)) ** 2, rp = ((n1 * cr - n2 * ci) / (n1 * cr + n2 * ci)) ** 2;
  const R = (rs + rp) / 2;
  return { R, T: 1 - R };
}
// Description complète de la situation : incident dans le milieu 1 (indice n1) sous l’angle i, interface avec le milieu 2 (indice n2)
export function rayons(n1, n2, i) {
  const r = refraction(n1, n2, i), f = fresnel(n1, n2, i);
  return { i, ir: i, r, total: r == null, R: f.R, T: f.T, ilim: angleLimite(n1, n2), rlim: refractionLimite(n1, n2), regime: n1 > n2 ? 'éloigne' : n1 < n2 ? 'rapproche' : 'égal' };
}

// ---------- Défi 1 : régler l’incidence à l’angle limite ----------
const PAIRES = [['flint', 'air'], ['diamant', 'air'], ['verre', 'air'], ['eau', 'air'], ['glycerol', 'eau'], ['diamant', 'eau'], ['flint', 'eau'], ['flint', 'glycerol'], ['verre', 'eau']];
export const TOL_LIM = (lim) => Math.max(3, 0.08 * lim);
export function tirageDefiLimite() {
  const [a, b] = PAIRES[Math.floor(Math.random() * PAIRES.length)], m1 = milieu(a), m2 = milieu(b);
  return { m1, m2, lim: angleLimite(m1.n, m2.n), cle: Math.random() };
}
export function diagDefiLimite(d, i) {
  const tol = TOL_LIM(d.lim);
  if (Math.abs(i - d.lim) <= tol) return { ok: true, msg: '' };
  if (i < d.lim) return { ok: false, msg: `À ${fr(i, 0)}°, il existe encore un rayon réfracté (r = ${fr(refraction(d.m1.n, d.m2.n, i), 0)}°) : l’incidence est trop faible, augmentez-la.` };
  return { ok: false, msg: `À ${fr(i, 0)}°, la lumière est déjà totalement réfléchie : l’incidence dépasse l’angle limite, diminuez-la.` };
}

// ---------- Défi 2 : régler l’indice du second milieu pour atteindre juste la réflexion totale ----------
const CAS_INDICE = [[1.62, 45], [1.62, 50], [1.62, 55], [1.62, 60], [1.52, 50], [1.52, 55], [1.52, 60], [2.42, 35], [2.42, 40], [2.42, 45], [2.42, 50]];
export const TOL_N = 0.05;
export function tirageDefiIndice() {
  const [n1, i] = CAS_INDICE[Math.floor(Math.random() * CAS_INDICE.length)];
  return { n1, i, n2: Math.round(100 * indiceLimite(n1, i)) / 100, cle: Math.random() };
}
export function diagDefiIndice(d, n2) {
  if (Math.abs(n2 - d.n2) <= TOL_N) return { ok: true, msg: '' };
  const lim = angleLimite(d.n1, n2);
  if (lim == null) return { ok: false, msg: `Avec n′ = ${fr(n2, 2)}, le milieu 2 est au moins aussi réfringent que le milieu 1 : il n’y a jamais de réflexion totale. Diminuez n′.` };
  if (n2 > d.n2) return { ok: false, msg: `Avec n′ = ${fr(n2, 2)}, l’angle limite est ${fr(lim, 1)}°, supérieur à ${d.i}° : il reste un rayon réfracté. Diminuez n′.` };
  return { ok: false, msg: `Avec n′ = ${fr(n2, 2)}, l’angle limite est ${fr(lim, 1)}°, inférieur à ${d.i}° : la lumière est déjà totalement réfléchie. Augmentez n′.` };
}
