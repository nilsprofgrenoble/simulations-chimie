// ====================================================
//  Modèle de la simulation 305 : « Piles : polarité, équation de fonctionnement et durée » (TSTL, PCM).
//  Réutilise pileModele.js (sim 132, TG) sans le modifier. Programme TSTL : ni loi de Nernst ni potentiel standard ; la polarité se lit au voltmètre.
//  Unités : mol, C, A, s. p : usure de la pile, de 0 (neuve) à 1 (le réactif limitant est épuisé).
// ====================================================
import { F, METAUX, etat, poles, equation } from './pileModele.js';
export { F, METAUX, poles, equation };

export const ORDRE = ['zn', 'fe', 'cu', 'ag'];
export const LE = { zn: 'le zinc', fe: 'le fer', cu: 'le cuivre', ag: 'l’argent' }, DE = { zn: 'de zinc', fe: 'de fer', cu: 'de cuivre', ag: 'd’argent' };

// Équations sous la forme { g: [[coefficient, espèce, état]…], d: […] }
export const oxydation = id => ({ g: [[1, METAUX[id].m, 's']], d: [[1, METAUX[id].ion, 'aq'], [METAUX[id].z, 'e⁻']] });
export const reduction = id => ({ g: [[1, METAUX[id].ion, 'aq'], [METAUX[id].z, 'e⁻']], d: [[1, METAUX[id].m, 's']] });
export const bilan = (moins, plus) => { const { a, c } = equation(moins, plus), A = METAUX[moins], C = METAUX[plus]; return { g: [[a, A.m, 's'], [c, C.ion, 'aq']], d: [[a, A.ion, 'aq'], [c, C.m, 's']] }; };
export const texteEq = (e, etats = false) => { const c = l => l.map(([k, x, s]) => `${k > 1 ? `${k} ` : ''}${x}${etats && s ? `(${s})` : ''}`).join(' + '); return `${c(e.g)} → ${c(e.d)}`; };

// Tension à vide (V, au centième), solutions à 0,10 mol/L ; lue avec la borne V à gauche ('g') ou à droite ('d')
export const tensionVide = (a, b) => (a === b ? 0 : Math.round(etat({ id: a, c: 0.1, V: 100, m: 2 }, { id: b, c: 0.1, V: 100, m: 2 }, 0).U * 100) / 100);
export const tensionLue = (g, d, borneV) => { if (g === d) return 0; const { plus } = poles(g, d); return tensionVide(g, d) * ((borneV === 'g' ? g : d) === plus ? 1 : -1); };

// Autonomie : nIon (mol d'ions du côté +), nMet (mol de métal du côté −), i (A)
export function autonomie(moins, plus, nIon, nMet, i) {
  const neIon = METAUX[plus].z * nIon, neMet = METAUX[moins].z * nMet, ne = Math.min(neIon, neMet), Q = ne * F;
  return { neIon, neMet, ne, Q, dt: Q / i, limitant: Math.abs(neIon - neMet) < 1e-9 ? 'deux' : neIon < neMet ? 'ion' : 'metal' };
}
export const reste = (a, moins, plus, nIon, nMet, p) => ({ nIon: Math.max(0, nIon - p * a.ne / METAUX[plus].z), nMet: Math.max(0, nMet - p * a.ne / METAUX[moins].z) });

// Exemple du parcours 2 : 50 mL de sulfate de cuivre à 0,10 mol/L, lame de zinc de 2,0 g, 5,0 mA
export const EX = { nIon: 0.0050, nMet: 0.031, i: 0.0050 };
// Pile du commerce (type AA alcaline, ordre de grandeur courant) : capacité en mAh, courant de la lampe en mA
export const AA = { cap: 2800, i: 280 };

// ---------------- défis ----------------
const tire = t => t[Math.floor(Math.random() * t.length)];
export function defiPolarite() {
  const a = tire(ORDRE), b = tire(ORDRE.filter(x => x !== a)), borneV = tire(['g', 'd']), { plus, moins } = poles(a, b);
  return { g: a, d: b, borneV, lu: tensionLue(a, b, borneV), plus, moins, cotePlus: plus === a ? 'g' : 'd', coteMoins: plus === a ? 'd' : 'g' };
}
export function defiAutonomie() {
  for (;;) {
    const a = tire(ORDRE), b = tire(ORDRE.filter(x => x !== a)), { plus, moins } = poles(a, b);
    const nIon = tire([0.0020, 0.0050, 0.010, 0.020]), nMet = tire([0.0020, 0.0050, 0.010, 0.020, 0.030]), i = tire([0.0020, 0.0050, 0.010]);
    const r = autonomie(moins, plus, nIon, nMet, i);
    if (Math.max(r.neIon, r.neMet) / r.ne < 1.5) continue;           // réactif limitant net
    return { plus, moins, nIon, nMet, i, ...r };
  }
}
