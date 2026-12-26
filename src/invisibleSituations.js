// Situations de « Dessine l'invisible » : partagées par la simulation et par les questions en direct (directModele.js).
import * as M from './simulations/conductimetrieModele.js';

const ion = id => ({ f: M.IONS[id].f, q: M.IONS[id].z, couleur: M.IONS[id].couleur });
export const INVISIBLE_CONDUCTIMETRIE = {
  especes: { H3O: ion('H3O'), Cl: ion('Cl'), Na: ion('Na'), HO: ion('HO') },
  depart: { H3O: 4, Cl: 4 }, goutte: { Na: 1, HO: 1 }, reactifs: { H3O: 1, HO: 1 }, eau: '2 H₂O', titrant: 'la soude',
  regle: 'Chaque ion HO⁻ versé consomme un ion H₃O⁺.',
  moments: [{ cle: 'avant', titre: 'Avant l’équivalence', ajouts: 2 }, { cle: 'equivalence', titre: 'À l’équivalence', ajouts: 4 }, { cle: 'apres', titre: 'Après l’équivalence', ajouts: 6 }],
};
