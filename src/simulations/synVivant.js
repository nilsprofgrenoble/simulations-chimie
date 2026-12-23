// Molécules « vivantes » de « Syn ou anti ? » (BTS) : dihydroxylation par OsO₄ et hydrogénation sur palladium (additions syn).
// L’addition de Br₂ (anti) reprend les scènes de brVivant.js.
import { molecule, ranger } from "./molVivanteModele.js";
import { organique } from "./brVivant.js";

const D = 1.5;
// zone de dépôt du réactif : au-dessus ou au-dessous de la double liaison
function viserFace(reactifs, nom) {
  const x0 = ranger(reactifs).pos.C2.x;
  return (x, y) => (x < x0 - 1.3 || x > x0 + D + 1.3 || Math.abs(y) > 3.4 ? { msg: `Amenez ${nom} au-dessus ou au-dessous de la double liaison C=C.` }
    : Math.abs(y) < 0.45 ? { msg: `${nom} n’arrive pas dans le plan de l’alcène : la liaison π se trouve au-dessus et au-dessous de ce plan.` }
      : { id: 'C2', face: y < 0 ? 'dessus' : 'dessous' });
}

// OsO₄ : Oa et Ob iront sur C2 et C3 ; Oc et Od restent doublement liés à Os
const oxygene = (id, x, y, a) => [id, 'O', x, y, { lp: 2, lpA: a }];
function oso4(s) {
  return molecule({ nom: 'OsO₄', cy: 0, lourds: [['Os', 'Os', 0, 0], oxygene('Oa', -0.75, 0.6 * s, [150, 90 * s]), oxygene('Ob', 0.75, 0.6 * s, [30, 90 * s]), oxygene('Oc', -0.75, -0.65 * s, [210, -90 * s]), oxygene('Od', 0.75, -0.65 * s, [-30, -90 * s])],
    liaisons: [['Os', 'Oa', 2], ['Os', 'Ob', 2], ['Os', 'Oc', 2], ['Os', 'Od', 2]] });
}
const eau = (n, x) => molecule({ nom: 'eau', cy: 0, lourds: [[`Ow${n}`, 'O', 0, 0, { h: [`Ha${n}`, `Hb${n}`], hA: [x, x + 105], lp: 2, lpA: [x + 180, x + 270] }]] });

export function scenesOs(alc, face) {
  const s = face === 'dessus' ? 1 : -1, cadre = [-3.05, 3.05];
  const alcene = organique(alc, 'alcène', { double: true }), reac = oso4(s);
  const ester = organique(alc, 'ester osmique cyclique', { bas: [s, s], plus: (L, B) => {
    L.push(oxygene('Oa', 0, -1.25 * s, [180, 0]), oxygene('Ob', D, -1.25 * s, [180, 0]), ['Os', 'Os', D / 2, -2 * s], oxygene('Oc', 0, -2.65 * s, [180, -90 * s]), oxygene('Od', D, -2.65 * s, [0, -90 * s]));
    B.push(['C2', 'Oa', 1], ['C3', 'Ob', 1], ['Os', 'Oa', 1], ['Os', 'Ob', 1], ['Os', 'Oc', 2], ['Os', 'Od', 2]);
  } });
  const diol = organique(alc, 'diol', { bas: [s, s], plus: (L, B) => {
    L.push(oxygene('Oa', 0, -1.25 * s, [180, -30 * s]), oxygene('Ob', D, -1.25 * s, [0, 210 * s]), ['Ha1', 'H', -0.3, -1.95 * s], ['Ha2', 'H', D + 0.3, -1.95 * s]);
    B.push(['C2', 'Oa', 1], ['C3', 'Ob', 1], ['Oa', 'Ha1', 1], ['Ob', 'Ha2', 1]);
  } });
  // Os(=O)₂(OH)₂ : chaque OH vient d’une molécule d’eau qui a cédé un H au diol
  const osmique = molecule({ nom: 'acide osmique', cy: 0, lourds: [['Os', 'Os', 0, 0], oxygene('Oc', 0, -0.95, [180, 0]), oxygene('Od', 0, 0.95, [180, 0]),
    ['Ow1', 'O', -1.05, 0, { h: ['Hb1'], hA: [180], lp: 2, lpA: [-90, 90] }], ['Ow2', 'O', 1.05, 0, { h: ['Hb2'], hA: [0], lp: 2, lpA: [-90, 90] }]],
    liaisons: [['Os', 'Oc', 2], ['Os', 'Od', 2], ['Os', 'Ow1', 1], ['Os', 'Ow2', 1]] });
  const e1 = { reactifs: [alcene, reac], produits: [ester], mobile: 1, attaquant: 'Os', cible: 'C2', approche: [D / 2, -2.05 * s], cadre,
    contactPos: { Os: [D / 2, -2.05 * s], Oa: [0, -1.4 * s], Ob: [D, -1.4 * s], Oc: [0, -2.65 * s], Od: [D, -2.65 * s] },
    fleches: [{ de: { l: ['C2', 'C3'] }, a: { at: 'Oa' }, dc: -1.3 * s, souple: true }, { de: { l: ['Os', 'Ob'] }, a: { at: 'C3' }, dc: -1.1 * s, souple: true }, { de: { l: ['Os', 'Oa'] }, a: { at: 'Os' }, dc: -0.5 * s }],
    etapes: ['Étape 1 : OsO₄ face à la double liaison', 'Deux liaisons C–O en même temps', 'Ester osmique : les deux O du même côté'] };
  e1.viser = viserFace(e1.reactifs, 'OsO₄');
  const e2 = { reactifs: [ester, eau(1, 180), eau(2, 0)], produits: [diol, osmique], cadre, formeTard: true, etapes: ['Étape 2 : hydrolyse par l’eau', 'Les liaisons Os–O se rompent', 'Diol : les deux OH du même côté'] };
  return [e1, e2];
}

export function scenesH2(alc, face) {
  const s = face === 'dessus' ? 1 : -1;
  const alcene = organique(alc, 'alcène', { double: true });
  const h2 = molecule({ nom: 'H₂ sur Pd', cy: 0, lourds: [['Ha', 'H', 0, 0], ['Hb', 'H', 0.9, 0]], liaisons: [['Ha', 'Hb', 1]] });
  const alcane = organique(alc, 'alcane', { bas: [s, s], plus: (L, B) => { L.push(['Ha', 'H', 0, -1.1 * s], ['Hb', 'H', D, -1.1 * s]); B.push(['C2', 'Ha', 1], ['C3', 'Hb', 1]); } });
  const e1 = { reactifs: [alcene, h2], produits: [alcane], mobile: 1, attaquant: 'Ha', cible: 'C2', approche: [0, -1.45 * s], cadre: [-2.55, 2.55], surface: -2.15 * s,
    contactPos: { Ha: [0, -1.45 * s], Hb: [D, -1.45 * s] }, etapes: ['H₂ adsorbé sur le métal', 'Les deux H passent sur la même face', 'Les deux H du même côté'] };
  e1.viser = viserFace(e1.reactifs, 'H₂');
  return [e1];
}
