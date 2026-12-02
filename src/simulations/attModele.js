// Modèle pur de la simulation 337 « Propagation libre ou guidée : atténuation » (TSTL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Propagation libre : onde sphérique, la puissance P de l’émetteur se répartit sur une sphère de rayon d (I = P / 4π d²) ; le récepteur de surface S capte P_r = I × S.
//  Propagation guidée : l’onde ne diverge pas, mais le milieu absorbe : l’atténuation en dB est proportionnelle à la longueur (A = α L).
//  Atténuation en décibels : A = 10 log(Pe / Ps) = 20 log(Ue / Us) (puissance proportionnelle au carré de l’amplitude).
//  Valeurs choisies pour la simulation (annoncées dans les hypothèses) : P = 0,20 W, S = 4,0 cm², α = 50 dB/km pour le câble.
import { zScore } from './indModele.js';
export { zScore };
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const P_EXPLO = 0.20, S_EXPLO = 4.0e-4, ALPHA_EXPLO = 0.050;     // W, m², dB/m
export const log10 = Math.log10;
export const intensite = (P, d) => P / (4 * Math.PI * d * d);
export const puissanceRecue = (P, d, S) => intensite(P, d) * S;
export const attDb = (Pe, Ps) => 10 * log10(Pe / Ps);
export const attDbAmp = (Ue, Us) => 20 * log10(Ue / Us);
export const psDepuis = (Pe, A) => Pe * Math.pow(10, -A / 10);
export const alphaLin = (A, L) => A / L;
export const lMax = (Pe, PsMin, alpha) => attDb(Pe, PsMin) / alpha;
export const portee = (P, Imin) => Math.sqrt(P / (4 * Math.PI * Imin));
export const attLibre = (d, S = S_EXPLO) => 10 * log10(4 * Math.PI * d * d / S);
export const attGuide = (L, alpha = ALPHA_EXPLO) => alpha * L;
// distance au-delà de laquelle le canal libre atténue moins que le câble (bissection)
export function dCroise(S = S_EXPLO, alpha = ALPHA_EXPLO) {
  const f = d => attLibre(d, S) - attGuide(d, alpha); let a = 1, b = 1e7;
  if (f(a) < 0 || f(b) > 0) return null;
  for (let k = 0; k < 200; k++) { const m = Math.sqrt(a * b); if (f(m) > 0) a = m; else b = m; }
  return a;
}
export const dbPar = k => 10 * log10(k);

// ---------- Défi 1 : portée d’un émetteur ----------
export const TOL_PORTEE = 0.10;
export function tirageDefiPortee() {
  const P = [0.1, 0.2, 0.5, 1, 2][Math.floor(Math.random() * 5)], Imin = [2, 5, 10, 20, 50][Math.floor(Math.random() * 5)] * 1e-6;
  return { P, Imin, dmax: portee(P, Imin), cle: Math.random() };
}
export function diagDefiPortee(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la distance maximale en mètres.' };
  if (ok(rep, d.dmax, TOL_PORTEE)) return { ok: true, msg: '' };
  if (ok(rep, d.dmax * d.dmax, TOL_PORTEE) || ok(rep, d.dmax * Math.sqrt(4 * Math.PI), TOL_PORTEE)) return { ok: false, msg: 'Pensez à la surface de la sphère 4π d² : à la limite, P / (4π d²) = I_min, donc d = √(P / (4π I_min)).' };
  return { ok: false, msg: `À la portée, l’intensité vaut juste I_min : P / (4π d²) = I_min, donc d = √(P / (4π I_min)). Essayez avec le récepteur dans la simulation : il reçoit tant que l’intensité dépasse I_min.` };
}
// ---------- Défi 2 : quel canal atténue le moins ? ----------
export function tirageDefiCanal() {
  for (let k = 0; k < 500; k++) {
    const alpha = [0.02, 0.04, 0.06, 0.08, 0.12][Math.floor(Math.random() * 5)], S = [2, 4, 8][Math.floor(Math.random() * 3)] * 1e-4;
    const D = Math.round(Math.pow(10, 2.3 + Math.random() * 1.6) / 10) * 10, dA = attLibre(D, S) - attGuide(D, alpha);
    if (Math.abs(dA) > 6) return { alpha, S, D, aLibre: attLibre(D, S), aGuide: attGuide(D, alpha), meilleur: dA > 0 ? 'guide' : 'libre', cle: Math.random() };
  }
  return { alpha: 0.05, S: 4e-4, D: 500, aLibre: attLibre(500), aGuide: attGuide(500), meilleur: 'guide', cle: 0 };
}
export const diagDefiCanal = (d, rep) => rep === d.meilleur ? { ok: true, msg: '' }
  : { ok: false, msg: `Comparez les deux atténuations à ${d.D} m : en libre A = 10 log(4π d² / S) = ${fr(d.aLibre, 1)} dB ; en guidé A = α L = ${fr(d.aGuide, 1)} dB. Le canal qui atténue le moins est celui dont A est le plus petit.` };
