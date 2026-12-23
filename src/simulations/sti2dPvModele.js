// Modèle de la simulation 485 « Panneaux solaires : photon, point de fonctionnement et rendement » (Tle STI2D). Fichier sans React, testé par sti2dPvModele.test.mjs.
// Capacités (BO, annexe 2, terminale STI2D, « Énergie transportée par la lumière » ; jamais affichées à l'élève) :
//   interpréter les échanges d'énergie entre matière et lumière à l'aide du photon ; exploiter ΔE = h·f ;
//   identifier les formes d'énergie d'une conversion photovoltaïque et d'une conversion photothermique ;
//   exploiter la caractéristique tension-courant d'un panneau photovoltaïque pour identifier son point de fonctionnement ;
//   réaliser le bilan de puissance pour déterminer le rendement d'une conversion photovoltaïque et d'une conversion photothermique.
// Repère du programme : les phénomènes physiques du panneau photovoltaïque ne sont pas abordés, seulement les aspects énergétiques.
// Panneau : modèle à une diode, sans résistances parasites, I(U) = Iph − I0 (exp(U/a) − 1). Iph est proportionnel à l'irradiance. Valeurs choisies (panneau inventé de 60 cellules, 1,5 m²).
export { NB, nbf, sci, puissance10 } from './sti1LumiereModele.js';
import { nbf } from './sti1LumiereModele.js';

export const H = 6.63e-34, C = 3.0e8, C_EAU = 4180;
export const energiePhoton = f => H * f;                                  // J
export const frequence = lambdaNm => C / (lambdaNm * 1e-9);               // Hz

export const PANNEAU = { S: 1.5, Icc: 9.0, Uco: 37, a: 60 * 1.3 * 0.0257 };
const I0 = PANNEAU.Icc / (Math.exp(PANNEAU.Uco / PANNEAU.a) - 1);
const iph = E => PANNEAU.Icc * E / 1000;
export const courantCC = iph;
export const tensionVide = E => PANNEAU.a * Math.log(iph(E) / I0 + 1);
export const courant = (E, U) => Math.max(0, iph(E) - I0 * (Math.exp(Math.max(0, U) / PANNEAU.a) - 1));
// Point de fonctionnement sur une résistance R (Ω) : 0 = court-circuit, Infinity = circuit ouvert
export function point(E, R) {
  if (R === 0) return { U: 0, I: iph(E), P: 0 };
  if (!Number.isFinite(R)) return { U: tensionVide(E), I: 0, P: 0 };
  let lo = 0, hi = tensionVide(E);
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (m / R > courant(E, m)) hi = m; else lo = m; }
  const U = (lo + hi) / 2; return { U, I: U / R, P: U * U / R };
}
export function pointMax(E) {
  let a = 0, b = tensionVide(E); const g = (Math.sqrt(5) - 1) / 2, p = U => U * courant(E, U);
  for (let k = 0; k < 100; k++) { const c = b - g * (b - a), d = a + g * (b - a); if (p(c) > p(d)) b = d; else a = c; }
  const U = (a + b) / 2, I = courant(E, U); return { U, I, P: U * I, R: U / I };
}
export const RES = [0, 1, 2, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10, 15, 20, 30, 50, 100, Infinity];
export const txtR = R => (R === 0 ? '0 Ω (fil)' : Number.isFinite(R) ? `${nbf(R, R % 1 ? 1 : 0)} Ω` : 'circuit ouvert');

// Valeurs du parcours : irradiance 800 W/m²
export const PARCOURS = { E: 800, E2: 400, R: 2 };
// Chauffe-eau solaire : puissance utile = m c Δθ / Δt
export const CHAUFFE = { S: 2, E: 800, m: 150, t0: 15, t1: 35, dt: 4 * 3600 };
export const puissanceUtile = (m, dTheta, dt) => m * C_EAU * dTheta / dt;
export const rendement = (utile, recue) => utile / recue;
export const temperature = (t0, eta, E, S, m, s) => Math.min(95, t0 + eta * E * S * s / (m * C_EAU));

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length];
export function tirageDefi(genre, avant, r = Math.random) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'photon') { const [txt, f] = tire([['rouge', 4.6e14], ['verte', 5.6e14], ['bleue', 6.4e14], ['violette', 7.3e14], ['infrarouge', 3.0e14], ['ultraviolette', 9.5e14]], r); d = { genre, txt, f, vrai: H * f }; }
    else if (genre === 'point') { const S = tire([1.2, 1.5, 1.6, 2], r), E = tire([500, 600, 800, 1000], r), eta = tire([0.14, 0.16, 0.18, 0.2], r), U = tire([24, 28, 30, 32], r), I = Number((eta * E * S / U).toFixed(1)); d = { genre, S, E, U, I, vrai: U * I / (E * S) }; }
    else { const m = tire([100, 150, 200, 250], r), dTheta = tire([15, 20, 25, 30], r), h = tire([3, 4, 5, 6], r), S = tire([2, 3, 4, 5], r), E = tire([500, 600, 800, 900], r), Pu = puissanceUtile(m, dTheta, h * 3600), v = Pu / (E * S); if (v < 0.3 || v > 0.75) continue; d = { genre, m, dTheta, h, S, E, vrai: v }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) break;
  }
  return d;
}
