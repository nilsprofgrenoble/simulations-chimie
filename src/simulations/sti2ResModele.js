// Modèle de la simulation 497 « Du réseau à la prise » (terminale STI2D, Énergie électrique).
// Capacités : schéma du transport et de la distribution (ligne monophasée), caractéristiques du réseau, rôles du transformateur,
// rapport de transformation et rendement, tension élevée et pertes en ligne, facteur de puissance et pertes.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const P_ENVOI = 9200, R_FILS = 0.5;                        // refuge de montagne : puissance envoyée (W), résistance totale des fils (Ω)
export const TENSIONS = [230, 400, 2300, 20000];
export const intensite = (P, U, k = 1) => P / (U * k);
export const pertes = (I, R = R_FILS) => R * I * I;
export const ligne = (U, P = P_ENVOI, R = R_FILS, k = 1) => { const I = intensite(P, U, k); return { I, pertes: pertes(I, R) }; };
export const rapport = (U2, U1) => U2 / U1;
export const rendement = (P2, P1) => P2 / P1;

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'intensite') { const U = choisir([230, 400, 2000, 5000], rnd), I = choisir([2, 4, 5, 8, 10, 20], rnd); d = { genre, U, P: U * I, vrai: I }; }
    else if (genre === 'pertes') { const I = choisir([2, 4, 5, 8, 10, 20], rnd), R = choisir([0.2, 0.5, 1, 2], rnd); d = { genre, I, R, vrai: R * I * I }; }
    else if (genre === 'rapport') { const U1 = choisir([230, 400], rnd), m = choisir([0.05, 0.1, 0.2, 0.5, 2, 10], rnd); d = { genre, U1, U2: Math.round(U1 * m * 10) / 10, vrai: m }; }
    else { const P1 = choisir([50, 100, 200, 500, 1000], rnd), e = choisir([0.85, 0.9, 0.92, 0.95, 0.98], rnd); d = { genre: 'rendement', P1, P2: Math.round(P1 * e * 10) / 10, vrai: e * 100 }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}

export const ELEMENTS = [
  ['centrale', 'centrale', 'produit'], ['eleva', 'transformateur élévateur', 'élève U'], ['ligne', 'ligne à haute tension', 'transporte'],
  ['abaisse', 'transformateur abaisseur', 'abaisse U'], ['maison', 'refuge', 'consomme'],
];
