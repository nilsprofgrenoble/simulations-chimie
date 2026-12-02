// Modèle pur de la simulation 343 « Résolution d’un télescope : diffraction et diamètre de l’objectif » (TSTL, SPCL, Ondes, séquence 15 : le télescope).
//  Un astre ponctuel à l’infini donne, à travers l’ouverture circulaire de diamètre D, une tache de diffraction (tache d’Airy) de demi-angle θ = 1,22 λ / D (petits angles).
//  Critère de séparation (Rayleigh) : deux astres ponctuels de même éclat sont séparés si l’angle α entre eux vérifie α ≥ θ (le centre d’une tache tombe sur le premier minimum de l’autre).
//  Deux astres indépendants : les intensités s’ajoutent (pas d’interférences). Intensité d’une tache : (2 J1(v)/v)² avec v = π D sin θ / λ (réutilise intTrou de ondesModele.js, sim 83, sans le modifier).
//  Œil : pouvoir séparateur 3 × 10⁻⁴ rad (valeur de la sim 117, lunetteModele.js). Grossissement minimal pour qu’un œil sépare deux astres : G ≥ ε / α.
//  Hypothèses : ouverture circulaire sans obstruction, lumière monochromatique, atmosphère et défauts du miroir ignorés (instrument limité par la diffraction).
import { intTrou } from './ondesModele.js';
import { EPS } from './lunetteModele.js';
export { EPS };
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const LAMBDAS = [450, 550, 650, 2200];       // nm : bleu, vert-jaune, rouge, infrarouge proche
export const thetaRes = (lamNm, D) => 1.22 * lamNm * 1e-9 / D;                       // rad
export const intAiry = (th, lamNm, D) => intTrou(D, lamNm * 1e-9, Math.sin(th));    // intensité relative d’une tache (1 au centre)
export const intDeux = (th, alpha, lamNm, D) => intAiry(th - alpha / 2, lamNm, D) + intAiry(th + alpha / 2, lamNm, D);
export const rapport = (alpha, lamNm, D) => alpha / thetaRes(lamNm, D);
export const statut = (alpha, lamNm, D) => { const r = rapport(alpha, lamNm, D); return r >= 1.1 ? 'separes' : r >= 0.9 ? 'limite' : 'confondus'; };
export const separes = (alpha, lamNm, D) => rapport(alpha, lamNm, D) >= 1 - 1e-9;
export const Dmin = (alpha, lamNm) => 1.22 * lamNm * 1e-9 / alpha;                   // m
export const gMin = alpha => EPS / alpha;
export const gainOeil = (lamNm, D) => EPS / thetaRes(lamNm, D);
// ---------- Défi 1 : diamètre minimal ----------
export const TOL_D = 0.03;
export function tirageDefiD() { const al = [1.5, 2, 3, 4, 5][Math.floor(Math.random() * 5)], lam = [450, 550, 650][Math.floor(Math.random() * 3)]; return { al, lam, D: Dmin(al * 1e-6, lam) * 100, cle: Math.random() }; }   // D en cm
export function diagDefiD(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le diamètre minimal du miroir, en centimètres.' };
  if (ok(rep, d.D, TOL_D)) return { ok: true, msg: '' };
  if (ok(rep, d.D / 1.22, 0.03)) return { ok: false, msg: 'Vous avez oublié le facteur 1,22 : θ = 1,22 λ / D, donc D = 1,22 λ / α.' };
  if (ok(rep, d.D * 2, 0.03)) return { ok: false, msg: 'Le facteur est 1,22 et non 2,44 : c’est le rayon de la tache, θ = 1,22 λ / D.' };
  if (ok(rep, d.D * 100, 0.03) || ok(rep, d.D / 100, 0.03)) return { ok: false, msg: 'Vérifiez la conversion : le résultat est attendu en centimètres (1 m = 100 cm).' };
  return { ok: false, msg: 'Séparés si α ≥ 1,22 λ / D : le plus petit diamètre est D = 1,22 λ / α (λ et α en unités SI).' };
}
// ---------- Défi 2 : plus petit écart séparable ----------
export const TOL_A = 0.03;
export function tirageDefiA() { const D = [0.12, 0.15, 0.2, 0.25, 0.3, 0.4][Math.floor(Math.random() * 6)], lam = [450, 550, 650, 2200][Math.floor(Math.random() * 4)]; return { D, lam, al: thetaRes(lam, D) * 1e6, cle: Math.random() }; }   // µrad
export function diagDefiA(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez l’écart angulaire minimal, en microradians.' };
  if (ok(rep, d.al, TOL_A)) return { ok: true, msg: '' };
  if (ok(rep, d.al / 1.22, 0.03)) return { ok: false, msg: 'Vous avez oublié le facteur 1,22 : θ = 1,22 λ / D.' };
  if (ok(rep, d.al * 1000, 0.03) || ok(rep, d.al / 1000, 0.03)) return { ok: false, msg: 'Vérifiez la conversion : 1 µrad = 10⁻⁶ rad.' };
  return { ok: false, msg: 'Le plus petit écart séparable est θ = 1,22 λ / D, avec λ en mètres (1 nm = 10⁻⁹ m) et D en mètres.' };
}
