// Molécules « vivantes » de la simulation 356 (hydrogène labile et acidité).
import { molecule } from "./molVivanteModele.js";
import { Z, L, chaine, hoG } from "./typeReactionVivant.js";

const hplus = molecule({ nom: 'ion H⁺', lourds: [['Ha', 'H', 0, 0, { q: 1, qA: -45 }]] });
const eau = molecule({ nom: 'eau', lourds: [['Ob', 'O', 0, 0, { h: ['Hb', 'Ha'], hA: [145, 35], lp: 2, lpA: [-55, -125] }]] });

// éthanol / éthanolate, O à droite
const ethanol = ionise => molecule({ nom: ionise ? 'ion éthanolate' : 'éthanol', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4', 'H5'] }),
  L('O', 'O', Z(2), ionise ? { lp: 3, q: -1 } : { h: ['Ha'], hA: [-30], lp: 2 })], liaisons: chaine(['C1', 'C2', 'O']) });
// propan-2-ol, O en haut
const propan2ol = ionise => molecule({ nom: ionise ? 'ion propan-2-olate' : 'propan-2-ol', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4'], hA: [90] }), L('C3', 'C', Z(2), { h: ['H6', 'H7', 'H8'] }),
  ['O', 'O', 0.87, -1.25, ionise ? { lp: 3, q: -1 } : { h: ['Ha'], hA: [-30], lp: 2 }]], liaisons: [['C1', 'C2', 1], ['C2', 'C3', 1], ['C2', 'O', 1]] });
// acides carboxyliques : C=O en haut à droite, O–H en bas à droite, H tourné vers la droite
const carbox = (n, forme) => {
  const propa = n === 3;
  const lourds = [...(propa ? [['C0', 'C', -1, 0, { h: ['K1', 'K2', 'K3'] }]] : []), ['C1', 'C', 0, 0, { h: propa ? ['H1', 'H2'] : ['H1', 'H2', 'H3'], hA: propa ? [-90, 90] : undefined }], ['C2', 'C', 1, 0, {}],
    ['Od', 'O', 1.5, -0.87, forme === 'B' ? { lp: 3, q: -1 } : { lp: 2 }],
    ['Os', 'O', 1.5, 0.87, forme === 'A' ? { lp: 3, q: -1 } : forme === 'B' ? { lp: 2 } : { h: ['Ha'], hA: [0], lp: 2 }]];
  const nom = `${forme ? 'ion ' : 'acide '}${propa ? (forme ? 'propanoate' : 'propanoïque') : forme ? 'éthanoate' : 'éthanoïque'}`;
  return molecule({ nom, lourds, liaisons: [...(propa ? [['C0', 'C1', 1]] : []), ['C1', 'C2', 1], ['C2', 'Od', forme === 'B' ? 1 : 2], ['C2', 'Os', forme === 'B' ? 2 : 1]] });
};
// éthanolate présenté O à gauche (il vient de la droite chercher le H de l’acide) ; son groupe éthyle est dessiné d’un bloc, il ne change pas
const ethanolateG = protone => molecule({ nom: protone ? 'éthanol' : 'ion éthanolate', lourds: [['Oe', 'O', 0, 0, protone ? { h: ['Ha'], hA: [180], lp: 2, lpA: [-90, 90] } : { lp: 3, q: -1, lpA: [180, -90, 90], qA: -45 }],
  ['Et', 'R', 1.15, 0, { lab: 'C₂H₅' }]], liaisons: [['Oe', 'Et', 1]] });

const perte = (mol, ion) => ({ reactifs: [mol], produits: [ion, hplus] });
const paire = (a, b) => ({ reactifs: [a, b], produits: [a, b], sep: 'ou' });
const nonH = { R: 'La base capte un H⁺ de l’acide, pas sur un groupe carboné.', H: 'Cet H est lié à un carbone : la liaison C–H est très peu polarisée, il ne part pas.', C: 'La base capte un H⁺ : visez un atome H, pas un carbone.', O: 'Visez l’atome H qui peut partir, pas l’oxygène lui-même.' };
// ethanol et propanol de la paire « comparer » : identifiants distincts de ceux de l’acide placé à côté
const renommer = (m, s) => ({ ...m, atomes: Object.fromEntries(Object.values(m.atomes).map(a => [a.id + s, { ...a, id: a.id + s }])), liens: m.liens.map(([i, j, o]) => [i + s, j + s, o]) });

export const SCENES = {
  b1: { reactifs: [carbox(3), hoG], produits: [carbox(3, 'A'), eau], mobile: 1, attaquant: 'Ob', cible: 'Ha', approche: [1.45, 0],
    fleches: [{ de: { lp: 'Ob' }, a: { at: 'Ha' }, dc: 0.8 }, { de: { l: ['Os', 'Ha'] }, a: { at: 'Os' }, dc: 1.1 }],
    ok: 'HO⁻ capte le H labile du groupe –COOH : on obtient l’ion propanoate et l’eau.', nonDefaut: 'La base capte un ion H⁺ : visez le H qui peut partir.', non: nonH },
  b2: { reactifs: [carbox(3), ethanolateG(false)], produits: [carbox(3, 'A'), ethanolateG(true)], mobile: 1, attaquant: 'Oe', cible: 'Ha', approche: [1.45, 0],
    fleches: [{ de: { lp: 'Oe' }, a: { at: 'Ha' }, dc: 0.8 }, { de: { l: ['Os', 'Ha'] }, a: { at: 'Os' }, dc: 1.1 }],
    ok: 'L’ion éthanolate capte le H labile : on obtient l’ion propanoate et l’éthanol.', nonDefaut: 'La base capte un ion H⁺ : visez le H qui peut partir.', non: nonH },
  dis1: perte(ethanol(false), ethanol(true)),
  dis2: perte(carbox(3), carbox(3, 'A')),
  m1: { reactifs: [carbox(3, 'A')], produits: [carbox(3, 'B')], etapes: ['Première forme', 'Les doublets se déplacent', 'Seconde forme'], fleches: [{ de: { lp: 'Os' }, a: { l: ['C2', 'Os'] }, dc: -1.1 }, { de: { l: ['C2', 'Od'] }, a: { at: 'Od' }, dc: -1.1 }] },
  v_ethanol: perte(ethanol(false), ethanol(true)),
  v_propanol: perte(propan2ol(false), propan2ol(true)),
  v_propac: perte(carbox(3), carbox(3, 'A')),
  v_ethac: perte(carbox(2), carbox(2, 'A')),
  c1: paire(renommer(ethanol(false), 'x'), carbox(3)),
  c2: paire(renommer(propan2ol(false), 'x'), carbox(2)),
  c3: paire(renommer(ethanol(false), 'x'), carbox(2)),
  c4: paire(renommer(ethanol(true), 'x'), carbox(3, 'A')),
};
for (const c of ['c1', 'c2', 'c3']) SCENES[c + 'r'] = paire(SCENES[c].reactifs[1], SCENES[c].reactifs[0]);
