// Modèle de la simulation 505 « TP : mesurer une énergie et un rendement » (première STI2D).
// Capacités : réaliser un bilan énergétique et calculer un rendement ; déterminer le rendement d’un convertisseur par des mesures.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const G = 9.81, HAUTEUR = 0.80, C_EAU = 4180;
// Moteur-treuil : intensité (A) et rendement selon la masse (kg)
export const MASSES = { 0.1: { I: 0.18, eta: 0.22 }, 0.2: { I: 0.24, eta: 0.34 }, 0.3: { I: 0.30, eta: 0.40 }, 0.5: { I: 0.44, eta: 0.36 } };
export const TENSIONS = [4.5, 6, 9];
export const utile = (m, h = HAUTEUR) => m * G * h;
export const elec = (U, I, t) => U * I * t;
export const duree = (m, U) => utile(m) / (MASSES[m].eta * U * MASSES[m].I);   // s
// Bouilloire : puissance 2 000 W, 86 % de l’énergie va dans l’eau
export const BOUILLOIRE = { P: 2000, eta: 0.86 };
export const chauffe = (meau, dt) => meau * C_EAU * dt;                       // J
export const dureeBouilloire = (meau, dt) => chauffe(meau, dt) / (BOUILLOIRE.eta * BOUILLOIRE.P);
export const moyenne = l => l.reduce((s, x) => s + x, 0) / l.length;
const ar = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export function mesure(m, U, rnd = Math.random) {
  const u = ar(U + (rnd() - 0.5) * 0.04, 2), i = ar(MASSES[m].I + (rnd() - 0.5) * 0.008, 2), t = ar(duree(m, U) + (rnd() - 0.5) * 0.24, 2);
  const Ee = elec(u, i, t), Eu = utile(m);
  return { m, U: u, I: i, t, Ee, Eu, eta: Eu / Ee };
}

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'elec') { const U = choisir([6, 9, 12], rnd), I = choisir([0.2, 0.25, 0.3, 0.4, 0.5], rnd), t = choisir([2.0, 2.5, 3.0, 4.0, 5.0], rnd); d = { genre, U, I, t, vrai: U * I * t }; }
    else if (genre === 'utile') { const m = choisir([0.15, 0.2, 0.25, 0.4, 0.5], rnd), h = choisir([0.5, 0.6, 0.8, 1.0, 1.2], rnd); d = { genre, m, h, vrai: utile(m, h) }; }
    else if (genre === 'rendement') { const Ee = choisir([4, 5, 6, 8, 10], rnd), p = choisir([20, 25, 30, 35, 40], rnd), Eu = ar(Ee * p / 100, 2); d = { genre, Ee, Eu, vrai: p }; }
    else { const Eu = choisir([2, 3, 4, 5], rnd), p = choisir([20, 25, 40, 50], rnd); d = { genre: 'besoin', Eu, p, vrai: Eu / (p / 100) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
