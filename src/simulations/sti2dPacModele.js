// Sim 478 « Pile à combustible : du dihydrogène à l'électricité » (terminale STI2D, chapitre « Oxydo-réduction : piles, accumulateurs et piles à combustible »).
// Capacités (BO, annexe 3) : identifier l'oxydant et le réducteur mis en jeu dans une pile à partir de la polarité ou des couples ; exploiter les équations d'une réaction
// d'oxydo-réduction pour réaliser un bilan de matière dans le cas d'une pile à combustible. Tableau d'avancement : « ni utile, ni exigé » (absent).
// Données : tension théorique d'une cellule 1,23 V, réelle environ 0,6 V, rendement environ 50 % (CEA, Clefs n° 24-25) ; énergie de combustion du dihydrogène 120 MJ/kg (CEA, livret
// « L'hydrogène ») ; vélo de série : 34 g de dihydrogène, environ 500 Wh, batterie d'appoint de 150 Wh, 100 à 130 km (connaissancedesenergies.org).
export const NB = '\u00a0';
export const F = 96500, M_H = 1.0, M_O = 16.0, M_H2 = 2 * M_H, M_O2 = 2 * M_O, M_H2O = 2 * M_H + M_O;
export const U_CELLULE = 0.60, U_THEO = 1.23, E_MASSIQUE = 120e6, CARTOUCHE = 34, N_CELLULES = 40, U_MOTEUR = 24;
export const nbf = (v, d = 2) => { const s = Number(v).toFixed(d).replace('.', ',').replace('-', '−'), [e, f] = s.split(','); return (e.replace('−', '').length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, NB) : e) + (f ? `,${f}` : ''); };
// n chiffres significatifs, en écriture décimale
export const sig = (v, n = 2) => { if (!v) return '0'; const e = Math.floor(Math.log10(Math.abs(Number(v.toPrecision(n))))); return nbf(Number(v.toPrecision(n)), Math.max(0, n - 1 - e)); };

// ── Équations : même écriture que dans sti1PileModele.js ──
export const ANODE = { g: [[1, 'H₂', 'g']], d: [[2, 'H⁺', 'aq'], [2, 'e⁻']] };
export const cathode = (h = 4, e = 4) => ({ g: [[1, 'O₂', 'g'], [h, 'H⁺', 'aq'], [e, 'e⁻']], d: [[2, 'H₂O', 'l']] });
export const CATHODE = cathode();
export const BILAN = { g: [[2, 'H₂', 'g'], [1, 'O₂', 'g']], d: [[2, 'H₂O', 'l']] };
const COMPO = { 'H₂': { H: 2 }, 'O₂': { O: 2 }, 'H₂O': { H: 2, O: 1 }, 'H⁺': { H: 1, q: 1 }, 'e⁻': { q: -1 } };
export function compte(membre) { const r = { H: 0, O: 0, q: 0 }; membre.forEach(([k, x]) => Object.entries(COMPO[x]).forEach(([c, n]) => { r[c] += k * n; })); return r; }

// ── Bilan de matière ──
export const charge = (I, dt) => I * dt;                           // C ; I en A, dt en s
export const nElectrons = Q => Q / F;                              // mol
export const nH2DeCharge = Q => Q / (2 * F);                       // mol : une mole de H₂ cède deux moles d'électrons
export const mH2 = n => n * M_H2;                                  // g
// Masse de dihydrogène consommée (g) → tout le bilan
export function bilanMatiere(m) { const nH2 = m / M_H2, nO2 = nH2 / 2, nH2O = nH2; return { nH2, nO2, nH2O, mO2: nO2 * M_O2, mH2O: nH2O * M_H2O, ne: 2 * nH2, Qtot: 2 * nH2 * F }; }
// Empilement de N cellules en série : la même charge traverse chaque cellule et le moteur, chaque cellule consomme sa part de dihydrogène
export function empilement(m, N = N_CELLULES, I = 6) {
  const U = N * U_CELLULE, Q = bilanMatiere(m).Qtot / N, E = Q * U;
  return { U, Q, Ah: Q / 3600, E, Wh: E / 3600, P: U * I, duree: I > 0 ? Q / I : Infinity, Ecomb: m / 1000 * E_MASSIQUE, rendement: E / (m / 1000 * E_MASSIQUE) };
}
// Débits de l'ensemble (g par heure) pour une intensité I
export const debitH2 = (I, N = N_CELLULES) => N * mH2(nH2DeCharge(I * 3600));

// ── Le vélo de l'exploration (valeurs choisies par la simulation) : vitesse constante, moteur fournissant les deux tiers de l'effort ──
export const VELO = { v: 5, masse: 100, roule: 7.8, air: 7.5, part: 2 / 3, rdt: 0.75, g: 9.8 };   // m/s ; kg avec cycliste ; N ; N
export const PENTES = { min: -2, max: 4, pas: 0.5 };
export function puissanceElec(pente) { const f = VELO.roule + VELO.air + VELO.masse * VELO.g * pente / 100; return Math.max(0, f * VELO.v * VELO.part / VELO.rdt); }
export const intensite = (pente, N) => puissanceElec(pente) / (N * U_CELLULE);

// ── Chorégraphie de la cellule : tout se déduit de ph (avancée des électrons, en unités de dessin) ──
// Un électron tous les PAS ; un H₂ (deux électrons) tous les 2 PAS ; un O₂ (quatre électrons) tous les 4 PAS : les comptes sont exacts.
export const PAS = 46;
export const TRAJET = { h2: 250, monte: 80, hplus: 150, attend: 84, eau: 230 };
export const PHI = 262;                                            // la réaction m a lieu à 4 PAS·m + PHI (les quatre H⁺ sont alors arrivés)

// ── Défis ──
const tire = t => t[Math.floor(Math.random() * t.length)];
export const TOL = 0.05;
export function tirageDefi(genre, avant) {
  let d;
  for (let i = 0; i < 30; i++) {
    if (genre === 'legende') d = { genre, miroir: Math.random() < 0.5 };
    else if (genre === 'hydrogene') { const I = tire([2, 4, 5, 8, 10, 12, 15, 20]), min = tire([10, 15, 20, 30, 40, 50]); d = { genre, I, min, vrai: nH2DeCharge(I * min * 60) }; }
    else { const m = tire([4, 6, 10, 12, 20, 24, 40, 60]); d = { genre, m, vrai: bilanMatiere(m).mH2O }; }
    if (genre === 'legende' || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return d;
}
// Erreurs classiques → message ciblé
export function piegesDefi(d) {
  if (d.genre === 'hydrogene') return [[d.vrai * 2, 'C’est la quantité d’électrons : une molécule H₂ en cède deux.'], [d.vrai * 4, 'Une molécule H₂ cède deux électrons : on divise par 2, on ne multiplie pas.'], [d.vrai / 60, 'La durée doit être en secondes : 1 min = 60 s.'], [d.vrai / 30, 'La durée doit être en secondes, et une molécule H₂ cède deux électrons.'], [d.vrai * M_H2 * F, 'C’est la charge Q, en coulombs : il reste à trouver la quantité de matière.']];
  return [[d.m, 'L’eau contient aussi l’oxygène pris à l’air : elle est plus lourde que le dihydrogène.'], [d.m * 8, 'C’est la masse de dioxygène pris à l’air : ajoutez celle du dihydrogène.'], [d.m / 2, 'C’est la quantité de matière n, en mol : il reste à calculer la masse.'], [d.m * M_H2O, 'Calculez d’abord n(H₂), avec la masse molaire de H₂ : 2,0 g/mol.'], [d.m * 4.5, 'Une mole de H₂ donne une mole de H₂O : les deux coefficients sont égaux.']];
}
