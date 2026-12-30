// « L'aide qui s'efface » : TSTL, PCM, réactions acido-basiques. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const dec = x => x.toFixed(1).replace('.', ',');   // pH et pK_A : toujours une décimale
const v = x => ecrire(x, 1, 4).replace(/\s/g, '');
const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });

const faible = {
  id: 'dissociation', court: 'Acide faible', titre: 'Coefficient de dissociation et K_A',
  // [acide, concentration en mmol/L, pH mesuré]
  cas: [['éthanoïque', 100, 2.88], ['éthanoïque', 10, 3.39], ['méthanoïque', 100, 2.39], ['méthanoïque', 10, 2.91], ['benzoïque', 10, 3.12], ['lactique', 100, 2.43], ['propanoïque', 50, 3.09]]
    .map(([nom, c, pH], k) => ({ nom, c, pH, k })),
  faire({ nom, c, pH, k }) {
    const h = 1000 * 10 ** -pH, a = 100 * h / c, Ka = (h / 1000) ** 2 / ((c - h) / 1000);
    return {
      enonce: `Une solution d’acide ${nom} AH, de concentration apportée c = ${c}${NB}mmol/L, a un pH de ${ecrire(pH, 3, 3)}. Trouvez [H₃O⁺] en mmol/L, puis le coefficient de dissociation α en %.`,
      schema: tableau(['grandeur', 'valeur'], ['c', `${c} mmol/L`], ['pH', ecrire(pH, 3, 3)]),
      lignes: [
        nombre('h', 'La concentration en H₃O⁺', { avant: `[H₃O⁺] = 1000 × 10 puissance (−${ecrire(pH, 3, 3)}) =`, vrai: h, texte: g(h), unite: 'mmol/L', aide: '[H₃O⁺] = 10 puissance (−pH) en mol/L ; le facteur 1000 donne des mmol/L.' }),
        nombre('alpha', 'Le coefficient de dissociation', { avant: `α = ${g(h)} / ${c} × 100 =`, vrai: a, texte: g(a), unite: '%', aide: 'α est la proportion de l’acide apporté qui a réagi avec l’eau : α = [A⁻] / c, et [A⁻] = [H₃O⁺].' }),
        choix('ka', 'La constante d’acidité', 'La constante d’acidité vaut environ :', tourner([sci(Ka), sci(Ka * 100), sci(Ka / 100)], k), sci(Ka), 'K_A = [H₃O⁺] × [A⁻] / [AH], avec des concentrations en mol/L ; [AH] = c − [H₃O⁺].'),
        choix('dilution', 'Si l’on dilue', 'En diluant la solution, le coefficient de dissociation :', tourner(['augmente', 'diminue', 'ne change pas'], k + 1), 'augmente', 'K_A ne change pas, mais l’équilibre se déplace vers la dissociation.'),
      ],
    };
  },
};

const predominance = {
  id: 'predominance', court: 'Prédominance', titre: 'Quelle espèce domine ?',
  // [acide, base, pKa, pH]
  cas: [['CH₃COOH', 'CH₃COO⁻', 4.8, 6.8], ['CH₃COOH', 'CH₃COO⁻', 4.8, 3.8], ['NH₄⁺', 'NH₃', 9.2, 7.2], ['HCOOH', 'HCOO⁻', 3.8, 4.8], ['HClO', 'ClO⁻', 7.5, 8.5], ['NH₄⁺', 'NH₃', 9.2, 10.2], ['H₂PO₄⁻', 'HPO₄²⁻', 7.2, 6.2]]
    .map(([ac, ba, pKa, pH], k) => ({ ac, ba, pKa, pH, k })),
  faire({ ac, ba, pKa, pH, k }) {
    const r = 10 ** (pH - pKa), pb = 100 * r / (1 + r), dom = pH > pKa ? ba : ac;
    return {
      enonce: `Le couple ${ac} / ${ba} a un pK_A de ${dec(pKa)}. La solution est à pH = ${pH.toFixed(1).replace('.', ',')}. Trouvez le rapport [base] / [acide] (sans unité), puis la proportion de la base en %.`,
      schema: tableau(['pK_A', 'pH'], [dec(pKa), pH.toFixed(1).replace('.', ',')]),
      lignes: [
        choix('relation', 'La relation', 'On utilise :', tourner(['pH = pK_A + log([base] / [acide])', 'pH = pK_A + log([acide] / [base])', 'pH = pK_A × [base] / [acide]'], k), 'pH = pK_A + log([base] / [acide])', 'Plus il y a de base, plus le pH est élevé.'),
        nombre('rapport', 'Le rapport', { avant: `[base] / [acide] = 10 puissance (${pH.toFixed(1).replace('.', ',')} − ${dec(pKa)}) =`, vrai: r, texte: ecrire(r, 1, 3), unite: '', aide: '[base] / [acide] = 10 puissance (pH − pK_A).' }),
        nombre('part', 'La proportion de base', { avant: `% base = ${ecrire(r, 1, 3)} / (1 + ${ecrire(r, 1, 3)}) × 100 =`, vrai: pb, texte: g(pb), unite: '%', aide: 'La base sur la somme des deux formes.' }),
        choix('domine', 'La conclusion', 'L’espèce prédominante est :', [ac, ba], dom, 'pH > pK_A : la base domine. pH < pK_A : l’acide domine.'),
      ],
    };
  },
};

const indicateur = {
  id: 'indicateur', court: 'Indicateur', titre: 'pK_A d’un indicateur par spectrophotométrie',
  // [indicateur, teinte acide, teinte basique, pKa, pH de la mesure]
  cas: [['bleu de bromothymol', 'jaune', 'bleue', 7.1, 7.1], ['bleu de bromothymol', 'jaune', 'bleue', 7.1, 7.6], ['vert de bromocrésol', 'jaune', 'bleue', 4.7, 4.4], ['rouge de phénol', 'jaune', 'rouge', 7.9, 8.2], ['hélianthine', 'rouge', 'jaune', 3.5, 4.0], ['rouge de méthyle', 'rouge', 'jaune', 5.0, 4.6], ['phénolphtaléine', 'incolore', 'rose', 9.4, 9.6]]
    .map(([nom, ta, tb, pKa, pH], k) => ({ nom, ta, tb, pKa, pH, k })),
  faire({ nom, ta, tb, pKa, pH, k }) {
    const max = 0.8, r = 10 ** (pH - pKa), A = Number((max * r / (1 + r)).toFixed(3)), part = 100 * A / max, rap = A / (max - A), pk = pH - Math.log10(rap);
    return {
      enonce: `Pour ${nom === 'phénolphtaléine' ? 'la ' : nom === 'hélianthine' ? 'l’' : 'le '}${nom} (forme acide ${ta}, forme basique ${tb}), on mesure l’absorbance à la longueur d’onde où seule la forme basique absorbe : A = ${ecrire(max, 3, 3)} quand tout est basique, et A = ${ecrire(A, 3, 3)} à pH = ${dec(pH)}. Trouvez la proportion de forme basique en %, puis le pK_A (sans unité).`,
      schema: tableau(['pH', 'A'], [dec(pH), ecrire(A, 3, 3)], ['très basique', ecrire(max, 3, 3)]),
      lignes: [
        nombre('part', 'La proportion de base', { avant: `% base = ${ecrire(A, 3, 3)} / ${ecrire(max, 3, 3)} × 100 =`, vrai: part, texte: g(part), unite: '%', aide: 'L’absorbance est proportionnelle à la concentration de la forme qui absorbe.' }),
        nombre('rapport', 'Le rapport [base] / [acide]', { avant: `[base] / [acide] = ${ecrire(A, 3, 3)} / (${ecrire(max, 3, 3)} − ${ecrire(A, 3, 3)}) =`, vrai: rap, texte: g(rap), unite: '', aide: 'Ce qui n’est pas basique est acide.' }),
        nombre('pka', 'Le pK_A', { avant: `pK_A = ${dec(pH)} − log ${g(rap)} =`, vrai: pk, texte: g(pk), unite: '', aide: 'pH = pK_A + log([base] / [acide]).' }),
        choix('teinte', 'La couleur', 'À un pH très supérieur au pK_A, la solution est :', tourner([tb, ta], k), tb, 'La forme basique prédomine quand pH > pK_A + 1.'),
      ],
    };
  },
};

const COUPLES = [['CH₃COOH / CH₃COO⁻', 4.8], ['H₂PO₄⁻ / HPO₄²⁻', 7.2], ['NH₄⁺ / NH₃', 9.2], ['HCOOH / HCOO⁻', 3.8], ['HCO₃⁻ / CO₃²⁻', 10.3]];
const tampon = {
  id: 'tampon', court: 'Tampon', titre: 'Préparer une solution tampon',
  // [pH visé, couple choisi, volume total en mL]
  cas: [[5.0, 0, 100], [7.4, 1, 200], [9.0, 2, 100], [3.8, 3, 50], [10.0, 4, 100], [7.0, 1, 500], [4.5, 0, 200]].map(([pH, i, V], k) => ({ pH, i, V, k })),
  faire({ pH, i, V, k }) {
    const [couple, pKa] = COUPLES[i], r = arrondi(10 ** (pH - pKa)), Vb = arrondi(V * r / (1 + r)), Va = V - Vb;
    return {
      enonce: `On veut ${V}${NB}mL d’une solution tampon de pH = ${dec(pH)}, à partir de deux solutions de même concentration : l’une de la forme acide, l’autre de la forme basique du couple choisi. Trouvez le volume de base en mL, puis le volume d’acide en mL.`,
      schema: tableau(['couple', 'pK_A'], ...tourner([0, 1, 2], k).map(d => COUPLES[(i + d) % COUPLES.length]).map(([c, p]) => [c, dec(p)])),
      lignes: [
        choix('couple', 'Le couple', 'On choisit le couple :', tourner([0, 1, 2], k).map(d => COUPLES[(i + d) % COUPLES.length][0]), couple, 'Son pK_A doit être le plus proche possible du pH visé.'),
        nombre('base', 'Le volume de base', { avant: `V_b = ${V} × ${ecrire(r, 3, 3)} / (1 + ${ecrire(r, 3, 3)}) =`, vrai: Vb, texte: g(Vb), unite: 'mL', aide: `Même concentration : V_b / V_a = [base] / [acide] = 10 puissance (pH − pK_A) = ${ecrire(r, 3, 3)}.` }),
        nombre('acide', 'Le volume d’acide', { avant: `V_a = ${V} − ${v(Number(Vb.toPrecision(3)))} =`, vrai: Va, texte: g(Va), unite: 'mL', aide: 'Le reste du volume.' }),
        choix('dilue', 'Si l’on dilue', 'En ajoutant un peu d’eau à ce tampon, son pH :', tourner(['reste pratiquement le même', 'tend vite vers 7', 'double'], k), 'reste pratiquement le même', 'Le rapport [base] / [acide] ne change pas.'),
      ],
    };
  },
};

const co2 = {
  id: 'co2', court: 'CO₂ dissous', titre: 'Le dioxyde de carbone dans l’eau',
  // [situation, pression partielle en CO₂ en bar, pH]
  cas: [['une boisson gazeuse', 3, 3.5], ['une eau pétillante', 2, 4.5], ['un soda', 4, 3.0], ['une eau très gazeuse', 5, 4.0], ['une bière', 1.5, 4.4], ['un cidre', 2.5, 3.6], ['une limonade', 3.5, 3.2]].map(([nom, p, pH], k) => ({ nom, p, pH, k })),
  faire({ nom, p, pH, k }) {
    const KH = 34, c = KH * p;
    return {
      enonce: `Dans ${nom} en bouteille à 25${NB}°C, la pression partielle en CO₂ est ${ecrire(p, 1, 2)}${NB}bar et le pH ${dec(pH)}. La loi de Henry donne [CO₂] = K_H × p, avec K_H = ${KH}${NB}mmol/L par bar. Trouvez [CO₂] en mmol/L. Les pK_A valent 6,4 (CO₂ / HCO₃⁻) et 10,3 (HCO₃⁻ / CO₃²⁻).`,
      schema: tableau(['p (CO₂)', 'pH', 'T'], [`${ecrire(p, 1, 2)} bar`, dec(pH), '25 °C']),
      lignes: [
        nombre('henry', 'Le CO₂ dissous', { avant: `[CO₂] = ${KH} × ${ecrire(p, 1, 2)} =`, vrai: c, texte: ecrire(c, 2, 3), unite: 'mmol/L', aide: 'Proportionnel à la pression partielle.' }),
        choix('forme', 'La forme dominante', 'À ce pH, le carbone dissous est surtout sous la forme :', tourner(['CO₂', 'HCO₃⁻', 'CO₃²⁻'], k), 'CO₂', 'pH inférieur au premier pK_A : l’acide du couple domine.'),
        choix('ouvre', 'À l’ouverture', 'Quand on ouvre la bouteille, p diminue, donc [CO₂] dissous :', tourner(['diminue : du gaz s’échappe', 'augmente', 'ne change pas'], k + 1), 'diminue : du gaz s’échappe', 'Loi de Henry.'),
        choix('chaud', 'Si on la réchauffe', 'À température plus élevée, la solubilité d’un gaz comme CO₂ :', tourner(['diminue', 'augmente'], k), 'diminue', 'Une boisson tiède perd plus vite son gaz.'),
      ],
    };
  },
};

const extraction = {
  id: 'extraction', court: 'Extraction', titre: 'Extraire en choisissant le pH',
  // [acide, pKa, coefficient de partage D de la forme AH (organique/eau)]
  cas: [[4.2, 8], [3.0, 4], [4.9, 9], [4.3, 5], [4.4, 6], [4.8, 3], [3.9, 19]].map(([pKa, D], k) => ({ nom: `l’acide ${'ABCDEFG'[k]}`, pKa, D, k })),
  faire({ nom, pKa, D, k }) {
    const r1 = 100 / (1 + D), r3 = 100 / (1 + D / 3) ** 3, bas = Math.floor(pKa - 2), haut = Math.ceil(pKa + 3);
    return {
      enonce: `On extrait ${nom} (pK_A = ${dec(pKa)}) d’une eau vers un solvant organique. La forme AH passe dans le solvant, la forme A⁻ reste dans l’eau. Pour la forme AH, avec des volumes égaux, le rapport des concentrations solvant / eau vaut ${D}. Trouvez en % ce qui reste dans l’eau après une extraction, puis après trois extractions avec chaque fois le tiers du solvant.`,
      schema: tableau(['forme', 'préfère'], ['AH', 'le solvant'], ['A⁻', 'l’eau']),
      lignes: [
        choix('ph', 'Le pH', 'Pour extraire dans le solvant, on ajuste la phase aqueuse à pH :', tourner([String(bas), String(haut), dec(pKa)], k), String(bas), 'Il faut la forme AH : pH nettement inférieur au pK_A.'),
        nombre('une', 'Une seule extraction', { avant: `reste = 100 / (1 + ${D}) =`, vrai: r1, texte: g(r1), unite: '%', aide: 'Pour 1 part restée dans l’eau, D parts sont passées dans le solvant.' }),
        nombre('trois', 'Trois extractions', { avant: `reste = 100 / (1 + ${D} / 3)³ =`, vrai: r3, texte: g(r3), unite: '%', aide: 'Chaque extraction, avec un tiers du solvant, laisse 1 / (1 + D/3) de ce qu’il y avait.' }),
        choix('bilan', 'La conclusion', 'À volume total de solvant égal, il vaut mieux :', tourner(['plusieurs petites extractions', 'une seule grosse extraction'], k + 1), 'plusieurs petites extractions', 'Comparez les deux restes.'),
      ],
    };
  },
};

export const ACIDES_PCM = { id: 'tstl-pcm-reactions-acido-basiques', sur: 'TSTL · PCM · Acides et bases', familles: [faible, predominance, indicateur, tampon, co2, extraction] };
