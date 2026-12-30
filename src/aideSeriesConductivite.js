// « L'aide qui s'efface » : TSTL (SPCL, chimie), conductivité et titrages. Capacités : sousThemes.tstl-a.js.
// λ en mS·m²/mol.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const L = { 'H₃O⁺': 35.0, 'HO⁻': 19.9, 'Na⁺': 5.0, 'K⁺': 7.4, 'Cl⁻': 7.6, 'Br⁻': 7.8, 'NO₃⁻': 7.1, 'Ag⁺': 6.2, 'CH₃COO⁻': 4.1, 'HCOO⁻': 5.5 };
const lam = ion => `λ(${ion}) = ${v(L[ion].toFixed(1))}`;

const PRECIP = [
  { sel: 'chlorure de sodium', M: 'Na⁺', X: 'Cl⁻', solide: 'AgCl', V: 20, c: 0.10, Ve: 12.4 }, { sel: 'chlorure de potassium', M: 'K⁺', X: 'Cl⁻', solide: 'AgCl', V: 10, c: 0.050, Ve: 14.0 },
  { sel: 'bromure de potassium', M: 'K⁺', X: 'Br⁻', solide: 'AgBr', V: 20, c: 0.020, Ve: 9.5 }, { sel: 'chlorure de sodium', M: 'Na⁺', X: 'Cl⁻', solide: 'AgCl', V: 25, c: 0.10, Ve: 8.6 },
  { sel: 'bromure de sodium', M: 'Na⁺', X: 'Br⁻', solide: 'AgBr', V: 10, c: 0.10, Ve: 11.2 }, { sel: 'chlorure de potassium', M: 'K⁺', X: 'Cl⁻', solide: 'AgCl', V: 50, c: 0.020, Ve: 17.5 }, { sel: 'chlorure de sodium', M: 'Na⁺', X: 'Cl⁻', solide: 'AgCl', V: 10, c: 0.020, Ve: 15.8 },
].map((p, k) => ({ ...p, k }));

const equivalence = {
  id: 'precipitation', court: 'Précipitation', titre: 'Titrage par précipitation',
  cas: PRECIP,
  faire({ sel, M, X, solide, V, c, Ve, k }) {
    const cx = c * Ve / V, eq = `Ag⁺ + ${X} → ${solide}(s)`;
    return {
      enonce: `On titre V = ${V}${NB}mL d’une solution de ${sel} par du nitrate d’argent (Ag⁺, NO₃⁻) de concentration c = ${ecrire(c, 2, 2)}${NB}mol/L. L’équivalence est à V_E = ${ecrire(Ve, 3, 3)}${NB}mL. Trouvez la concentration en ions ${X} en mol/L.`,
      schema: { type: 'becher', solide, depot: 'equation', textes: [['', `solution titrée : ${M}, ${X}`, null], ['', 'versée : Ag⁺, NO₃⁻', null]] },
      lignes: [
        choix('equation', 'La réaction', 'L’équation du titrage est :', tourner([eq, `${M} + NO₃⁻ → ${M.slice(0, -1)}NO₃(s)`, `${solide}(s) → Ag⁺ + ${X}`], k), eq, 'Seuls Ag⁺ et l’ion halogénure forment un précipité.'),
        choix('relation', 'À l’équivalence', 'D’après cette équation, à l’équivalence :', tourner([`[${X}] × V = c × V_E`, `[${X}] × V_E = c × V`, `[${X}] = c`], k + 1), `[${X}] × V = c × V_E`, `Une mole de Ag⁺ par mole de ${X} : n(${X}) initial = n(Ag⁺) versé.`),
        nombre('concentration', 'La concentration', { avant: `[${X}] = ${ecrire(c, 2, 2)} × ${ecrire(Ve, 3, 3)} / ${V} =`, vrai: cx, texte: ecrire(cx, 2, 3), unite: 'mol/L', aide: `[${X}] = c × V_E / V, les deux volumes dans la même unité.`, pieges: [[c * V / Ve, 'Les volumes sont inversés.']] }),
        choix('apres', 'Après l’équivalence', 'Après l’équivalence, les ions présents en quantité notable sont :', tourner([`${M}, NO₃⁻ et Ag⁺`, `${M}, NO₃⁻ et ${X}`, `${M} et NO₃⁻ seulement`], k + 2), `${M}, NO₃⁻ et Ag⁺`, `${X} a précipité : l’Ag⁺ ajouté s’accumule.`),
      ],
    };
  },
};

const allure = {
  id: 'allure', court: 'Allure de σ', titre: 'Prévoir la courbe de conductivité',
  cas: PRECIP,
  faire({ M, X, sel,  k }) {
    return {
      enonce: `On verse du nitrate d’argent dans une solution de ${sel}. Prévoyez l’allure de σ (volume total supposé constant). En mS·m²/mol : ${lam(X)} ; ${lam('NO₃⁻')} ; ${lam('Ag⁺')}.`,
      schema: { type: 'sigma', ions: [[L[M], 1, 1], [L[X], 1, 0], [L['NO₃⁻'], 0, 1]], apres: L['Ag⁺'] + L['NO₃⁻'], lignes: ['remplace', 'apres'] },
      lignes: [
        choix('remplace', 'Avant l’équivalence', 'Avant l’équivalence, dans le bécher :', tourner([`${X} est remplacé par NO₃⁻`, `${M} est remplacé par Ag⁺`, `des ions ${X} et NO₃⁻ disparaissent`], k), `${X} est remplacé par NO₃⁻`, 'Chaque Ag⁺ versé précipite avec un ion X⁻ ; NO₃⁻ reste.'),
        choix('avant', 'La première pente', 'Avant l’équivalence, σ :', tourner(['diminue un peu', 'augmente fortement', 'diminue fortement'], k + 1), 'diminue un peu', `Un ion ${X} (${v(L[X].toFixed(1))}) est remplacé par un ion NO₃⁻ (${v(L['NO₃⁻'].toFixed(1))}), qui conduit un peu moins bien.`),
        choix('apres', 'La deuxième pente', 'Après l’équivalence, σ :', tourner(['augmente', 'diminue', 'reste constante'], k + 2), 'augmente', 'On ajoute des ions Ag⁺ et NO₃⁻ sans les consommer : il y a de plus en plus d’ions.'),
        choix('rupture', 'Le volume équivalent', 'On lit V_E :', tourner(['à l’intersection des deux droites', 'au maximum de σ', 'quand σ vaut zéro'], k), 'à l’intersection des deux droites', 'La rupture de pente marque l’équivalence.'),
      ],
    };
  },
};

const kohlrausch = {
  id: 'kohlrausch', court: 'Kohlrausch', titre: 'Calculer une conductivité',
  cas: [['chlorure de sodium', 'Na⁺', 'Cl⁻', 2.0e-3], ['chlorure de potassium', 'K⁺', 'Cl⁻', 5.0e-3], ['nitrate d’argent', 'Ag⁺', 'NO₃⁻', 4.0e-3], ['hydroxyde de sodium', 'Na⁺', 'HO⁻', 1.0e-3], ['acide chlorhydrique', 'H₃O⁺', 'Cl⁻', 3.0e-3], ['bromure de potassium', 'K⁺', 'Br⁻', 8.0e-3], ['nitrate de potassium', 'K⁺', 'NO₃⁻', 6.0e-3]]
    .map(([nom, C, A, c], k) => ({ nom, C, A, c, k })),
  faire({ nom, C, A, c, k }) {
    const cm = c * 1000, s = (L[C] + L[A]) * cm / 1000, t = ecrire(s, 3, 3), f = `σ = (λ(${C}) + λ(${A})) × c`;
    return {
      enonce: `Calculez la conductivité en S/m d’une solution ${/^[hyaeio]/.test(nom) || nom.startsWith('acide') ? 'd’' : 'de '}${nom} à ${v((c * 1000).toFixed(1))}×10⁻³${NB}mol/L. En mS·m²/mol : ${lam(C)} ; ${lam(A)}.`,
      schema: { type: 'becher', solide: null, depot: null, textes: [[`${C}`, `${v(c * 1000)} mmol/L`, null], [`${A}`, `${v(c * 1000)} mmol/L`, null]] },
      lignes: [
        choix('loi', 'La loi', 'La loi de Kohlrausch donne ici :', tourner([f, `σ = λ(${C}) × λ(${A}) × c`, `σ = (λ(${C}) + λ(${A})) / c`], k), f, 'Chaque ion apporte λ × sa concentration, et on additionne.'),
        choix('unite', 'La concentration dans la bonne unité', `${v((c * 1000).toFixed(1))}×10⁻³ mol/L vaut :`, tourner([`${v(cm)} mol/m³`, `${v(c)} mol/m³`, `${v(c / 1000)} mol/m³`], k + 1), `${v(cm)} mol/m³`, '1 m³ = 1000 L : on multiplie par 1000.'),
        nombre('sigma', 'La conductivité', { avant: `σ = (${v(L[C].toFixed(1))} + ${v(L[A].toFixed(1))})×10⁻³ × ${v(cm)} =`, vrai: s, texte: t, unite: 'S/m', aide: 'λ en S·m²/mol (le m devant S : ×10⁻³) et c en mol/m³.', pieges: [[s / 1000, 'La concentration est restée en mol/L : convertissez en mol/m³.']] }),
        choix('limite', 'La limite de la loi', 'À 1 mol/L, la loi de Kohlrausch :', tourner(['n’est plus fiable', 'reste exacte', 'devient plus précise'], k + 2), 'n’est plus fiable', 'Elle ne vaut que pour des solutions diluées : sinon les ions se gênent.'),
      ],
    };
  },
};

const faible = {
  id: 'acide', court: 'σ d’un acide faible', titre: 'De la conductivité à K_A',
  cas: [['éthanoïque', 'CH₃COOH', 'CH₃COO⁻', 1.0e-2, 4.2e-4], ['méthanoïque', 'HCOOH', 'HCOO⁻', 1.0e-2, 1.25e-3], ['éthanoïque', 'CH₃COOH', 'CH₃COO⁻', 5.0e-3, 2.9e-4], ['éthanoïque', 'CH₃COOH', 'CH₃COO⁻', 2.0e-2, 5.9e-4], ['méthanoïque', 'HCOOH', 'HCOO⁻', 5.0e-3, 8.6e-4], ['méthanoïque', 'HCOOH', 'HCOO⁻', 2.0e-2, 1.8e-3], ['éthanoïque', 'CH₃COOH', 'CH₃COO⁻', 5.0e-2, 9.4e-4]]
    .map(([nom, AH, A, c, x], k) => ({ nom, AH, A, c, x, k })),
  faire({ nom, AH, A, c, x, k }) {
    const lt = L['H₃O⁺'] + L[A], s = lt * x, ts = ecrire(s * 1000, 3, 3), xm = ecrire(x * 1000, 2, 3), tau = x / c * 100;
    const f = `σ = (λ(H₃O⁺) + λ(${A})) × [H₃O⁺]`, ka = `K_A = [H₃O⁺]² / (c − [H₃O⁺])`;
    return {
      enonce: `Une solution d’acide ${nom} ${AH} à ${v(c * 1000)}${NB}mmol/L a une conductivité σ = ${ts}${NB}mS/m. En mS·m²/mol : ${lam('H₃O⁺')} ; ${lam(A)}. Trouvez la concentration en ions oxonium en mmol/L, puis le taux d’avancement en %.`,
      schema: { type: 'becher', solide: null, depot: null, textes: [['[H₃O⁺]', `${xm} mmol/L`, 'ions'], [`[${A}]`, `${xm} mmol/L`, 'ions']] },
      lignes: [
        choix('relation', 'La relation', `Comme [H₃O⁺] = [${A}] :`, tourner([f, 'σ = λ(H₃O⁺) × c', `σ = (λ(H₃O⁺) + λ(${A})) × c`], k), f, 'Seuls les ions conduisent, et l’acide faible n’est que partiellement dissocié : on ne prend pas c.'),
        nombre('ions', 'La concentration en ions', { avant: `[H₃O⁺] = ${ts} / (${v(L['H₃O⁺'].toFixed(1))} + ${v(L[A].toFixed(1))}) =`, vrai: x * 1000, texte: xm, unite: 'mmol/L', aide: 'σ en mS/m divisée par λ en mS·m²/mol donne des mol/m³, soit des mmol/L.' }),
        nombre('tau', 'Le taux d’avancement', { avant: `τ = ${xm} / ${v(c * 1000)} × 100 =`, vrai: tau, texte: ecrire(tau, 2, 3), unite: '%', aide: 'τ = [H₃O⁺] / c, en pourcentage.' }),
        choix('ka', 'La constante', 'La constante d’acidité s’écrit :', tourner([ka, 'K_A = [H₃O⁺] / c', 'K_A = (c − [H₃O⁺]) / [H₃O⁺]²'], k + 1), ka, `Il reste [${AH}] = c − [H₃O⁺] à l’équilibre.`),
      ],
    };
  },
};

const dilution = {
  id: 'dilution', court: 'Dilution', titre: 'On dilue un acide faible',
  cas: [['éthanoïque', 2], ['méthanoïque', 10], ['éthanoïque', 10], ['benzoïque', 5], ['éthanoïque', 5], ['méthanoïque', 4], ['benzoïque', 2]].map(([nom, f], k) => ({ nom, f, k })),
  faire({ nom, f, k }) {
    return {
      enonce: `On dilue ${f} fois une solution d’acide ${nom} à température constante. Que deviennent K, le taux d’avancement et la conductivité ?`,
      schema: { type: 'becher', solide: null, depot: null, textes: [['avant', 'c', null], ['après', `c / ${f}`, null]] },
      lignes: [
        choix('k', 'La constante K', 'La constante K :', tourner(['ne change pas', `est divisée par ${f}`, `est multipliée par ${f}`], k), 'ne change pas', 'K ne dépend que de la température.'),
        choix('tau', 'Le taux d’avancement', 'Le taux d’avancement final τ :', tourner(['augmente', 'diminue', 'ne change pas'], k + 1), 'augmente', 'Plus la solution est diluée, plus l’acide se dissocie.'),
        choix('sigma', 'La conductivité', 'La conductivité σ :', tourner(['diminue', 'augmente', 'ne change pas'], k + 2), 'diminue', 'Il y a plus de molécules dissociées en proportion, mais moins d’ions par litre.'),
        choix('ions', 'La concentration en ions', `[H₃O⁺] est divisée :`, tourner([`par moins de ${f}`, `par plus de ${f}`, `par ${f} exactement`], k), `par moins de ${f}`, `c est divisée par ${f}, mais τ augmente : les ions baissent moins vite.`),
      ],
    };
  },
};

// titrages acide-base suivis par conductimétrie
const AB = [
  { AH: 'acide chlorhydrique', fort: true, Ve: 12 }, { AH: 'acide éthanoïque', fort: false, A: 'CH₃COO⁻', Ve: 10 }, { AH: 'acide nitrique', fort: true, Ve: 9 }, { AH: 'acide méthanoïque', fort: false, A: 'HCOO⁻', Ve: 14 },
  { AH: 'acide chlorhydrique', fort: true, Ve: 15 }, { AH: 'acide éthanoïque', fort: false, A: 'CH₃COO⁻', Ve: 11 }, { AH: 'acide méthanoïque', fort: false, A: 'HCOO⁻', Ve: 8 },
].map((a, k) => ({ ...a, k }));
const acidebase = {
  id: 'acidebase', court: 'Titrage acide-base', titre: 'Conductimétrie d’un titrage par la soude',
  cas: AB,
  faire({ AH, fort, A,  k }) {
    const X = AH === 'acide nitrique' ? 'NO₃⁻' : 'Cl⁻';
    const F = { 'acide chlorhydrique': 'HCl', 'acide nitrique': 'HNO₃', 'acide éthanoïque': 'CH₃COOH', 'acide méthanoïque': 'HCOOH' }[AH];
    const eq = fort ? 'H₃O⁺ + HO⁻ → 2 H₂O' : `${F} + HO⁻ → ${A} + H₂O`;
    const d = fort ? L['Na⁺'] - L['H₃O⁺'] : L['Na⁺'] + L[A];
    return {
      enonce: `On titre de l’${AH}${fort ? '' : ' ' + F} (${fort ? 'acide fort' : 'acide faible'}) par de la soude (Na⁺, HO⁻). Prévoyez l’allure de σ (volume total supposé constant${fort ? '' : ' ; au départ, les ions de l’acide faible sont négligés'}). En mS·m²/mol : ${lam('Na⁺')} ; ${lam('HO⁻')} ; ${fort ? `${lam('H₃O⁺')} ; ${lam(X)}` : lam(A)}.`,
      schema: { type: 'sigma', ions: fort ? [[L['H₃O⁺'], 1, 0], [L[X], 1, 1], [L['Na⁺'], 0, 1]] : [[L['Na⁺'], 0, 1], [L[A], 0, 1]], apres: L['Na⁺'] + L['HO⁻'], lignes: ['avant', 'apres'] },
      lignes: [
        choix('equation', 'La réaction', 'L’équation du titrage est :', tourner(fort ? [eq, 'Na⁺ + HO⁻ → NaOH(s)', `H₃O⁺ + ${X} → H₂O + ${F}`] : [eq, `H₃O⁺ + HO⁻ → 2 H₂O`, `${A} + HO⁻ → ${F}`], k), eq, fort ? 'Entre un acide fort et la soude, seuls H₃O⁺ et HO⁻ réagissent.' : `L’acide faible est surtout sous sa forme ${F} : c’est elle qui réagit.`),
        choix('ions', 'Les ions avant l’équivalence', 'Avant l’équivalence :', tourner(fort ? ['H₃O⁺ est remplacé par Na⁺', 'Na⁺ est remplacé par H₃O⁺', `${X} est consommé`] : [`${A} et Na⁺ apparaissent`, 'H₃O⁺ est remplacé par Na⁺', `${A} est consommé`], k + 1), fort ? 'H₃O⁺ est remplacé par Na⁺' : `${A} et Na⁺ apparaissent`, fort ? 'H₃O⁺ réagit, Na⁺ s’ajoute.' : 'La réaction forme la base conjuguée et la soude apporte Na⁺.'),
        choix('avant', 'La première pente', 'Avant l’équivalence, σ :', tourner(['augmente', 'diminue', 'reste constante'], k + 2), fort ? 'diminue' : 'augmente', fort ? `λ(Na⁺) − λ(H₃O⁺) = ${v(d.toFixed(1)).replace('-', '−')} : négatif.` : `On ajoute deux ions : +${v(d.toFixed(1))}.`),
        choix('apres', 'La deuxième pente', 'Après l’équivalence, σ :', tourner(['augmente fortement', 'diminue', 'reste constante'], k), 'augmente fortement', 'Na⁺ et HO⁻ s’accumulent, et HO⁻ conduit très bien.'),
      ],
    };
  },
};

const etalonnage = {
  id: 'etalonnage', court: 'Étalonnage', titre: 'Doser par étalonnage conductimétrique',
  cas: [['chlorure de sodium', 2.0, 25.2, 5], ['chlorure de potassium', 4.0, 60.0, 10], ['nitrate de potassium', 5.0, 72.5, 20], ['chlorure de sodium', 8.0, 101, 10], ['chlorure de potassium', 2.5, 37.5, 50], ['nitrate de potassium', 6.0, 87.0, 4], ['chlorure de sodium', 4.0, 50.4, 100]]
    .map(([nom, c1, s1, f], k) => ({ nom, c1, s1, f, k, sx: Math.round(s1 * [0.62, 0.8, 0.45, 0.7, 1.3, 0.55, 0.9][k] * 10) / 10 })),
  faire({ nom, c1, s1, f, sx, k }) {
    const cd = c1 * sx / s1, c0 = arrondi(cd) * f;
    return {
      enonce: `Des solutions étalons de ${nom} donnent une droite passant par l’origine : σ = ${ecrire(s1, 3, 3)}${NB}mS/m pour ${v(c1.toFixed(1))}${NB}mmol/L. Une solution diluée ${f} fois a σ = ${ecrire(sx, 3, 3)}${NB}mS/m. Trouvez la concentration de la solution de départ en mmol/L.`,
      schema: { type: 'etalonnage', c1, s1, sx },
      lignes: [
        choix('modele', 'Le modèle', 'La droite passe par l’origine, donc :', tourner(['σ est proportionnelle à c', 'σ est inversement proportionnelle à c', 'σ ne dépend pas de c'], k), 'σ est proportionnelle à c', 'σ = k × c pour des solutions diluées.'),
        nombre('diluee', 'La concentration diluée', { avant: `c_diluée = ${v(c1.toFixed(1))} × ${ecrire(sx, 3, 3)} / ${ecrire(s1, 3, 3)} =`, vrai: cd, texte: ecrire(cd, 2, 3), unite: 'mmol/L', aide: 'Produit en croix sur la droite d’étalonnage.', pieges: [[c1 * s1 / sx, 'Le rapport est à l’envers.']] }),
        choix('retour', 'La solution de départ', 'La concentration de départ vaut :', tourner([`${f} × c_diluée`, `c_diluée / ${f}`, 'c_diluée'], k + 1), `${f} × c_diluée`, 'La dilution a divisé la concentration : on remultiplie.'),
        nombre('depart', 'Le résultat', { avant: `c = ${f} × ${ecrire(cd, 2, 3)} =`, vrai: c0, texte: ecrire(c0, 2, 3), unite: 'mmol/L', aide: 'La solution de départ est la plus concentrée.' }),
      ],
    };
  },
};

export const CONDUCTIVITE_TSTL = { id: 'tstl-conductivite', sur: 'TSTL · Conductivité et titrages', familles: [equivalence, allure, kohlrausch, faible, dilution, acidebase, etalonnage] };
