// « L'aide qui s'efface » : TSTL (SPCL, chimie), oxydo-réduction. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, molL, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const e2 = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(2).replace('.', ',');
const ent = x => (x < 0 ? '−' : '') + Math.abs(x);
const pot = (marques) => ({ type: 'potentiels', marques }); // [[nom, E°, ligne]]
const COUPLES = {
  Cu: { ox: 'Cu²⁺', red: 'Cu', E: 0.34, red_s: 'Cu(s)', n: 2 }, Zn: { ox: 'Zn²⁺', red: 'Zn', E: -0.76, red_s: 'Zn(s)', n: 2 }, Ag: { ox: 'Ag⁺', red: 'Ag', E: 0.80, red_s: 'Ag(s)', n: 1 },
  Fe: { ox: 'Fe²⁺', red: 'Fe', E: -0.44, red_s: 'Fe(s)', n: 2 }, Ni: { ox: 'Ni²⁺', red: 'Ni', E: -0.25, red_s: 'Ni(s)', n: 2 }, Pb: { ox: 'Pb²⁺', red: 'Pb', E: -0.13, red_s: 'Pb(s)', n: 2 },
};

const pile = {
  id: 'pile', court: 'Qui réagit ?', titre: 'Sens spontané et constante K',
  cas: [['Ag', 'Cu'], ['Cu', 'Zn'], ['Cu', 'Fe'], ['Ag', 'Zn'], ['Ni', 'Zn'], ['Cu', 'Pb'], ['Pb', 'Fe']].map(([a, b], k) => ({ a: COUPLES[a], b: COUPLES[b], k })),
  faire({ a, b, k }) {
    // a a le potentiel le plus grand : son oxydant réagit avec le réducteur de b
    const n = a.n === b.n ? a.n : 2, ka = n / a.n, kb = n / b.n;
    const co = (c, s) => `${c > 1 ? c + ' ' : ''}${s}`;
    const eq = `${co(ka, a.ox)} + ${co(kb, b.red)} → ${co(ka, a.red)} + ${co(kb, b.ox)}`;
    const inverse = `${co(kb, b.ox)} + ${co(ka, a.red)} → ${co(kb, b.red)} + ${co(ka, a.ox)}`;
    const K = 10 ** (n * (a.E - b.E) / 0.06);
    return {
      enonce: `Couples ${a.ox}/${a.red} (E° = ${e2(a.E)}${NB}V) et ${b.ox}/${b.red} (E° = ${e2(b.E)}${NB}V). Quelle réaction se produit spontanément, et est-elle très avancée ?`,
      schema: pot([[`${a.ox}/${a.red}`, a.E, 'oxydant'], [`${b.ox}/${b.red}`, b.E, 'reducteur']]),
      lignes: [
        choix('oxydant', 'L’oxydant le plus fort', 'L’oxydant le plus fort est :', [a.ox, b.ox], a.ox, 'Le couple de plus grand potentiel a l’oxydant le plus fort.'),
        choix('reducteur', 'Le réducteur le plus fort', 'Le réducteur le plus fort est :', [a.red, b.red], b.red, 'Le couple de plus petit potentiel a le réducteur le plus fort.'),
        choix('equation', 'La réaction', 'La réaction spontanée est :', tourner([eq, inverse, `${a.ox} + ${b.ox} → ${a.red} + ${b.red}`], k), eq, 'L’oxydant le plus fort réagit avec le réducteur le plus fort.'),
        choix('k', 'La constante K', `Ici log K = ${n} × (${e2(a.E)} − (${e2(b.E)})) / 0,06 vaut environ ${Math.round(n * (a.E - b.E) / 0.06)}. La réaction est :`, tourner(['quasi totale', 'très limitée', 'à moitié avancée'], k + 1), 'quasi totale', `K vaut environ ${sci(K)} : bien plus grand que 10⁴.`),
      ],
    };
  },
};

const nernst = {
  id: 'nernst', court: 'Nernst', titre: 'Potentiel et concentration',
  cas: [['Cu', 0.010], ['Zn', 0.10], ['Ag', 0.010], ['Ni', 0.0010], ['Pb', 0.010], ['Fe', 0.10], ['Ag', 0.0010]].map(([c, C], k) => ({ ...COUPLES[c], C, k })),
  faire({ ox, red, red_s, E, n, C, k }) {
    const pas = 0.06 / n * Math.log10(C), Ec = E + pas, f = `E = E° + (0,06 / ${n}) × log [${ox}]`;
    return {
      enonce: `Une électrode de ${red} plonge dans une solution de ${ox} à ${molL(C)} (E° = ${e2(E)}${NB}V). Calculez le potentiel du couple en V.`,
      schema: pot([['E°', E, null], ['E', Ec, 'potentiel']]),
      lignes: [
        choix('demi', 'La demi-équation', 'La demi-équation est :', tourner([`${ox} + ${n === 1 ? 'e⁻' : n + ' e⁻'} ⇌ ${red_s}`, `${red_s} + ${n} e⁻ ⇌ ${ox}`, `${ox} ⇌ ${red_s} + ${n} e⁻`], k), `${ox} + ${n === 1 ? 'e⁻' : n + ' e⁻'} ⇌ ${red_s}`, 'L’oxydant gagne des électrons pour donner le réducteur.'),
        choix('nernst', 'La relation de Nernst', 'La relation de Nernst s’écrit (le solide n’apparaît pas) :', tourner([f, `E = E° − (0,06 / ${n}) × log [${ox}]`, `E = E° × [${ox}]`], k + 1), f, 'L’oxydant au numérateur : plus il est concentré, plus E est grand.'),
        nombre('potentiel', 'Le potentiel', { avant: `E = ${e2(E)} + (0,06 / ${n}) × log ${sci(C)} =`, vrai: Ec, texte: e2(Ec), unite: 'V', aide: 'log de 10⁻² vaut −2.', pieges: [[E - pas, 'Attention au signe du logarithme.']] }),
        choix('effet', 'Si on dilue encore', `Si la concentration en ${ox} diminue, le potentiel :`, tourner(['diminue', 'augmente', 'ne change pas'], k + 2), 'diminue', 'Moins d’oxydant : le couple devient moins oxydant.'),
      ],
    };
  },
};

const concentration = {
  id: 'concentration', court: 'Tension et concentration', titre: 'Trouver une concentration par la tension',
  cas: [['Ag', 0.74], ['Ag', 0.68], ['Cu', 0.28], ['Cu', 0.31], ['Zn', -0.82], ['Ni', -0.31], ['Ag', 0.62]].map(([c, E1], k) => ({ ...COUPLES[c], E1, k })),
  faire({ ox, red, E, n, E1, k }) {
    const Ere = 0.21, U = E1 - Ere, logC = (E1 - E) / (0.06 / n), C = 10 ** logC;
    return {
      enonce: `Une électrode de ${red} plonge dans une solution de ${ox}. Avec une électrode de référence (E réf = 0,21${NB}V), on mesure U = E − E réf = ${e2(U)}${NB}V. E°(${ox}/${red}) = ${e2(E)}${NB}V. Trouvez [${ox}] en mol/L.`,
      schema: pot([['référence', Ere, null], [`${ox}/${red} (E°)`, E, null], ['E mesuré', E1, 'potentiel']]),
      lignes: [
        nombre('potentiel', 'Le potentiel de l’électrode', { avant: `E = U + E réf = ${e2(U)} + 0,21 =`, vrai: E1, texte: e2(E1), unite: 'V', aide: 'U = E − E réf, donc E = U + E réf.', pieges: [[U - Ere, 'On ajoute la référence.']] }),
        choix('nernst', 'La relation', 'D’après Nernst, log [' + ox + '] vaut :', tourner([`(E − E°) / (0,06 / ${n})`, `(E° − E) / (0,06 / ${n})`, `(E − E°) × (0,06 / ${n})`], k), `(E − E°) / (0,06 / ${n})`, 'On isole le logarithme dans E = E° + (0,06 / n) log C.'),
        choix('log', 'La valeur du logarithme', `log [${ox}] vaut :`, tourner([ent(Math.round(logC)), ent(-Math.round(logC)), ent(Math.round(logC) - 2)], k + 1), ent(Math.round(logC)), `(${e2(E1)} − (${e2(E)})) / ${v(0.06 / n)} = ${ent(Math.round(logC))}.`),
        choix('concentration', 'La concentration', `[${ox}] vaut environ :`, tourner([molL(10 ** Math.round(logC)), molL(10 ** (Math.round(logC) - 1)), molL(10 ** (Math.round(logC) + 1))], k + 2), molL(10 ** Math.round(logC)), 'c = 10 puissance log c.'),
      ],
    };
  },
};

const demi = {
  id: 'demi', court: 'Demi-équations', titre: 'Équilibrer une demi-équation',
  cas: [
    { ox: 'MnO₄⁻', red: 'Mn²⁺', eau: 4, h: 8, e: 5, milieu: 'acide' }, { ox: 'Cr₂O₇²⁻', red: '2 Cr³⁺', eau: 7, h: 14, e: 6, milieu: 'acide' }, { ox: 'NO₃⁻', red: 'NO', eau: 2, h: 4, e: 3, milieu: 'acide' },
    { ox: 'H₂O₂', red: '2 H₂O', eau: 0, h: 2, e: 2, milieu: 'acide' }, { ox: 'ClO⁻', red: 'Cl⁻', eau: 1, h: 2, e: 2, milieu: 'acide' }, { ox: 'IO₃⁻', red: '½ I₂', eau: 3, h: 6, e: 5, milieu: 'acide' }, { ox: 'O₂', red: '2 H₂O', eau: 0, h: 4, e: 4, milieu: 'acide' },
  ].map((c, k) => ({ ...c, k })),
  faire({ ox, red, eau, h, e, k }) {
    const eauTxt = eau ? ` + ${eau === 1 ? '' : eau + ' '}H₂O` : '';
    const eq = `${ox} + ${h} H⁺ + ${e} e⁻ ⇌ ${red}${eauTxt}`;
    return {
      enonce: `Équilibrez en milieu acide la demi-équation du couple ${ox} / ${red.replace(/^(2|½) /, '')}.`,
      schema: { type: 'becher', solide: null, depot: null, textes: [['', `oxydant : ${ox}`, null], ['', `réducteur : ${red.replace(/^(2|½) /, '')}`, null]] },
      lignes: [
        choix('o', 'L’oxygène', eau ? 'Pour équilibrer les atomes d’oxygène, on ajoute :' : 'Les atomes d’oxygène sont déjà équilibrés, on ajoute :', tourner(eau ? ['H₂O', 'O₂', 'H⁺'] : ['rien', 'O₂', 'HO⁻'], k), eau ? 'H₂O' : 'rien', 'On équilibre O avec des molécules d’eau.'),
        choix('h', 'L’hydrogène', 'Le nombre d’ions H⁺ à ajouter est :', tourner([String(h), String(h + 2), String(h - 1)], k + 1), String(h), 'On équilibre H avec des ions H⁺.'),
        choix('e', 'Les charges', 'Le nombre d’électrons à ajouter est :', tourner([String(e), String(e + 1), String(e - 1)], k + 2), String(e), 'La charge totale doit être la même des deux côtés.'),
        choix('bilan', 'La demi-équation', 'La demi-équation complète est :', tourner([eq, `${red}${eauTxt} + ${h} H⁺ + ${e} e⁻ ⇌ ${ox}`, `${ox} + ${h} H⁺ ⇌ ${red}${eauTxt} + ${e} e⁻`], k), eq, 'Les électrons sont du côté de l’oxydant.'),
      ],
    };
  },
};

const titrageRedox = {
  id: 'titrage', court: 'Titrage', titre: 'Titrer par oxydo-réduction',
  cas: [
    { titre: 'ions Fe²⁺', Red: 'Fe²⁺', T: 'MnO₄⁻', nR: 5, nT: 1, eq: 'MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺', V: 20, cT: 0.020, Ve: 12.0, teinte: 'violette' },
    { titre: 'ions Fe²⁺', Red: 'Fe²⁺', T: 'MnO₄⁻', nR: 5, nT: 1, eq: 'MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺', V: 10, cT: 0.010, Ve: 15.4, teinte: 'violette' },
    { titre: 'ions Fe²⁺', Red: 'Fe²⁺', T: 'MnO₄⁻', nR: 5, nT: 1, eq: 'MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺', V: 20, cT: 0.020, Ve: 9.0, teinte: 'violette' },
    { titre: 'eau oxygénée H₂O₂', Red: 'H₂O₂', T: 'MnO₄⁻', nR: 5, nT: 2, eq: '2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 8 H₂O + 5 O₂', V: 10, cT: 0.020, Ve: 17.6, teinte: 'violette' },
    { titre: 'ions Fe²⁺', Red: 'Fe²⁺', T: 'Ce⁴⁺', nR: 1, nT: 1, eq: 'Ce⁴⁺ + Fe²⁺ → Ce³⁺ + Fe³⁺', V: 20, cT: 0.050, Ve: 8.2, teinte: 'jaune' },
    { titre: 'eau oxygénée H₂O₂', Red: 'H₂O₂', T: 'MnO₄⁻', nR: 5, nT: 2, eq: '2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 8 H₂O + 5 O₂', V: 20, cT: 0.040, Ve: 11.0, teinte: 'violette' },
    { titre: 'ions Fe²⁺', Red: 'Fe²⁺', T: 'MnO₄⁻', nR: 5, nT: 1, eq: 'MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺', V: 25, cT: 0.020, Ve: 14.5, teinte: 'violette' },
  ].map((c, k) => ({ ...c, k })),
  faire({ titre, Red, T, nR, nT, eq, V, cT, Ve, teinte, k }) {
    const nTitrant = cT * Ve, c = nTitrant * nR / nT / V;
    const rel = `n(${Red}) / ${nR} = n(${T}) / ${nT}`;
    return {
      enonce: `On titre ${V}${NB}mL d’une solution d’${titre} par ${T} à ${molL(cT)}. ${eq}. L’équivalence est à Ve = ${ecrire(Ve, 3, 3)}${NB}mL. Trouvez la concentration de ${Red} en mol/L.`,
      schema: { type: 'becher', solide: null, depot: null, textes: [['', `au bécher : ${Red}`, null], ['', `à la burette : ${T}`, null]] },
      lignes: [
        choix('reperage', 'Repérer l’équivalence', `Sans indicateur, l’équivalence se repère quand :`, tourner([`la teinte ${teinte} du titrant persiste`, 'la solution devient incolore', 'le volume versé est égal à V'], k), `la teinte ${teinte} du titrant persiste`, 'Après l’équivalence, le titrant n’est plus consommé : sa couleur reste.'),
        choix('relation', 'La relation', 'À l’équivalence, les quantités vérifient :', tourner(nR === nT ? [rel, `n(${Red}) = 2 × n(${T})`, `2 × n(${Red}) = n(${T})`] : [rel, `n(${Red}) / ${nT} = n(${T}) / ${nR}`, `n(${Red}) = n(${T})`], k + 1), rel, 'On divise chaque quantité par son coefficient dans l’équation.'),
        choix('n', 'La quantité de titrant', `n(${T}) versée, en mmol, vaut :`, tourner([ecrire(nTitrant, 2, 3), ecrire(nTitrant * 10, 2, 3), ecrire(nTitrant / 10, 2, 3)], k + 2), ecrire(nTitrant, 2, 3), 'n = c × Ve : avec c en mol/L et Ve en mL, on obtient des mmol.'),
        nombre('concentration', 'La concentration', { avant: `[${Red}] = ${nR / nT === 1 ? '' : `(${nR} / ${nT}) × `}${ecrire(nTitrant, 2, 3)} / ${V} =`, vrai: c, texte: ecrire(c, 2, 3), unite: 'mol/L', aide: 'Des mmol divisées par des mL donnent des mol/L.', pieges: nR !== nT ? [[nTitrant / V, 'Vous avez oublié les coefficients.']] : [] }),
      ],
    };
  },
};

export const REDOX_TSTL = { id: 'tstl-oxydoreduction', sur: 'TSTL · Oxydo-réduction', familles: [pile, nernst, concentration, demi, titrageRedox] };
