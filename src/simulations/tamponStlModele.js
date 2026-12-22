// ====================================================
//  MODÈLE « LA SOLUTION TAMPON » (sim 149, TSTL SPCL) — 100 mL de solution à 25 °C, quantités en mmol
//  pH exact (conservation de la charge, acidesBasesModele.js) ; ajout supposé sans changement de volume.
//  ajout > 0 : soude (HO⁻) ; ajout < 0 : acide chlorhydrique (H₃O⁺).
// ====================================================
import * as M from './acidesBasesModele.js';

export const V = 0.1;                                                   // L
export const COUPLES = {
  etha: { nom: 'acide éthanoïque / ion éthanoate', AH: 'CH₃COOH', A: 'CH₃COO⁻', pKa: 4.8 },
  phos: { nom: 'ion dihydrogénophosphate / hydrogénophosphate', AH: 'H₂PO₄⁻', A: 'HPO₄²⁻', pKa: 7.2 },
  ammo: { nom: 'ion ammonium / ammoniac', AH: 'NH₄⁺', A: 'NH₃', pKa: 9.2 },
};
export const lirePh = ph => Math.round(ph * 100) / 100;
export const phTampon = ({ nAH, nA, pKa, ajout = 0 }) => M.pHTampon({ nAH: nAH / 1000, nA: nA / 1000, V, pKa, nAjout: ajout / 1000 });
export const phEau = ajout => M.pH({ cb: Math.max(0, ajout) / 1000 / V, ca: Math.max(0, -ajout) / 1000 / V });
// Quantités après la réaction, supposée totale, avec H₃O⁺ (ajout < 0) ou HO⁻ (ajout > 0) ; exces : ce qui n'a pas pu réagir
export function reserves({ nAH, nA, ajout = 0 }) {
  const x = ajout < 0 ? -Math.min(-ajout, nA) : Math.min(ajout, nAH);
  return { nAH: nAH - x, nA: nA + x, exces: Math.abs(ajout - x) };
}
export const phHenderson = (pKa, nA, nAH) => pKa + Math.log10(nA / nAH);
// Mélange de deux solutions de même concentration (0,10 mol/L) : vB mL de base conjuguée complétés à 100 mL par l'acide
export const melange = (vB, pKa) => ({ nAH: (100 - vB) * 0.1, nA: vB * 0.1, pKa });
export const phMelange = (vB, pKa) => phTampon(melange(vB, pKa));

// ---------- défis ----------
const tire = (l, alea) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))];
export function nouveauDefiTampon(type, alea = Math.random) {
  const couple = tire(Object.keys(COUPLES), alea), pKa = COUPLES[couple].pKa;
  if (type === 'tampon') return { couple, pKa, cible: Math.round((pKa + tire([-0.6, -0.5, -0.4, -0.3, 0.3, 0.4, 0.5, 0.6], alea)) * 10) / 10 };
  const n = tire([8, 10, 12], alea), x = tire([2, 3, 4], alea);
  return { couple, pKa, nAH: n, nA: n, ajout: alea() < 0.5 ? -x : x };
}
export const reponseDefiAjout = d => { const r = reserves(d); return phHenderson(d.pKa, r.nA, r.nAH); };
export const TOL_PREPA = 0.05;                                          // écart admis sur le pH affiché du tampon préparé
