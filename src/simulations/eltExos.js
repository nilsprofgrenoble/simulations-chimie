// Exercices ANA, VAL et S'APP de la simulation 350 « Électrolyse : tension seuil et produits » (terminale STL, SPCL, Chimie et développement durable). Préfixe : elt-.
// Capacités visées (jamais affichées) : prévoir les réactions aux électrodes d’une électrolyse, calculer une tension seuil à partir des potentiels standard, relier volumes de gaz et quantités de matière. Valeurs fictives.
const DOM = 'Électrolyse : tension seuil et produits';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ELT_ANA = [
  { id: 'elt-ana-forcee', schema: { type: 'eltSchema' }, domaine: DOM, titre: 'Pourquoi un générateur ?',
    enonce: 'Dans une cuve contenant une solution aqueuse, la réaction d’électrolyse ne se produit que lorsqu’on branche un générateur aux électrodes.', q: 'Que montre cette observation ?', options: [
      F('la réaction est spontanée et le générateur est inutile', 'Si la réaction était spontanée, elle aurait lieu sans générateur.'),
      V('le sens spontané est opposé', 'Le générateur apporte l’énergie qui force le système à évoluer dans le sens opposé à son sens spontané.'),
      F('le générateur joue le rôle de catalyseur', 'Un catalyseur accélère une réaction possible, il ne force pas une réaction non spontanée.'),
      F('le générateur fournit les réactifs de la réaction', 'Les réactifs sont dans la solution : le générateur ne fournit que de l’énergie électrique.'),
    ] },
  { id: 'elt-ana-electrodes', schema: { type: 'eltSchema' }, domaine: DOM, titre: 'Repérer l’anode',
    enonce: 'Dans un électrolyseur, une électrode est reliée à la borne négative du générateur et l’autre à la borne positive.', q: 'Quelle affirmation est correcte ?', options: [
      F('la cathode est reliée à la borne +, où a lieu une réduction', 'La borne + est reliée à l’anode.'),
      F('l’anode est reliée à la borne −, où a lieu une oxydation', 'La borne − est reliée à la cathode.'),
      F('l’anode est reliée à la borne +, où a lieu une réduction', 'À l’anode a lieu une oxydation, jamais une réduction.'),
      V('l’électrode + est le siège d’une oxydation', 'Les électrons quittent la solution par l’électrode reliée à la borne + : c’est une oxydation, sur l’anode.'),
    ] },
  { id: 'elt-ana-seuil', schema: { type: 'eltSchema' }, domaine: DOM, titre: 'Changer de couple à la cathode',
    enonce: 'Dans une électrolyse, l’anode reste le siège de l’oxydation de l’eau. On remplace la solution par une autre dont le couple réduit à la cathode a un potentiel standard plus élevé.', q: 'Comment évolue la tension seuil ?', options: [
      V('elle diminue', 'U seuil = E(anode) − E(cathode) : un potentiel de cathode plus élevé donne une tension seuil plus faible.'),
      F('elle augmente, car E(cathode) est plus élevé', 'E(cathode) est soustrait : il faut une tension plus faible.'),
      F('elle ne change pas, car l’anode est la même', 'La cathode intervient aussi dans la différence de potentiels.'),
      F('elle devient nulle', 'Elle reste positive tant que E(anode) est supérieur à E(cathode).'),
    ] },
  { id: 'elt-ana-gaz', schema: { type: 'eltSchema' }, domaine: DOM, titre: 'Gaz de l’électrolyse de l’eau',
    enonce: 'On électrolyse de l’eau acidifiée et on recueille les gaz formés aux deux électrodes, à même température et même pression.', q: 'Que peut-on dire des volumes recueillis ?', options: [
      F('autant de H₂ que de O₂', 'Le bilan 2 H₂O = 2 H₂ + O₂ donne deux fois plus de H₂ que de O₂.'),
      F('deux fois plus de O₂ que de H₂', 'C’est H₂ qui est le plus abondant.'),
      V('deux fois plus de H₂ que de O₂', 'Le bilan 2 H₂O = 2 H₂ + O₂ donne n(H₂) = 2 n(O₂), donc V(H₂) = 2 V(O₂).'),
      F('seulement du O₂, H₂ restant dissous', 'Le dihydrogène se dégage à la cathode.'),
    ] },
];

export const ELT_VAL = [
  P({ id: 'elt-val-polarite', schema: { type: 'eltSchema' }, domaine: DOM, niveau: 2, titre: 'Les électrons à l’anode', plausible: false,
    enonce: 'Un élève affirme : « À l’anode, on observe une réduction, car les électrons arrivent par la borne + du générateur. »',
    reperes: [['Anode', 'reliée à la borne +'], ['Affirmation', 'réduction à l’anode'], ['Sens des électrons', 'arrivent par la borne +']],
    ver: 'Les électrons sortent de la solution par l’électrode reliée à la borne + : c’est une oxydation, sur l’anode. La réduction a lieu à la cathode.',
    q2: 'Où est l’erreur ?',
    options: [
      F('l’anode est reliée à la borne −', 'L’anode est bien reliée à la borne +.'),
      V('les électrons quittent l’anode', 'À l’anode, la solution perd des électrons : c’est une oxydation.'),
      F('il n’y a pas de réaction aux électrodes', 'Des réactions ont lieu aux deux électrodes dès que U dépasse le seuil.'),
    ] }),
  P({ id: 'elt-val-seuil', schema: { type: 'eltSchema' }, domaine: DOM, niveau: 2, titre: 'Additionner les potentiels', plausible: false,
    enonce: 'Pour une électrolyse, un élève écrit : « U seuil = E(anode) + E(cathode) = 1,23 + 0,34 = 1,57 V. »',
    reperes: [['E(anode)', '1,23 V'], ['E(cathode)', '0,34 V'], ['Calcul de l’élève', 'addition']],
    ver: 'La tension seuil est une différence de potentiels : U seuil = E(anode) − E(cathode) = 1,23 − 0,34 = 0,89 V.',
    q2: 'Où est l’erreur ?',
    options: [
      F('la tension seuil est toujours égale à 1,23 V', 'Elle dépend du couple réduit à la cathode.'),
      F('il faut inverser les rôles de l’anode et de la cathode', 'L’anode reste l’électrode au potentiel le plus élevé ici.'),
      V('il faut soustraire les potentiels', 'On calcule E(anode) − E(cathode), pas leur somme.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
const COUPLES = [['Cu²⁺/Cu', 0.34], ['Ag⁺/Ag', 0.80], ['Hg²⁺/Hg', 0.85], ['Ni²⁺/Ni', -0.26], ['Zn²⁺/Zn', -0.76], ['H⁺/H₂', 0]];
export const ELT_SAPP = [
  {
    id: 'elt-sapp-seuil', schema: () => ({ type: 'eltSchema' }), domaine: DOM, titre: 'Tension seuil d’une électrolyse', noms: ['Tension seuil', 'Excès de tension'],
    gen: () => { const [cp, Ec] = tire(COUPLES), U = Math.round((1.23 - Ec + tire([0.3, 0.4, 0.5, 0.7, 1.0])) * 100) / 100, T0 = tire([20, 25, 30]), C = tire([0.5, 1.0, 2.0]); return { cp, Ec, Ea: 1.23, U, T0, C, seuil: 1.23 - Ec, exces: Math.round((U - (1.23 - Ec)) * 100) / 100 }; },
    build: epure((p, q) => {
      const tokens = {
        Ea: tok(`${vir(p.Ea.toFixed(2))} V`, 'Potentiel standard du couple oxydé à l’anode', p.Ea, 'V'), Ec: tok(`${vir(p.Ec.toFixed(2))} V`.replace('-', '−'), `Potentiel standard du couple ${p.cp} réduit à la cathode`, p.Ec, 'V'), U: tok(`${vir(p.U.toFixed(2))} V`, 'Tension du générateur', p.U, 'V'),
        T0: tok(`${p.T0} °C`, 'Température de la solution', p.T0, '°C'), C: tok(`${vir(p.C)} mol/L`, 'Concentration de la solution', p.C, 'mol/L'),
      };
      const intro = ['On électrolyse une solution entre deux électrodes inertes, à ', T('T0'), ', pour une concentration de ', T('C'), '. À l’anode, l’eau est oxydée : E° = ', T('Ea'), '. À la cathode, le couple ', p.cp, ' est réduit : E° = ', T('Ec'), '. Le générateur impose ', T('U'), '. '];
      return q === 0
        ? { tokens, derivees: ['U seuil = E(anode) − E(cathode)'], texte: [...intro, 'Quelle est la tension seuil ?'], utiles: ['Ea', 'Ec'],
          raisons: { T0: 'La température n’intervient pas dans la différence des potentiels standard.', C: 'La concentration n’intervient pas ici (potentiels standard).', U: 'La tension du générateur ne détermine pas le seuil, elle le dépasse ou non.' }, cherche: { bonne: 'La tension minimale pour que la réaction démarre', faux: ['La tension aux bornes du générateur', 'L’intensité du courant', 'La quantité de produit formé'] }, manque: null, solution: { txt: 'E(anode) − E(cathode)', val: p.seuil, u: 'V' } }
        : { tokens, derivees: ['U seuil = E(anode) − E(cathode)', 'U − U seuil'], texte: [...intro, 'De combien la tension du générateur dépasse-t-elle la tension seuil ?'], utiles: ['Ea', 'Ec', 'U'],
          raisons: { T0: 'La température n’intervient pas dans le calcul.', C: 'La concentration n’intervient pas dans le calcul.' }, cherche: { bonne: 'L’écart entre la tension appliquée et la tension seuil', faux: ['La tension seuil', 'La tension du générateur', 'La quantité de produit formé'] }, manque: null, solution: { txt: 'U − [E(anode) − E(cathode)]', val: p.exces, u: 'V' } };
    }),
  },
  {
    id: 'elt-sapp-gaz', schema: () => ({ type: 'eltSchema' }), domaine: DOM, titre: 'Gaz recueillis lors de l’électrolyse de l’eau', noms: ['Volume de dioxygène', 'Quantité de dioxygène'],
    gen: () => { const vH = tire([24, 30, 36, 40, 48, 60]), Vm = tire([24, 25]), t = tire([5, 10, 15, 20]), U = tire([1.8, 2.0, 2.5]); return { vH, Vm, t, U, vO: vH / 2, nO: vH / 2000 / Vm }; },
    build: epure((p, q) => {
      const tokens = {
        vH: tok(`${p.vH} mL`, 'Volume de dihydrogène recueilli', p.vH, 'mL'), Vm: tok(`${p.Vm} L/mol`, 'Volume molaire des gaz', p.Vm, 'L/mol'), t: tok(`${p.t} min`, 'Durée de l’électrolyse', p.t, 'min'), U: tok(`${vir(p.U.toFixed(1))} V`, 'Tension du générateur', p.U, 'V'),
      };
      const intro = ['On électrolyse de l’eau acidifiée sous ', T('U'), ' pendant ', T('t'), '. On recueille ', T('vH'), ' de dihydrogène, les gaz étant à la même température et à la même pression. '];
      return q === 0
        ? { tokens, derivees: ['V(O₂) = V(H₂) / 2'], texte: [...intro, 'Quel volume de dioxygène a-t-on recueilli ?'], utiles: ['vH'],
          raisons: { Vm: 'Le volume molaire ne sert pas à comparer deux volumes de gaz.', t: 'La durée n’intervient pas dans le rapport des volumes.', U: 'La tension ne change pas le rapport des volumes.' }, cherche: { bonne: 'Le volume de dioxygène formé', faux: ['La quantité de dihydrogène', 'La durée de l’électrolyse', 'La tension seuil'] }, manque: null, solution: { txt: 'V(H₂) / 2', val: p.vO, u: 'mL' } }
        : { tokens, derivees: ['V(O₂) = V(H₂) / 2', 'n = V / Vm'], texte: [...intro, 'Quelle quantité de dioxygène O₂ s’est formée ? (volume molaire : ', T('Vm'), ')'], utiles: ['vH', 'Vm'],
          raisons: { t: 'La durée n’intervient pas dans le calcul de la quantité.', U: 'La tension ne change pas la quantité formée.' }, cherche: { bonne: 'La quantité de dioxygène formée', faux: ['Le volume de dihydrogène', 'La durée de l’électrolyse', 'La tension seuil'] }, manque: null, solution: { txt: 'V(H₂) / (2 Vm)', val: p.nO, u: 'mol' } };
    }),
  },
];
