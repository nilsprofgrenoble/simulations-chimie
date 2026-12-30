// « L'aide qui s'efface » : TSTL (SPCL, chimie), acides et bases. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { phTitrage } from './aideCourbes.js';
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
      enonce: `Une solution ${nom} a une concentration c = ${molL(c)}. Calculez son pH (sans unité), puis prévoyez l’effet d’une dilution par 10. K_e = 1,0×10⁻¹⁴.`,
      schema: axe([[pH, `pH = ${t(pH)}`, 'ph'], [dil, `dilué : ${t(dil)}`, 'dilution']], []),
      lignes: [
        choix('espece', 'L’ion apporté', 'La solution apporte, totalement :', tourner([conc, `[${autre}] = ${molL(c)}`, `[${ion}] = ${molL(c / 10)}`], e + m), conc, acide ? 'Un acide fort réagit totalement avec l’eau et forme H₃O⁺.' : 'Une base forte libère totalement des ions HO⁻.'),
        choix('formule', 'La formule du pH', 'Ici, le pH se calcule par :', tourner(['pH = − log c', 'pH = 14 + log c', 'pH = log c'], e), acide ? 'pH = − log c' : 'pH = 14 + log c', 'pH = − log [H₃O⁺] ; pour une base, [H₃O⁺] = K_e / [HO⁻].'),
        nombre('ph', 'Le pH', { avant: acide ? `pH = − log ${sci(c)} =` : `pH = 14 + log ${sci(c)} =`, vrai: pH, texte: t(pH), unite: 'sans unité', aide: acide ? 'pH = − log c.' : 'pH = 14 + log c.', pieges: [[14 - pH, 'Vérifiez : un acide a un pH inférieur à 7, une base un pH supérieur à 7.']] }),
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
  id: 'ka', court: 'K_A et force', titre: 'Un acide faible dans l’eau',
  cas: ACIDES.map((a, k) => ({ ...a, k, autre: ACIDES[(k + 2) % ACIDES.length] })),
  faire({ AH, A, nom, pKa, autre, k }) {
    const eq = `${AH} + H₂O ⇌ ${A} + H₃O⁺`, ka = `[${A}] × [H₃O⁺] / [${AH}]`, plusFort = pKa < autre.pKa ? AH : autre.AH;
    return {
      enonce: `On dissout dans l’eau l’${nom} ${AH} (pK_A = ${v(pKa)}). Comparez-le à ${autre.AH} (pK_A = ${v(autre.pKa)}).`,
      schema: axe([[pKa, `${AH} : ${v(pKa)}`, null], [autre.pKa, `${autre.AH} : ${v(autre.pKa)}`, null]], []),
      lignes: [
        choix('equation', 'La réaction avec l’eau', 'L’équation est :', tourner([eq, `${AH} + H₂O → ${A} + H₃O⁺`, `${A} + H₂O ⇌ ${AH} + HO⁻`], k), eq, 'Un acide faible cède un proton à l’eau, et la réaction n’est pas totale.'),
        choix('ka', 'La constante d’acidité', 'K_A s’écrit :', tourner([ka, `[${AH}] / ([${A}] × [H₃O⁺])`, `[${A}] × [H₃O⁺]`], k + 1), ka, 'Les produits en haut, le réactif en bas ; l’eau, solvant, n’apparaît pas.'),
        choix('force', 'Le plus fort', 'Des deux acides, le plus fort est :', [AH, autre.AH], plusFort, 'Plus le pK_A est petit, plus l’acide est fort.'),
        choix('dilution', 'Si on dilue', `Quand on dilue la solution de ${AH}, son coefficient de dissociation :`, tourner(['augmente', 'diminue', 'ne change pas'], k + 2), 'augmente', 'Plus la solution est diluée, plus la proportion de molécules dissociées est grande (K_A, lui, ne change pas).'),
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
      enonce: `Le couple ${AH} / ${A} a un pK_A de ${v(pKa)}. La solution est à pH ${v(pH)}. Quelle forme prédomine ?`,
      schema: axe([[pKa, `pK_A = ${v(pKa)}`, 'frontiere'], [pH, `pH = ${v(pH)}`, null]], [[0, pKa, AH, 'forme'], [pKa, 14, A, 'forme']]),
      lignes: [
        choix('frontiere', 'La frontière', 'Les deux formes sont en quantités égales à :', tourner([`pH = ${v(pKa)}`, 'pH = 7', `pH = ${v(Math.round((14 - pKa) * 10) / 10)}`], k), `pH = ${v(pKa)}`, 'La frontière du diagramme de prédominance est le pK_A.'),
        choix('forme', 'La forme qui prédomine', `À pH ${v(pH)}, la forme majoritaire est :`, [AH, A], forme, 'pH inférieur au pK_A : la forme acide. Au-dessus : la forme basique.'),
        choix('rapport', 'Le rapport', `[${A}] / [${AH}] vaut environ :`, tourner([rap(d > 0 ? ecart : -ecart), rap(d > 0 ? -ecart : ecart), '1'], k + 1), rap(d > 0 ? ecart : -ecart), 'pH = pK_A + log ([base] / [acide]) : l’écart pH − pK_A donne la puissance de dix.'),
        choix('ajout', 'Si on change le pH', acide ? `Pour que ${A} devienne majoritaire, il faut ajouter :` : `Pour que ${AH} devienne majoritaire, il faut ajouter :`, ['un acide', 'une base'], acide ? 'une base' : 'un acide', acide ? 'Il faut monter le pH au-dessus du pK_A.' : 'Il faut descendre le pH sous le pK_A.'),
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
      enonce: `On mélange une solution contenant ${a.AH} (pK_A du couple ${a.AH}/${a.A} : ${v(a.pKa)}) et une solution contenant ${b.A} (pK_A du couple ${b.AH}/${b.A} : ${v(b.pKa)}). La réaction est-elle totale (on la considère totale si K dépasse 10⁴) ?`,
      schema: axe([[a.pKa, `${a.AH}/${a.A}`, null], [b.pKa, `${b.AH}/${b.A}`, null]], []),
      lignes: [
        choix('equation', 'L’équation', 'La réaction entre ces deux espèces s’écrit :', tourner([eq, `${a.A} + ${b.AH} → ${a.AH} + ${b.A}`, `${a.AH} + ${b.AH} → ${a.A} + ${b.A}`], k), eq, 'L’acide cède un proton à la base.'),
        choix('expression', 'La formule de K', 'La constante de cette réaction vaut :', tourner(['10 puissance (pK_A2 − pK_A1)', '10 puissance (pK_A1 − pK_A2)', 'pK_A1 + pK_A2'], k + 1), '10 puissance (pK_A2 − pK_A1)', `Couple 1 : celui de l’acide qui réagit (${a.AH}/${a.A}). Couple 2 : celui de la base qui réagit (${b.AH}/${b.A}).`),
        choix('k', 'La valeur de K', 'Ici K vaut :', tourner([K, p(-d), p(Math.round((a.pKa + b.pKa) * 10) / 10)], k + 2), K, `${v(b.pKa)} − ${v(a.pKa)} = ${v(String(d).replace('-', '−'))} : K vaut 10 puissance ${v(String(d).replace('-', '−'))}.`),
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
    const q = x => ecrire(x, 2, 2), rel = `pH = pK_A + log ([${A}] / [${AH}])`;
    return {
      enonce: `Une solution contient ${AH} à ${q(na)}${NB}mol/L et ${A} à ${q(nb)}${NB}mol/L (pK_A = ${v(pKa)}). Calculez son pH (sans unité).`,
      schema: axe([[pKa, `pK_A = ${v(pKa)}`, null], [pH, `pH = ${t}`, 'ph']], []),
      lignes: [
        choix('relation', 'La relation', 'La relation de Henderson-Hasselbalch s’écrit :', tourner([rel, `pH = pK_A + log ([${AH}] / [${A}])`, `pH = pK_A − [${A}] / [${AH}]`], k), rel, 'La base au numérateur : plus il y a de base, plus le pH est grand.'),
        nombre('ph', 'Le pH', { avant: `pH = ${v(pKa)} + log (${q(nb)} / ${q(na)}) =`, vrai: pH, texte: t, unite: 'sans unité', aide: 'Calculez le rapport, puis son logarithme, et ajoutez le pK_A.', pieges: [[pKa + Math.log10(na / nb), 'Le rapport est à l’envers : la base au numérateur.']] }),
        choix('ajout', 'On ajoute un peu d’acide fort', 'Le pH :', tourner(['baisse très peu', 'baisse beaucoup', 'ne change pas du tout'], k + 1), 'baisse très peu', `${A} consomme l’acide ajouté : c’est le rôle d’un tampon.`),
        choix('dilution', 'On dilue avec de l’eau', 'Le pH :', tourner(['reste à peu près le même', 'monte d’une unité', 'devient égal à 7'], k + 2), 'reste à peu près le même', 'Les deux concentrations sont divisées par le même nombre : leur rapport ne change pas.'),
      ],
    };
  },
};

const INDICATEURS = [['l’hélianthine (3,1 à 4,4)', 3.1, 4.4], ['le bleu de bromothymol (6,0 à 7,6)', 6.0, 7.6], ['la phénolphtaléine (8,2 à 10)', 8.2, 10]];
const EQ_FORT = 'H₃O⁺ + HO⁻ → 2 H₂O';
const titrage = {
  id: 'titrage', court: 'Titrage', titre: 'Titrage d’un acide par la soude',
  // acide faible (pKa) ou acide fort ; le pH à l'équivalence est calculé (aideCourbes.js)
  cas: [
    { AH: 'CH₃COOH', A: 'CH₃COO⁻', pKa: 4.8, VA: 10, cB: 0.10, Ve: 12.0 }, { AH: 'HCl', A: 'Cl⁻', VA: 20, cB: 0.10, Ve: 14.0 }, { AH: 'HCOOH', A: 'HCOO⁻', pKa: 3.8, VA: 10, cB: 0.10, Ve: 8.4 },
    { AH: 'C₆H₅COOH', A: 'C₆H₅COO⁻', pKa: 4.2, VA: 20, cB: 0.050, Ve: 9.6 }, { AH: 'HNO₃', A: 'NO₃⁻', VA: 10, cB: 0.050, Ve: 16.2 }, { AH: 'CH₃COOH', A: 'CH₃COO⁻', pKa: 4.8, VA: 25, cB: 0.20, Ve: 10.5 }, { AH: 'CH₃COOH', A: 'CH₃COO⁻', pKa: 4.8, VA: 10, cB: 0.10, Ve: 11.0 },
  ].map((c, k) => ({ ...c, k })),
  faire({ AH, A, pKa, VA, cB, Ve, k }) {
    const cA = cB * Ve / VA, pHe = phTitrage({ cA, VA, cB, pKa: pKa ?? null }, Ve), phe = pHe.toFixed(1).replace('.', ',');
    const ind = INDICATEURS.find(([, a, b]) => pHe >= a - 0.05 && pHe <= b + 0.05);
    const eq = pKa ? `${AH} + HO⁻ → ${A} + H₂O` : EQ_FORT, rel = 'c_A × V_A = c_B × V_E';
    return {
      enonce: `On titre V_A = ${VA}${NB}mL d’une solution de ${AH} (${pKa ? `acide faible, pK_A = ${v(pKa.toFixed(1))}` : 'acide fort'}) par de la soude (Na⁺, HO⁻) de concentration c_B = ${ecrire(cB, 2, 2)}${NB}mol/L. L’équivalence est à V_E = ${ecrire(Ve, 3, 3)}${NB}mL. Trouvez la concentration c_A de l’acide en mol/L.`,
      schema: { type: 'titrage', cA, VA, cB, Ve, pKa: pKa ?? null, demi: false },
      lignes: [
        choix('equation', 'La réaction de titrage', 'L’équation de la réaction de titrage est :', tourner(pKa ? [eq, `${AH} + H₂O → ${A} + H₃O⁺`, EQ_FORT] : [eq, `${AH} + Na⁺ → NaCl + H⁺`, 'Na⁺ + HO⁻ → NaOH(s)'].map(x => x.replace('NaCl', `Na${A.replace('⁻', '')}`)), k), eq, pKa ? 'L’acide faible est surtout sous sa forme AH : c’est elle qui cède un proton à HO⁻.' : 'Un acide fort est totalement dissocié : ce sont les ions H₃O⁺ qui réagissent avec HO⁻.'),
        choix('equivalence', 'À l’équivalence', 'D’après cette équation, à l’équivalence :', tourner([rel, 'c_A × V_E = c_B × V_A', 'c_A = c_B'], k + 1), rel, 'Les réactifs ont été introduits dans les proportions de l’équation : ici une mole de HO⁻ par mole d’acide.'),
        nombre('concentration', 'La concentration', { avant: `c_A = ${ecrire(cB, 2, 2)} × ${ecrire(Ve, 3, 3)} / ${VA} =`, vrai: cA, texte: ecrire(cA, 2, 3), unite: 'mol/L', aide: 'c_A = c_B × V_E / V_A, les deux volumes dans la même unité.', pieges: [[cB * VA / Ve, 'Les volumes sont inversés.']] }),
        choix('indicateur', 'L’indicateur', `La courbe donne un pH à l’équivalence d’environ ${phe}. On choisit :`, INDICATEURS.map(i => i[0]), ind[0], 'La zone de virage doit contenir le pH à l’équivalence.'),
      ],
    };
  },
};

const demi = {
  id: 'demi', court: 'Demi-équivalence', titre: 'Lire le pK_A à la demi-équivalence',
  cas: [['CH₃COOH', 'CH₃COO⁻', 4.8, 12], ['HCOOH', 'HCOO⁻', 3.8, 10], ['C₆H₅COOH', 'C₆H₅COO⁻', 4.2, 16], ['CH₃COOH', 'CH₃COO⁻', 4.8, 9], ['HCOOH', 'HCOO⁻', 3.8, 14], ['C₆H₅COOH', 'C₆H₅COO⁻', 4.2, 11], ['CH₃COOH', 'CH₃COO⁻', 4.8, 15]].map(([AH, A, pKa, Ve], k) => ({ AH, A, pKa, Ve, k })),
  faire({ AH, A, pKa, Ve, k }) {
    const eq = `${AH} + HO⁻ → ${A} + H₂O`, moitie = `n(${AH}) restant = n(${A}) formé`;
    return {
      enonce: `On titre l’acide faible ${AH} par la soude ; l’équivalence est à V_E = ${v(Ve.toFixed(1))}${NB}mL. Au volume V = V_E / 2, le pH mesuré vaut ${v(pKa.toFixed(1))}. Que peut-on en déduire ?`,
      schema: { type: 'titrage', cA: 0.10, VA: Ve, cB: 0.10, Ve, pKa, demi: true },
      lignes: [
        choix('equation', 'La réaction de titrage', 'L’équation de la réaction de titrage est :', tourner([eq, `${AH} + H₂O → ${A} + H₃O⁺`, EQ_FORT], k), eq, 'C’est la forme AH qui réagit avec HO⁻.'),
        choix('moitie', 'À la moitié', 'À V = V_E / 2, d’après cette équation :', tourner([moitie, `n(${AH}) restant = 0`, `n(${A}) formé = 2 × n(${AH}) restant`], k + 1), moitie, 'La moitié de l’acide a été transformée en sa base conjuguée.'),
        choix('relation', 'La relation', 'Comme pH = pK_A + log ([base] / [acide]), ici :', tourner(['pH = pK_A', 'pH = 7', 'pH = 2 × pK_A'], k + 2), 'pH = pK_A', 'Les deux concentrations sont égales : le logarithme de 1 est nul.'),
        choix('pka', 'Le pK_A', `Le pK_A du couple ${AH} / ${A} vaut donc environ :`, tourner([v(pKa.toFixed(1)), v((14 - pKa).toFixed(1)), v((2 * pKa).toFixed(1))], k), v(pKa.toFixed(1)), 'On lit le pH à la demi-équivalence.'),
      ],
    };
  },
};

export const ACIDES_TSTL = { id: 'tstl-acides-bases', sur: 'TSTL · Acides et bases', familles: [phFort, faible, predominance, reaction, tampon, titrage, demi] };
