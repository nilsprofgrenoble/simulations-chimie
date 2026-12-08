// Exercices ANA, VAL et S'APP de la simulation 350 « Électrolyse : tension seuil et produits » (terminale STL, SPCL, Chimie et développement durable). Préfixe : elt-.
// Capacités visées (jamais affichées) : prévoir les réactions aux électrodes d’une électrolyse, calculer une tension seuil à partir des potentiels standard, relier volumes de gaz et quantités de matière. Valeurs fictives.
const DOM = 'Électrolyse : tension seuil et produits';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ELT_ANA = [
  { id: 'elt-ana-seuil', schema: { type: 'eltSchema' }, domaine: DOM, titre: 'Changer de couple à la cathode',
    enonce: 'Deux cuves d’électrolyse ont la même anode, où l’eau est oxydée (E° = 1,23 V). Dans la première, la cathode réduit les ions Cu²⁺ (E° = 0,34 V) ; dans la seconde, elle réduit les ions Ag⁺ (E° = 0,80 V).', q: 'Comparée à celle de la première cuve, la tension seuil de la seconde cuve est :', options: [
      F('plus grande', 'Un potentiel de cathode plus élevé ne rend pas l’électrolyse plus difficile : la tension seuil varie en sens inverse.'),
      F('la même, puisque l’anode est la même', 'La cathode intervient elle aussi : changer de couple à la cathode change la tension seuil.'),
      V('plus petite', 'Le couple Ag⁺/Ag a un potentiel plus élevé que Cu²⁺/Cu : l’écart avec l’anode est plus faible, donc la tension seuil aussi (0,43 V contre 0,89 V).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la tension seuil est la somme des deux potentiels, donc elle augmente avec E(cathode)', 'Les deux potentiels ne s’additionnent pas : l’anode et la cathode jouent des rôles opposés.'),
      V('la tension seuil est l’écart E(anode) − E(cathode) : si E(cathode) augmente, l’écart diminue', 'On retranche le potentiel du couple réduit à la cathode à celui du couple oxydé à l’anode.'),
      F('la tension seuil ne dépend que de l’anode, où se produit l’oxydation', 'Les deux couples interviennent dans l’écart de potentiels, et pas seulement celui de l’anode.'),
    ] } },
  { id: 'elt-ana-gaz', schema: { type: 'eltSchema' }, domaine: DOM, titre: 'Gaz de l’électrolyse de l’eau',
    enonce: 'On électrolyse de l’eau acidifiée. Au-dessus de la cathode, on recueille 20 mL de dihydrogène. L’éprouvette placée au-dessus de l’anode recueille le dioxygène, à la même température et à la même pression.', q: 'Le volume de dioxygène est-il plus petit, égal ou plus grand que celui de dihydrogène ?', options: [
      F('égal, environ 20 mL : un gaz pour un gaz', 'Les deux gaz ne se forment pas en quantités égales : les coefficients de l’équation ne sont pas les mêmes.'),
      V('plus petit, environ 10 mL', 'Il se forme deux fois moins de dioxygène que de dihydrogène : 2 H₂O = 2 H₂ + O₂.'),
      F('plus grand, environ 40 mL', 'C’est l’inverse : le gaz le plus abondant est le dihydrogène.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une molécule de dioxygène est plus grosse : elle occupe plus de volume qu’une molécule de dihydrogène', 'À même température et même pression, une même quantité de n’importe quel gaz occupe le même volume.'),
      V('dans 2 H₂O = 2 H₂ + O₂, deux H₂ se forment pour un O₂, et les volumes sont proportionnels aux quantités', 'À même température et même pression, V = n × Vm avec le même Vm pour les deux gaz.'),
      F('chaque électrode produit autant de gaz que l’autre, car la même charge traverse les deux', 'La même charge traverse les deux électrodes, mais il faut 2 électrons par H₂ et 4 par O₂ : les quantités de gaz diffèrent.'),
    ] } },
];

export const ELT_VAL = [
  P({ id: 'elt-val-polarite', schema: { type: 'eltSchema' }, domaine: DOM, niveau: 1, titre: 'Les électrons à l’anode', plausible: true,
    enonce: 'Un élève affirme : « Dans un électrolyseur alimenté sous 2,0 V, l’anode est reliée à la borne + du générateur ; les électrons la quittent par le fil. À l’anode, la solution perd donc des électrons : c’est une oxydation. »',
    reperes: [['Rôle du générateur', 'il impose le sens de circulation des électrons dans le fil'], ['Une oxydation', 'une espèce perd des électrons']],
    estimation: { q: 'Dans le fil qui relie l’anode à la borne + du générateur, les électrons partent de l’anode ou y arrivent ?', aide: 'Le générateur « attire » les électrons vers sa borne +. D’où viennent-ils ?', conclusion: 'Les électrons quittent l’anode : la solution en perd à cet endroit. L’affirmation est plausible.', options: [
      V('ils partent de l’anode vers la borne +', 'La borne + du générateur attire les électrons : ils sortent de la cuve par l’anode.'),
      F('ils arrivent à l’anode depuis la borne +', 'Les électrons arrivent à la cathode, reliée à la borne −, pas à l’anode.'),
      F('ils ne circulent pas : seuls les ions se déplacent', 'Les ions se déplacent dans la solution, mais dans le fil, ce sont des électrons qui circulent.'),
    ] },
    ver: 'La borne + du générateur attire les électrons : ils quittent la solution par l’anode, qui est donc le siège d’une oxydation. La réduction a lieu à la cathode.',
    q2: 'Quelle propriété justifie cette affirmation ?',
    options: [
      F('l’anode est, par définition, l’électrode où a lieu une réduction', 'À l’anode a lieu une oxydation, jamais une réduction.'),
      V('la solution perd des électrons à l’anode : c’est une oxydation', 'La solution perd des électrons à l’anode : c’est la définition de l’oxydation.'),
      F('l’anode est reliée à la borne −, comme dans une pile électrique', 'Dans un électrolyseur, l’anode est reliée à la borne + du générateur.'),
    ] }),
  P({ id: 'elt-val-seuil', schema: { type: 'eltSchema' }, domaine: DOM, niveau: 2, titre: 'Additionner les potentiels', plausible: false,
    enonce: 'Dans une électrolyse, l’anode est le siège de l’oxydation de l’eau (E° = 1,23 V) et la cathode celui de la réduction de Cu²⁺ (E° = 0,34 V). Un élève écrit : « U seuil = 1,23 + 0,34 = 1,57 V ».',
    reperes: [['Tension d’une pile Daniell (Cu/Zn)', 'environ 1,1 V'], ['Tension seuil de l’électrolyse de l’eau', 'environ 1,2 V']],
    estimation: { q: 'La tension seuil traduit l’écart entre le potentiel du couple de l’anode et celui du couple de la cathode. Quel ordre de grandeur attend-on ?', aide: 'Les deux potentiels sont positifs, mais l’un est bien plus grand que l’autre : que vaut leur écart ?', conclusion: 'On attend une tension d’environ 0,9 V : 1,57 V est bien trop grand, le résultat n’est pas plausible.', options: [
      F('de l’ordre de 1,6 V', 'Cela revient à additionner les deux potentiels, alors que leur effet s’oppose.'),
      V('de l’ordre de 0,9 V', 'C’est l’écart entre 1,23 V et 0,34 V.'),
      F('de l’ordre de 0,3 V', 'Cela ne tient compte que du potentiel de la cathode, alors que l’anode intervient aussi.'),
    ] },
    ver: 'La tension seuil est une différence de potentiels : U seuil = E(anode) − E(cathode) = 1,23 − 0,34 = 0,89 V.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a inversé les rôles de l’anode et de la cathode dans son calcul', 'Un échange des rôles donnerait un écart négatif et non une somme.'),
      F('il a utilisé 1,23 V à la place de la tension du générateur', 'La tension du générateur n’intervient pas : on cherche la tension minimale à appliquer.'),
      V('il a additionné les potentiels au lieu de les soustraire', 'Les deux couples agissent en sens opposés : on calcule leur écart.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
const COUPLES = [['Cu²⁺/Cu', 0.34], ['Ag⁺/Ag', 0.80], ['Sn²⁺/Sn', -0.14], ['Ni²⁺/Ni', -0.26], ['Zn²⁺/Zn', -0.76], ['H⁺/H₂', 0]];
export const ELT_SAPP = [
  {
    id: 'elt-sapp-seuil', masquees: [0, 1], schema: () => ({ type: 'eltSchema' }), domaine: DOM, titre: 'Tension seuil d’une électrolyse', noms: ['Tension seuil', 'Excès de tension'],
    gen: () => { const [cp, Ec] = tire(COUPLES), seuil = Math.round((1.23 - Ec) * 100) / 100, U = Math.round((seuil + tire([0.3, 0.4, 0.5, 0.7, 1.0])) * 100) / 100, T0 = tire([20, 25, 30]), C = tire([0.5, 1.0, 2.0]), I = tire([0.5, 1.0, 1.5, 2.0]); return { cp, Ec, Ea: 1.23, U, T0, C, I, seuil, exces: Math.round((U - seuil) * 100) / 100 }; },
    build: epure((p, q) => {
      const tokens = {
        Ea: tok(`${vir(p.Ea.toFixed(2))} V`, 'Potentiel standard du couple oxydé à l’anode', p.Ea, 'V'), Ec: tok(`${vir(p.Ec.toFixed(2))} V`.replace('-', '−'), `Potentiel standard du couple ${p.cp} réduit à la cathode`, p.Ec, 'V'), U: tok(`${vir(p.U.toFixed(2))} V`, 'Tension du générateur', p.U, 'V'),
        T0: tok(`${p.T0} °C`, 'Température de la solution', p.T0, '°C'), C: tok(`${vir(p.C.toFixed(1))} mol/L`, 'Concentration de la solution', p.C, 'mol/L'), I: tok(`${vir(p.I.toFixed(1))} A`, 'Intensité du courant', p.I, 'A'),
      };
      const intro = ['Un technicien électrolyse une solution à ', T('T0'), ' (', T('C'), '), entre deux électrodes inertes. À l’anode, l’eau est oxydée : E° = ', T('Ea'), '. À la cathode, le couple ', p.cp, ' est réduit : E° = ', T('Ec'), '. '];
      return q === 0
        ? { tokens, derivees: ['U seuil = E(anode) − E(cathode)'], texte: [...intro, 'Le générateur impose ', T('U'), '. Quelle est la tension seuil ?'], utiles: ['Ea', 'Ec'],
          raisons: { T0: 'La température n’intervient pas dans la différence des potentiels standard.', C: 'La concentration n’intervient pas ici : on utilise des potentiels standard.', U: 'La tension du générateur dépasse le seuil, elle ne le détermine pas.' }, cherche: { bonne: 'La tension minimale pour que la réaction démarre (en V)', faux: ['La tension aux bornes du générateur (en V)', 'L’intensité du courant (en A)', 'La quantité de produit formé (en mol)'] }, manque: null, solution: { txt: 'E(anode) − E(cathode)', val: p.seuil, u: 'V' } }
        : { tokens, derivees: ['U seuil = E(anode) − E(cathode)', 'excès = U − U seuil'], texte: [...intro, 'Le générateur impose ', T('U'), ' et débite ', T('I'), '. De combien dépasse-t-il la tension seuil ?'], utiles: ['Ea', 'Ec', 'U'],
          raisons: { T0: 'La température n’intervient pas dans le calcul.', C: 'La concentration n’intervient pas dans le calcul.', I: 'L’intensité n’entre pas dans un écart de tensions.' }, cherche: { bonne: 'L’écart entre la tension appliquée et la tension seuil (en V)', faux: ['La tension seuil (en V)', 'La tension du générateur (en V)', 'La quantité de produit formé (en mol)'] }, manque: null, solution: { txt: 'U − [E(anode) − E(cathode)]', val: p.exces, u: 'V' } };
    }),
  },
  {
    id: 'elt-sapp-gaz', masquees: [0, 1], schema: () => ({ type: 'eltSchema' }), domaine: DOM, titre: 'Gaz recueillis lors de l’électrolyse de l’eau', noms: ['Volume de dioxygène', 'Quantité de dioxygène'],
    gen: () => { for (;;) { const U = tire([1.8, 2.0, 2.5]), I = tire([0.3, 0.5, 0.8, 1.0]), t = tire([5, 10, 15]), Vm = tire([24, 25]), vH = Math.round(I * t * 60 / 193000 * Vm * 1000); if (vH >= 20 && vH <= 100) return { vH, Vm, t, U, I, vO: vH / 2, nO: vH / 2000 / Vm }; } },
    build: epure((p, q) => {
      const tokens = {
        vH: tok(`${p.vH} mL`, 'Volume de dihydrogène recueilli', p.vH, 'mL'), Vm: tok(`${p.Vm} L/mol`, 'Volume molaire des gaz', p.Vm, 'L/mol'), t: tok(`${p.t} min`, 'Durée de l’électrolyse', p.t, 'min'), U: tok(`${vir(p.U.toFixed(1))} V`, 'Tension du générateur', p.U, 'V'), I: tok(`${vir(p.I.toFixed(1))} A`, 'Intensité du courant', p.I, 'A'),
      };
      const intro = ['On électrolyse de l’eau acidifiée sous ', T('U'), ', avec ', T('I'), ', pendant ', T('t'), '. À la cathode, on recueille ', T('vH'), ' de dihydrogène, à la même température et à la même pression que le gaz formé à l’anode. '];
      return q === 0
        ? { tokens, derivees: ['V(O₂) = frac(V(H₂)|2)'], texte: [...intro, 'Volume molaire des gaz : ', T('Vm'), '. Quel volume de dioxygène s’est formé ?'], utiles: ['vH'],
          raisons: { Vm: 'Pour comparer deux volumes de gaz dans les mêmes conditions, on n’a pas besoin du volume molaire.', t: 'La durée n’intervient pas dans le rapport des volumes.', U: 'La tension ne change pas le rapport des volumes.', I: 'Le volume de H₂ recueilli contient déjà l’effet de l’intensité et de la durée.' }, cherche: { bonne: 'Le volume de dioxygène formé (en mL)', faux: ['La quantité de dihydrogène (en mol)', 'La durée de l’électrolyse (en min)', 'La tension seuil (en V)'] }, manque: null, solution: { txt: 'frac(V(H₂)|2)', val: p.vO, u: 'mL' } }
        : { tokens, derivees: ['n(O₂) = frac(V(H₂)|2 Vm)'], texte: [...intro, 'Volume molaire des gaz : ', T('Vm'), '. Quelle quantité de dioxygène s’est formée ?'], utiles: ['vH', 'Vm'],
          raisons: { t: 'La durée n’intervient pas : le volume recueilli contient déjà cette information.', U: 'La tension ne change pas la quantité formée.', I: 'L’intensité est déjà prise en compte dans le volume recueilli.' }, cherche: { bonne: 'La quantité de dioxygène formée (en mol)', faux: ['Le volume de dihydrogène (en mL)', 'La durée de l’électrolyse (en min)', 'La tension seuil (en V)'] }, manque: null, solution: { txt: 'frac(V(H₂)|2 Vm)', val: p.nO, u: 'mol' } };
    }),
  },
];

