// Modèle de la simulation 356 « Hydrogène labile et acidité » (1re STL, SPCL, Chimie et développement durable : réactions de synthèse).
// Capacités : identifier l’atome d’hydrogène labile dans les alcools et les acides carboxyliques ; comparer leurs acidités par la stabilisation des bases conjuguées par mésomérie ;
// représenter par des flèches courbes le mécanisme de la réaction d’un acide carboxylique avec HO⁻ ou un ion alcoolate. Moteur de dessin de la simulation 354 (prop modele de la scène).
import { MOLS as M355, fr, M_AT } from './alcoolsModele.js';
export { fr, M_AT };
const R3 = 0.87;
// Les molécules de cette simulation ont leur H labile dessiné (atome H explicite sur O)
const OH = (x, y, o = {}) => ['O', x, y, { lab: 'O', lp: 2, ...o }];
export const MOLS = {
  ...M355,
  ethanolH: { nom: 'éthanol', sd: 'CH₃CH₂OH', pka: 16, f: { C: 2, H: 6, O: 1 }, q: 0, atoms: [['C', 0, 0.5], ['C', R3, 0], OH(2 * R3, 0.5), ['H', 2 * R3 + 0.87, 1]], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1]] },
  ethanolate: { nom: 'ion éthanolate', sd: 'CH₃CH₂O⁻', f: { C: 2, H: 5, O: 1 }, q: -1, atoms: [['C', 0, 0.5], ['C', R3, 0], OH(2 * R3, 0.5, { lp: 3, q: -1 })], bonds: [[0, 1, 1], [1, 2, 1]] },
  propanolH: { nom: 'propan-2-ol', sd: 'CH₃CH(OH)CH₃', pka: 17, f: { C: 3, H: 8, O: 1 }, q: 0, atoms: [['C', 0, 0.5], ['C', R3, 0], ['C', 2 * R3, 0.5], OH(R3, -1), ['H', R3 + 0.87, -1.5]], bonds: [[0, 1, 1], [1, 2, 1], [1, 3, 1], [3, 4, 1]] },
  propac: { nom: 'acide propanoïque', sd: 'CH₃CH₂COOH', pka: 4.9, f: { C: 3, H: 6, O: 2 }, q: 0, atoms: [['C', -R3, 0], ['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 2 }], OH(R3, -1), ['H', R3 + 0.87, -1.5]], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1]] },
  ethac: { nom: 'acide éthanoïque', sd: 'CH₃COOH', pka: 4.8, f: { C: 2, H: 4, O: 2 }, q: 0, atoms: [['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 2 }], OH(R3, -1), ['H', R3 + 0.87, -1.5]], bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1]] },
  propA: { nom: 'ion propanoate', sd: 'CH₃CH₂COO⁻', f: { C: 3, H: 5, O: 2 }, q: -1, atoms: [['C', -R3, 0], ['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 2 }], OH(R3, -1, { lp: 3, q: -1 })], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 2], [2, 4, 1]] },
  propB: { nom: 'ion propanoate (autre forme)', sd: 'CH₃CH₂COO⁻', f: { C: 3, H: 5, O: 2 }, q: -1, atoms: [['C', -R3, 0], ['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 3, q: -1 }], OH(R3, -1)], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [2, 4, 2]] },
};
// fleches : de / a = [molécule, atome, dx, dy, (atome2 : milieu de la liaison)]
export const REACTIONS = {
  // bilans
  b1: { type: 'acbase', reactifs: ['propac', 'ho'], cassees: { propac: [4] }, produits: ['propA', 'h2o'], titre: 'Acide propanoïque + ion hydroxyde', bilan: 'HO⁻ capte le H labile du groupe –COOH : on obtient l’ion propanoate et l’eau.',
    fleches: [{ de: ['ho', 0, 0, -16], a: ['propac', 5, 10, -3], dc: 40 }, { de: ['propac', 4, 0, -9, 5], a: ['propac', 4, 12, 9], dc: 26 }] },
  b2: { type: 'acbase', reactifs: ['propac', 'ethanolate'], cassees: { propac: [4] }, produits: ['propA', 'ethanolH'], titre: 'Acide propanoïque + ion éthanolate', bilan: 'L’ion éthanolate capte le H labile : on obtient l’ion propanoate et l’éthanol.',
    fleches: [{ de: ['ethanolate', 2, 0, -16], a: ['propac', 5, 10, -3], dc: 40 }, { de: ['propac', 4, 0, -9, 5], a: ['propac', 4, 12, 9], dc: 26 }] },
  // perte de H⁺ : base conjuguée
  dis1: { type: 'dis', reactifs: ['ethanolH'], cassees: { ethanolH: [2] }, produits: ['ethanolate', 'hplus'], titre: 'Un alcool cède H⁺', bilan: 'L’éthanol cède son H labile : il reste l’ion éthanolate, sa base conjuguée.' },
  dis2: { type: 'dis', reactifs: ['propac'], cassees: { propac: [4] }, produits: ['propA', 'hplus'], titre: 'Un acide carboxylique cède H⁺', bilan: 'L’acide propanoïque cède son H labile : il reste l’ion propanoate, sa base conjuguée.' },
  // mésomérie
  m1: { type: 'meso', reactifs: ['propA'], produits: ['propB'], double: true, titre: 'Deux formes mésomères', bilan: 'Le doublet de O⁻ forme une liaison C=O pendant que l’autre liaison C=O devient un doublet sur l’autre O : deux formes, une même espèce.',
    fleches: [{ de: ['propA', 4, -13, -4], a: ['propA', 2, -7, 3, 4], dc: 22 }, { de: ['propA', 2, 3, 5, 3], a: ['propA', 3, 12, 12], dc: -24 }] },
  // vues d’une espèce seule ou de deux espèces à comparer
  v_ethanol: { type: 'vue', reactifs: ['ethanolH'], cassees: { ethanolH: [2] }, produits: [] },
  v_propac: { type: 'vue', reactifs: ['propac'], cassees: { propac: [4] }, produits: [] },
  v_ethac: { type: 'vue', reactifs: ['ethac'], cassees: { ethac: [3] }, produits: [] },
  v_propanol: { type: 'vue', reactifs: ['propanolH'], cassees: { propanolH: [3] }, produits: [] },
  v_ethanolate: { type: 'vue', reactifs: ['ethanolate'], produits: [] },
  v_propA: { type: 'vue', reactifs: ['propA'], produits: [] },
  c4: { type: 'vue', reactifs: ['ethanolate', 'propA'], produits: [], sep: 'ou' },
  c1: { type: 'vue', reactifs: ['ethanolH', 'propac'], produits: [], sep: 'ou' },
  c2: { type: 'vue', reactifs: ['propanolH', 'ethac'], produits: [], sep: 'ou' },
  c3: { type: 'vue', reactifs: ['ethanolH', 'ethac'], produits: [], sep: 'ou' },
};
for (const c of ['c1', 'c2', 'c3']) REACTIONS[c + 'r'] = { ...REACTIONS[c], reactifs: [...REACTIONS[c].reactifs].reverse() };
export const IDR = Object.keys(REACTIONS).filter(r => ['acbase', 'dis', 'meso'].includes(REACTIONS[r].type));
export const equation = r => `${REACTIONS[r].reactifs.map(k => MOLS[k].sd).join(' + ')} → ${REACTIONS[r].produits.map(k => MOLS[k].sd).join(' + ')}`;
const bilanAtomes = ks => { const t = {}; let q = 0; ks.forEach(k => { for (const [e, n] of Object.entries(MOLS[k].f)) t[e] = (t[e] || 0) + n; q += MOLS[k].q; }); return { t, q }; };
export const equilibre = r => { const a = bilanAtomes(REACTIONS[r].reactifs), b = bilanAtomes(REACTIONS[r].produits); return a.q === b.q && Object.keys({ ...a.t, ...b.t }).every(e => (a.t[e] || 0) === (b.t[e] || 0)); };
export const masseM = k => Object.entries(MOLS[k].f).reduce((s, [e, n]) => s + n * M_AT[e], 0);
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => [...t].sort(() => Math.random() - 0.5);
// défi « H labile » : une molécule, le H labile est celui du groupe O–H
export const LABILE = { ethanolH: ['v_ethanol', 'l’éthanol CH₃CH₂OH', 'CH₃', 'CH₂'], propanolH: ['v_propanol', 'le propan-2-ol CH₃CH(OH)CH₃', 'CH₃', 'CH'], propac: ['v_propac', 'l’acide propanoïque CH₃CH₂COOH', 'CH₃', 'CH₂'], ethac: ['v_ethac', 'l’acide éthanoïque CH₃COOH', 'CH₃', 'CH₃'] };
export const tirageLabile = () => { const k = tire(Object.keys(LABILE)); const [, , a, b] = LABILE[k]; const opts = [...new Set([`l’atome H du groupe O–H`, `un atome H du groupe ${a}`, b === a ? 'les trois atomes H du groupe CH₃' : `un atome H du groupe ${b}`, 'tous les atomes H de la molécule'])]; return { k, opts: melange(opts), bonne: 'l’atome H du groupe O–H' }; };
export const diagLabile = (d, rep) => rep === d.bonne ? { ok: true, msg: 'Correct : le H du groupe O–H est lié à l’oxygène, très électronégatif : la liaison est polarisée et H peut être cédé sous forme H⁺.' }
  : { ok: false, msg: 'Un H lié à un carbone n’est pas labile : la liaison C–H est très peu polarisée. Le H labile est celui qui est lié à l’oxygène.' };
// défi « acidité » : lequel est le plus acide, et pourquoi
export const PAIRES = { c1: { fort: 'propac', faible: 'ethanolH' }, c2: { fort: 'ethac', faible: 'propanolH' }, c3: { fort: 'ethac', faible: 'ethanolH' } };
export const RAISONS = ['sa base conjuguée est stabilisée par mésomérie', 'sa molécule contient plus d’atomes de carbone', 'sa masse molaire est plus grande', 'son atome d’oxygène est plus électronégatif'];
export const tirageAcidite = () => { const p = tire(Object.keys(PAIRES)); return { p, inverse: Math.random() < 0.5, raisons: melange(RAISONS) }; };
export const nomAcide = k => MOLS[k].nom;
export const diagAcidite = (d, rep) => { const P = PAIRES[d.p], bonne = nomAcide(P.fort), okA = rep.acide === bonne, okR = rep.raison === RAISONS[0];
  const ok = okA && okR;
  return { ok, msg: ok ? `Correct : ${bonne} est le plus acide : l’ion carboxylate est stabilisé par mésomérie (charge répartie sur deux O), alors que la charge de l’alcoolate reste sur un seul O.`
    : !okA ? `Le plus acide est ${bonne} : un acide carboxylique (pKa voisin de 5) est bien plus acide qu’un alcool (pKa voisin de 16).` : 'La raison est la stabilisation de la base conjuguée : l’ion carboxylate a deux formes mésomères, l’alcoolate une seule.' }; };
