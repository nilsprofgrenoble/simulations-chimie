// Modèle pur de la simulation 340 « Fibre optique : guidage, ouverture numérique et élargissement temporel » (TSTL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Fibre à saut d’indice : cœur d’indice n_c, gaine d’indice n_g < n_c. Un rayon est guidé par réflexion totale sur l’interface cœur / gaine si son angle d’incidence dépasse l’angle limite θ_l = arcsin(n_g / n_c).
//  Rayon entrant depuis l’air (n = 1) avec l’angle α : réfraction sin α = n_c sin r, puis incidence θ = 90° − r sur la gaine. Guidage si sin α ≤ O.N. = √(n_c² − n_g²) (ouverture numérique) ; α_max = arcsin(O.N.) (cône d’acceptance).
//  Élargissement temporel (dispersion intermodale) : le rayon axial met t_min = L n_c / c, le rayon le plus incliné (θ = θ_l) t_max = L n_c² / (c n_g) ; Δt = t_max − t_min = L n_c (n_c − n_g) / (c n_g).
//  Débit maximal : pour que deux impulsions successives restent séparées, leur intervalle T doit rester supérieur à Δt, soit D_max ≈ 1 / Δt (critère retenu pour la simulation, avec des impulsions de durée T/2).
//  Atténuation (voir sim 337) : A = α L, P_s = P_e 10^(−A/10).
//  Valeurs choisies par la simulation : n_c entre 1,45 et 1,70, n_g entre 1,40 et n_c − 0,005 ; L jusqu’à 20 km ; α entre 0,2 et 2 dB/km. Pas de dispersion chromatique, ni de fibre monomode ou à gradient d’indice.
import { fr } from './attModele.js';
export { fr };
export const C = 3.00e8;
const RAD = Math.PI / 180;
export const angleLim = (nc, ng) => Math.asin(ng / nc) / RAD;                               // ° (incidence sur la gaine)
export const ON = (nc, ng) => Math.sqrt(nc * nc - ng * ng);
export const alphaMax = (nc, ng) => (ON(nc, ng) >= 1 ? 90 : Math.asin(ON(nc, ng)) / RAD);     // ° (cône d’acceptance)
export const refractionEntree = (alpha, nc) => Math.asin(Math.sin(alpha * RAD) / nc) / RAD;     // ° (angle avec l’axe)
export const incidenceGaine = (alpha, nc) => 90 - refractionEntree(alpha, nc);
export const estGuide = (alpha, nc, ng) => Math.sin(alpha * RAD) <= ON(nc, ng) + 1e-12;
export const tMin = (L, nc) => L * nc / C;
export const tMax = (L, nc, ng) => L * nc * nc / (C * ng);
export const dtElarg = (L, nc, ng) => tMax(L, nc, ng) - tMin(L, nc);
export const debitMax = (L, nc, ng) => 1 / dtElarg(L, nc, ng);
export const attFibre = (alpha, L) => alpha * L;
export const psFibre = (Pe, alpha, L) => Pe * Math.pow(10, -alpha * L / 10);
export const lMaxFibre = (Pe, Ps, alpha) => 10 * Math.log10(Pe / Ps) / alpha;
// ---- train d’impulsions en sortie : moyenne glissante centrée de largeur Δt ; décision au centre de chaque intervalle (seuil 0,5)
export function sortie(bits, T, dt, n = 400) {
  const tot = bits.length * T, ech = [], x = s => { const k = Math.floor(s / T); if (k < 0 || k >= bits.length || !bits[k]) return 0; const u = s - k * T; return u >= T / 4 && u < 3 * T / 4 ? 1 : 0; };
  const y = t => { if (dt <= 1e-18) return x(t); const m = 60; let a = 0; for (let j = 0; j < m; j++) a += x(t - dt / 2 + (j + 0.5) * dt / m); return a / m; };
  for (let k = 0; k <= n; k++) ech.push(y((k / n) * tot));
  const lus = bits.map((_, k) => (y((k + 0.5) * T) > 0.5 ? 1 : 0));
  return { ech, lus, erreurs: lus.filter((b, k) => b !== bits[k]).length, entree: x };
}
// ---------- Défi 1 : angle d’acceptance ----------
export const TOL_ACC = 0.04;
export function tirageDefiAcceptance() {
  const nc = [1.46, 1.48, 1.50, 1.52, 1.55, 1.58][Math.floor(Math.random() * 6)], ecart = [0.01, 0.015, 0.02, 0.03, 0.04][Math.floor(Math.random() * 5)];
  const ng = Math.round((nc - ecart) * 1000) / 1000;
  return { nc, ng, on: ON(nc, ng), amax: alphaMax(nc, ng), cle: Math.random() };
}
export function diagDefiAcceptance(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez l’angle d’acceptance en degrés.' };
  if (ok(rep, d.amax, TOL_ACC)) return { ok: true, msg: '' };
  if (ok(rep, d.on, 0.05)) return { ok: false, msg: 'Vous avez donné l’ouverture numérique O.N. = sin α(max) : il faut encore calculer l’angle α(max) = arcsin(O.N.), en degrés.' };
  if (ok(rep, angleLim(d.nc, d.ng), 0.03)) return { ok: false, msg: 'C’est l’angle limite à l’interface cœur / gaine, pas l’angle d’entrée dans la fibre : α(max) = arcsin(√(n(c)² − n(g)²)).' };
  return { ok: false, msg: 'α(max) = arcsin(O.N.) avec O.N. = √(n(c)² − n(g)²) ; testez votre valeur avec le rayon de la simulation (il sort de la fibre au-delà de α(max)).' };
}
// ---------- Défi 2 : débit maximal ----------
export const TOL_DEB = 0.04;
export function tirageDefiDebitFibre() {
  const nc = [1.46, 1.48, 1.50, 1.52, 1.55][Math.floor(Math.random() * 5)], ecart = [0.01, 0.015, 0.02, 0.03][Math.floor(Math.random() * 4)], L = [0.5, 1, 2, 3, 5, 8][Math.floor(Math.random() * 6)] * 1000;
  const ng = Math.round((nc - ecart) * 1000) / 1000;
  return { nc, ng, L, dt: dtElarg(L, nc, ng), D: debitMax(L, nc, ng), cle: Math.random() };
}
export function diagDefiDebitFibre(d, rep, ok) {
  const att = d.D / 1e6;
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le débit maximal en Mbit/s.' };
  if (ok(rep, att, TOL_DEB)) return { ok: true, msg: '' };
  if (ok(rep, d.dt * 1e9, 0.05)) return { ok: false, msg: 'C’est l’élargissement Δt (en ns) : le débit maximal est son inverse, D(max) = 1 / Δt.' };
  if (ok(rep, att * 1e3, 0.05) || ok(rep, att / 1e3, 0.05)) return { ok: false, msg: 'Vérifiez l’unité : 1 / Δt est en bit/s ; 1 Mbit/s = 10⁶ bit/s.' };
  return { ok: false, msg: 'Δt = frac(L n(c) (n(c) − n(g))|c n(g)), puis D(max) = 1 / Δt (en bit/s, à convertir en Mbit/s).' };
}
