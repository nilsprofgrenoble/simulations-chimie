// Sim 479 « Accumulateur : décharge, charge et bilan de matière » (terminale STI2D, chapitre « Oxydo-réduction : piles, accumulateurs et piles à combustible »).
// Capacités (BO, annexe 3) : identifier l'oxydant et le réducteur mis en jeu dans une pile ou un accumulateur à partir de la polarité ou des couples ; exploiter les équations
// d'une réaction d'oxydo-réduction pour réaliser un bilan de matière dans le cas d'une charge puis d'une décharge d'un accumulateur. Tableau d'avancement : « ni utile, ni exigé » (absent).
// Données : élément LFP, 3,2 V en décharge, 3,6 V au plus en charge (Wikipédia, « LFP battery ») ; capacité, intensités et durées inventées, réalistes.
import { NB, nbf, sig } from './sti2dPacModele.js';
export { NB, nbf, sig };
export const F = 96500, M_LI = 6.94, M_C6 = 72.0, M_LFP = 157.8, M_FP = M_LFP - M_LI, M_LIC6 = M_C6 + M_LI;
export const U_ELEMENT = 3.2, U_MAX = 3.6, N_SERIE = 12, CAPACITE = 10;             // V ; V ; éléments en série ; Ah

// ── Équations : même écriture que dans sti1PileModele.js ──
const e = (g, d) => ({ g, d }), inverse = q => ({ g: q.d, d: q.g });
export const LFP = {
  moins: e([[1, 'LiC₆', 's']], [[1, 'C₆', 's'], [1, 'Li⁺'], [1, 'e⁻']]),
  plus: e([[1, 'FePO₄', 's'], [1, 'Li⁺'], [1, 'e⁻']], [[1, 'LiFePO₄', 's']]),
  bilan: e([[1, 'LiC₆', 's'], [1, 'FePO₄', 's']], [[1, 'C₆', 's'], [1, 'LiFePO₄', 's']]),
};
export const PLOMB = {
  moins: e([[1, 'Pb', 's'], [1, 'SO₄²⁻', 'aq']], [[1, 'PbSO₄', 's'], [2, 'e⁻']]),
  plus: e([[1, 'PbO₂', 's'], [4, 'H⁺', 'aq'], [1, 'SO₄²⁻', 'aq'], [2, 'e⁻']], [[1, 'PbSO₄', 's'], [2, 'H₂O', 'l']]),
  bilan: e([[1, 'Pb', 's'], [1, 'PbO₂', 's'], [4, 'H⁺', 'aq'], [2, 'SO₄²⁻', 'aq']], [[2, 'PbSO₄', 's'], [2, 'H₂O', 'l']]),
};
export const enCharge = eqs => ({ moins: inverse(eqs.moins), plus: inverse(eqs.plus), bilan: inverse(eqs.bilan) });
const COMPO = { 'LiC₆': { Li: 1, C: 6 }, 'C₆': { C: 6 }, 'Li⁺': { Li: 1, q: 1 }, 'e⁻': { q: -1 }, 'FePO₄': { Fe: 1, P: 1, O: 4 }, 'LiFePO₄': { Li: 1, Fe: 1, P: 1, O: 4 }, Pb: { Pb: 1 }, 'PbO₂': { Pb: 1, O: 2 }, 'PbSO₄': { Pb: 1, S: 1, O: 4 }, 'SO₄²⁻': { S: 1, O: 4, q: -2 }, 'H⁺': { H: 1, q: 1 }, 'H₂O': { H: 2, O: 1 } };
export function compte(membre) { const r = { q: 0 }; membre.forEach(([k, x]) => Object.entries(COMPO[x]).forEach(([c, n]) => { r[c] = (r[c] || 0) + k * n; })); return r; }

// ── Bilan de matière ──
export const charge = (I, dt) => I * dt;                           // C ; A, s
export const nElectrons = Q => Q / F;                              // mol
export const enCoulombs = ah => ah * 3600;
export const masseDeplacee = Q => nElectrons(Q) * M_LI;            // g de lithium
export const masseLFP = Q => nElectrons(Q) * M_LFP;                // g de LiFePO₄ formé (décharge) ou consommé (charge)
export const dureeH = (ah, I) => ah / I;                           // h

// ── Les deux accumulateurs de l'exploration ; masses pour niv entre 0 (déchargé) et 1 (chargé), réactifs supposés utilisés entièrement ──
const M_PB = 207.2, M_PBO2 = 239.2, M_PBSO4 = 303.3, M_SO4 = 96.1, ACIDE = 600;
export const ACCUS = {
  lfp: { nom: 'lithium-ion (vélo)', cap: CAPACITE, Imax: 10, Icharge: 5, depart: 6, eqs: LFP, U: U_ELEMENT, masses: niv => { const n = nElectrons(enCoulombs(CAPACITE)); return [['pôle −', n * (M_C6 + niv * M_LI)], ['pôle +', n * (M_FP + (1 - niv) * M_LI)]]; } },
  plomb: { nom: 'au plomb (voiture)', cap: 40, Imax: 40, Icharge: 10, depart: 20, eqs: PLOMB, U: 2.0, masses: niv => {
    const n = nElectrons(enCoulombs(40)) / 2, x = 1 - niv;
    return [['pôle −', n * (M_PB + x * (M_PBSO4 - M_PB))], ['électrolyte', ACIDE - x * n * (2 * M_PBSO4 - M_PB - M_PBO2)], ['pôle +', n * (M_PBO2 + x * (M_PBSO4 - M_PBO2))]];
  } },
};
export const M_SULFATE = M_SO4;
// Intensité imposée par un chargeur réglé à la tension U : rien tant que U ne dépasse pas la tension de l'élément (modèle linéaire de la simulation)
export const courantCharge = U => Math.max(0, (U - U_ELEMENT) * 12.5);

// ── Exploration : une seconde à l'écran = PAS_MIN minutes ; I > 0 : décharge, I < 0 : charge ──
export const PAS_MIN = 5, FENETRE = 6;
export const depart = () => ({ niv: 1, h: 0, t: 0, pts: [[0, 1]], pause: 0, sens: 1 });
export function avancer(s, dt, I, accu, auto) {
  const A = ACCUS[accu], i = auto ? (s.sens > 0 ? A.depart : -A.Icharge) : I, dh = dt * PAS_MIN / 60;
  const bloque = (i > 0 && s.niv <= 0) || (i < 0 && s.niv >= 1) || i === 0;
  if (auto && bloque) return s.pause > 1.5 ? { ...s, t: s.t + dt, pause: 0, sens: -s.sens } : { ...s, t: s.t + dt, pause: s.pause + dt };
  const niv = bloque ? s.niv : Math.min(1, Math.max(0, s.niv - i * dh / A.cap)), h = bloque ? s.h : s.h + dh, der = s.pts[s.pts.length - 1];
  return { ...s, niv, h, t: s.t + dt, pause: 0, pts: h - der[0] > 0.04 || ((niv === 0 || niv === 1) && der[1] !== niv) ? [...s.pts, [h, niv]].slice(-400) : s.pts };
}
export const courantReel = (s, I, accu, auto) => { const A = ACCUS[accu], i = auto ? (s.sens > 0 ? A.depart : -A.Icharge) : I; return (i > 0 && s.niv <= 0) || (i < 0 && s.niv >= 1) ? 0 : i; };

// ── Chorégraphie de l'élément : NB_LI ions, chacun avec son électron. phi = 0 : tout le lithium est dans le graphite ; phi = 1 : tout est dans le phosphate de fer. ──
// L'ion i et l'électron i partent et arrivent ensemble : les comptes sont exacts dans les deux sens (la charge rejoue la décharge à l'envers).
export const RANGS = 4, COLS = 4, NB_LI = RANGS * COLS, RECOUVRE = 6;
export const trajet = (phi, i) => Math.min(1, Math.max(0, (phi * (NB_LI - 1 + RECOUVRE) - i) / RECOUVRE));

// ── Défis ──
const tire = t => t[Math.floor(Math.random() * t.length)];
export const TOL = 0.05;
export function tirageDefi(genre, avant) {
  let d;
  for (let i = 0; i < 30; i++) {
    if (genre === 'sens') d = { genre, miroir: Math.random() < 0.5, etat: tire(['charge', 'decharge']), indice: tire(['electrons', 'ions', 'courant']) };
    else if (genre === 'masse') { const I = tire([2, 4, 5, 6, 8, 10]), min = tire([15, 20, 30, 40, 45]); d = { genre, I, min, vrai: masseLFP(charge(I, min * 60)) }; }
    else { const [cap, niv, I] = tire([[12, 25, 3], [15, 60, 3], [20, 40, 6], [20, 25, 5], [10, 20, 4], [15, 40, 3], [40, 40, 8], [16, 25, 5], [30, 60, 5], [25, 20, 4], [10, 40, 2]]); d = { genre, cap, niv, I, vrai: cap * (100 - niv) / 100 / I }; }
    if (JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return d;
}
export const reponseSens = d => ({ a: d.etat, b: d.etat === 'decharge' ? 'oxydation' : 'reduction', c: d.etat === 'decharge' ? 'plus' : 'moins' });
// Erreurs classiques → message ciblé
export function piegesDefi(d) {
  if (d.genre === 'masse') return [[d.vrai / 60, 'La durée doit être en secondes : 1 min = 60 s.'], [d.vrai / M_LFP, 'C’est la quantité de matière, en mol : multipliez par la masse molaire.'], [d.vrai * 60, 'La durée doit être en secondes : 1 min = 60 s.'], [d.vrai / 2, 'Un seul électron est échangé pour un LiFePO₄ : on ne divise pas par 2.'], [d.vrai * 2, 'Un seul électron est échangé pour un LiFePO₄ : on ne multiplie pas par 2.'], [charge(d.I, d.min * 60), 'C’est la charge Q, en coulombs : il reste deux étapes.']];
  return [[d.cap / d.I, 'La batterie n’est pas vide au départ : calculez seulement la charge qui manque.'], [d.cap * d.niv / 100 / d.I, 'C’est la charge déjà présente : il faut celle qui manque pour atteindre 100 %.'], [d.vrai * 60, 'C’est la durée en minutes : elle est demandée en heures.'], [d.cap * (100 - d.niv) / 100, 'C’est la charge à fournir, en Ah : divisez-la par l’intensité.'], [d.cap * (100 - d.niv) / 100 * d.I, 'Q = I × Δt, donc on divise Q par I.']];
}
