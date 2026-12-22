// Modèle de la simulation 480 « Pile ou accumulateur ? Énergie stockée et choix d’une batterie » (terminale STI2D, « Énergie chimique »).
// Capacités (BO) : distinguer une pile d'un accumulateur ; calculer l'énergie stockée à partir de la tension et de la quantité d'électricité ;
// exploiter tension, capacité, énergies massique et volumique, nombre de cycles pour une application.
// Hypothèses : tension constante, décharge complète, masses et volumes des éléments seuls (piles, NiMH, plomb) ou d'une batterie complète (lithium-ion).
// Sources : fiches Energizer E91, Yuasa NP12-12, Panasonic (NiMH AA) ; Wikipédia « LFP battery » et « Comparison of battery types » (volumes, cycles) ;
// guide Bosch et fiche PowerPack 400 (36 V, 11 Ah, environ 2,5 kg). Capacité d'une pile AA (2,5 Ah) : valeur à petit courant (fiche E91NA0426 : environ 2,6 Ah à 100 mA, 1,6 Ah à 500 mA).
export const NB = '\u00a0';
export const nbf = (v, d = 1) => { const s = Number(v).toFixed(d).replace('.', ','); return Math.abs(v) >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, NB) : s; };
export const S_PAR_H = 3600;
export const energieWh = (U, Q) => U * Q;                  // V, Ah → Wh
export const coulombs = Q => Q * S_PAR_H;                  // Ah → C
export const joules = E => E * S_PAR_H;                    // Wh → J
export const massique = (E, m) => E / m;                   // Wh/kg
export const volumeL = (E, ev) => E / ev;                  // L

// U, Q, m (kg) et v (L) d'UN élément ; cycles [mini, maxi]
export const TYPES = {
  alcaline: { nom: 'Piles alcalines AA', court: 'alcaline', genre: 'pile', U: 1.5, Q: 2.5, m: 0.023, v: 0.0081, ev: 460, cycles: [0, 0], couleur: '#b45309' },
  plomb: { nom: 'Accumulateurs au plomb (12 V)', court: 'plomb', genre: 'accu', U: 12, Q: 12, m: 4.0, v: 1.41, ev: 104, cycles: [200, 200], couleur: '#475569' },
  nimh: { nom: 'Accumulateurs NiMH AA', court: 'NiMH', genre: 'accu', U: 1.2, Q: 1.9, m: 0.027, v: 0.0077, ev: 280, cycles: [300, 800], couleur: '#0f766e' },
  nmc: { nom: 'Batterie lithium-ion NMC', court: 'Li-ion NMC', genre: 'accu', U: 3.6, Q: 11, m: 0.25, v: 0.068, ev: 580, cycles: [1000, 2300], couleur: '#1d4ed8' },
  lfp: { nom: 'Batterie lithium-ion LFP', court: 'Li-ion LFP', genre: 'accu', U: 3.2, Q: 10, m: 3.5 / 12, v: 32 / 300, ev: 300, cycles: [2000, 3000], couleur: '#6d28d9' },
};
export const SOLUTIONS = [['alcaline', 24, 4], ['plomb', 3, 1], ['nimh', 30, 6], ['nmc', 10, 1], ['lfp', 12, 1]];
// Batterie : serie éléments en série, rangees en parallèle
export function batterie(type, serie, rangees) {
  const t = TYPES[type], n = serie * rangees, U = serie * t.U, Q = rangees * t.Q;
  return { type, serie, rangees, n, U, Q, E: energieWh(U, Q), m: n * t.m, v: n * t.v, cycles: t.cycles };
}
export const solution = type => { const [, s, r] = SOLUTIONS.find(x => x[0] === type); return batterie(type, s, r); };

// Cahiers des charges inventés. conso : énergie d'une journée, donnée par le calcul indiqué.
export const CAHIERS = {
  velo: { nom: 'Vélo de location', U: 36, E: 360, mMax: 4, cycles: 750, detail: '60 km par jour à 6 Wh par km ; une recharge par jour, 250 jours par an, pendant 3 ans', unite: 'vélo' },
  trottinette: { nom: 'Trottinette en libre-service', U: 36, E: 250, mMax: 3, cycles: 1000, detail: '25 km par jour à 10 Wh par km ; une recharge par jour pendant 3 ans environ', unite: 'trottinette' },
  fauteuil: { nom: 'Fauteuil roulant électrique', U: 24, E: 600, mMax: 30, cycles: 500, detail: '30 km par jour à 20 Wh par km ; la masse compte moins', unite: 'fauteuil' },
  balise: { nom: 'Balise en mer', U: 12, E: 500, mMax: 40, cycles: 0, detail: 'un an sans visite ni recharge possible : un seul usage', unite: 'balise' },
};
// Vérification d'une batterie face à un cahier : true, false, ou 'peut-etre' (cycles dans la fourchette)
export function verifier(b, c) {
  const tension = Math.abs(b.U - c.U) <= 0.1 * c.U + 1e-9, energie = b.E >= c.E - 1e-9, masse = b.m <= c.mMax + 1e-9;
  const cycles = c.cycles === 0 ? true : b.cycles[0] >= c.cycles ? true : b.cycles[1] < c.cycles ? false : 'peut-etre';
  return { tension, energie, masse, cycles, convient: tension && energie && masse && cycles === true };
}
export const texteCycles = t => { const [a, b] = TYPES[t].cycles; return b === 0 ? 'aucun' : a === b ? `${a}` : t === 'lfp' ? `plus de 2${NB}000` : t === 'nmc' ? `1${NB}000 à 2${NB}300` : `${a} à ${b}`; };

// ── Défis ──
export const TOL = 0.02;
const tire = t => t[Math.floor(Math.random() * t.length)];
export function tirageDefi(genre, avant) {
  for (let k = 0; k < 30; k++) {
    let d;
    if (genre === 'etiquette') { const [objet, U, Q] = tire([['visseuse', 18, 4], ['vélo cargo', 48, 14], ['aspirateur sans fil', 22, 3], ['drone', 15, 5], ['scooter électrique', 72, 30], ['robot tondeuse', 18, 2.5], ['enceinte', 7.4, 5]]); d = { genre, objet, U, Q, vrai: U * Q }; }
    else if (genre === 'capacite') { const [objet, E, U] = tire([['vélo électrique', 500, 36], ['trottinette', 280, 36], ['tondeuse', 144, 36], ['perforateur', 90, 18], ['fauteuil roulant', 960, 24], ['voiture électrique', 52000, 400], ['bateau électrique', 1200, 48]]); d = { genre, objet, E, U, vrai: E / U }; }
    else d = { genre: 'choix', ...tire(CHOIX) };
    if (!avant || d.objet !== avant.objet) return d;
  }
  return avant;
}
// Choix d'une batterie pour un nouveau cahier : une seule solution convient
export const CHOIX = [
  { objet: 'un brancard motorisé', E: 200, mMax: 3, cycles: 1500, bonne: 'B', sols: { A: [240, 2.0, 500], B: [220, 2.4, 2000], C: [260, 4.5, 3000] } },
  { objet: 'un chariot de golf', E: 800, mMax: 30, cycles: 600, bonne: 'C', sols: { A: [900, 25, 300], B: [700, 7, 1500], C: [850, 9, 1200] } },
  { objet: 'un lampadaire solaire', E: 300, mMax: 15, cycles: 3000, bonne: 'A', sols: { A: [350, 4, 4000], B: [380, 3, 1200], C: [320, 11, 300] } },
  { objet: 'un drone de surveillance', E: 90, mMax: 0.6, cycles: 300, bonne: 'B', sols: { A: [120, 1.1, 800], B: [95, 0.5, 400], C: [70, 0.4, 600] } },
  { objet: 'une tondeuse autonome', E: 100, mMax: 1.5, cycles: 800, bonne: 'C', sols: { A: [110, 3.6, 900], B: [100, 1.2, 500], C: [110, 0.9, 1500] } },
];
export const convientSol = ([E, m, n], d) => E >= d.E && m <= d.mMax && n >= d.cycles;
export const piegesDefi = d => (d.genre === 'etiquette'
  ? [[d.U / d.Q, 'L’énergie est le produit de la tension par la capacité, pas leur quotient.'], [d.U * d.Q * 3600, 'C’est l’énergie en joules. Elle est demandée en wattheures.']]
  : [[d.E * d.U, 'La relation E = U × Q donne Q en divisant E par U.'], [d.U / d.E, 'Le quotient est inversé : c’est E divisé par U.'], [d.E / d.U * 3600, 'C’est la charge en coulombs. Elle est demandée en ampères-heures.']]);
