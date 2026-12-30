// « L'aide qui s'efface » : TSTL (SPCL, chimie), acides et bases. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, molL, exposant, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const axe = (marques, zones) => ({ type: 'axe', marques, zones });

const phFort = {
  id: 'ph', court: 'pH et dilution', titre: 'pH d’un acide fort ou d’une base forte',
  cas: [
    { nom: 'd’acide chlorhydrique', acide: true, e: 2, m: 1 }, { nom: 'de soude', acide: false, e: 2, m: 1 }, { nom: 'd’acide nitrique', acide: true, e: 3, m: 2 },
    { nom: 'de potasse', acide: false, e: 3, m: 5 }, { nom: 'd’acide chlorhydrique', acide: true, e: 2, m: 5 }, { nom: 'de soude', acide: false, e: 2, m: 4 }, { nom: 'd’acide chlorhydrique', acide: true, e: 4, m: 2 },
  ],
  faire({ nom, acide, e, m }) {
    const c = m * 10 ** -e, pH = acide ? -Math.log10(c) : 14 + Math.log10(c), ion = acide ? 'H₃O⁺' : 'HO⁻', autre = acide ? 'HO⁻' : 'H₃O⁺';
    const t = x => x.toFixed(2).replace('.', ','), dil = acide ? pH + 1 : pH - 1;
    const conc = `[${ion}] = ${molL(c)}`;
    return {
      enonce: `Une solution ${nom} a une concentration c = ${molL(c)}. Calculez son pH (sans unité), puis prévoyez l’effet d’une dilution par 10. Ke = 1,0×10⁻¹⁴.`,
      schema: axe([[pH, `pH = ${t(pH)}`, 'ph'], [dil, `dilué : ${t(dil)}`, 'dilution']], []),
      lignes: [
        choix('espece', 'L’ion apporté', 'La solution apporte, totalement :', tourner([conc, `[${autre}] = ${molL(c)}`, `[${ion}] = ${molL(c / 10)}`], e + m), conc, acide ? 'Un acide fort réagit totalement avec l’eau et forme H₃O⁺.' : 'Une base forte libère totalement des ions HO⁻.'),
        choix('formule', 'La formule du pH', 'Ici, le pH se calcule par :', tourner(['pH = − log c', 'pH = 14 + log c', 'pH = log c'], e), acide ? 'pH = − log c' : 'pH = 14 + log c', 'pH = − log [H₃O⁺] ; pour une base, [H₃O⁺] = Ke / [HO⁻].'),
        nombre('ph', 'Le pH', { avant: 'pH =', vrai: pH, texte: t(pH), unite: 'sans unité', aide: acide ? 'pH = − log c.' : 'pH = 14 + log c.', pieges: [[14 - pH, 'Vérifiez : un acide a un pH inférieur à 7, une base un pH supérieur à 7.']] }),
        choix('dilution', 'Après dilution par 10', 'Après dilution par 10, le pH vaut :', tourner([t(dil), t(acide ? pH - 1 : pH + 1), t(pH / 10)], m), t(dil), 'Diluer rapproche le pH de 7, d’une unité quand on dilue par 10.'),
      ],
    };
  },
};

const ACIDES = [
  { AH: 'CH₃COOH', A: 'CH₃COO⁻', nom: 'acide éthanoïque', pKa: 4.8 }, { AH: 'HCOOH', A: 'HCOO⁻', nom: 'acide méthanoïque', pKa: 3.8 },
  { AH: 'NH₄⁺', A: 'NH₃', nom: 'ion ammonium', pKa: 9.2 }, { AH: 'HF', A: 'F⁻', nom: 'acide fluorhydrique', pKa: 3.2 },
  { AH: 'HClO', A: 'ClO⁻', nom: 'acide hypochloreux', pKa: 7.5 }, { AH: 'C₆H₅COOH', A: 'C₆H₅COO⁻', nom: 'acide benzoïque', pKa: 4.2 }, { AH: 'HNO₂', A: 'NO₂⁻', nom: 'acide nitreux', pKa: 3.3 },
];

const faible = {
  id: 'ka', court: 'Ka et force', titre: 'Un acide faible dans l’eau',
  cas: ACIDES.map((a, k) => ({ ...a, k, autre: ACIDES[(k + 2) % ACIDES.length] })),
  faire({ AH, A, nom, pKa, autre, k }) {
    const eq = `${AH} + H₂O ⇌ ${A} + H₃O⁺`, ka = `[${A}] × [H₃O⁺] / [${AH}]`, plusFort = pKa < autre.pKa ? AH : autre.AH;
    return {
      enonce: `On dissout dans l’eau l’espèce ${AH} (${nom}, pKa = ${v(pKa)}). Comparez-la à ${autre.AH} (pKa = ${v(autre.pKa)}).`,
      schema: axe([[pKa, `${AH} : ${v(pKa)}`, null], [autre.pKa, `${autre.AH} : ${v(autre.pKa)}`, null]], []),
      lignes: [
        choix('equation', 'La réaction avec l’eau', 'L’équation est :', tourner([eq, `${AH} + H₂O → ${A} + H₃O⁺`, `${A} + H₂O ⇌ ${AH} + HO⁻`], k), eq, 'Un acide faible cède un proton à l’eau, et la réaction n’est pas totale.'),
        choix('ka', 'La constante d’acidité', 'Ka s’écrit :', tourner([ka, `[${AH}] / ([${A}] × [H₃O⁺])`, `[${A}] × [H₃O⁺]`], k + 1), ka, 'Les produits en haut, le réactif en bas ; l’eau, solvant, n’apparaît pas.'),
        choix('force', 'Le plus fort', 'Des deux acides, le plus fort est :', [AH, autre.AH], plusFort, 'Plus le pKa est petit, plus l’acide est fort.'),
        choix('dilution', 'Si on dilue', `Quand on dilue la solution de ${AH}, son coefficient de dissociation :`, tourner(['augmente', 'diminue', 'ne change pas'], k + 2), 'augmente', 'Plus la solution est diluée, plus la proportion de molécules dissociées est grande (Ka, lui, ne change pas).'),
      ],
    };
  },
};

const predominance = {
  id: 'predominance', court: 'Prédominance', titre: 'Qui prédomine à ce pH ?',
  cas: [[0, 2.8], [1, 5.8], [2, 7.2], [3, 4.2], [4, 9.5], [5, 3.2], [6, 5.3]].map(([i, pH], k) => ({ ...ACIDES[i], pH, k })),
  faire({ AH, A, pKa, pH, k }) {
    const acide = pH < pKa, forme = acide ? AH : A, d = Math.round((pH - pKa) * 10) / 10, rap = x => `10${exposant(x)}`;
    const ecart = Math.round(Math.abs(d));
    return {
      enonce: `Le couple ${AH} / ${A} a un pKa de ${v(pKa)}. La solution est à pH ${v(pH)}. Quelle forme prédomine ?`,
      schema: axe([[pKa, `pKa = ${v(pKa)}`, 'frontiere'], [pH, `pH = ${v(pH)}`, null]], [[0, pKa, AH, 'forme'], [pKa, 14, A, 'forme']]),
      lignes: [
        choix('frontiere', 'La frontière', 'Les deux formes sont en quantités égales à :', tourner([`pH = ${v(pKa)}`, 'pH = 7', `pH = ${v(Math.round((14 - pKa) * 10) / 10)}`], k), `pH = ${v(pKa)}`, 'La frontière du diagramme de prédominance est le pKa.'),
        choix('forme', 'La forme qui prédomine', `À pH ${v(pH)}, la forme majoritaire est :`, [AH, A], forme, 'pH inférieur au pKa : la forme acide. Au-dessus : la forme basique.'),
        choix('rapport', 'Le rapport', `[${A}] / [${AH}] vaut environ :`, tourner([rap(d > 0 ? ecart : -ecart), rap(d > 0 ? -ecart : ecart), '1'], k + 1), rap(d > 0 ? ecart : -ecart), 'pH = pKa + log ([base] / [acide]) : l’écart pH − pKa donne la puissance de dix.'),
        choix('ajout', 'Si on change le pH', acide ? `Pour que ${A} devienne majoritaire, il faut ajouter :` : `Pour que ${AH} devienne majoritaire, il faut ajouter :`, ['un acide', 'une base'], acide ? 'une base' : 'un acide', acide ? 'Il faut monter le pH au-dessus du pKa.' : 'Il faut descendre le pH sous le pKa.'),
      ],
    };
  },
};

const reaction = {
  id: 'reaction', court: 'Réaction et K', titre: 'Une réaction acide-base est-elle totale ?',
  // l'acide du premier couple réagit avec la base du second
  cas: [[0, -1], [1, 2], [0, 2], [3, 0], [6, 4], [5, 2], [4, 0]].map(([i, j], k) => ({ i, j, k })),
  faire({ i, j, k }) {
    const eau = { AH: 'H₂O', A: 'HO⁻', pKa: 14 }, a = ACIDES[i], b = j < 0 ? eau : ACIDES[j], d = Math.round((b.pKa - a.pKa) * 10) / 10;
    const p = x => sci(10 ** x), K = p(d), eq = `${a.AH} + ${b.A} → ${a.A} + ${b.AH}`, totale = d >= 4;
    return {
      enonce: `On mélange une solution contenant ${a.AH} (pKa du couple ${a.AH}/${a.A} : ${v(a.pKa)}) et une solution contenant ${b.A} (pKa du couple ${b.AH}/${b.A} : ${v(b.pKa)}). La réaction est-elle totale (on la considère totale si K dépasse 10⁴) ?`,
      schema: axe([[a.pKa, `${a.AH}/${a.A}`, null], [b.pKa, `${b.AH}/${b.A}`, null]], []),
      lignes: [
        choix('equation', 'L’équation', 'La réaction entre ces deux espèces s’écrit :', tourner([eq, `${a.A} + ${b.AH} → ${a.AH} + ${b.A}`, `${a.AH} + ${b.AH} → ${a.A} + ${b.A}`], k), eq, 'L’acide cède un proton à la base.'),
        choix('expression', 'La formule de K', 'La constante de cette réaction vaut :', tourner(['10 puissance (pKa base − pKa acide)', '10 puissance (pKa acide − pKa base)', 'pKa acide + pKa base'], k + 1), '10 puissance (pKa base − pKa acide)', `On part du pKa du couple qui reçoit le proton (${b.AH}/${b.A}), moins celui qui le cède.`),
        choix('k', 'La valeur de K', 'Ici K vaut :', tourner([K, p(-d), p(Math.round((a.pKa + b.pKa) * 10) / 10)], k + 2), K, `${v(b.pKa)} − ${v(a.pKa)} = ${v(d)} : K vaut 10 puissance ${v(d)}.`),
        choix('totale', 'La conclusion', 'La réaction est :', ['totale', 'limitée'], totale ? 'totale' : 'limitée', 'On compare K à 10⁴.'),
      ],
    };
  },
};

const tampon = {
  id: 'tampon', court: 'Tampon', titre: 'pH d’une solution tampon',
  cas: [[0, 0.10, 0.10], [0, 0.20, 0.10], [2, 0.10, 0.050], [1, 0.050, 0.10], [4, 0.10, 0.20], [5, 0.020, 0.020], [0, 0.030, 0.15]].map(([i, nb, na], k) => ({ ...ACIDES[i], nb, na, k })),
  faire({ AH, A, pKa, nb, na, k }) {
    const pH = pKa + Math.log10(nb / na), t = pH.toFixed(2).replace('.', ',');
    const q = x => ecrire(x, 2, 2), rel = `pH = pKa + log ([${A}] / [${AH}])`;
    return {
      enonce: `Une solution contient ${AH} à ${q(na)}${NB}mol/L et ${A} à ${q(nb)}${NB}mol/L (pKa = ${v(pKa)}). Calculez son pH (sans unité).`,
      schema: axe([[pKa, `pKa = ${v(pKa)}`, null], [pH, `pH = ${t}`, 'ph']], []),
      lignes: [
        choix('relation', 'La relation', 'La relation de Henderson-Hasselbalch s’écrit :', tourner([rel, `pH = pKa + log ([${AH}] / [${A}])`, `pH = pKa − [${A}] / [${AH}]`], k), rel, 'La base au numérateur : plus il y a de base, plus le pH est grand.'),
        nombre('ph', 'Le pH', { avant: `pH = ${v(pKa)} + log (${q(nb)} / ${q(na)}) =`, vrai: pH, texte: t, unite: 'sans unité', aide: 'Calculez le rapport, puis son logarithme, et ajoutez le pKa.', pieges: [[pKa + Math.log10(na / nb), 'Le rapport est à l’envers : la base au numérateur.']] }),
        choix('ajout', 'On ajoute un peu d’acide fort', 'Le pH :', tourner(['baisse très peu', 'baisse beaucoup', 'ne change pas du tout'], k + 1), 'baisse très peu', `${A} consomme l’acide ajouté : c’est le rôle d’un tampon.`),
        choix('dilution', 'On dilue avec de l’eau', 'Le pH :', tourner(['reste à peu près le même', 'monte d’une unité', 'devient égal à 7'], k + 2), 'reste à peu près le même', 'Les deux concentrations sont divisées par le même nombre : leur rapport ne change pas.'),
      ],
    };
  },
};

const INDICATEURS = [['l’hélianthine (3,1 à 4,4)', 3.1, 4.4], ['le bleu de bromothymol (6,0 à 7,6)', 6.0, 7.6], ['la phénolphtaléine (8,2 à 10)', 8.2, 10]];
const titrage = {
  id: 'titrage', court: 'Titrage', titre: 'Titrage d’un acide par la soude',
  // acide faible (pKa) ou fort ; pHe : pH à l'équivalence
  cas: [
    { AH: 'CH₃COOH', pKa: 4.8, VA: 10, cB: 0.10, Ve: 12.0, pHe: 8.7 }, { AH: 'HCl', VA: 20, cB: 0.10, Ve: 14.0, pHe: 7.0 }, { AH: 'HCOOH', pKa: 3.8, VA: 10, cB: 0.10, Ve: 8.4, pHe: 8.3 },
    { AH: 'C₆H₅COOH', pKa: 4.2, VA: 20, cB: 0.050, Ve: 9.6, pHe: 8.3 }, { AH: 'HNO₃', VA: 10, cB: 0.050, Ve: 16.2, pHe: 7.0 }, { AH: 'CH₃COOH', pKa: 4.8, VA: 25, cB: 0.20, Ve: 10.5, pHe: 8.8 }, { AH: 'HClO', pKa: 7.5, VA: 10, cB: 0.10, Ve: 11.0, pHe: 9.8 },
  ].map((c, k) => ({ ...c, k })),
  faire({ AH, pKa, VA, cB, Ve, pHe, k }) {
    const cA = cB * Ve / VA, t = ecrire(cA, 2, 3), ind = INDICATEURS.find(([, a, b]) => pHe >= a && pHe <= b) || INDICATEURS[2];
    const rel = 'cA × VA = cB × Ve';
    const demi = pKa ? `le pKa, soit ${v(pKa)}` : '7';
    return {
      enonce: `On titre ${VA}${NB}mL d’une solution de ${AH} (${pKa ? `acide faible, pKa = ${v(pKa)}` : 'acide fort'}) par de la soude à ${ecrire(cB, 2, 2)}${NB}mol/L. L’équivalence est à Ve = ${ecrire(Ve, 3, 3)}${NB}mL. Trouvez la concentration de l’acide en mol/L.`,
      schema: { type: 'titrage', Ve, pHe, pKa: pKa || null },
      lignes: [
        choix('equivalence', 'À l’équivalence', 'La relation à l’équivalence est :', tourner([rel, 'cA × Ve = cB × VA', 'cA = cB'], k), rel, 'On a versé autant de HO⁻ qu’il y avait d’acide.'),
        nombre('concentration', 'La concentration', { avant: `cA = ${ecrire(cB, 2, 2)} × ${ecrire(Ve, 3, 3)} / ${VA} =`, vrai: cA, texte: t, unite: 'mol/L', aide: 'Divisez cB × Ve par VA : les deux volumes dans la même unité.', pieges: [[cB * VA / Ve, 'Les volumes sont inversés.']] }),
        choix('demi', pKa ? 'À la demi-équivalence' : 'Le pH à l’équivalence', pKa ? 'À V = Ve / 2, le pH vaut :' : 'À l’équivalence, le pH vaut :', tourner(pKa ? [demi, '7', `${v(pHe)}`] : ['7', '1', '12'], k + 1), demi, pKa ? 'À la demi-équivalence, il reste autant d’acide que de base formée.' : 'Acide fort et base forte : la solution est neutre à l’équivalence.'),
        choix('indicateur', 'L’indicateur', `Le pH à l’équivalence vaut ${v(Math.round(pHe * 10) / 10)}. On choisit :`, INDICATEURS.map(i => i[0]), ind[0], 'La zone de virage doit contenir le pH à l’équivalence.'),
      ],
    };
  },
};

export const ACIDES_TSTL = { id: 'tstl-acides-bases', sur: 'TSTL · Acides et bases', familles: [phFort, faible, predominance, reaction, tampon, titrage] };
