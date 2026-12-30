// « L'aide qui s'efface » : TSTL (SPCL, chimie), électrolyse. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const bac = (anode, cathode) => ({ type: 'electrolyseur', anode, cathode });
const F = 96500;

const CUVES = [
  { sol: 'de chlorure de cuivre(II)', cat: 'Cu', ion: 'Cu²⁺', an: 'Cl₂', anion: 'Cl⁻', demiC: 'Cu²⁺ + 2 e⁻ → Cu', demiA: '2 Cl⁻ → Cl₂ + 2 e⁻' },
  { sol: 'de bromure de zinc', cat: 'Zn', ion: 'Zn²⁺', an: 'Br₂', anion: 'Br⁻', demiC: 'Zn²⁺ + 2 e⁻ → Zn', demiA: '2 Br⁻ → Br₂ + 2 e⁻' },
  { sol: 'd’iodure de potassium', cat: 'H₂', ion: 'H₂O', an: 'I₂', anion: 'I⁻', demiC: '2 H₂O + 2 e⁻ → H₂ + 2 HO⁻', demiA: '2 I⁻ → I₂ + 2 e⁻' },
  { sol: 'de chlorure de nickel', cat: 'Ni', ion: 'Ni²⁺', an: 'Cl₂', anion: 'Cl⁻', demiC: 'Ni²⁺ + 2 e⁻ → Ni', demiA: '2 Cl⁻ → Cl₂ + 2 e⁻' },
  { sol: 'de chlorure de zinc', cat: 'Zn', ion: 'Zn²⁺', an: 'Cl₂', anion: 'Cl⁻', demiC: 'Zn²⁺ + 2 e⁻ → Zn', demiA: '2 Cl⁻ → Cl₂ + 2 e⁻' },
  { sol: 'd’acide sulfurique dilué (électrolyse de l’eau)', cat: 'H₂', ion: 'H⁺', an: 'O₂', anion: 'H₂O', demiC: '2 H⁺ + 2 e⁻ → H₂', demiA: '2 H₂O → O₂ + 4 H⁺ + 4 e⁻' },
  { sol: 'de chlorure de sodium', cat: 'H₂', ion: 'H₂O', an: 'Cl₂', anion: 'Cl⁻', demiC: '2 H₂O + 2 e⁻ → H₂ + 2 HO⁻', demiA: '2 Cl⁻ → Cl₂ + 2 e⁻' },
].map((c, k) => ({ ...c, k }));

const electrodes = {
  id: 'electrodes', court: 'Anode et cathode', titre: 'Que se passe-t-il aux électrodes ?',
  cas: CUVES,
  faire({ sol, cat, an, demiA, demiC, k }) {
    return {
      enonce: `On électrolyse une solution ${sol}. Il se forme ${cat} à une électrode et ${an} à l’autre. Retrouvez qui est où.`,
      schema: bac([an, 'anode'], [cat, 'cathode']),
      lignes: [
        choix('generateur', 'Le générateur', 'L’anode est reliée :', ['à la borne + du générateur', 'à la borne − du générateur'], 'à la borne + du générateur', 'Le générateur retire les électrons à l’anode.'),
        choix('anode', 'À l’anode', 'À l’anode, il se produit une :', tourner(['oxydation', 'réduction', 'neutralisation'], k), 'oxydation', 'Anode : oxydation (perte d’électrons). Cathode : réduction.'),
        choix('demiA', 'La demi-équation à l’anode', 'La demi-équation à l’anode est :', tourner([demiA, demiC], k), demiA, 'À l’anode, les électrons sont produits : ils sont à droite.'),
        choix('cathode', 'À la cathode', 'À la cathode se forme :', [cat, an], cat, 'À la cathode, une espèce gagne des électrons.'),
      ],
    };
  },
};

const tension = {
  id: 'tension', court: 'Tension seuil', titre: 'Quelle tension appliquer ?',
  cas: [['Cu²⁺/Cu', 0.34, 'Cl₂/Cl⁻', 1.36, 2], ['Zn²⁺/Zn', -0.76, 'Br₂/Br⁻', 1.07, 3], ['Cu²⁺/Cu', 0.34, 'I₂/I⁻', 0.54, 0.5], ['Ni²⁺/Ni', -0.25, 'Cl₂/Cl⁻', 1.36, 1], ['Ag⁺/Ag', 0.80, 'O₂/H₂O', 1.23, 1], ['Zn²⁺/Zn', -0.76, 'Cl₂/Cl⁻', 1.36, 1.5], ['H⁺/H₂', 0.0, 'O₂/H₂O', 1.23, 1.0]]
    .map(([c, Ec, a, Ea, U], k) => ({ c, Ec, a, Ea, U, k })),
  faire({ c, Ec, a, Ea, U, k }) {
    const Us = Ea - Ec, marche = U > Us, e = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(2).replace('.', ',');
    return {
      enonce: `À la cathode, le couple ${c} (E = ${e(Ec)}${NB}V). À l’anode, le couple ${a} (E = ${e(Ea)}${NB}V). On néglige les surtensions. Trouvez la tension seuil en V, puis dites si ${v(U.toFixed(2))}${NB}V suffisent.`,
      schema: { type: 'potentiels', marques: [[c, Ec, null], [a, Ea, null]] },
      lignes: [
        choix('nature', 'Spontanée ?', 'Une électrolyse est une réaction :', tourner(['forcée par un générateur', 'spontanée', 'sans échange d’électrons'], k), 'forcée par un générateur', 'Sans générateur, rien ne se passe dans ce sens.'),
        choix('relation', 'La relation', 'La tension seuil vaut :', tourner(['U = E(anode) − E(cathode)', 'U = E(cathode) − E(anode)', 'U = E(anode) + E(cathode)'], k + 1), 'U = E(anode) − E(cathode)', 'U est positive : le potentiel de l’anode est plus grand ici.'),
        nombre('seuil', 'La tension seuil', { avant: `U_seuil = ${e(Ea)} − ${Ec < 0 ? `(${e(Ec)})` : e(Ec)} =`, vrai: Us, texte: e(Us), unite: 'V', aide: 'Attention au signe quand le potentiel de la cathode est négatif.', pieges: [[Ea + Ec, 'On soustrait le potentiel de la cathode.']] }),
        choix('suffit', 'Le générateur', `Avec ${v(U.toFixed(2))}${NB}V, l’électrolyse :`, ['se produit', 'ne se produit pas'], marche ? 'se produit' : 'ne se produit pas', 'Il faut dépasser la tension seuil.'),
      ],
    };
  },
};

const masse = {
  id: 'masse', court: 'Masse déposée', titre: 'Quantité d’électricité et dépôt',
  cas: [['cuivre', 'Cu', 63.5, 2, 1.0, 30], ['nickel', 'Ni', 58.7, 2, 2.0, 20], ['argent', 'Ag', 108, 1, 0.50, 40], ['zinc', 'Zn', 65.4, 2, 1.5, 60], ['cuivre', 'Cu', 63.5, 2, 3.0, 25], ['argent', 'Ag', 108, 1, 1.2, 10], ['nickel', 'Ni', 58.7, 2, 0.80, 45]]
    .map(([nom, M, mm, z, I, min], k) => ({ nom, M, mm, z, I, min, k })),
  faire({ nom, M, mm, z, I, min, k }) {
    const Q = I * min * 60, m = Q / F / z * mm;
    return {
      enonce: `On dépose ${/^a/.test(nom) ? 'de l’' : 'du '}${nom} avec un courant de ${ecrire(I, 2, 2)}${NB}A pendant ${min}${NB}min (${M}${z === 1 ? '⁺' : '²⁺'} + ${z === 1 ? '' : '2 '}e⁻ → ${M} ; M = ${v(mm)}${NB}g/mol ; F = 96${NB}500${NB}C/mol). Trouvez la masse déposée en g.`,
      schema: bac(['', null], [`${nom} (masse)`, 'masse']),
      lignes: [
        nombre('charge', 'La quantité d’électricité', { avant: `Q = ${ecrire(I, 2, 2)} × (${min} × 60) =`, vrai: Q, texte: ecrire(Q, 3, 4), unite: 'C', aide: 'Q = I × Δt avec Δt en secondes.', pieges: [[I * min, 'La durée doit être en secondes.']] }),
        choix('relation', 'Les électrons', 'La quantité d’électrons échangée est :', tourner(['n(e⁻) = Q / F', 'n(e⁻) = Q × F', 'n(e⁻) = F / Q'], k), 'n(e⁻) = Q / F', 'F est la charge d’une mole d’électrons.'),
        choix('metal', 'Le métal', `Le nombre de moles ${/^a/.test(nom) ? 'd’' : 'de '}${nom} déposé est :`, tourner(z === 1 ? ['n(e⁻)', '2 × n(e⁻)', 'n(e⁻) / 2'] : [`n(e⁻) / ${z}`, `${z} × n(e⁻)`, 'n(e⁻) / 3'], k + 1), z === 1 ? 'n(e⁻)' : `n(e⁻) / ${z}`, `Il faut ${z} électron${z > 1 ? 's' : ''} pour déposer un atome.`),
        nombre('masse', 'La masse', { avant: `m = (${ecrire(Q, 3, 4)} / 96${NB}500)${z > 1 ? ` / ${z}` : ''} × ${v(mm)} =`, vrai: m, texte: ecrire(m, 2, 3), unite: 'g', aide: 'm = n × M.', pieges: z > 1 ? [[Q / F * mm, 'Vous avez oublié de diviser par le nombre d’électrons.']] : [] }),
      ],
    };
  },
};

const rendement = {
  id: 'rendement', court: 'Rendement', titre: 'Rendement d’une électrolyse',
  cas: [[1.20, 1.08], [2.50, 2.10], [0.800, 0.760], [3.00, 2.55], [1.60, 1.28], [4.00, 3.80], [0.500, 0.350]].map(([th, exp], k) => ({ th, exp, k })),
  faire({ th, exp, k }) {
    const r = exp / th * 100;
    return {
      enonce: `D’après la quantité d’électricité, on devrait déposer ${ecrire(th, 3, 3)}${NB}g de métal. On pèse seulement ${ecrire(exp, 3, 3)}${NB}g. Trouvez le rendement en %.`,
      schema: bac(['', null], [`${ecrire(exp, 3, 3)} g déposés`, null]),
      lignes: [
        choix('formule', 'La définition', 'Le rendement est :', tourner(['η = masse obtenue / masse théorique', 'η = masse théorique / masse obtenue', 'η = masse théorique − masse obtenue'], k), 'η = masse obtenue / masse théorique', 'On compare ce qu’on obtient à ce qu’on pouvait espérer.'),
        nombre('rendement', 'Le calcul', { avant: `η = ${ecrire(exp, 3, 3)} / ${ecrire(th, 3, 3)} × 100 =`, vrai: r, texte: ecrire(r, 2, 3), unite: '%', aide: 'Multipliez le rapport par 100.', pieges: [[th / exp * 100, 'Le rapport est à l’envers.']] }),
        choix('borne', 'Vraisemblance', 'Un rendement supérieur à 100 % :', tourner(['est impossible : il y a une erreur', 'est normal', 'veut dire que l’on a bien travaillé'], k + 1), 'est impossible : il y a une erreur', 'Par exemple, un dépôt mal séché pèse trop.'),
        choix('cause', 'Pourquoi moins ?', 'Une partie du courant a pu servir :', tourner(['à une autre réaction (dégagement de gaz)', 'à créer de la matière', 'à rien, le courant s’est perdu'], k + 2), 'à une autre réaction (dégagement de gaz)', 'Des réactions parasites consomment une partie des électrons.'),
      ],
    };
  },
};

export const ELECTROLYSE_TSTL = { id: 'tstl-electrolyse', sur: 'TSTL · Électrolyse', familles: [electrodes, tension, masse, rendement] };
