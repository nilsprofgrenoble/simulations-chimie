// Modèle pur de la simulation 347 « Capacité d’un disque : diffraction et ouverture numérique » (TSTL, SPCL, Ondes, séquence 17).
//  Un objectif d’ouverture numérique ON focalise le laser (longueur d’onde λ dans le vide) : le spot n’est pas un point mais une tache d’Airy (réutilise le modèle de diffraction d’une ouverture circulaire de la sim 343 : intAiry).
//  Diamètre de la tache centrale : d = 1,22 λ / ON (ON = D / (2 f) pour un objectif de diamètre D et de distance focale f, petits angles).
//  Hypothèse de la simulation : pour lire une piste à la fois, l’espacement des pistes (pas) doit être au moins égal à d ; la longueur d’un bit est aussi de l’ordre de d.
//  Densité d’information ∝ 1 / (pas × longueur de bit) ∝ 1 / d² : capacité relative de deux supports = (d1 / d2)². Valeurs fictives (aucun support réel).
import { intAiry } from './resModele.js';
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const LAMBDAS = [450, 500, 600, 700];      // nm, dans le vide
export const ONS = [0.4, 0.5, 0.6, 0.7, 0.8];
export const diametre = (lam, ON) => 1.22 * lam / ON / 1000;                 // µm
export const ONmin = (lam, dmax) => 1.22 * lam / 1000 / dmax;               // dmax en µm
export const capRel = (lamA, ONA, lamB, ONB) => (diametre(lamA, ONA) / diametre(lamB, ONB)) ** 2;   // capacité de B / capacité de A
export const cotes = (lam, ON, pas) => (diametre(lam, ON) <= pas + 1e-9 ? 'une' : 'deux');
// Profil d’intensité de la tache (1 au centre) à la distance x (µm) de l’axe, pour un objectif de distance focale 1 mm.
export const profil = (x, lam, ON) => intAiry(Math.abs(x) * 1e-3, lam, 2 * ON * 1e-3);
// ---------- Défi 1 : diamètre de la tache ----------
export const TOL = 0.03;
export function tirageDefiD() { const lam = LAMBDAS[Math.floor(Math.random() * 4)], ON = ONS[Math.floor(Math.random() * 5)]; return { lam, ON, rep: diametre(lam, ON), cle: Math.random() }; }
export function diagDefiD(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le diamètre de la tache, en micromètres.' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, d.rep * 1000, TOL)) return { ok: false, msg: 'Vérifiez l’unité : la réponse est demandée en micromètres (µm), pas en nanomètres.' };
  if (ok(rep, d.rep / 1.22, TOL)) return { ok: false, msg: 'Il manque le facteur 1,22 : d = 1,22 λ / ON.' };
  if (ok(rep, 1.22 * d.lam * d.ON / 1000, 0.04)) return { ok: false, msg: 'ON est au dénominateur : d = 1,22 λ / ON (plus ON est grande, plus la tache est petite).' };
  return { ok: false, msg: 'd = 1,22 λ / ON, avec λ en nm : convertissez le résultat en µm (1 µm = 1000 nm).' };
}
// ---------- Défi 2 : ouverture numérique minimale ----------
export function tirageDefiON() { for (;;) { const lam = LAMBDAS[Math.floor(Math.random() * 4)], dmax = [1, 1.2, 1.4, 1.6, 1.8, 2][Math.floor(Math.random() * 6)], rep = ONmin(lam, dmax); if (rep >= 0.3 && rep <= 0.9) return { lam, dmax, rep, cle: Math.random() }; } }
export function diagDefiON(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez l’ouverture numérique minimale (sans unité).' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, 1 / d.rep, 0.04)) return { ok: false, msg: 'Vous avez inversé le rapport : ON = 1,22 λ / d.' };
  if (ok(rep, d.rep * 1000, TOL)) return { ok: false, msg: 'Convertissez λ et d dans la même unité (ici en µm) : ON est un nombre sans unité, inférieur à 1.' };
  return { ok: false, msg: 'Pour que la tache ne dépasse pas d : 1,22 λ / ON ≤ d, donc ON ≥ 1,22 λ / d (λ et d dans la même unité).' };
}
