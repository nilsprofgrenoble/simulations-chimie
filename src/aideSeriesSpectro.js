// « L'aide qui s'efface » : TSTL (SPCL, chimie), spectroscopies. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
// pics : [déplacement ppm, nombre de traits du multiplet, intégration, ligne qui le révèle ou null]
const rmn = pics => ({ type: 'rmn', pics });

const MOL = [
  { nom: 'l’éthanol', f: 'CH₃–CH₂–OH', g: [['CH₃', 1.2, 3, 3], ['CH₂', 3.6, 4, 2], ['OH', 2.6, 1, 1]] },
  { nom: 'le propan-2-ol', f: '(CH₃)₂CH–OH', g: [['les deux CH₃', 1.2, 2, 6], ['CH', 4.0, 7, 1], ['OH', 2.2, 1, 1]] },
  { nom: 'l’éthanoate de méthyle', f: 'CH₃–COO–CH₃', g: [['CH₃ lié à C=O', 2.0, 1, 3], ['CH₃ lié à O', 3.7, 1, 3]] },
  { nom: 'l’éthanoate d’éthyle', f: 'CH₃–COO–CH₂–CH₃', g: [['CH₃ lié à C=O', 2.0, 1, 3], ['CH₂ lié à O', 4.1, 4, 2], ['CH₃ du groupe éthyle', 1.3, 3, 3]] },
  { nom: 'l’acide propanoïque', f: 'CH₃–CH₂–COOH', g: [['CH₃', 1.1, 3, 3], ['CH₂', 2.4, 4, 2], ['COOH', 11.5, 1, 1]] },
  { nom: 'la propanone', f: 'CH₃–CO–CH₃', g: [['les deux CH₃', 2.2, 1, 6]] },
  { nom: 'le méthoxyméthane', f: 'CH₃–O–CH₃', g: [['les deux CH₃', 3.3, 1, 6]] },
].map((m, k) => ({ ...m, k }));
const NOMS = ['singulet', 'doublet', 'triplet', 'quadruplet', 'quintuplet', 'sextuplet', 'heptuplet'];

const signaux = {
  id: 'signaux', court: 'Nombre de signaux', titre: 'RMN : combien de signaux ?',
  cas: MOL,
  faire({ nom, f, g, k }) {
    const n = g.length, sig = x => `${x} ${x > 1 ? 'signaux' : 'signal'}`;
    const sansOH = g.filter(x => x[0] !== 'OH'), grand = [...sansOH].sort((a, b) => b[1] - a[1])[0];
    return {
      enonce: `Dans ${nom} (${f}), prévoyez le nombre de signaux du spectre RMN du proton.${g.some(x => x[0] === 'OH') ? ' Le signal de OH a une position variable.' : ''}`,
      schema: rmn(g.map(([, d, m, i]) => [d, m, i, 'nombre'])),
      lignes: [
        choix('equivalents', 'Les protons équivalents', 'Des protons équivalents donnent :', tourner(['un seul signal', 'un signal chacun', 'aucun signal'], k), 'un seul signal', 'Même environnement chimique : même déplacement.'),
        choix('nombre', 'Le nombre de signaux', `Le spectre ${nom.startsWith('le ') ? 'du ' + nom.slice(3) : 'de ' + nom} compte :`, tourner([sig(n), sig(n + 1), sig(n + 2)], k + 1), sig(n), 'On compte les groupes de protons équivalents.'),
        choix('deplacement', 'Le plus déplacé', `${g.some(x => x[0] === 'OH') ? 'OH mis à part, le' : 'Le'} signal au plus grand déplacement vient de :`, tourner(sansOH.length > 1 ? sansOH.map(x => x[0]).slice(0, 3) : [sansOH[0][0], 'aucun proton', 'les carbones'], k + 2), grand[0], 'Un proton proche d’un oxygène est déplacé vers les grandes valeurs.'),
        choix('aire', 'La courbe d’intégration', 'La hauteur des marches de l’intégration est proportionnelle :', tourner(['au nombre de protons du signal', 'au déplacement chimique', 'au nombre de voisins'], k), 'au nombre de protons du signal', 'L’intégration compte les protons.'),
      ],
    };
  },
};

const multiplet = {
  id: 'multiplet', court: 'Multiplicité', titre: 'RMN : la règle des (n + 1)',
  cas: [
    { nom: 'l’éthanol', cible: 'CH₃', n: 2, v: 'CH₂', H: 3, d: 1.2 }, { nom: 'l’éthanol', cible: 'CH₂', n: 3, v: 'CH₃', H: 2, d: 3.6 }, { nom: 'le propan-2-ol', cible: 'CH', n: 6, v: 'deux CH₃', H: 1, d: 4.0 },
    { nom: 'le propan-2-ol', cible: 'CH₃', n: 1, v: 'CH', H: 6, d: 1.2 }, { nom: 'l’acide propanoïque', cible: 'CH₂', n: 3, v: 'CH₃', H: 2, d: 2.4 }, { nom: 'le 1,1-dichloroéthane', cible: 'CH', n: 3, v: 'CH₃', H: 1, d: 5.9 }, { nom: 'l’éthanoate de méthyle', cible: 'CH₃ lié à O', n: 0, v: 'aucun proton', H: 3, d: 3.7 },
  ].map((c, k) => ({ ...c, k })),
  faire({ nom, cible, n, v: voisin, H, d, k }) {
    const nm = NOMS[n];
    return {
      enonce: `Dans ${nom}, quelle est la forme du signal du groupe ${cible} (voisins : ${voisin}) ?`,
      schema: rmn([[d, n + 1, H, 'forme']]),
      lignes: [
        choix('voisins', 'Les voisins', 'Le nombre de protons voisins est :', tourner([String(n), String(n + 1), String(n + 2)], k), String(n), 'On compte les protons portés par les carbones voisins.'),
        choix('regle', 'La règle', 'Avec n voisins équivalents, le signal a :', tourner(['n + 1 traits', 'n traits', '2n traits'], k + 1), 'n + 1 traits', 'C’est la règle des (n + 1).'),
        choix('forme', 'La forme', 'Le signal est un :', tourner([nm, NOMS[n + 1] || NOMS[n - 1], NOMS[n + 2] || NOMS[n - 2] || NOMS[1]], k + 2), nm, `${n} + 1 = ${n + 1}.`),
        choix('aire', 'L’intégration', 'L’intégration de ce signal correspond à :', tourner(new Set([H, n, H + 2]).size === 3 ? [`${H} H`, `${n} H`, `${H + 2} H`] : [`${H} H`, `${H + 1} H`, `${H + 2} H`], k), `${H} H`, 'L’intégration compte les protons du groupe, pas les voisins.'),
      ],
    };
  },
};

const integration = {
  id: 'integration', court: 'Intégration', titre: 'RMN : compter les protons',
  cas: [
    { nom: 'l’éthanol', f: 'C₂H₆O', H: 6, m: [20, 10, 30], pics: [[3.6, 4], [2.6, 1], [1.2, 3]] },
    { nom: 'l’éthanoate d’éthyle', f: 'C₄H₈O₂', H: 8, m: [12, 18, 18], pics: [[4.1, 4], [2.0, 1], [1.3, 3]] },
    { nom: 'l’acide propanoïque', f: 'C₃H₆O₂', H: 6, m: [8, 16, 24], pics: [[11.5, 1], [2.4, 4], [1.1, 3]] },
    { nom: 'le propan-2-ol', f: 'C₃H₈O', H: 8, m: [6, 6, 36], pics: [[4.0, 7], [2.2, 1], [1.2, 2]] },
    { nom: 'l’éthanoate de méthyle', f: 'C₃H₆O₂', H: 6, m: [15, 15], pics: [[3.7, 1], [2.0, 1]] },
    { nom: 'le 1-chloropropane', f: 'C₃H₇Cl', H: 7, m: [14, 14, 21], pics: [[3.5, 3], [1.8, 6], [1.0, 3]] },
    { nom: 'le 2-méthylpropanoate de méthyle', f: 'C₅H₁₀O₂', H: 10, m: [18, 6, 36], pics: [[3.7, 1], [2.55, 7], [1.2, 2]] },
  ].map((c, k) => ({ ...c, k })),
  faire({ nom, f, H, m, pics, k }) {
    const tot = m.reduce((a, b) => a + b, 0), unit = tot / H, n1 = Math.round(m[0] / unit);
    const grp = n1 > 1 ? `un groupe de ${n1} protons équivalents` : 'un seul proton';
    return {
      enonce: `Le spectre RMN ${nom.startsWith('le ') ? 'du ' + nom.slice(3) : 'de ' + nom} (${f}) montre, de gauche à droite, des marches de ${m.join(' ; ')} (hauteurs en mm). Trouvez le nombre de protons du signal de la première marche (sans unité).`,
      schema: rmn(pics.map(([d, t], i) => [d, t, m[i], null])),
      lignes: [
        choix('total', 'La somme des marches', 'La hauteur totale vaut :', tourner([`${tot} mm`, `${m[0]} mm`, `${tot * 2} mm`], k), `${tot} mm`, 'On additionne les marches : elles représentent tous les protons.'),
        choix('parH', 'La hauteur pour un proton', `Avec ${H} protons, un proton correspond à :`, tourner(new Set([unit, unit * 2, H]).size === 3 ? [`${v(unit)} mm`, `${v(unit * 2)} mm`, `${H} mm`] : [`${v(unit)} mm`, `${v(unit * 2)} mm`, `${v(unit * 3)} mm`], k + 1), `${v(unit)} mm`, 'Hauteur totale divisée par le nombre total de protons.'),
        nombre('protons', 'La première marche', { avant: `${m[0]} / ${v(unit)} =`, vrai: n1, texte: String(n1), unite: 'sans unité', aide: 'Divisez la marche par la hauteur d’un proton.' }),
        choix('conclusion', 'Que dit cette marche ?', 'Cette marche correspond à :', tourner([grp, `${n1} proton${n1 > 1 ? 's' : ''} voisin${n1 > 1 ? 's' : ''}`, `un déplacement de ${n1} ppm`], k + 2), grp, 'L’intégration compte les protons du groupe.'),
      ],
    };
  },
};

const photon = {
  id: 'photon', court: 'Photon', titre: 'Énergie d’un photon',
  cas: [['UV', 250], ['visible', 500], ['visible', 620], ['UV', 210], ['IR', 3000], ['visible', 450], ['IR', 5800]].map(([domaine, l], k) => ({ domaine, l, k })),
  faire({ domaine, l, k }) {
    const E = 6.63e-34 * 3.0e8 / (l * 1e-9);
    const t = ecrire(E * 1e19, 2, 3);
    return {
      enonce: `Une radiation ${domaine === 'UV' ? 'ultraviolette' : domaine === 'IR' ? 'infrarouge' : 'visible'} de longueur d’onde λ = ${l >= 1000 ? `${Math.floor(l / 1000)}${NB}${String(l % 1000).padStart(3, '0')}` : l}${NB}nm est absorbée (h = 6,63×10⁻³⁴${NB}J·s ; c = 3,0×10⁸${NB}m/s). Trouvez l’énergie du photon, en 10⁻¹⁹ J.`,
      schema: { type: 'spectre', l },
      lignes: [
        choix('formule', 'La relation', 'L’énergie d’un photon vaut :', tourner(['E = h × c / λ', 'E = h × λ / c', 'E = h / (c × λ)'], k), 'E = h × c / λ', 'Plus λ est petite, plus l’énergie est grande.'),
        choix('unite', 'La longueur d’onde en mètres', `${l} nm vaut :`, tourner([sci(l * 1e-9) + ' m', sci(l * 1e-6) + ' m', sci(l * 1e-12) + ' m'], k + 1), sci(l * 1e-9) + ' m', '1 nm = 10⁻⁹ m.'),
        nombre('energie', 'L’énergie', { avant: `E = 6,63×10⁻³⁴ × 3,0×10⁸ / ${sci(l * 1e-9)} =`, vrai: E * 1e19, texte: t, unite: '×10⁻¹⁹ J', aide: 'Le résultat est de l’ordre de 10⁻¹⁹ J.' }),
        choix('effet', 'Ce que provoque ce rayonnement', 'Cette radiation fait plutôt :', tourner(['vibrer les liaisons', 'changer les électrons de niveau', 'tourner les noyaux seulement'], k + 2), domaine === 'IR' ? 'vibrer les liaisons' : 'changer les électrons de niveau', 'IR : vibrations des liaisons. UV et visible : transitions électroniques.'),
      ],
    };
  },
};

const LIAISONS = { 'un alcool': 'O–H seule', 'une cétone': 'C=O seule', 'un acide carboxylique': 'C=O et O–H', 'un ester': 'C=O seule', 'un aldéhyde': 'C=O et C–H', 'une amine': 'N–H seule', 'un alcène': 'C=C seule' };
const ir = {
  id: 'ir', court: 'Spectre IR', titre: 'Reconnaître une fonction en IR',
  cas: [['un alcool', 'O–H lié (3200 à 3400 cm⁻¹, large)', [[3300, 'large']]], ['une cétone', 'C=O (vers 1715 cm⁻¹)', [[1715, 'fin']]], ['un acide carboxylique', 'O–H très large (2500 à 3200 cm⁻¹) et C=O (vers 1710 cm⁻¹)', [[2900, 'large'], [1710, 'fin']]], ['un ester', 'C=O (vers 1740 cm⁻¹) et pas de O–H', [[1740, 'fin']]], ['un aldéhyde', 'C=O (vers 1725 cm⁻¹) et C–H aldéhyde (vers 2750 cm⁻¹)', [[2750, 'fin'], [1725, 'fin']]], ['une amine', 'N–H (3300 à 3500 cm⁻¹)', [[3400, 'fin']]], ['un alcène', 'C=C (vers 1650 cm⁻¹)', [[1650, 'fin']]]]
    .map(([fam, b, bandes], k) => ({ fam, b, bandes, k })),
  faire({ fam, b, bandes, k }) {
    const autres = ['un alcool', 'une cétone', 'un acide carboxylique', 'un ester', 'un aldéhyde', 'une amine', 'un alcène'].filter(x => x !== fam);
    return {
      enonce: `Un spectre IR montre : ${b}. Quelle famille reconnaissez-vous ?`,
      schema: { type: 'ir', bandes },
      lignes: [
        choix('axe', 'La lecture', 'En abscisse d’un spectre IR, on lit :', tourner(['le nombre d’onde, en cm⁻¹', 'la longueur d’onde, en nm', 'le déplacement, en ppm'], k), 'le nombre d’onde, en cm⁻¹', 'Les bandes pointent vers le bas : la transmittance diminue.'),
        choix('liaison', 'Les liaisons', 'Les bandes citées viennent de :', tourner([LIAISONS[fam], ...['C=O seule', 'O–H seule', 'C=C seule', 'N–H seule', 'C=O et O–H'].filter(x => x !== LIAISONS[fam]).slice(k % 2, k % 2 + 2)], k + 1), LIAISONS[fam], 'Comparez chaque bande aux valeurs données dans l’énoncé.'),
        choix('famille', 'La famille', 'La molécule est :', tourner([fam, autres[k % autres.length], autres[(k + 2) % autres.length]], k + 2), fam, 'On utilise toutes les bandes données ensemble.'),
        choix('preuve', 'La preuve', 'Pour confirmer la molécule entière, on :', tourner(['compare au spectre RMN ou à une référence', 'regarde la couleur', 'pèse l’échantillon'], k), 'compare au spectre RMN ou à une référence', 'L’IR donne les fonctions, pas toute la structure.'),
      ],
    };
  },
};

const etalonnage = {
  id: 'etalonnage', court: 'Étalonnage', titre: 'Doser par spectrophotométrie UV-visible',
  cas: [[0.050, 0.40, 0.32], [0.020, 0.50, 0.35], [0.10, 0.80, 0.48], [0.040, 0.60, 0.45], [0.010, 0.25, 0.60], [0.080, 0.64, 0.40], [0.030, 0.45, 0.30]].map(([c1, A1, Ax], k) => ({ c1, A1, Ax, k })),
  faire({ c1, A1, Ax, k }) {
    const cx = c1 * Ax / A1;
    return {
      enonce: `À 520 nm, un étalon de concentration ${v(c1.toFixed(3))}${NB}mol/L a une absorbance A = ${v(A1.toFixed(2))} et le blanc A = 0. La solution inconnue a A = ${v(Ax.toFixed(2))}. Trouvez sa concentration en mol/L.`,
      schema: { type: 'etalonnage', c1, s1: A1, sx: Ax, y: 'A', x: 'c', ligne: 'concentration' },
      lignes: [
        choix('loi', 'La loi', 'La loi de Beer-Lambert dit que A est :', tourner(['proportionnelle à la concentration', 'inversement proportionnelle à la concentration', 'indépendante de la concentration'], k), 'proportionnelle à la concentration', 'A = k × c, pour des solutions diluées.'),
        choix('longueur', 'Le choix de λ', 'On se place de préférence à la longueur d’onde :', tourner(['du maximum d’absorption', 'du minimum d’absorption', 'choisie au hasard'], k + 1), 'du maximum d’absorption', 'La mesure y est la plus sensible.'),
        nombre('concentration', 'La concentration', { avant: `c = ${v(c1.toFixed(3))} × ${v(Ax.toFixed(2))} / ${v(A1.toFixed(2))} =`, vrai: cx, texte: ecrire(cx, 2, 3), unite: 'mol/L', aide: 'Produit en croix sur la droite d’étalonnage.', pieges: [[c1 * A1 / Ax, 'Le rapport est à l’envers.']] }),
        choix('limite', 'La limite', 'Si la solution inconnue avait une absorbance bien plus forte que les étalons :', tourner(['on la dilue avant de mesurer', 'on prolonge la droite sans précaution', 'on change la loi'], k + 2), 'on la dilue avant de mesurer', 'La loi n’est sûre que dans le domaine étalonné.'),
      ],
    };
  },
};

export const SPECTRO_TSTL = { id: 'tstl-spectroscopies', sur: 'TSTL · Spectroscopies', familles: [signaux, multiplet, integration, photon, ir, etalonnage] };
