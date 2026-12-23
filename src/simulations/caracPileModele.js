// Modèle de la simulation « Caractéristique d'une pile » (1G) : source idéale de tension U0 en série avec une résistance r, U = U0 − r × I.
import { pileSurR, regression, lampeI } from './elecModele.js';
export { regression, lampeI };
export const PILES = { plate: { nom: 'pile plate « 4,5 V »', U0: 4.43, r: 5 }, usee: { nom: 'pile usée', U0: 4.2, r: 25 }, labo: { nom: 'alimentation idéale', U0: 6, r: 0 } };
export const DECADES = [2000, 1000, 680, 470, 330, 220, 150, 100, 68, 47, 33, 22, 15, 10];       // Ω, boîte à décades
// Mesures réelles du TP (pile plate) : [I (mA), U (V)]
export const TP = [[0, 4.43], [0.4, 4.43], [3.98, 4.4], [5.44, 4.39], [7.2, 4.38], [8.6, 4.37], [10.66, 4.36], [14.04, 4.34], [20.52, 4.3], [38.2, 4.21], [41.76, 4.18], [46.17, 4.16], [51.58, 4.14], [58.46, 4.1], [67.41, 4.06], [79.69, 4.0], [97, 3.92], [125.8, 3.8]];
export const arr = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
// R = null : interrupteur ouvert. I en A, U en V, puissances en W.
export function etat(U0, r, R) {
  if (R === null) return { I: 0, U: U0, Pgen: 0, Putile: 0, Pjoule: 0, rend: 1 };
  return pileSurR(U0, r, R);
}
// Point mesuré avec la précision des appareils : [I (mA, 0,1 près), U (V, 0,01 près)]
export const mesure = (U0, r, R) => { const e = etat(U0, r, R); return [arr(e.I * 1000, 1), arr(e.U, 2)]; };
// Ajoute un point, sans doublon (même intensité)
export const ajouter = (pts, p) => (pts.some(q => q[0] === p[0]) ? pts : [...pts, p].slice(-30));
// Résistance interne et tension à vide tirées de la régression U (V) = a × I (mA) + b
export function ajustement(pts) { const g = regression(pts); return g ? { r: -g.a * 1000, U0: g.b, a: g.a, b: g.b } : null; }
