// Modèle de la simulation 507 « TP : irradiance et bilan d’un panneau photovoltaïque » (première STI2D).
// Capacités : mesurer une irradiance avec un appareil ; effectuer le bilan énergétique et déterminer le rendement d’un panneau.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const S = 0.012;                              // m², panneau de 12 cm × 10 cm
export const DISTANCES = [25, 30, 40, 60];           // cm, lampe – panneau
export const ANGLES = [0, 30, 60];                   // degrés entre les rayons et la perpendiculaire au panneau
export const RESISTANCES = [4.7, 10, 15, 22, 47, 100];
export const irradiance = (d, angle = 0) => 800 * (30 / d) ** 2 * Math.cos(angle * Math.PI / 180);   // W/m²
const courant = (U, E) => 0.32 * E / 800 * (1 - (U / tensionVide(E)) ** 10);
export const tensionVide = E => 6 + 0.3 * Math.log(E / 800);
// Point de fonctionnement sur une résistance R : U = R × I(U)
export function point(E, R) {
  let a = 0, b = tensionVide(E);
  for (let k = 0; k < 60; k++) { const u = (a + b) / 2; if (u < R * courant(u, E)) a = u; else b = u; }
  const U = (a + b) / 2, I = U / R;
  return { U, I, P: U * I };
}
export const courbe = E => { const v = tensionVide(E), l = []; for (let k = 0; k <= 60; k++) { const U = v * k / 60; l.push({ U, P: U * courant(U, E) }); } return l; };
export const recue = (E, s = S) => E * s;
export const rendement = (P, E) => P / recue(E);
const ar = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export function mesure(d, angle, R, rnd = Math.random) {
  const E = irradiance(d, angle), p = point(E, R);
  const Em = Math.round(E * (1 + (rnd() - 0.5) * 0.02)), U = ar(p.U + (rnd() - 0.5) * 0.04, 2), I = ar(p.I * (1 + (rnd() - 0.5) * 0.01), 3);
  return { d, angle, R, E: Em, U, I, P: U * I, eta: U * I / recue(Em) };
}
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'recue') { const E = choisir([200, 350, 500, 650, 900], rnd), s = choisir([0.012, 0.05, 0.25, 1.6], rnd); d = { genre, E, s, vrai: E * s }; }
    else if (genre === 'elec') { const U = choisir([3.5, 4.2, 4.6, 5.0, 17], rnd), I = choisir([0.12, 0.25, 0.3, 0.45], rnd); d = { genre, U, I, vrai: U * I }; }
    else if (genre === 'rendement') { const Pr = choisir([8, 10, 12, 20, 400], rnd), p = choisir([10, 12, 15, 18, 20], rnd), Pe = ar(Pr * p / 100, 2); d = { genre, Pr, Pe, vrai: p }; }
    else { const E = choisir([400, 600, 800, 1000], rnd), p = choisir([12, 15, 20], rnd), P = choisir([60, 120, 300], rnd); d = { genre: 'surface', E, p, P, vrai: P / (E * p / 100) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
