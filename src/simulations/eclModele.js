// Modèle pur de la simulation 332 « Sources d’éclairage : efficacité lumineuse et température de couleur » (TSTL, SPCL, Ondes, séquence 6).
//  - Efficacité lumineuse d’une lampe : ηlum = φlum / Pélec (lm/W), Pélec = puissance électrique consommée.
//  - Pour une source qui rayonne comme un corps chaud (filament), l’efficacité lumineuse du rayonnement (lm par W rayonné) vaut Kr(T) = 683 × ∫ B(λ,T) V(λ) dλ / ∫ B(λ,T) dλ,
//    avec B la loi de Planck (hors programme, utilisée seulement pour tracer et calculer) et V(λ) la courbe de sensibilité de l’œil de jour (phmModele.js).
//  - Température de couleur : température du corps noir dont la couleur est la plus proche de celle de la lampe (K).
import { planck, couleur, fractionVisible, B_WIEN } from './rayModele.js';
import { V } from './phmModele.js';
export const T_MIN_E = 1500, T_MAX_E = 8000, KMAX = 683;
const cache = new Map();
export function efficaciteRayonnement(T) {
  const k = Math.round(T); if (cache.has(k)) return cache.get(k);
  let a = 0, b = 0; const n = 1500, l0 = 0.15, l1 = 40, r = Math.log(l1 / l0);
  for (let i = 0; i < n; i++) { const l = l0 * Math.exp(r * (i + 0.5) / n), dl = l * r / n, p = planck(l, T); b += p * dl; a += p * V(l * 1000) * dl; }
  const v = KMAX * a / b; cache.set(k, v); return v;
}
export const etaLum = (phiLum, pElec) => phiLum / pElec;
export const puissanceNecessaire = (phiLum, eta) => phiLum / eta;
export const energieKWh = (P, heures) => P * heures / 1000;
export const couleurTc = T => couleur(T);
export function categorieTc(T) { return T < 3300 ? 'blanc chaud' : T <= 5300 ? 'blanc neutre' : 'blanc froid'; }
export const lambdaMaxNm = T => B_WIEN / T * 1e9;
export const partVisible = T => fractionVisible(T);
// Technologies de lampes : ordres de grandeur d’efficacité lumineuse (lm/W), annoncés comme tels dans les hypothèses
export const TECHNOS = [{ id: 'inc', nom: 'incandescence', eta: 12 }, { id: 'hal', nom: 'halogène', eta: 20 }, { id: 'fluo', nom: 'fluocompacte', eta: 60 }, { id: 'led', nom: 'LED', eta: 100 }];
// Défi 1 : régler la puissance électrique pour obtenir un flux lumineux cible
export const TOL_PUISS = 0.1, P_MIN_D = 1, P_MAX_D = 150;
export function tirageDimension() {
  for (;;) { const t = TECHNOS[Math.floor(Math.random() * 4)], phi = [400, 600, 800, 1000, 1500][Math.floor(Math.random() * 5)], P = phi / t.eta; if (P >= 4 && P <= 140) return { techno: t, phi, P, cle: Math.random() }; }
}
export function diagDimension(d, P) {
  if (Math.abs(P / d.P - 1) <= TOL_PUISS) return { ok: true, msg: '' };
  if (Math.abs(P / (d.phi * d.techno.eta) - 1) <= 0.1 && P <= P_MAX_D) return { ok: false, msg: 'Vous avez multiplié le flux par l’efficacité : la puissance cherchée est le flux divisé par l’efficacité lumineuse.' };
  return { ok: false, msg: P > d.P ? 'À cette puissance, la lampe produirait plus de lumière que demandé : diminuez la puissance.' : 'À cette puissance, la lampe produirait moins de lumière que demandé : augmentez la puissance.' };
}
// Défi 2 : calculer l’efficacité lumineuse à partir d’une documentation
export const DOCS = [[810, 9.5, 2700], [470, 40, 2700], [1050, 15, 4000], [250, 5, 6500], [1520, 20, 3000], [330, 25, 2700], [600, 8, 4000], [1800, 24, 6500]];
export const TOL_ETA = 0.08;
export function tirageDoc() { const [phi, P, Tc] = DOCS[Math.floor(Math.random() * DOCS.length)]; return { phi, P, Tc, eta: phi / P, cle: Math.random() }; }
export function diagDoc(d, saisie) {
  const x = parseFloat(String(saisie).replace(',', '.').replace(/\s/g, ''));
  if (!isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez l’efficacité lumineuse en lm/W.' };
  if (Math.abs(x / d.eta - 1) <= TOL_ETA) return { ok: true, msg: '' };
  if (Math.abs(x / (d.P / d.phi) - 1) <= 0.1) return { ok: false, msg: 'Vous avez inversé le rapport : l’efficacité lumineuse est le flux lumineux divisé par la puissance électrique, pas l’inverse.' };
  if (Math.abs(x / (d.phi * d.P) - 1) <= 0.1) return { ok: false, msg: 'Vous avez multiplié le flux par la puissance : il faut les diviser.' };
  if (Math.abs(x / d.Tc - 1) <= 0.1) return { ok: false, msg: 'Vous avez donné la température de couleur : l’efficacité lumineuse est le rapport du flux lumineux (lm) à la puissance électrique (W).' };
  return { ok: false, msg: x > d.eta ? 'Votre valeur est trop grande : relisez le flux lumineux et la puissance électrique de la documentation.' : 'Votre valeur est trop petite : relisez le flux lumineux et la puissance électrique de la documentation.' };
}
