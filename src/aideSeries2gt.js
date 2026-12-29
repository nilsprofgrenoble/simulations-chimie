// « L'aide qui s'efface » : 2de, solutions et dilution.
import { NB, n, ecrire, donnees, formule, nombre } from './aideModele.js';

const enL = v => ecrire(n(v) / 1000, 3, 3);
const volume = V => nombre('conv', 'Le volume en litres', { avant: `V = ${V}${NB}mL =`, vrai: n(V) / 1000, texte: enL(V), unite: 'L', aide: `Il y a 1000${NB}mL dans 1${NB}L : on divise par 1000.` });
const PIPETTES = [5, 10, 20, 25];
const FIOLES = [50, 100, 200, 250];

const concentration = {
  id: 'cm', court: 'Concentration', titre: 'Calculer une concentration en masse',
  cas: [
    { debut: 'Pour préparer un sérum physiologique, on dissout', m: '2,25', soluble: 'de chlorure de sodium', V: '250' },
    { debut: 'Pour une perfusion, on dissout', m: '12,5', soluble: 'de glucose', V: '250' },
    { debut: 'En TP, on dissout', m: '4,0', soluble: 'de sulfate de cuivre', V: '100' },
    { debut: 'Pour faire un sirop, on dissout', m: '120', soluble: 'de saccharose (sucre)', V: '200' },
    { debut: 'Dans un verre, on dissout', m: '1,0', soluble: 'de vitamine C', V: '125' },
    { debut: 'Pour une boisson de sport, on dissout', m: '30', soluble: 'de glucose', V: '500' },
    { debut: 'Pour un bain de bouche, on dissout', m: '1,8', soluble: 'de chlorure de sodium', V: '200' },
  ],
  faire(c) {
    const V = n(c.V) / 1000, Cm = n(c.m) / V;
    return {
      enonce: `${c.debut} ${c.m}${NB}g ${c.soluble} dans de l’eau. La solution a un volume de ${c.V}${NB}mL. Quelle est sa concentration en masse, en g/L ?`,
      schema: { type: 'fiole', valeurs: [['m', `${c.m} g`, 'donnees'], ['V', `${c.V} mL`, 'donnees'], ['C_m', `${ecrire(Cm)} g/L`, 'calcul']] },
      lignes: [
        donnees([['m', `${c.m} g`], ['V', `${c.V} mL`]]),
        formule('C_m', ['m'], ['V'], ['m', 'V'], 'La concentration en masse se donne ici en g/L : des grammes, divisés par des litres.'),
        volume(c.V),
        nombre('calcul', 'Le calcul', { fraction: [`${c.m}${NB}g`, `${enL(c.V)}${NB}L`], avant: 'C_m =', vrai: Cm, texte: ecrire(Cm), unite: 'g/L', aide: 'Divisez la masse, en g, par le volume, en L.',
          pieges: [[n(c.m) / n(c.V), 'Vous avez gardé le volume en mL. Prenez la valeur en litres.'], [V / n(c.m), 'La division est à l’envers : la masse va en haut.']] }),
      ],
    };
  },
};

const masse = {
  id: 'masse', court: 'Masse à peser', titre: 'Trouver la masse à peser',
  cas: [
    { debut: 'On veut préparer un sérum physiologique', C: '9,0', soluble: 'de chlorure de sodium', V: '100' },
    { debut: 'On veut préparer une solution de glucose', C: '50', soluble: 'de glucose', V: '250' },
    { debut: 'On veut préparer une solution de sulfate de cuivre', C: '40', soluble: 'de sulfate de cuivre', V: '50,0' },
    { debut: 'On veut préparer un sirop', C: '600', soluble: 'de saccharose (sucre)', V: '200' },
    { debut: 'On veut préparer une solution de vitamine C', C: '8,0', soluble: 'de vitamine C', V: '125' },
    { debut: 'On veut préparer une solution d’hydrogénocarbonate de sodium', C: '14', soluble: 'd’hydrogénocarbonate de sodium', V: '500' },
    { debut: 'On veut préparer une eau salée', C: '30', soluble: 'de chlorure de sodium', V: '250' },
  ],
  faire(c) {
    const V = n(c.V) / 1000, m = n(c.C) * V;
    return {
      enonce: `${c.debut} de concentration en masse ${c.C}${NB}g/L, dans une fiole jaugée de ${c.V}${NB}mL. Quelle masse ${c.soluble} faut-il peser, en g ?`,
      schema: { type: 'fiole', valeurs: [['C_m', `${c.C} g/L`, 'donnees'], ['V', `${c.V} mL`, 'donnees'], ['m', `${ecrire(m)} g`, 'calcul']] },
      lignes: [
        donnees([['C_m', `${c.C} g/L`], ['V', `${c.V} mL`]]),
        formule('m', ['C_m', 'V'], [], ['C_m', 'V'], 'Partez de la concentration en masse, en g/L : pour retrouver des grammes, que faut-il faire avec les litres ?'),
        volume(c.V),
        nombre('calcul', 'Le calcul', { avant: `m = ${c.C}${NB}g/L × ${enL(c.V)}${NB}L =`, vrai: m, texte: ecrire(m), unite: 'g', aide: 'Multipliez la concentration en masse par le volume en litres.',
          pieges: [[n(c.C) * n(c.V), 'Vous avez gardé le volume en mL. Prenez la valeur en litres.'], [n(c.C) / V, 'Ici on multiplie, on ne divise pas.']] }),
      ],
    };
  },
};

const dilution = {
  id: 'dilution', court: 'Dilution', titre: 'Préparer une dilution',
  cas: [
    { soluble: 'de glucose', C0: '50', C1: '5,0', V1: 100 },
    { soluble: 'de sulfate de cuivre', C0: '40', C1: '8,0', V1: 50 },
    { soluble: 'de chlorure de sodium', C0: '90', C1: '9,0', V1: 200 },
    { soluble: 'de saccharose', C0: '100', C1: '10', V1: 250 },
    { soluble: 'de glucose', C0: '60', C1: '12', V1: 100 },
    { soluble: 'de sulfate de cuivre', C0: '40', C1: '2,0', V1: 100 },
    { soluble: 'de chlorure de sodium', C0: '45', C1: '9,0', V1: 100 },
  ],
  faire(c) {
    const V0 = n(c.C1) * c.V1 / n(c.C0);
    return {
      enonce: `On dispose d’une solution mère ${c.soluble} à ${c.C0}${NB}g/L. On veut préparer ${c.V1}${NB}mL d’une solution fille à ${c.C1}${NB}g/L. Quel volume de solution mère faut-il prélever, en mL, et avec quel matériel ?`,
      schema: { type: 'dilution', C0: `${c.C0} g/L`, C1: `${c.C1} g/L`, V1: `${c.V1} mL`, V0: `${ecrire(V0, 3, 3)} mL` },
      lignes: [
        donnees([['C_mère', `${c.C0} g/L`], ['C_fille', `${c.C1} g/L`], ['V_fille', `${c.V1} mL`]]),
        formule('V_mère', ['C_fille', 'V_fille'], ['C_mère'], ['C_mère', 'C_fille', 'V_fille'], 'La masse de soluté prélevée se retrouve dans la fiole : C mère × V mère = C fille × V fille.'),
        nombre('calcul', 'Le calcul', { fraction: [`${c.C1}${NB}g/L × ${c.V1}${NB}mL`, `${c.C0}${NB}g/L`], avant: 'V_mère =', vrai: V0, texte: ecrire(V0, 3, 3), unite: 'mL', aide: 'Multipliez les deux valeurs du haut, puis divisez par celle du bas.',
          pieges: [[n(c.C0) * c.V1 / n(c.C1), 'Ce volume est plus grand que celui de la solution fille : les deux concentrations sont échangées.']] }),
        { id: 'materiel', titre: 'Le matériel', type: 'materiel', pipette: V0, fiole: c.V1, pipettes: PIPETTES, fioles: FIOLES },
      ],
    };
  },
};

export const SOLUTIONS_2GT = { id: '2gt-solutions', sur: '2de · Solutions et dilution', familles: [concentration, masse, dilution] };
