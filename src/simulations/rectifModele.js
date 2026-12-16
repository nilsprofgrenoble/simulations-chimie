// Modèle pur de la simulation 434 « Rectification et bilan de matière » (BTS Métiers de la chimie, Synthèse : purification).
// Colonne de rectification continue, mélange binaire, régime permanent, condenseur total, alimentation liquide à son point d'ébullition,
// débits molaires de liquide et de vapeur constants dans chaque zone (hypothèse du modèle). Aucune loi d'équilibre n'est utilisée :
// on ne calcule que des bilans de matière (global et sur le constituant le plus volatil) et le taux de reflux.
// Notations : F, D, W : débits molaires d'alimentation, de distillat, de résidu (kmol/h) ; zF, xD, xW : fractions molaires du constituant le plus volatil ;
// R = L/D : taux de reflux ; L : débit de liquide ramené en tête ; V : débit de vapeur montant dans la zone de rectification.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

export const specsValides = ({ zF, xD, xW }) => xW >= 0 && xD <= 1 && xW < zF && zF < xD;

// F = D + W et F·zF = D·xD + W·xW  →  D = F·(zF − xW)/(xD − xW)
export function bilan({ F, zF, xD, xW }) {
  if (!specsValides({ zF, xD, xW }) || !(F > 0)) return null;
  const D = F * (zF - xW) / (xD - xW), W = F - D;
  return { F, zF, xD, xW, D, W, leger: F * zF, legerD: D * xD, legerW: W * xW, tau: D * xD / (F * zF) };
}
// Taux de reflux R = L/D ; condenseur total : V = L + D = (R + 1)·D ; alimentation liquide bouillant : L' = L + F, V' = V ; W = L' − V'
export function reflux({ D, R, F = 0 }) {
  if (!(D > 0) || !(R >= 0)) return null;
  const L = R * D, V = L + D;
  return { L, V, Lbas: L + F, Vbas: V, W: L + F - V };
}
export const refluxDepuis = ({ D, V }) => (V - D) / D;

const tire = (rnd, t) => t[Math.floor(rnd() * t.length)];
export const MELANGES = [
  { leger: 'hexane', lourd: 'heptane' }, { leger: 'acétone', lourd: 'eau' }, { leger: 'cyclohexane', lourd: 'heptane' }, { leger: 'méthanol', lourd: 'eau' },
];
// Défi 1 : trouver D (ou W) par les bilans. Les valeurs sont choisies pour que D et W ne soient pas « ronds » mais restent lisibles.
export function tirageBilan(rnd) {
  for (;;) {
    const m = tire(rnd, MELANGES), F = tire(rnd, [100, 150, 200, 250, 400]), zF = tire(rnd, [0.30, 0.35, 0.40, 0.45, 0.50, 0.60]), xD = tire(rnd, [0.90, 0.95, 0.97, 0.98]), xW = tire(rnd, [0.02, 0.03, 0.05, 0.10]);
    const b = bilan({ F, zF, xD, xW }); if (!b) continue;
    // pièges classiques (inverser les écarts ; oublier le résidu) : jamais proches de D
    const p1 = F * (zF - xW) / (xD - zF), p2 = F * zF / xD, p3 = F * zF;
    if ([p1, p2, p3].some(p => Math.abs(p - b.D) < 0.05 * b.D) || [p1, p2, p3].some(p => Math.abs(p - b.W) < 0.05 * b.W)) continue;
    const cible = tire(rnd, ['D', 'W']);
    return { ...b, m, cible, vrai: b[cible], unite: 'kmol/h' };
  }
}
// Défi 2 : trouver L ou V à partir de D et de R (la vapeur V = (R + 1)·D : l'oubli du « + 1 » est le piège)
export function tirageReflux(rnd) {
  const m = tire(rnd, MELANGES), D = tire(rnd, [20, 30, 40, 50, 60, 80]), R = tire(rnd, [1.5, 2, 2.5, 3, 4, 5]), cible = tire(rnd, ['L', 'V']), r = reflux({ D, R });
  return { m, D, R, cible, L: r.L, V: r.V, vrai: r[cible], unite: 'kmol/h' };
}
