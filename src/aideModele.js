// ═══════════════════════════════════════════════════════════════════════════
//  « L'AIDE QUI S'EFFACE » (pilote, 2de, solutions et dilution) : l'exercice arrive résolu, puis une ligne de plus
//  est laissée à l'élève à chaque essai réussi, en commençant par la dernière. Données et jugement, sans affichage.
// ═══════════════════════════════════════════════════════════════════════════
const n = s => { const t = String(s ?? '').replace(/\s/g, '').replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN; };

export const LIGNES = 4;          // chaque corrigé a quatre lignes : on peut donc retirer 0 à 4 lignes
export const NB = '\u00a0';
export const ecrire = (x, min = 2, max = 3) => x.toLocaleString('fr-FR', { minimumSignificantDigits: min, maximumSignificantDigits: max, useGrouping: false });

export const juste = (saisie, vrai) => { const x = n(saisie); return Number.isFinite(x) && Math.abs(x - vrai) <= Math.abs(vrai) * 0.01; };

// m, V : textes avec les chiffres significatifs de l'énoncé
const CM = [
  { debut: 'Pour préparer un sérum physiologique, on dissout', m: '2,25', soluble: 'de chlorure de sodium', V: '250' },
  { debut: 'Pour une perfusion, on dissout', m: '12,5', soluble: 'de glucose', V: '250' },
  { debut: 'En TP, on dissout', m: '4,0', soluble: 'de sulfate de cuivre', V: '100' },
  { debut: 'Pour faire un sirop, on dissout', m: '120', soluble: 'de saccharose (sucre)', V: '200' },
  { debut: 'Dans un verre, on dissout', m: '1,0', soluble: 'de vitamine C', V: '125' },
  { debut: 'Pour une boisson de sport, on dissout', m: '30', soluble: 'de glucose', V: '500' },
  { debut: 'Pour un bain de bouche, on dissout', m: '1,8', soluble: 'de chlorure de sodium', V: '200' },
];
const MASSE = [
  { debut: 'On veut préparer un sérum physiologique', C: '9,0', soluble: 'de chlorure de sodium', V: '100' },
  { debut: 'On veut préparer une solution de glucose', C: '50', soluble: 'de glucose', V: '250' },
  { debut: 'On veut préparer une solution de sulfate de cuivre', C: '40', soluble: 'de sulfate de cuivre', V: '50,0' },
  { debut: 'On veut préparer un sirop', C: '600', soluble: 'de saccharose (sucre)', V: '200' },
  { debut: 'On veut préparer une solution de vitamine C', C: '8,0', soluble: 'de vitamine C', V: '125' },
  { debut: 'On veut préparer une solution d’hydrogénocarbonate de sodium', C: '14', soluble: 'd’hydrogénocarbonate de sodium', V: '500' },
  { debut: 'On veut préparer une eau salée', C: '30', soluble: 'de chlorure de sodium', V: '250' },
];
const PIPETTES = [5, 10, 20, 25];
const FIOLES = [50, 100, 200, 250];
const DILUTION = [
  { soluble: 'de glucose', C0: '50', C1: '5,0', V1: 100 },
  { soluble: 'de sulfate de cuivre', C0: '40', C1: '8,0', V1: 50 },
  { soluble: 'de chlorure de sodium', C0: '90', C1: '9,0', V1: 200 },
  { soluble: 'de saccharose', C0: '100', C1: '10', V1: 250 },
  { soluble: 'de glucose', C0: '60', C1: '12', V1: 100 },
  { soluble: 'de sulfate de cuivre', C0: '40', C1: '2,0', V1: 100 },
  { soluble: 'de chlorure de sodium', C0: '45', C1: '9,0', V1: 100 },
];

const enL = v => ecrire(n(v) / 1000, 3, 3);

export const FAMILLES = [
  { id: 'cm', titre: 'Calculer une concentration en masse', court: 'Concentration', cas: CM },
  { id: 'masse', titre: 'Trouver la masse à peser', court: 'Masse à peser', cas: MASSE },
  { id: 'dilution', titre: 'Préparer une dilution', court: 'Dilution', cas: DILUTION },
];

/** L'exercice numéro k d'une famille (on tourne dans la liste) : énoncé, symboles et quatre lignes. */
export function exercice(famille, k) {
  const f = FAMILLES.find(x => x.id === famille), c = f.cas[k % f.cas.length];
  if (famille === 'cm') {
    const V = n(c.V) / 1000, Cm = n(c.m) / V;
    return {
      famille, enonce: `${c.debut} ${c.m}${NB}g ${c.soluble} dans de l’eau. La solution a un volume de ${c.V}${NB}mL. Quelle est sa concentration en masse ?`,
      lignes: [
        { id: 'donnees', titre: 'Ce que je sais', type: 'donnees', champs: [{ sym: 'm', vrai: `${c.m} g` }, { sym: 'V', vrai: `${c.V} mL` }] },
        { id: 'formule', titre: 'La formule', type: 'formule', gauche: 'Cm', haut: ['m'], bas: ['V'], jetons: ['m', 'V'] },
        { id: 'conv', titre: 'Le volume en litres', type: 'nombre', avant: `V = ${c.V}${NB}mL =`, vrai: V, texte: enL(c.V), unite: 'L',
          aide: `Il y a 1000${NB}mL dans 1${NB}L : on divise par 1000.` },
        { id: 'calcul', titre: 'Le calcul', type: 'nombre', fraction: [`${c.m}${NB}g`, `${enL(c.V)}${NB}L`], avant: 'Cm =', vrai: Cm, texte: ecrire(Cm), unite: 'g/L',
          aide: 'Divisez la masse, en g, par le volume, en L.', pieges: [[n(c.m) / n(c.V), 'Vous avez gardé le volume en mL. Prenez la valeur en litres.'], [V / n(c.m), 'La division est à l’envers : la masse va en haut.']] },
      ],
    };
  }
  if (famille === 'masse') {
    const V = n(c.V) / 1000, m = n(c.C) * V;
    return {
      famille, enonce: `${c.debut} de concentration en masse ${c.C}${NB}g/L, dans une fiole jaugée de ${c.V}${NB}mL. Quelle masse ${c.soluble} faut-il peser ?`,
      lignes: [
        { id: 'donnees', titre: 'Ce que je sais', type: 'donnees', champs: [{ sym: 'Cm', vrai: `${c.C} g/L` }, { sym: 'V', vrai: `${c.V} mL` }] },
        { id: 'formule', titre: 'La formule', type: 'formule', gauche: 'm', haut: ['Cm', 'V'], bas: [], jetons: ['Cm', 'V'] },
        { id: 'conv', titre: 'Le volume en litres', type: 'nombre', avant: `V = ${c.V}${NB}mL =`, vrai: V, texte: enL(c.V), unite: 'L',
          aide: `Il y a 1000${NB}mL dans 1${NB}L : on divise par 1000.` },
        { id: 'calcul', titre: 'Le calcul', type: 'nombre', avant: `m = ${c.C}${NB}g/L × ${enL(c.V)}${NB}L =`, vrai: m, texte: ecrire(m), unite: 'g',
          aide: 'Multipliez la concentration en masse par le volume en litres.', pieges: [[n(c.C) * n(c.V), 'Vous avez gardé le volume en mL. Prenez la valeur en litres.'], [n(c.C) / V, 'Ici on multiplie, on ne divise pas.']] },
      ],
    };
  }
  const V0 = n(c.C1) * c.V1 / n(c.C0);
  return {
    famille, enonce: `On dispose d’une solution mère ${c.soluble} à ${c.C0}${NB}g/L. On veut préparer ${c.V1}${NB}mL d’une solution fille à ${c.C1}${NB}g/L. Quel volume de solution mère faut-il prélever ?`,
    V0, V1: c.V1,
    lignes: [
      { id: 'donnees', titre: 'Ce que je sais', type: 'donnees', champs: [{ sym: 'C mère', vrai: `${c.C0} g/L` }, { sym: 'C fille', vrai: `${c.C1} g/L` }, { sym: 'V fille', vrai: `${c.V1} mL` }] },
      { id: 'formule', titre: 'La formule', type: 'formule', gauche: 'V mère', haut: ['C fille', 'V fille'], bas: ['C mère'], jetons: ['C mère', 'C fille', 'V fille'] },
      { id: 'calcul', titre: 'Le calcul', type: 'nombre', fraction: [`${c.C1}${NB}g/L × ${c.V1}${NB}mL`, `${c.C0}${NB}g/L`], avant: 'V mère =', vrai: V0, texte: ecrire(V0, 3, 3), unite: 'mL',
        aide: 'Multipliez les deux valeurs du haut, puis divisez par celle du bas.', pieges: [[n(c.C0) * c.V1 / n(c.C1), 'Ce volume est plus grand que celui de la solution fille : les deux concentrations sont échangées.']] },
      { id: 'materiel', titre: 'Le matériel', type: 'materiel', pipette: V0, fiole: c.V1, pipettes: PIPETTES, fioles: FIOLES },
    ],
  };
}

/** Les lignes laissées à l'élève quand on en retire k : toujours les dernières. */
export const aFaire = (i, k) => i >= LIGNES - k;

/** Le niveau d'aide après un essai : une ligne de moins si tout est trouvé, sinon on reste (ou on en redonne une). */
export const suivant = (k, montrees) => (montrees === 0 ? Math.min(LIGNES, k + 1) : montrees === 1 ? k : Math.max(1, k - 1));

/** Jugement d'une formule : les jetons du haut et du bas, dans n'importe quel ordre. */
export const formuleJuste = (ligne, haut, bas) => { const t = l => [...l].sort().join('|'); return t(haut) === t(ligne.haut) && t(bas) === t(ligne.bas); };
