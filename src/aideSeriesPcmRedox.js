// « L'aide qui s'efface » : TSTL, PCM, oxydoréduction et piles. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });
const formuleDe = (nom, f, sous) => ({ type: 'formule', nom, f, sous });
const ROMAIN = { '-3': '−III', '-2': '−II', '-1': '−I', 0: '0', 1: '+I', 2: '+II', 3: '+III', 4: '+IV', 5: '+V', 6: '+VI', 7: '+VII' };

const no = {
  id: 'nombre', court: 'Nombre d’ox.', titre: 'Calculer un nombre d’oxydation',
  // [espèce, élément cherché, somme (charge), relation, nombre]
  cas: [
    ['MnO₄⁻', 'Mn', -1, 'x + 4 × (−2) = −1', 7], ['SO₄²⁻', 'S', -2, 'x + 4 × (−2) = −2', 6], ['NO₃⁻', 'N', -1, 'x + 3 × (−2) = −1', 5],
    ['NH₄⁺', 'N', 1, 'x + 4 × (+1) = +1', -3], ['Cr₂O₇²⁻', 'Cr', -2, '2x + 7 × (−2) = −2', 6], ['ClO⁻', 'Cl', -1, 'x + (−2) = −1', 1], ['Fe₂O₃', 'Fe', 0, '2x + 3 × (−2) = 0', 3],
  ].map(([esp, el, q, rel, n], k) => ({ esp, el, q, rel, n, k })),
  faire({ esp, el, q, rel, n, k }) {
    const autre = el === 'N' && n === -3 ? 'H (+I)' : 'O (−II)';
    return {
      enonce: `Déterminez le nombre d’oxydation de l’élément ${el} dans ${esp}. La réponse se donne en chiffres romains.`,
      schema: formuleDe(esp, esp),
      lignes: [
        choix('regle', 'La règle', 'La somme des nombres d’oxydation vaut :', tourner(['la charge de l’espèce', 'toujours zéro', 'le nombre d’atomes'], k), 'la charge de l’espèce', 'Zéro pour une molécule neutre ou un solide, la charge pour un ion.'),
        choix('connu', 'L’élément connu', 'L’élément dont on connaît le nombre d’oxydation dans cette espèce est :', tourner(['O (−II)', 'H (+I)'], k), autre, 'Usuellement : O vaut −II et H vaut +I.'),
        choix('equation', 'L’équation', `Si x est le nombre d’oxydation de ${el}, on écrit :`, tourner([rel, rel.replace(/= .*/, q === 0 ? '= −2' : '= 0')], k + 1), rel, 'Somme de tous les atomes = charge.'),
        choix('valeur', 'La valeur', `Le nombre d’oxydation de ${el} est :`, tourner([ROMAIN[n], ROMAIN[n - 1] || ROMAIN[n + 2], ROMAIN[n + 1] || ROMAIN[n - 2]], k + 2), ROMAIN[n], 'On résout l’équation.'),
      ],
    };
  },
};

const role = {
  id: 'role', court: 'Oxydant ?', titre: 'Qui est l’oxydant, qui est le réducteur ?',
  // [équation, réactif A, élément de A, no avant, no après, réactif B, élément de B, no avant, no après, électrons échangés]
  cas: [
    ['MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺', 'MnO₄⁻', 'Mn', 7, 2, 'Fe²⁺', 'Fe', 2, 3, 5],
    ['Cr₂O₇²⁻ + 14 H⁺ + 6 Fe²⁺ → 2 Cr³⁺ + 7 H₂O + 6 Fe³⁺', 'Cr₂O₇²⁻', 'Cr', 6, 3, 'Fe²⁺', 'Fe', 2, 3, 6],
    ['Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag', 'Ag⁺', 'Ag', 1, 0, 'Cu', 'Cu', 0, 2, 2],
    ['Zn + Cu²⁺ → Zn²⁺ + Cu', 'Cu²⁺', 'Cu', 2, 0, 'Zn', 'Zn', 0, 2, 2],
    ['2 Al + 3 Cu²⁺ → 2 Al³⁺ + 3 Cu', 'Cu²⁺', 'Cu', 2, 0, 'Al', 'Al', 0, 3, 6],
    ['ClO⁻ + 2 H⁺ + 2 I⁻ → Cl⁻ + H₂O + I₂', 'ClO⁻', 'Cl', 1, -1, 'I⁻', 'I', -1, 0, 2],
    ['Fe + 2 H⁺ → Fe²⁺ + H₂', 'H⁺', 'H', 1, 0, 'Fe', 'Fe', 0, 2, 2],
  ].map(([eq, ox, eox, a, b, red, ered, c, d, ne], k) => ({ eq, ox, eox, a, b, red, ered, c, d, ne, k })),
  faire({ eq, ox, eox, a, b, red, ered, c, d, ne, k }) {
    return {
      enonce: `On étudie la réaction ${eq}. Le nombre d’électrons échangés est demandé sans unité.`,
      schema: tableau(['élément', 'n.o. avant', 'n.o. après'], [eox, ROMAIN[a], ROMAIN[b]], [ered, ROMAIN[c], ROMAIN[d]]),
      lignes: [
        choix('oxydant', 'L’oxydant', 'L’oxydant est :', tourner([ox, red], k), ox, `L’oxydant gagne des électrons : son nombre d’oxydation diminue (${ROMAIN[a]} → ${ROMAIN[b]}).`),
        choix('reducteur', 'Le réducteur', 'Le réducteur est :', tourner([ox, red], k + 1), red, `Le réducteur cède des électrons : son nombre d’oxydation augmente (${ROMAIN[c]} → ${ROMAIN[d]}).`),
        choix('sort', 'Ce qu’il devient', `L’espèce ${red} est alors :`, tourner(['oxydée', 'réduite'], k), 'oxydée', 'Le réducteur est oxydé, l’oxydant est réduit.'),
        nombre('electrons', 'Les électrons échangés', { avant: `électrons échangés = ${ne / (a - b)} × ${a - b} =`, vrai: ne, texte: String(ne), unite: '', aide: 'Multipliez la variation du nombre d’oxydation par le nombre d’atomes concernés, pour l’un des deux couples.' }),
      ],
    };
  },
};

const DEMI = {
  MnO4: { c: 'MnO₄⁻ / Mn²⁺', ox: 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O', n: 5, faux: 'MnO₄⁻ + 8 H⁺ + 2 e⁻ → Mn²⁺ + 4 H₂O' },
  Cr2O7: { c: 'Cr₂O₇²⁻ / Cr³⁺', ox: 'Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O', n: 6, faux: 'Cr₂O₇²⁻ + 14 H⁺ + 3 e⁻ → 2 Cr³⁺ + 7 H₂O' },
  H2O2: { c: 'H₂O₂ / H₂O', ox: 'H₂O₂ + 2 H⁺ + 2 e⁻ → 2 H₂O', n: 2, faux: 'H₂O₂ + 2 H⁺ → 2 H₂O + 2 e⁻' },
  ClO: { c: 'ClO⁻ / Cl⁻', ox: 'ClO⁻ + 2 H⁺ + 2 e⁻ → Cl⁻ + H₂O', n: 2, faux: 'ClO⁻ + 2 H⁺ + e⁻ → Cl⁻ + H₂O' },
  NO3: { c: 'NO₃⁻ / NO', ox: 'NO₃⁻ + 4 H⁺ + 3 e⁻ → NO + 2 H₂O', n: 3, faux: 'NO₃⁻ + 4 H⁺ + 5 e⁻ → NO + 2 H₂O' },
};
const RED = {
  Fe: { c: 'Fe³⁺ / Fe²⁺', eq: 'Fe²⁺ → Fe³⁺ + e⁻', n: 1 }, I: { c: 'I₂ / I⁻', eq: '2 I⁻ → I₂ + 2 e⁻', n: 2 },
  Cu: { c: 'Cu²⁺ / Cu', eq: 'Cu → Cu²⁺ + 2 e⁻', n: 2 }, SO2: { c: 'SO₄²⁻ / SO₂', eq: 'SO₂ + 2 H₂O → SO₄²⁻ + 4 H⁺ + 2 e⁻', n: 2 },
};
const equation = {
  id: 'equation', court: 'Équation', titre: 'Équation en milieu acide',
  // [oxydant, réducteur, multiplicateurs, équation]
  cas: [
    ['MnO4', 'Fe', 1, 5, 'MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺'],
    ['Cr2O7', 'Fe', 1, 6, 'Cr₂O₇²⁻ + 14 H⁺ + 6 Fe²⁺ → 2 Cr³⁺ + 7 H₂O + 6 Fe³⁺'],
    ['H2O2', 'I', 1, 1, 'H₂O₂ + 2 H⁺ + 2 I⁻ → 2 H₂O + I₂'],
    ['ClO', 'I', 1, 1, 'ClO⁻ + 2 H⁺ + 2 I⁻ → Cl⁻ + H₂O + I₂'],
    ['NO3', 'Cu', 2, 3, '2 NO₃⁻ + 8 H⁺ + 3 Cu → 2 NO + 4 H₂O + 3 Cu²⁺'],
    ['MnO4', 'I', 2, 5, '2 MnO₄⁻ + 16 H⁺ + 10 I⁻ → 2 Mn²⁺ + 8 H₂O + 5 I₂'],
    ['MnO4', 'SO2', 2, 5, '2 MnO₄⁻ + 5 SO₂ + 2 H₂O → 2 Mn²⁺ + 5 SO₄²⁻ + 4 H⁺'],
  ].map(([o, r, a, b, eq], k) => ({ o, r, a, b, eq, k })),
  faire({ o, r, a, b, eq, k }) {
    const O = DEMI[o], R = RED[r];
    return {
      enonce: `Écrivez, en milieu acide, l’équation de la réaction entre l’oxydant du couple ${O.c} et le réducteur du couple ${R.c}.`,
      schema: tableau(['rôle', 'couple'], ['oxydant', O.c], ['réducteur', R.c]),
      lignes: [
        choix('demiox', 'La demi-équation de l’oxydant', 'Elle s’écrit :', tourner([O.ox, O.faux], k), O.ox, 'Équilibrez les atomes, puis les charges avec les électrons.'),
        choix('demired', 'La demi-équation du réducteur', 'Elle s’écrit :', tourner([R.eq, R.eq.replace(/^(.*) → (.*) \+ (\d? ?e⁻)$/, '$1 + $3 → $2')], k + 1), R.eq, 'Le réducteur cède des électrons : ils sont du côté des produits.'),
        choix('coeffs', 'Égaliser les électrons', 'On multiplie la première par … et la seconde par … :', tourner([`${a} et ${b}`, `${b} et ${a === b ? a + 1 : a}`], k), `${a} et ${b}`, `${a} × ${O.n} = ${b} × ${R.n} électrons.`),
        choix('equation', 'L’équation', 'L’équation de la réaction est :', tourner([eq, eq.replace(/→/, '+ e⁻ →')], k + 1), eq, 'Les électrons disparaissent quand on additionne les deux demi-équations.'),
      ],
    };
  },
};

// [métal A, métal B, tension lue V(A) − V(B) en volts]
const PILES = [['Cu', 'Zn', 1.10], ['Zn', 'Cu', -1.10], ['Cu', 'Fe', 0.78], ['Ag', 'Cu', 0.46], ['Zn', 'Ag', -1.56], ['Ni', 'Cu', -0.60], ['Cu', 'Ni', 0.60]];
const ION = { Cu: 'Cu²⁺', Zn: 'Zn²⁺', Fe: 'Fe²⁺', Ag: 'Ag⁺', Ni: 'Ni²⁺' };
const pile = {
  id: 'polarite', court: 'Polarité', titre: 'Lire la polarité d’une pile',
  cas: PILES.map(([A, B, u], k) => ({ A, B, u, k })),
  faire({ A, B, u, k }) {
    const plus = u > 0 ? A : B, moins = u > 0 ? B : A, t = `${u > 0 ? '+' : '−'}${ecrire(Math.abs(u), 3, 3)} V`;
    return {
      enonce: `On réalise la pile ${A} / ${ION[A]} et ${B} / ${ION[B]}. Le voltmètre, borne V sur le métal ${A} et borne COM sur le métal ${B}, affiche ${t}.`,
      schema: { type: 'pile', a: A, b: B, u: t },
      lignes: [
        choix('plus', 'Le pôle positif', 'Le pôle + de la pile est l’électrode de :', tourner([A, B], k), plus, 'Tension positive : la borne V est reliée au pôle +.'),
        choix('anode', 'L’anode', 'L’anode, où a lieu l’oxydation, est l’électrode de :', tourner([A, B], k + 1), moins, 'Au pôle −, le métal cède des électrons : c’est l’anode.'),
        choix('electrons', 'Les électrons', 'Dans le circuit extérieur, les électrons vont :', tourner([`de ${moins} vers ${plus}`, `de ${plus} vers ${moins}`], k), `de ${moins} vers ${plus}`, 'Ils partent du pôle − et arrivent au pôle +.'),
        choix('ions', 'Dans le pont salin', 'Les anions du pont salin se déplacent vers la demi-pile de :', tourner([A, B], k), moins, 'Ils compensent les cations qui apparaissent à l’anode.'),
      ],
    };
  },
};

const F = 96500;
const quantite = {
  id: 'quantite', court: 'Q et limitant', titre: 'Quantité d’électricité débitée',
  // [masse de zinc en g, volume en mL, concentration en Cu²⁺ en mol/L]
  cas: [[1.31, 100, 0.10], [0.327, 100, 0.20], [2.29, 200, 0.50], [0.654, 50, 0.40], [3.27, 100, 1.00], [0.458, 200, 0.10], [6.54, 250, 0.20]].map(([m, V, c], k) => ({ m, V, c, k })),
  faire({ m, V, c, k }) {
    const nz = 1000 * m / 65.4, nc = c * V, lim = Math.min(nz, nc), Q = 2 * lim * F / 1000, qui = nz < nc ? 'Zn' : 'Cu²⁺';
    return {
      enonce: `La pile au zinc et au cuivre fonctionne selon Zn + Cu²⁺ → Zn²⁺ + Cu. On dispose de ${ecrire(m, 3, 3)}${NB}g de zinc (65,4${NB}g/mol) et de ${V}${NB}mL de solution de Cu²⁺ à ${ecrire(c, 2, 2)}${NB}mol/L. Trouvez les quantités de matière en mmol, puis la quantité d’électricité Q en C, avec F = 96 500${NB}C/mol.`,
      schema: tableau(['espèce', 'donnée'], ['Zn', `${ecrire(m, 3, 3)} g`], ['Cu²⁺', `${V} mL à ${ecrire(c, 2, 2)} mol/L`]),
      lignes: [
        nombre('zinc', 'Le zinc', { avant: `n(Zn) = 1000 × ${ecrire(m, 3, 3)} / 65,4 =`, vrai: nz, texte: g(nz), unite: 'mmol', aide: 'n = m / M, ici en mmol.' }),
        nombre('cuivre', 'Les ions cuivre', { avant: `n(Cu²⁺) = ${ecrire(c, 2, 2)} × ${V} =`, vrai: nc, texte: g(nc), unite: 'mmol', aide: 'mol/L × mL = mmol.' }),
        choix('limitant', 'Le réactif limitant', 'Le réactif limitant est :', tourner(['Zn', 'Cu²⁺'], k), qui, 'Les coefficients valent 1 : la plus petite quantité s’épuise en premier.'),
        nombre('q', 'La quantité d’électricité', { avant: `Q = 2 × ${g(lim).replace(/\s/g, '')} × 10⁻³ × 96 500 =`, vrai: Q, texte: g(Q), unite: 'C', aide: 'Q = n(e⁻) × F, avec n(e⁻) = 2 × n du réactif limitant.' }),
      ],
    };
  },
};

const duree = {
  id: 'duree', court: 'Durée', titre: 'Durée de fonctionnement et piles en série',
  // [Q en C, intensité en mA, tension d’une pile en V]
  cas: [[1930, 100, 1.1], [3860, 50, 1.1], [965, 10, 1.1], [5790, 200, 1.5], [2895, 25, 1.5], [7720, 500, 1.1], [1544, 20, 1.5]].map(([Q, I, U], k) => ({ Q, I, U, k })),
  faire({ Q, I, U, k }) {
    const t = Q / (I / 1000), h = t / 3600;
    return {
      enonce: `Une pile de tension ${ecrire(U, 2, 2)}${NB}V peut débiter Q = ${ecrire(Q, 1, 4)}${NB}C. Elle alimente un montage qui demande ${I}${NB}mA. Trouvez sa durée de fonctionnement Δt en s, puis en h.`,
      schema: tableau(['Q', 'i', 'U'], [`${ecrire(Q, 1, 4)} C`, `${I} mA`, `${ecrire(U, 2, 2)} V`]),
      lignes: [
        nombre('duree', 'La durée', { avant: `Δt = Q / i = ${milliers(Q)} / ${ecrire(I / 1000, 1, 3)} =`, vrai: t, texte: ecrire(t, 3, 4), unite: 's', aide: 'i en ampères.' }),
        nombre('heures', 'En heures', { avant: `Δt = ${milliers(Math.round(t))} / 3 600 =`, vrai: h, texte: g(h), unite: 'h', aide: '1 h = 3600 s.' }),
        choix('intensite', 'Si l’intensité double', 'La durée de fonctionnement est alors :', tourner(['divisée par 2', 'multipliée par 2', 'inchangée'], k), 'divisée par 2', 'Δt = Q / i.'),
        choix('serie', 'Deux piles en série', 'Deux piles identiques en série, débitant la même intensité, fournissent :', tourner(['une tension double pendant la même durée', 'la même tension pendant une durée double', 'une tension et une durée doubles'], k + 1), 'une tension double pendant la même durée', 'Les tensions s’ajoutent ; le même courant traverse les deux piles.'),
      ],
    };
  },
};

export const REDOX_PCM = { id: 'tstl-pcm-oxydoreduction', sur: 'TSTL · PCM · Oxydoréduction et piles', familles: [no, role, equation, pile, quantite, duree] };
