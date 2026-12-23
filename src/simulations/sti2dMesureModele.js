// Modèle des simulations 486 (1re STI2D) et 487 (Tle STI2D) « Mesure et incertitudes ». Sans React, testé par sti2dMesureModele.test.mjs.
// Capacités 486 (BO, annexe 2, première STI2D ; jamais affichées à l'élève) : grandeur, valeur, unité ; unités de base du SI ; sources d'erreurs ;
//   séries de mesures (histogramme, moyenne, écart-type), justesse et fidélité ; incertitude-type de type A et sur une mesure unique ;
//   écriture d'un résultat ; validité par comparaison de l'écart à la référence et de l'incertitude-type.
// Capacités 487 (BO, annexe 3, terminale STI2D) : type A avec un outil numérique ; mesure unique avec une relation fournie ; incertitude composée ;
//   poids des sources ; amélioration du protocole ; nombre d'incertitudes-types séparant d'une référence ; validité selon le contexte.
// Hypothèses : mesures indépendantes ; u(moyenne) = s/√n ; mesure unique : u = précision/√3 ; v = d/Δt : (u(v)/v)² = (u(d)/d)² + (u(Δt)/Δt)² (relation fournie à l'élève).
import { nbf, lireNb, moyenne, ecartType, uMoyenne, serie, rng, gauss, uTypeB } from './jfiModele.js';
export { nbf, lireNb, moyenne, ecartType, uMoyenne, serie, rng, gauss, uTypeB };
export const NB = '\u00a0';

// ── 486 : une cale étalon de 12,00 mm mesurée avec deux pieds à coulisse (valeurs inventées) ──
export const REF_D = 12.00, PREC = 0.05;
export const SERIE_A = [12.04, 11.97, 12.02, 11.95, 12.05, 12.00, 11.98, 12.06, 11.99, 12.02]; // juste, peu fidèle
export const SERIE_B = [12.08, 12.09, 12.08, 12.07, 12.08, 12.08, 12.09, 12.07, 12.08, 12.08]; // fidèle, décalé (zéro mal réglé)
export const ecartEnU = (x, ref, u) => Math.abs(x - ref) / u;

// ── 487 : une trottinette électrique chronométrée sur une distance mesurée ; limite légale 25 km/h ──
export const LIMITE_KMH = 25, V_REF = LIMITE_KMH / 3.6;
export const TEMPS_MAIN = [2.91, 2.76, 2.68, 2.95, 2.84, 2.73, 2.99, 2.80, 2.71, 2.83];
export const DIST = 20.0, PREC_D = 0.10;                 // m ; précision du report au décamètre
export const SIGMA = { main: 0.10, cellules: 0.012 };    // dispersion d'un passage (s)
export const vitesse = (d, t) => d / t;
export const uCompose = (d, ud, t, ut) => vitesse(d, t) * Math.hypot(ud / d, ut / t);
// poids (en %) de chaque source dans u(v)²
export const poids = (d, ud, t, ut) => { const a = (ud / d) ** 2, b = (ut / t) ** 2; return { d: 100 * a / (a + b), t: 100 * b / (a + b) }; };
export function bilanVitesse({ d = DIST, ud = uTypeB(PREC_D), temps = TEMPS_MAIN }) {
  const t = moyenne(temps), s = ecartType(temps), ut = uMoyenne(temps), v = vitesse(d, t), uv = uCompose(d, ud, t, ut);
  return { n: temps.length, d, ud, t, s, ut, v, uv, z: ecartEnU(v, V_REF, uv), p: poids(d, ud, t, ut) };
}
// série de passages simulés : la vitesse vraie de la trottinette reste 25,6 km/h
export const V_VRAIE = 25.6 / 3.6;
export const passages = ({ d = DIST, n = 10, methode = 'main', graine = 1 }) => serie({ ref: d / V_VRAIE, sigma: SIGMA[methode], n, q: 0.01, graine });
// outil numérique : tirages de d et de Δt selon leurs incertitudes-types
export function monteCarlo({ d, ud, t, ut }, N = 5000, graine = 7) { const r = rng(graine); return Array.from({ length: N }, () => (d + ud * gauss(r)) / (t + ut * gauss(r))); }

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length];
export function tirage486(genre, avant, r = Math.random) {
  let x;
  for (let i = 0; i < 40; i++) {
    if (genre === 'juste') { const juste = r() < 0.5, fidele = r() < 0.5; x = { genre, juste, fidele, ref: 12, serie: serie({ ref: 12, biais: juste ? 0 : tire([-0.09, 0.09], r), sigma: fidele ? 0.01 : 0.045, n: 40, graine: 1 + Math.floor(r() * 1e6) }) }; }
    else if (genre === 'typeA') { const s = tire([0.02, 0.03, 0.04, 0.05, 0.06, 0.08], r), n = tire([4, 9, 16, 25], r); x = { genre, s, n, vrai: s / Math.sqrt(n) }; }
    else { const ref = tire([8, 12, 20, 25], r), u = tire([0.01, 0.02, 0.03], r), k = tire([0.5, 1, 1.5, 3, 4, 5], r), m = Number((ref + tire([-1, 1], r) * k * u).toFixed(3)); x = { genre: 'ecart', ref, u, m, vrai: Math.abs(m - ref) / u }; }
    if (!avant || JSON.stringify(x) !== JSON.stringify(avant)) break;
  }
  return x;
}
export function tirage487(genre, avant, r = Math.random) {
  let x;
  for (let i = 0; i < 60; i++) {
    const d = tire([10, 20, 25, 50], r), t = Number((d / (5 + 3 * r())).toFixed(2)), ud = tire([0.03, 0.05, 0.1], r), ut = tire([0.01, 0.02, 0.05, 0.08], r), v = d / t, uv = uCompose(d, ud, t, ut);
    if (genre === 'compose') x = { genre, d, ud, t, ut, v, vrai: uv };
    else if (genre === 'ecart') { const u = Number(uv.toPrecision(2)), m = Number(v.toFixed(2)), ref = Number((m - tire([-1, 1], r) * tire([0.5, 1, 1.5, 3, 4, 6], r) * u).toFixed(2)); x = { genre, m, u, ref, vrai: Math.abs(m - ref) / u }; if (!(x.vrai > 0.2)) continue; }
    else { const p = poids(d, ud, t, ut); if (Math.abs(p.d - p.t) < 40) continue; x = { genre: 'poids', d, ud, t, ut, vrai: p.t > p.d ? 't' : 'd' }; }
    if (!avant || JSON.stringify(x) !== JSON.stringify(avant)) break;
  }
  return x;
}
