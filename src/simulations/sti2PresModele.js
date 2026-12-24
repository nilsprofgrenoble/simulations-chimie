// Modèle de la simulation 500 « Sous pression : surfaces, profondeur et manomètres » (terminale STI2D, Énergie mécanique).
// Capacités : pression et force pressante ; pression absolue et relative ; principe fondamental de l’hydrostatique.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const G = 9.81, RHO_EAU = 1000, P_ATM = 100000;   // N/kg, kg/m³, Pa (valeur arrondie)
export const APPUIS = { chaussures: { nom: 'chaussures', S: 0.035 }, raquettes: { nom: 'raquettes', S: 0.35 }, skis: { nom: 'skis', S: 0.28 } };
export const POIDS = 700;                                 // N
export const pression = (F, S) => F / S;
export const relative = (h, rho = RHO_EAU) => rho * G * h;
export const absolue = (h, rho = RHO_EAU) => P_ATM + relative(h, rho);
export const forcePressante = (p, S) => p * S;
export const LIQUIDES = { eau: { nom: 'eau douce', rho: 1000 }, mer: { nom: 'eau de mer', rho: 1025 }, huile: { nom: 'huile', rho: 900 } };

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'pression') { const F = choisir([200, 500, 700, 900, 1200], rnd), S = choisir([0.01, 0.02, 0.05, 0.1, 0.25], rnd); d = { genre, F, S, vrai: F / S }; }
    else if (genre === 'profondeur') { const h = choisir([2, 5, 8, 12, 20, 30, 50], rnd); d = { genre, h, vrai: relative(h) }; }
    else if (genre === 'absolue') { const bar = choisir([0.5, 1.5, 2.2, 3, 4.5, 6], rnd); d = { genre, bar, vrai: bar + 1 }; }
    else { const p = choisir([50000, 100000, 200000, 300000], rnd), S = choisir([0.01, 0.02, 0.05, 0.2, 0.5], rnd); d = { genre: 'force', p, S, vrai: p * S }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
