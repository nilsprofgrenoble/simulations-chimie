// Modèle de la simulation 515 « TP : mesurer le rapport et le rendement d’un transformateur » (terminale STI2D).
// Capacité : mesurer le rendement et le rapport de transformation d’un transformateur monophasé.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
export const U1 = 24, M_TF = 0.5, RS = 0.6, PFER = 0.5;               // V, rapport, résistance ramenée au secondaire (Ω), pertes fer (W)
export const secondaire = (I2, u1 = U1) => M_TF * u1 - RS * I2;
export const P2 = I2 => secondaire(I2) * I2;
export const P1 = I2 => P2(I2) + PFER + RS * I2 * I2;
export const rendement = I2 => P2(I2) / P1(I2);
export const COURANTS = [0, 0.25, 0.5, 1, 1.5, 2];
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'rapport') { const u1 = choisir([24, 48, 120, 230], rnd), m = choisir([0.1, 0.2, 0.25, 0.5, 2], rnd); d = { genre, u1, u2: Math.round(u1 * m * 10) / 10, vrai: m }; }
    else if (genre === 'tension') { const u1 = choisir([24, 48, 120, 230], rnd), m = choisir([0.05, 0.1, 0.25, 0.5, 2], rnd); d = { genre, u1, m, vrai: u1 * m }; }
    else if (genre === 'rendement') { const p1 = choisir([20, 25, 40, 50, 80], rnd), e = choisir([0.8, 0.85, 0.9, 0.92, 0.95], rnd); d = { genre, p1, p2: Math.round(p1 * e * 100) / 100, vrai: e * 100 }; }
    else { const m = choisir([0.05, 0.1, 0.5, 1, 4, 20], rnd); d = { genre: 'type', m, vrai: m > 1 ? 'élévateur' : m < 1 ? 'abaisseur' : 'isolement' }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
