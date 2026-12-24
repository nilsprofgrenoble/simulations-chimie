// Modèle de la simulation 508 « TP : résistivité, indice et résistance thermique » (première STI2D).
// Capacité : déterminer ou mesurer quelques caractéristiques physiques de matériaux.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
// résistivités en µΩ·m (= Ω·mm²/m)
export const FILS = { cuivre: 0.017, aluminium: 0.028, fer: 0.10, constantan: 0.49, nichrome: 1.10 };
export const LONGUEURS = [1, 2, 5];                   // m
export const DIAMETRES = [0.2, 0.4, 0.8];             // mm
export const section = d => Math.PI * d * d / 4;      // mm²
export const resistance = (mat, L, d) => FILS[mat] * L / section(d);   // Ω
export const INDICES = { eau: 1.33, plexiglas: 1.49, verre: 1.52, 'cristal au plomb': 1.70 };
export const ANGLES_I = [20, 30, 40, 50, 60];
export const refraction = (mat, i) => Math.asin(Math.sin(i * Math.PI / 180) / INDICES[mat]) * 180 / Math.PI;
// conductivités en W·m⁻¹·K⁻¹
export const ISOLANTS = { 'laine de verre': 0.040, polystyrène: 0.035, bois: 0.15, béton: 1.75 };
export const EPAISSEURS = [2, 5, 10];                 // cm
export const rSurf = (mat, e) => e / 100 / ISOLANTS[mat];         // m²·K·W⁻¹
export const flux = (mat, e, dT = 20) => dT / rSurf(mat, e);      // W/m²
const ar = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export function mesureFil(mat, L, d, U = 3, rnd = Math.random) {
  const R = resistance(mat, L, d), u = ar(U + (rnd() - 0.5) * 0.02, 2), i = ar(U / R * (1 + (rnd() - 0.5) * 0.01), 3);
  return { U: u, I: i, R: u / i, rho: u / i * section(d) / L };
}
export function mesureAngle(mat, i, rnd = Math.random) {
  const r = ar(refraction(mat, i) + (rnd() - 0.5) * 0.8, 1);
  return { i, r, n: Math.sin(i * Math.PI / 180) / Math.sin(r * Math.PI / 180) };
}
export function mesurePlaque(mat, e, dT = 20, rnd = Math.random) {
  const t2 = 20, t1 = ar(t2 + dT + (rnd() - 0.5) * 0.4, 1), phi = ar(flux(mat, e, dT) * (1 + (rnd() - 0.5) * 0.02), 1);
  return { t1, t2, phi, R: (t1 - t2) / phi };
}
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'resistance') { const U = choisir([2, 3, 4.5, 6], rnd), I = choisir([0.2, 0.25, 0.4, 0.5], rnd); d = { genre, U, I, vrai: U / I }; }
    else if (genre === 'rho') { const R = choisir([2, 4, 6, 8], rnd), s = choisir([0.1, 0.2, 0.5], rnd), L = choisir([1, 2, 4], rnd); d = { genre, R, s, L, vrai: R * s / L }; }
    else if (genre === 'indice') { const i1 = choisir([30, 40, 50, 60], rnd), n = choisir([1.33, 1.49, 1.52, 1.70], rnd), r = ar(Math.asin(Math.sin(i1 * Math.PI / 180) / n) * 180 / Math.PI, 1); d = { genre, i: i1, r, vrai: Math.sin(i1 * Math.PI / 180) / Math.sin(r * Math.PI / 180) }; }
    else { const dT = choisir([10, 15, 20, 25], rnd), phi = choisir([8, 16, 40, 50], rnd); d = { genre: 'thermique', dT, phi, vrai: dT / phi }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
