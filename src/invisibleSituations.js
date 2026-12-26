// Situations de « Dessine l'invisible » : partagées par la simulation et par les questions en direct (directModele.js).
import * as M from './simulations/conductimetrieModele.js';

const ion = id => ({ f: M.IONS[id].f, q: M.IONS[id].z, couleur: M.IONS[id].couleur });
export const INVISIBLE_CONDUCTIMETRIE = {
  especes: { H3O: ion('H3O'), Cl: ion('Cl'), Na: ion('Na'), HO: ion('HO') },
  depart: { H3O: 4, Cl: 4 }, goutte: { Na: 1, HO: 1 }, reactifs: { H3O: 1, HO: 1 }, eau: '2 H₂O', titrant: 'la soude',
  regle: 'Chaque ion HO⁻ versé consomme un ion H₃O⁺.', enonce: 'On verse de la soude dans de l’acide chlorhydrique.',
  moments: [{ cle: 'avant', titre: 'Avant l’équivalence', ajouts: 2 }, { cle: 'equivalence', titre: 'À l’équivalence', ajouts: 4 }, { cle: 'apres', titre: 'Après l’équivalence', ajouts: 6 }],
};

const E = (f, q, couleur, plus) => ({ f, q, couleur, ...plus });
const moments = (a, b, c) => [{ cle: 'avant', titre: 'Avant l’équivalence', ajouts: a }, { cle: 'equivalence', titre: 'À l’équivalence', ajouts: b }, { cle: 'apres', titre: 'Après l’équivalence', ajouts: c }];
export const INVISIBLE_ACIDE_FAIBLE = {
  especes: { AH: E('HCOOH', 0, '#c2410c', { molecule: true }), A: E('HCOO⁻', -1, '#15803d'), Na: ion('Na'), HO: ion('HO') },
  depart: { AH: 4 }, goutte: { Na: 1, HO: 1 }, reactifs: { AH: 1, HO: 1 }, produits: { A: 1 }, eau: 'H₂O', titrant: 'la soude',
  regle: 'Chaque ion HO⁻ versé transforme une molécule HCOOH en un ion HCOO⁻.', enonce: 'On verse de la soude dans de l’acide méthanoïque HCOOH, un acide faible très peu dissocié au départ.',
  moments: moments(2, 4, 6),
};
export const INVISIBLE_PRECIPITATION = {
  especes: { Na: ion('Na'), Cl: ion('Cl'), Ag: E('Ag⁺', 1, '#64748b'), NO3: E('NO₃⁻', -1, '#a16207'), S: E('AgCl', 0, '#334155', { molecule: true, solide: true }) },
  depart: { Na: 4, Cl: 4 }, goutte: { Ag: 1, NO3: 1 }, reactifs: { Ag: 1, Cl: 1 }, produits: { S: 1 }, titrant: 'le nitrate d’argent',
  regle: 'Chaque ion Ag⁺ versé forme avec un ion Cl⁻ un solide AgCl.', enonce: 'On verse du nitrate d’argent dans une solution de chlorure de sodium : un solide AgCl précipite.',
  moments: moments(2, 4, 6),
};
export const INVISIBLE_DIIODE = {
  especes: { I2: E('I₂', 0, '#b45309', { molecule: true }), S2O3: E('S₂O₃²⁻', -2, '#0f766e'), Na: ion('Na'), I: E('I⁻', -1, '#7c3aed'), S4O6: E('S₄O₆²⁻', -2, '#be185d') },
  depart: { I2: 2 }, goutte: { Na: 2, S2O3: 1 }, reactifs: { I2: 1, S2O3: 2 }, produits: { I: 2, S4O6: 1 }, titrant: 'le thiosulfate de sodium',
  regle: 'Une molécule I₂ réagit avec deux ions S₂O₃²⁻ : il se forme deux ions I⁻ et un ion S₄O₆²⁻.', enonce: 'On verse du thiosulfate de sodium dans une solution de diiode : I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻.',
  moments: moments(2, 4, 6),
};
