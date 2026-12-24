// Modèle de la simulation 506 « TP : mesurer la puissance et l’énergie transportées par une ligne » (première STI2D).
// Capacité : mesurer la puissance moyenne et l’énergie électrique transportée par une ligne pendant une durée donnée.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const LIGNES = { 10: 1, 20: 2, 50: 5 };        // longueur (m) : résistance totale de la ligne (Ω), maquette
export const CHARGES = [10, 22, 47];                  // Ω
export const TENSIONS = [6, 12, 24];                  // V (continu, ou valeur efficace en alternatif)
export function etat(U, L, Rc) {
  const Rl = LIGNES[L], I = U / (Rl + Rc), U2 = Rc * I, P1 = U * I, P2 = U2 * I;
  return { U1: U, U2, I, P1, P2, pertes: Rl * I * I, eta: P2 / P1 };
}
const ar = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export function mesure(U, L, Rc, rnd = Math.random) {
  const e = etat(U, L, Rc), u1 = ar(e.U1 + (rnd() - 0.5) * 0.04, 2), u2 = ar(e.U2 + (rnd() - 0.5) * 0.04, 2), i = ar(e.I + (rnd() - 0.5) * 0.004, 3);
  return { U1: u1, U2: u2, I: i, P1: u1 * i, P2: u2 * i, pertes: (u1 - u2) * i, eta: u2 / u1 };
}
export const energie = (P, s) => P * s;               // J
// puissance instantanée en régime sinusoïdal sur résistance : p(t) = 2 P sin²(ωt)
export const pInst = (P, x) => 2 * P * Math.sin(2 * Math.PI * x) ** 2;   // x : fraction de période

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'puissance') { const U = choisir([6, 9, 12, 24], rnd), I = choisir([0.2, 0.35, 0.5, 0.8, 1.2], rnd); d = { genre, U, I, vrai: U * I }; }
    else if (genre === 'pertes') { const U1 = choisir([12, 24, 48], rnd), dU = choisir([0.4, 0.8, 1.2, 2], rnd), I = choisir([0.5, 0.8, 1.5, 2], rnd); d = { genre, U1, U2: ar(U1 - dU, 1), I, vrai: ar(dU * I, 2) }; }
    else if (genre === 'rendement') { const P1 = choisir([20, 40, 50, 80], rnd), p = choisir([80, 85, 90, 95], rnd); d = { genre, P1, P2: ar(P1 * p / 100, 1), vrai: p }; }
    else { const P = choisir([5, 12, 40, 100], rnd), min = choisir([5, 10, 15, 30], rnd); d = { genre: 'energie', P, min, vrai: P * min * 60 }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
