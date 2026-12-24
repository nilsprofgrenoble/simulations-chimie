// Modèle de la simulation 509 « TP : traiter des relevés au tableur ou par programme » (terminale STI2D).
// Capacités : calculer des puissances à partir d’énergies et des énergies à partir de puissances avec un outil numérique ; estimer une durée d’autonomie.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const DT = 0.5;                                            // h entre deux relevés
export const JEUX = {
  'vélo électrique': { E: [0, 20, 50, 65, 75, 115, 150], batterie: 600 },
  'station météo': { E: [0, 1, 2, 3, 5, 6, 8], batterie: 40 },
  'portail solaire': { E: [0, 5, 5, 10, 18, 18, 24], batterie: 120 },
};
export const temps = E => E.map((_, i) => i * DT);                  // h
export const puissances = (E, dt = DT) => E.slice(1).map((e, i) => (e - E[i]) / dt);       // W (E en Wh, dt en h)
export const cumuls = (P, dt = DT) => P.reduce((l, p) => [...l, l[l.length - 1] + p * dt], [0]); // Wh
export const moyenne = (E, dt = DT) => E[E.length - 1] / ((E.length - 1) * dt);             // W
export const autonomie = (capacite, P) => (P > 0 ? capacite / P : 0);                      // h
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'puissance') { const E1 = choisir([10, 25, 40, 70], rnd), dE = choisir([5, 12, 18, 30], rnd), dt = choisir([0.25, 0.5, 1, 2], rnd); d = { genre, E1, E2: E1 + dE, dt, vrai: dE / dt }; }
    else if (genre === 'energie') { const P = [choisir([20, 40, 60], rnd), choisir([80, 100, 120], rnd), choisir([10, 30, 50], rnd)], dt = choisir([0.5, 1, 2], rnd); d = { genre, P, dt, vrai: (P[0] + P[1] + P[2]) * dt }; }
    else if (genre === 'moyenne') { const E = choisir([90, 150, 240, 360], rnd), t = choisir([2, 3, 4, 6], rnd); d = { genre, E, t, vrai: E / t }; }
    else { const C = choisir([200, 400, 600, 960], rnd), P = choisir([10, 25, 40, 80], rnd); d = { genre: 'autonomie', C, P, vrai: C / P }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
