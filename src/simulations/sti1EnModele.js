// Modèle de la simulation 513 « TP : bilan thermique d’une enceinte » (première STI2D).
// Capacités : mesurer des températures ; réaliser expérimentalement le bilan thermique d’une enceinte en régime stationnaire.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
export const PAROIS = { 'mince': 20 / 24, 'épaisse': 40 / 24 };       // résistance thermique de l’enceinte (K/W), valeurs choisies
export const TAU = 10;                                                  // min
export const INTENSITE = U => U / 6;                                    // résistance chauffante de 6 Ω
export const puissance = U => U * INTENSITE(U);
export const final = (U, paroi, ext) => ext + puissance(U) * PAROIS[paroi];
export const temp = (t, U, paroi, ext) => ext + puissance(U) * PAROIS[paroi] * (1 - Math.exp(-t / TAU));
export const stationnaire = t => Math.exp(-t / TAU) < 0.01;            // à partir d’environ 46 min
export const kelvin = c => c + 273;
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'puissance') { const U = choisir([6, 9, 12, 15, 18], rnd), I = choisir([1, 1.5, 2, 2.5, 3], rnd); d = { genre, U, I, vrai: U * I }; }
    else if (genre === 'rth') { const P = choisir([10, 20, 25, 40, 50], rnd), dT = choisir([10, 15, 20, 30], rnd); d = { genre, P, ti: 15 + dT, te: 15, vrai: dT / P }; }
    else if (genre === 'chauffage') { const R = choisir([0.5, 0.8, 1, 1.25, 2], rnd), dT = choisir([10, 15, 20, 25], rnd); d = { genre, R, dT, vrai: dT / R }; }
    else { const c = choisir([-10, -3, 5, 18, 25, 37, 60], rnd); d = { genre: 'kelvin', c, vrai: kelvin(c) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
