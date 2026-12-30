// « L'aide qui s'efface » : TSTL (SPCL, chimie), synthèse organique. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const becher = (...textes) => ({ type: 'becher', solide: null, depot: null, textes: textes.map(t => ['', t, null]) });

const ESTERS = [
  { ac: 'acide éthanoïque', al: 'éthanol', es: 'éthanoate d’éthyle', f: 'CH₃–COO–C₂H₅', n: 0.20, m: 0.13 },
  { ac: 'acide éthanoïque', al: 'propan-1-ol', es: 'éthanoate de propyle', f: 'CH₃–COO–C₃H₇', n: 0.10, m: 0.067 },
  { ac: 'acide propanoïque', al: 'méthanol', es: 'propanoate de méthyle', f: 'C₂H₅–COO–CH₃', n: 0.30, m: 0.20 },
  { ac: 'acide méthanoïque', al: 'éthanol', es: 'méthanoate d’éthyle', f: 'H–COO–C₂H₅', n: 0.50, m: 0.33 },
  { ac: 'acide butanoïque', al: 'éthanol', es: 'butanoate d’éthyle', f: 'C₃H₇–COO–C₂H₅', n: 0.20, m: 0.14 },
  { ac: 'acide éthanoïque', al: '3-méthylbutan-1-ol', es: 'éthanoate d’isoamyle (odeur de banane)', f: 'CH₃–COO–C₅H₁₁', n: 0.15, m: 0.10 },
  { ac: 'acide benzoïque', al: 'méthanol', es: 'benzoate de méthyle', f: 'C₆H₅–COO–CH₃', n: 0.10, m: 0.064 },
].map((c, k) => ({ ...c, k }));

const ester = {
  id: 'ester', court: 'Estérification', titre: 'Fabriquer un ester',
  cas: ESTERS,
  faire({ ac, al, es, f, n, m, k }) {
    const r = m / n * 100;
    return {
      enonce: `On chauffe ${ecrire(n, 2, 2)}${NB}mol d’${ac} et ${ecrire(n, 2, 2)}${NB}mol ${/^[aeéiouyh]/i.test(al) ? 'd’' : 'de '}${al}, avec un catalyseur acide. On obtient ${ecrire(m, 2, 2)}${NB}mol d’ester. Trouvez le rendement en %.`,
      schema: becher(`acide : ${ac}`, `alcool : ${al}`),
      lignes: [
        choix('produits', 'Les produits', 'On forme :', tourner([`${es} (${f}) et de l’eau`, `un alcane et du dioxyde de carbone`, `un aldéhyde et de l’eau`], k), `${es} (${f}) et de l’eau`, 'Acide carboxylique + alcool ⇌ ester + eau.'),
        choix('limite', 'Le type de réaction', 'Cette réaction est :', tourner(['lente et limitée', 'rapide et totale', 'instantanée et limitée'], k + 1), 'lente et limitée', 'On chauffe et on catalyse pour aller plus vite ; la limite demeure.'),
        nombre('rendement', 'Le rendement', { avant: `η = ${ecrire(m, 2, 2)} / ${ecrire(n, 2, 2)} × 100 =`, vrai: r, texte: ecrire(r, 2, 2), unite: '%', aide: 'Quantité d’ester obtenue divisée par la quantité maximale possible (celle de chaque réactif, introduits en quantités égales), en %.' }),
        choix('deplacer', 'Pour faire plus d’ester', 'Pour augmenter le rendement, on peut :', tourner(['éliminer l’eau au fur et à mesure', 'ajouter plus de catalyseur', 'ajouter de l’eau'], k + 2), 'éliminer l’eau au fur et à mesure', 'Retirer un produit déplace l’équilibre. Un catalyseur ne change pas la limite.'),
      ],
    };
  },
};

const ccm = {
  id: 'ccm', court: 'CCM', titre: 'Lire une chromatographie',
  cas: [[6.0, 4.2, 1.8], [5.0, 3.5, 1.0], [8.0, 6.0, 2.4], [4.0, 3.0, 1.0], [7.0, 4.9, 1.4], [6.5, 5.2, 2.6], [5.5, 3.3, 1.1]].map(([S, P, R], k) => ({ S, P, R, k })),
  faire({ S, P, R, k }) {
    const rf = P / S;
    return {
      enonce: `Sur une plaque, le front du solvant est à ${v(S.toFixed(1))}${NB}cm de la ligne de dépôt. La tache du produit est à ${v(P.toFixed(1))}${NB}cm, celle du réactif à ${v(R.toFixed(1))}${NB}cm. Le mélange réactionnel montre les deux taches. Trouvez le R_f du produit (sans unité).`,
      schema: { type: 'ccm', S, P, R },
      lignes: [
        choix('formule', 'La définition', 'Le rapport frontal vaut :', tourner(['R_f = distance de la tache / distance du front', 'R_f = distance du front / distance de la tache', 'R_f = distance du front − distance de la tache'], k), 'R_f = distance de la tache / distance du front', 'R_f est toujours compris entre 0 et 1.'),
        nombre('rf', 'Le calcul', { avant: `R_f = ${v(P.toFixed(1))} / ${v(S.toFixed(1))} =`, vrai: rf, texte: ecrire(rf, 2, 2), unite: 'sans unité', aide: 'La distance de la tache divisée par celle du front.', pieges: [[S / P, 'Le rapport est à l’envers : R_f ne dépasse pas 1.']] }),
        choix('melange', 'Le mélange', 'Deux taches dans le mélange réactionnel signifient que :', tourner(['la réaction n’est pas terminée ou pas totale', 'le mélange est pur', 'le solvant est mauvais'], k + 1), 'la réaction n’est pas terminée ou pas totale', 'Il reste du réactif avec le produit.'),
        choix('pur', 'Après purification', 'Après purification, on attend sur la plaque du produit :', tourner(['une seule tache au même R_f que le produit', 'deux taches', 'aucune tache'], k + 2), 'une seule tache au même R_f que le produit', 'Une seule tache, au bon R_f : aucun réactif restant n’est détecté.'),
      ],
    };
  },
};

const multi = {
  id: 'etapes', court: 'Rendement global', titre: 'Plusieurs étapes, chimie verte',
  cas: [[80, 70, 90], [90, 90, 90], [60, 75, 80], [95, 40, 85], [70, 70, 70], [85, 92, 65], [50, 80, 60]].map(([a, b, c], k) => ({ a, b, c, k })),
  faire({ a, b, c, k }) {
    const r = a * b * c / 1e4;
    return {
      enonce: `Une synthèse compte trois étapes de rendements ${a}${NB}%, ${b}${NB}% et ${c}${NB}%. Trouvez le rendement global en %.`,
      schema: becher(`étape 1 : ${a} %`, `étape 2 : ${b} %`, `étape 3 : ${c} %`),
      lignes: [
        choix('regle', 'La règle', 'Le rendement global est :', tourner(['le produit des rendements', 'la moyenne des rendements', 'la somme des rendements'], k), 'le produit des rendements', 'À chaque étape, on perd une partie de ce qui reste.'),
        nombre('global', 'Le calcul', { avant: `η = ${v((a / 100).toFixed(2))} × ${v((b / 100).toFixed(2))} × ${v((c / 100).toFixed(2))} × 100 =`, vrai: r, texte: ecrire(r, 2, 3), unite: '%', aide: 'Multipliez les trois rendements écrits en nombres décimaux, puis × 100.', pieges: [[(a + b + c) / 3, 'Ce n’est pas la moyenne.']] }),
        choix('comparer', 'Étapes', 'Avec des rendements comparables, une synthèse courte est :', tourner(['plus efficace', 'moins efficace', 'identique'], k + 1), 'plus efficace', 'Chaque étape supplémentaire fait perdre de la matière.'),
        choix('verte', 'Chimie verte', 'Laquelle de ces mesures va dans le sens de la chimie verte ?', tourner(['utiliser un catalyseur et moins de solvant toxique', 'ajouter un grand excès de réactif toxique', 'multiplier les étapes de protection'], k + 2), 'utiliser un catalyseur et moins de solvant toxique', 'Moins de déchets, moins d’énergie, moins de danger.'),
      ],
    };
  },
};

const types = {
  id: 'types', court: 'Type de réaction', titre: 'Reconnaître la réaction',
  cas: [
    { eq: 'CH₂=CH₂ + Br₂ → CH₂Br–CH₂Br', t: 'addition', d: 'une double liaison C=C', a: 'la double liaison C=C' },
    { eq: 'CH₃–CH₂–Br + HO⁻ → CH₃–CH₂–OH + Br⁻', t: 'substitution', d: 'le nucléophile HO⁻', a: 'HO⁻' },
    { eq: 'CH₃–CH₂–OH → CH₂=CH₂ + H₂O', t: 'élimination', d: 'le groupe OH', a: 'l’atome d’oxygène' },
    { eq: 'CH₂=CH₂ + HCl → CH₃–CH₂Cl', t: 'addition', d: 'une double liaison C=C', a: 'la double liaison C=C' },
    { eq: '(CH₃)₃C–Cl + H₂O → (CH₃)₃C–OH + HCl', t: 'substitution', d: 'le nucléophile H₂O', a: 'H₂O' },
    { eq: 'CH₃–CHBr–CH₃ + HO⁻ → CH₃–CH=CH₂ + H₂O + Br⁻', t: 'élimination', d: 'la base HO⁻', a: 'HO⁻' },
    { eq: 'CH₃–CH=CH₂ + Br₂ → CH₃–CHBr–CH₂Br', t: 'addition', d: 'une double liaison C=C', a: 'la double liaison C=C' },
  ].map((c, k) => ({ ...c, k })),
  faire({ eq, t, a, k }) {
    return {
      enonce: `On étudie la réaction : ${eq}. De quel type est-elle ?`,
      schema: becher(eq.split(' → ')[0], `→ ${eq.split(' → ')[1]}`),
      lignes: [
        choix('type', 'Le type', 'C’est une :', tourner(['addition', 'substitution', 'élimination'], k), t, 'Addition : deux fragments se fixent. Substitution : un groupe en remplace un autre. Élimination : une molécule part et une double liaison se forme.'),
        choix('fleche', 'La flèche courbe', 'Une flèche courbe part toujours :', tourner(['d’un doublet d’électrons', 'd’un atome sans doublet', 'd’une charge positive'], k + 1), 'd’un doublet d’électrons', 'Elle montre le déplacement de deux électrons, vers un site pauvre.'),
        choix('riche', 'Le site riche', 'Le site riche en électrons est :', tourner([a, t === 'élimination' ? 'le carbone' : 'le carbone lié au partant', 'un atome d’hydrogène'], k + 2), a, 'Le site riche porte des doublets (non liants ou π).'),
        choix('selectivite', 'Une précaution', 'Si plusieurs produits sont possibles, la réaction qui n’en donne qu’un est dite :', tourner(['sélective', 'équilibrée', 'catalysée'], k), 'sélective', 'La sélectivité favorise un produit plutôt que les autres.'),
      ],
    };
  },
};

const stereo = {
  id: 'stereo', court: 'Stéréochimie', titre: 'Carbone asymétrique et isomères',
  cas: [
    ['le butan-2-ol', 'CH₃–CHOH–CH₂–CH₃', true, 'le carbone qui porte OH'], ['le propan-2-ol', 'CH₃–CHOH–CH₃', false, 'aucun'], ['l’alanine', 'CH₃–CH(NH₂)–COOH', true, 'le carbone lié à NH₂'],
    ['le 2-chloropropane', 'CH₃–CHCl–CH₃', false, 'aucun'], ['l’acide lactique', 'CH₃–CHOH–COOH', true, 'le carbone qui porte OH'], ['le 2-méthylbutan-2-ol', 'CH₃–C(CH₃)(OH)–CH₂–CH₃', false, 'aucun'], ['le 2-bromobutane', 'CH₃–CHBr–CH₂–CH₃', true, 'le carbone qui porte Br'],
  ].map(([nom, f, chiral, c], k) => ({ nom, f, chiral, c, k })),
  faire({ nom, f, chiral, c, k }) {
    return {
      enonce: `On étudie ${nom} (${f}). Possède-t-il un carbone asymétrique ?`,
      schema: becher(f),
      lignes: [
        choix('definition', 'La définition', 'Un carbone asymétrique porte :', tourner(['quatre groupes tous différents', 'quatre hydrogènes', 'une double liaison'], k), 'quatre groupes tous différents', 'Il faut quatre substituants différents.'),
        choix('carbone', 'Le carbone', `Dans ${nom}, le carbone asymétrique est :`, tourner(chiral ? [c, 'le carbone d’un CH₃', 'aucun'] : ['aucun', 'un carbone d’un CH₃', 'le carbone central'], k + 1), c, chiral ? 'Vérifiez les quatre groupes de ce carbone.' : 'Deux groupes identiques : pas de carbone asymétrique.'),
        choix('relation', 'Les isomères', 'Cette molécule :', ['existe sous deux énantiomères', 'n’a pas d’énantiomères'], chiral ? 'existe sous deux énantiomères' : 'n’a pas d’énantiomères', 'Énantiomères : images l’une de l’autre dans un miroir, non superposables.'),
        choix('physique', 'Propriétés', 'Deux énantiomères ont des températures d’ébullition :', tourner(['identiques', 'très différentes', 'sans rapport'], k + 2), 'identiques', 'Ils ne se distinguent que par leur pouvoir rotatoire et leurs interactions chirales.'),
      ],
    };
  },
};

const biot = {
  id: 'biot', court: 'Loi de Biot', titre: 'Excès énantiomérique',
  cas: [[52, 2.0, 0.10, 4.2], [66, 1.0, 0.20, 9.9], [112, 1.0, 0.05, 2.8], [13.5, 2.0, 0.50, 8.1], [80, 1.0, 0.10, 6.0], [38, 2.0, 0.25, 9.5], [95, 1.0, 0.10, 7.6]].map(([a0, l, c, obs], k) => ({ a0, l, c, obs, k })),
  faire({ a0, l, c, obs, k }) {
    const max = a0 * l * c, ee = obs / max * 100;
    return {
      enonce: `Un mélange de deux énantiomères dévie la lumière de α = ${v(obs)}°. L’énantiomère pur, dans les mêmes conditions, a [α] = ${v(a0)}°·mL·g⁻¹·dm⁻¹, l = ${v(l)}${NB}dm, c = ${v(c.toFixed(2))}${NB}g/mL. Trouvez l’excès énantiomérique en %.`,
      schema: becher(`α mesuré = ${v(obs)}°`),
      lignes: [
        choix('loi', 'La loi de Biot', 'Elle s’écrit :', tourner(['α = [α] × l × c', 'α = [α] / (l × c)', 'α = l / ([α] × c)'], k), 'α = [α] × l × c', 'La déviation croît avec la longueur et la concentration.'),
        nombre('pur', 'Le pouvoir rotatoire attendu', { avant: `α pur = ${v(a0)} × ${v(l)} × ${v(c.toFixed(2))} =`, vrai: max, texte: ecrire(max, 2, 3), unite: '°', aide: 'On multiplie les trois valeurs.' }),
        nombre('ee', 'L’excès', { avant: `ee = ${v(obs)} / ${ecrire(max, 2, 3)} × 100 =`, vrai: ee, texte: ecrire(ee, 2, 3), unite: '%', aide: 'Rapport de la valeur mesurée à la valeur de l’énantiomère pur, en %.', pieges: [[max / obs * 100, 'Le rapport est à l’envers.']] }),
        choix('racemique', 'Le racémique', 'Un mélange racémique dévie la lumière de :', tourner(['0°', 'la valeur maximale', 'la moitié de la valeur maximale'], k + 1), '0°', 'Les deux effets se compensent.'),
      ],
    };
  },
};

const carbocation = {
  id: 'carbocation', court: 'Carbocations', titre: 'Intermédiaires et stabilité',
  cas: [['(C₂H₅)₂CH⁺', 2], ['CH₃–CH₂⁺', 1], ['(CH₃)₂CH⁺', 2], ['(CH₃)₃C⁺', 3], ['CH₃–CH⁺–CH₂–CH₃', 2], ['CH₃–CH₂–CH₂⁺', 1], ['(CH₃)₂C⁺–CH₂–CH₃', 3]].map(([f, d], k) => ({ f, d, k })),
  faire({ f, d, k }) {
    const nom = ['nullaire', 'primaire', 'secondaire', 'tertiaire'][d];
    return {
      enonce: `On étudie le carbocation ${f}. Quelle est sa classe, sa géométrie et sa stabilité ?`,
      schema: becher(f),
      lignes: [
        choix('classe', 'La classe', 'C’est un carbocation :', tourner(['nullaire', 'primaire', 'secondaire', 'tertiaire'].filter((x, i) => i !== (d + 2) % 4), k), nom, 'On compte les carbones liés au carbone chargé.'),
        choix('geometrie', 'La géométrie', 'Autour du carbone chargé, les liaisons sont :', tourner(['dans un plan (triangle)', 'vers les sommets d’un tétraèdre', 'alignées'], k + 1), 'dans un plan (triangle)', 'Trois liaisons, pas de doublet : elles se disposent à 120°.'),
        choix('stabilite', 'La stabilité', 'Sa stabilité, parmi les carbocations, est :', tourner(['faible', 'moyenne', 'forte'], k + 2), d >= 3 ? 'forte' : d === 2 ? 'moyenne' : 'faible', 'Plus le carbone chargé porte de groupes alkyle, plus il est stable.'),
        choix('attaque', 'La suite', 'Un nucléophile peut l’attaquer :', tourner(['des deux côtés du plan', 'd’un seul côté', 'par aucun côté'], k), 'des deux côtés du plan', 'C’est pourquoi on obtient souvent un mélange de stéréoisomères.'),
      ],
    };
  },
};

export const SYNTHESE_TSTL = { id: 'tstl-synthese-organique', sur: 'TSTL · Synthèse organique', familles: [ester, ccm, multi, types, stereo, biot, carbocation] };
