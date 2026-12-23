// Molécules « vivantes » de la simulation 355 (alcools) : mêmes atomes avant et après chaque réaction ou étape de mécanisme.
import { molecule } from "./molVivanteModele.js";
import { Z, L, penta, cyclo, eauCyclo } from "./typeReactionVivant.js";

const eau = (h1, h2) => molecule({ nom: 'eau', lourds: [['O', 'O', 0, 0, { h: [h1, h2], hA: [145, 35], lp: 2, lpA: [-55, -125] }]] });
const hplus = molecule({ nom: 'ion H⁺', lourds: [['Hp', 'H', 0, 0, { q: 1, qA: -45 }]] });
const hbr = molecule({ nom: 'bromure d’hydrogène', lourds: [['Br', 'Br', 0, 0, { lp: 3, lpA: [180, 90, -90] }], ['Hp', 'H', 0.95, 0]], liaisons: [['Hp', 'Br', 1]] });
const bromure = molecule({ nom: 'ion bromure', lourds: [['Br', 'Br', 0, 0, { q: -1, lp: 4, lpA: [0, 90, 180, -90], qA: -45 }]] });

// propan-2-ol → propène
const propan2ol = molecule({ nom: 'propan-2-ol', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4'], hA: [90] }), L('C3', 'C', Z(2), { h: ['H6', 'H7', 'H8'] }), ['O', 'O', 0.87, -1.25, { h: ['Ho'], hA: [-30], lp: 2 }]], liaisons: [['C1', 'C2', 1], ['C2', 'C3', 1], ['C2', 'O', 1]] });
const propene = molecule({ nom: 'propène', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4'] }), L('C3', 'C', Z(2), { h: ['H6', 'H7', 'H8'] })], liaisons: [['C1', 'C2', 2], ['C2', 'C3', 1]] });

// pentan-3-ol → pent-2-ène : le H qui part est porté par C2
const pentanol = { ...penta(1, ['Ha'], ['Hc']), nom: 'pentan-3-ol' };
const pentene = molecule({ nom: 'pent-2-ène', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H5'] }), L('C3', 'C', Z(2), { h: ['Ha'] }), L('C4', 'C', Z(3), { h: ['H6', 'H7'] }), L('C5', 'C', Z(4), { h: ['H8', 'H9', 'H10'] })], liaisons: [['C1', 'C2', 1], ['C2', 'C3', 2], ['C3', 'C4', 1], ['C4', 'C5', 1]] });

// famille du 2-méthylbutan-2-ol : carbone central Cq, un CH₃ à gauche (Ca), un en bas (Cb), un CH₂ à droite (Cc) puis CH₃ (Cd)
const croix = ({ nom, haut = [], lien = [], o = {}, a = ['a1', 'a2', 'a3'], b = ['b1', 'b2', 'b3'], c = ['Hm', 'Hn'], d = ['d1', 'd2', 'd3'], doubles = [] }) => {
  const liaisons = [['Cq', 'Ca', 1], ['Cq', 'Cb', 1], ['Cq', 'Cc', 1], ['Cc', 'Cd', 1], ...lien].map(([i, j, n]) => [i, j, doubles.includes(j) && i !== 'Cd' ? 2 : n]);
  const plat = id => doubles.includes(id);
  return molecule({ nom, lourds: [
    ['Cq', 'C', 0, 0, o], ['Ca', 'C', -1.25, 0, { h: a, hA: plat('Ca') ? [125, 235] : [180, 115, 245] }], ['Cb', 'C', 0, 1.3, { h: b, hA: plat('Cb') ? [35, 145] : [90, 25, 155] }],
    ['Cc', 'C', 1.25, 0, { h: c, hA: c.length === 1 ? [90] : [70, 125] }], ['Cd', 'C', 2.15, -0.6, { h: d }], ...haut], liaisons });
};
const OH = ['O', 'O', 0, -1.2, { h: ['Ho'], hA: [-25], lp: 2 }];
const mbuoh = croix({ nom: '2-méthylbutan-2-ol', haut: [OH], lien: [['Cq', 'O', 1]] });
const oxonium = croix({ nom: 'alcool protoné', haut: [['O', 'O', 0, -1.2, { h: ['Ho', 'Hp'], hA: [-25, 205], lp: 1, lpA: [-90], q: 1, qA: -60 }]], lien: [['Cq', 'O', 1]] });
const cation = croix({ nom: 'carbocation', o: { q: 1, qA: -90 } });
const but2 = croix({ nom: '2-méthylbut-2-ène', c: ['Hn'], doubles: ['Cc'] });
const but1 = croix({ nom: '2-méthylbut-1-ène', a: ['a1', 'a2'], doubles: ['Ca'] });
const bromo = croix({ nom: '2-bromo-2-méthylbutane', haut: [['Br', 'Br', 0, -1.3, { lp: 3 }]], lien: [['Cq', 'Br', 1]] });

const vue = m => ({ reactifs: [m], produits: [m] });
export const SCENES = {
  g1: { reactifs: [propan2ol], produits: [propene, eau('Ho', 'H2')], cat: 'H⁺, chauffage' },
  g2: { reactifs: [pentanol], produits: [pentene, eau('Hc', 'H4')], cat: 'H⁺, chauffage' },
  g3: { reactifs: [cyclo(true)], produits: [cyclo(false), eauCyclo], cat: 'H⁺, chauffage' },
  g4: { reactifs: [mbuoh], produits: [but2, eau('Ho', 'Hm')], cat: 'H⁺, chauffage' },
  g5: { reactifs: [mbuoh], produits: [but1, eau('Ho', 'a3')], cat: 'H⁺, chauffage' },
  g6: { reactifs: [hbr, mbuoh], produits: [bromo, eau('Ho', 'Hp')] },
  d1: { reactifs: [hplus, mbuoh], produits: [oxonium], mobile: 0, attaquant: 'Hp', cible: 'O', approche: [-1.35, 0], fleches: [{ de: { lp: 'O' }, a: { at: 'Hp' }, dc: 0.8 }],
    ok: 'Un doublet de l’oxygène capte H⁺ : l’alcool est protoné.', nonDefaut: 'H⁺ est capté par un atome qui porte un doublet non liant.', non: { C: 'Un carbone n’a pas de doublet non liant à offrir à H⁺.', H: 'H⁺ est repoussé des H déjà appauvris : cherchez un doublet non liant.' } },
  d2: { reactifs: [oxonium], produits: [cation, eau('Ho', 'Hp')], fleches: [{ de: { l: ['Cq', 'O'] }, a: { at: 'O' }, dc: -0.8 }] },
  d3: { reactifs: [cation], produits: [but2, { ...hplusDe('Hm') }], fleches: [{ de: { l: ['Cc', 'Hm'] }, a: { l: ['Cq', 'Cc'] }, dc: 0.8 }] },
  s1: { reactifs: [hbr, mbuoh], produits: [oxonium, bromure], mobile: 0, attaquant: 'Hp', cible: 'O', approche: [-1.35, 0], fleches: [{ de: { lp: 'O' }, a: { at: 'Hp' }, dc: 0.8 }, { de: { l: ['Hp', 'Br'] }, a: { at: 'Br' }, dc: 0.6 }],
    ok: 'HBr cède H⁺ à l’oxygène : il reste l’ion Br⁻.', nonDefaut: 'Le H de HBr est cédé à un atome qui porte un doublet non liant.' },
  s3: { reactifs: [bromure, cation], produits: [bromo], mobile: 0, attaquant: 'Br', cible: 'Cq', approche: [0, -1.55], fleches: [{ de: { lp: 'Br' }, a: { at: 'Cq' }, dc: -1.2 }],
    ok: 'Br⁻ (nucléophile) se lie au carbone chargé + (site électrophile).', nonDefaut: 'Br⁻, chargé −, vise le carbone chargé +.' },
  v_propan2ol: vue(propan2ol), v_pentanol: vue(pentanol), v_cyclohexanol: vue(cyclo(true)), v_mbuoh: vue(mbuoh),
};
function hplusDe(id) { return molecule({ nom: 'ion H⁺', lourds: [[id, 'H', 0, 0, { q: 1, qA: -45 }]] }); }
