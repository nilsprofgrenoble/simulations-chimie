// Exercices ANA, VAL et S'APP de la simulation 305 « Piles : polarité, équation de fonctionnement et durée » (TSTL, PCM, séquence 4). Préfixe : pilp-.
// Capacités visées (jamais affichées) : polarité lue au voltmètre, anode et cathode, sens des porteurs, équation de fonctionnement, quantité d'électricité Q = n(e⁻) F, durée Q = i Δt.
import { METAUX } from './pilePcmModele.js';
const DOM = 'Piles : polarité, équation de fonctionnement et durée';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const PILP_ANA = [
  { id: 'pilp-ana-pole', domaine: DOM, titre: 'Permuter les bornes du voltmètre',
    enonce: 'Une pile est formée d’une lame de fer plongée dans une solution d’ions fer (II) et d’une lame de cuivre plongée dans une solution d’ions cuivre (II), reliées par un pont salin. Le voltmètre, avec la borne V sur la lame de fer et la borne COM sur la lame de cuivre, affiche −0,78 V. On change le branchement : les deux fils du voltmètre sont échangés.', q: 'Que va afficher le voltmètre ?', options: [
      F('−0,78 V, car la pile n’a pas changé', 'La pile n’a pas changé, mais la tension mesurée dépend du sens du branchement : le signe change.'),
      V('+0,78 V', 'La permutation des bornes change le signe de la tension mesurée, pas sa valeur : la borne V est maintenant sur le pôle +.'),
      F('0 V, car le circuit est coupé pendant la permutation', 'Une fois rebranché, le voltmètre mesure à nouveau la tension de la pile : elle ne s’annule pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la pile s’inverse : le fer devient le pôle + et l’argent le pôle −', 'Les pôles sont fixés par les réactifs : la pile ne change pas quand on permute les fils du voltmètre.'),
      V('la tension se mesure entre les bornes V et COM : permuter inverse le signe, pas la valeur', 'Avec V sur le pôle +, la tension mesurée est positive ; elle était négative car V était sur le pôle −.'),
      F('un voltmètre affiche toujours une valeur positive, quel que soit le branchement', 'Un voltmètre numérique affiche le signe de la tension entre ses bornes V et COM.'),
    ] } },
  { id: 'pilp-ana-pont', domaine: DOM, titre: 'Retirer le pont salin',
    enonce: 'Une pile cuivre-zinc alimente une lampe : le pont salin (nitrate de potassium) relie les deux demi-piles, et la lampe brille. On retire le pont salin, sans toucher aux fils ni aux lames.', q: 'Que devient le courant dans la lampe ?', options: [
      F('il double, car les ions circulent plus librement', 'Le pont salin ne limite pas le courant : sans lui, le circuit est ouvert.'),
      F('il ne change pas, car les électrons passent dans les fils de la pile', 'Les électrons ne circulent dans les fils que si le circuit est fermé par la circulation des ions dans la solution.'),
      V('il s’annule : la lampe s’éteint, car le circuit est ouvert', 'Sans pont salin, les ions ne peuvent plus passer d’une demi-pile à l’autre : le circuit est ouvert et la réaction s’arrête.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les ions du pont ferment le circuit et gardent chaque solution électriquement neutre', 'Sans eux, des charges positives et négatives s’accumulent de part et d’autre : la réaction s’arrête.'),
      F('le pont salin fournit les électrons que la lampe reçoit dans le circuit', 'Les électrons viennent de l’oxydation du zinc, pas du pont : celui-ci ne transporte que des ions.'),
      F('le pont salin est un des réactifs de la pile et il est consommé peu à peu', 'Le pont ne participe pas à l’équation de fonctionnement : il assure la circulation des ions.'),
    ] } },
  { id: 'pilp-ana-intensite', domaine: DOM, titre: 'Débiter plus fort : capacité et durée',
    enonce: 'Une pile contient des quantités fixées de réactifs. Elle alimente un récepteur avec un courant constant de 20 mA jusqu’à son usure complète. On répète l’expérience avec une pile identique, neuve, mais avec un récepteur qui impose un courant plus grand, de 100 mA.', q: 'Avec 100 mA, par rapport à 20 mA :', options: [
      F('la quantité d’électricité Q est multipliée par 5 et la durée est la même', 'Les réactifs sont les mêmes : la charge totale disponible ne change pas.'),
      V('la quantité d’électricité Q est la même et la durée est divisée par 5', 'Q = n(e⁻) F ne dépend que des réactifs ; Δt = frac(Q|i) est 5 fois plus petite quand i est 5 fois plus grand.'),
      F('la quantité d’électricité Q et la durée sont multipliées par 5', 'Un courant plus intense épuise plus vite la pile : la durée diminue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un courant plus intense déplace plus d’électrons à la fois, donc la pile en contient plus au départ', 'La pile ne contient que les électrons que ses réactifs peuvent échanger : un courant plus fort ne les crée pas.'),
      F('la durée ne dépend pas de l’intensité, seule la charge compte', 'Δt = frac(Q|i) : à charge fixée, une intensité plus grande donne une durée plus courte.'),
      V('la charge totale est fixée par les réactifs ; elle est débitée plus vite si l’intensité augmente', 'Q = i × Δt est constante : si i est multiplié par 5, Δt est divisée par 5.'),
    ] } },
  { id: 'pilp-ana-equation', domaine: DOM, titre: 'Fer consommé, argent déposé',
    enonce: 'Dans une pile fer-argent, le fer est oxydé : Fe → Fe²⁺ + 2 e⁻ ; les ions argent sont réduits : Ag⁺ + e⁻ → Ag. L’équation de fonctionnement de la pile est la somme de ces deux transformations, une fois les électrons égalisés.', q: 'La quantité d’argent qui se dépose est-elle plus grande, égale ou plus petite que la quantité de fer consommée ?', options: [
      F('égale', 'Cela supposerait un électron échangé par atome de fer, alors que le fer en cède 2.'),
      F('deux fois plus petite', 'C’est l’inverse : chaque ion argent ne capte qu’un électron, il en faut deux fois plus que d’atomes de fer.'),
      V('deux fois plus grande', 'Fe + 2 Ag⁺ → Fe²⁺ + 2 Ag : pour un atome de fer consommé, deux atomes d’argent se déposent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Fe + Ag⁺ → Fe²⁺ + Ag : le fer et l’argent réagissent toujours mole à mole', 'Cette équation n’est pas équilibrée en charge : Fe²⁺ porte 2 charges positives, Ag⁺ une seule.'),
      V('les électrons cédés par un atome de fer sont captés par deux ions Ag⁺', 'Un atome de fer cède 2 électrons ; chaque ion Ag⁺ en capte 1 : il faut 2 Ag⁺ pour 1 Fe.'),
      F('l’argent est plus noble, donc il se dépose en plus grande quantité', 'Le caractère noble de l’argent fixe le sens de la réaction, pas les quantités échangées.'),
    ] } },
];

export const PILP_VAL = [
  P({ id: 'pilp-val-q', domaine: DOM, niveau: 2, titre: 'Quantité d’électricité d’une pile cuivre / zinc', plausible: false,
    enonce: 'Dans une pile, la demi-pile de cuivre contient 50 mL de solution d’ions Cu²⁺ à 0,20 mol/L ; la lame de zinc, de 3,0 g, est en large excès. L’équation de fonctionnement est Zn + Cu²⁺ → Zn²⁺ + Cu. Un élève écrit : « Cu²⁺ est le réactif limitant, n(Cu²⁺) = 0,20 × 0,050 = 0,010 mol, donc n(e⁻) = 0,010 mol et Q = 0,010 × 96 500 = 965 C. »',
    reperes: [['Charge d’une mole d’électrons', '96 500 C'], ['Charge débitée par une pile alcaline AA', 'environ 10 000 C']],
    estimation: { q: 'Chaque ion Cu²⁺ capte 2 électrons. Pour 0,010 mol d’ions Cu²⁺ réduits, quelle quantité d’électricité attend-on, à peu près ?', aide: 'Combien de moles d’électrons sont échangées pour 0,010 mol d’ions Cu²⁺ ? Multipliez ensuite par 96 500.', conclusion: 'On attend environ 1,9×10³ C, le double du résultat de l’élève (965 C) : l’affirmation n’est pas plausible.', options: [
      F('environ 1×10³ C', 'Cela revient à compter un seul électron par ion Cu²⁺ alors que chaque ion en capte deux.'),
      V('environ 2×10³ C', '0,010 mol d’ions Cu²⁺ échangent 0,020 mol d’électrons : 0,020 × 96 500 ≈ 1,9×10³ C.'),
      F('environ 2×10⁵ C', 'Cela suppose une mole entière d’électrons : or on n’en échange que 0,020 mol.'),
    ] },
    ver: 'Chaque ion Cu²⁺ capte 2 électrons : n(e⁻) = 2 × 0,010 = 0,020 mol, donc Q = 0,020 × 96 500 = 1 930 C, le double du résultat de l’élève.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('le réactif limitant est le zinc et non les ions Cu²⁺ de la solution utilisée', 'Le zinc est en large excès : le réactif limitant est bien Cu²⁺.'),
      V('il oublie les 2 électrons que chaque ion Cu²⁺ échange en se réduisant', 'La demi-équation Cu²⁺ + 2 e⁻ → Cu montre 2 électrons par ion réduit.'),
      F('il doit diviser par F plutôt que multiplier, en coulombs', 'Un produit n(e⁻) × F est correct pour obtenir une charge en coulombs.'),
    ] }),
  P({ id: 'pilp-val-duree', domaine: DOM, niveau: 1, titre: 'Durée de fonctionnement d’une pile', plausible: true,
    enonce: 'Une pile peut débiter une quantité d’électricité Q = 1,2 × 10³ C. Elle alimente un récepteur avec un courant constant i = 50 mA. Un élève calcule : « Δt = frac(Q|i) = frac(1 200|0,050) = 24 000 s, soit frac(24 000|3 600) = 6,7 h. »',
    reperes: [['Intensité d’une petite lampe à LED', 'quelques dizaines de mA'], ['Durée d’une journée', '24 h']],
    estimation: { q: 'La pile débite 1 200 C à raison de 50 mA, soit 0,05 C par seconde. Quel ordre de grandeur attend-on pour la durée de fonctionnement ?', aide: 'Combien de secondes faut-il pour débiter 1 200 C à 0,05 C par seconde ?', conclusion: 'On attend plusieurs heures (environ 7 h) : le résultat de l’élève est plausible.', options: [
      F('de l’ordre de 24 s', 'Cela revient à diviser 1 200 par 50 sans convertir les milliampères en ampères.'),
      V('de l’ordre de 7 h', '1 200 C à 0,05 C par seconde : 24 000 s, soit un peu moins de 7 h.'),
      F('de l’ordre de 24 000 h', 'Les 24 000 sont des secondes : il reste à convertir en heures.'),
    ] },
    ver: 'Le calcul est correct : i = 50 mA = 0,050 A ; Δt = 24 000 s ≈ 6,7 h.',
    q2: 'Pourquoi l’élève divise-t-il par 0,050 et non par 50 ?',
    options: [
      F('parce que le courant s’exprime toujours avec des nombres décimaux en physique', 'Ce n’est pas une question de décimaux, mais d’unité : l’ampère est l’unité du système international.'),
      F('parce que la pile ne débite qu’une petite fraction de sa capacité totale', 'La pile débite toute sa capacité : c’est l’unité de i qu’il faut convertir.'),
      V('parce que l’intensité doit être en ampères pour obtenir des secondes', 'Q en coulombs et i en ampères donnent Δt en secondes : 50 mA = 0,050 A.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const MZN = METAUX.zn.M;
const gen = () => {
  for (;;) {
    const p = { c: tire([0.05, 0.10, 0.15, 0.20]), V: tire([50, 100, 150, 200]), m: tire([0.2, 0.3, 0.5, 1.0, 2.0, 3.0]), I: tire([20, 50, 100]), U: tire([1.05, 1.10, 1.12]) };
    const a = 2 * p.c * p.V / 1000, b = 2 * p.m / MZN;
    if (Math.max(a, b) / Math.min(a, b) >= 1.3) return p;
  }
};
const toks = p => ({
  c: tok(`${fr(p.c.toFixed(2))} mol/L`, 'Concentration en ions cuivre (II)', p.c, 'mol/L'), V: tok(`${p.V} mL`, 'Volume de solution', p.V, 'mL'), m: tok(`${fr(p.m.toFixed(1))} g`, 'Masse de la lame de zinc', p.m, 'g'),
  M: tok(`${fr(MZN)} g/mol`, 'Masse molaire du zinc', MZN, 'g/mol'), I: tok(`${p.I} mA`, 'Intensité du courant', p.I, 'mA'), F: tok('96 500 C/mol', 'Constante de Faraday', 96500, 'C/mol'),
  U: tok(`${fr(p.U.toFixed(2))} V`, 'Tension à vide de la pile', p.U, 'V'), T0: tok('25 °C', 'Température', 25, '°C'),
});
export const PILP_SAPP = [
  {
    id: 'pilp-sapp-q', masquees: [0, 1], domaine: DOM, titre: 'Une pile cuivre / zinc : quantité d’électricité', noms: ['Quantité d’électrons', 'Quantité d’électricité'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const nIon = p.c * p.V / 1000, nZn = p.m / MZN, ne = 2 * Math.min(nIon, nZn);
      const debut = ['Une pile contient ', T('V'), ' de solution d’ions Cu²⁺ à ', T('c'), ' et une lame de zinc de ', T('m'), ' (M = ', T('M'), '), à ', T('T0'), '. Zn + Cu²⁺ → Zn²⁺ + Cu : 2 électrons échangés. Elle débite ', T('I'), ' jusqu’à usure ; tension à vide ', T('U'), '. '];
      if (q === 0) return { tokens, derivees: ['n(Cu²⁺) = c V', 'n(Zn) = frac(m|M)', 'n(e⁻) = 2 × n du réactif limitant'], texte: [...debut, 'Quelle quantité d’électrons n(e⁻) cette pile peut-elle échanger, en mol ?'], utiles: ['V', 'c', 'm', 'M'],
        raisons: { T0: 'La température ne change pas le calcul de la charge ou de la durée.', U: 'La tension à vide ne sert pas à calculer une quantité de matière.', I: 'L’intensité ne change pas la quantité d’électrons échangés.' },
        cherche: { bonne: 'La quantité d’électrons échangés (en mol)', faux: ['La quantité d’électricité (en C)', 'La durée de fonctionnement (en h)', 'La quantité de zinc oxydé (en mol)'] },
        manque: null, solution: { txt: 'n(e⁻) = 2 × n(réactif limitant)', val: ne, u: 'mol' } };
      return { tokens, derivees: ['n(Cu²⁺) = c V', 'n(Zn) = frac(m|M)', 'n(e⁻) = 2 × n du réactif limitant', 'Q = n(e⁻) F'], texte: [...debut, 'Quelle quantité d’électricité Q cette pile peut-elle débiter, en C ? (F = ', T('F'), ')'], utiles: ['V', 'c', 'm', 'M', 'F'],
        raisons: { T0: 'La température ne change pas le calcul de la charge ou de la durée.', U: 'La tension à vide ne sert pas à calculer Q.', I: 'L’intensité ne change pas Q (elle fixe seulement la durée).' },
        cherche: { bonne: 'La quantité d’électricité débitée (en C)', faux: ['La quantité d’électrons échangés (en mol)', 'La durée de fonctionnement (en h)', 'L’énergie électrique fournie (en J)'] },
        manque: null, solution: { txt: 'Q = n(e⁻) × F', val: ne * 96500, u: 'C' } };
    }),
  },
  {
    id: 'pilp-sapp-duree', masquees: [0, 1], schema: () => ({ type: 'pileLampe', gauche: 'Zn', droite: 'Cu' }), domaine: DOM, titre: 'Une pile cuivre / zinc : durée de fonctionnement', noms: ['Quantité d’électricité', 'Durée de fonctionnement'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const nIon = p.c * p.V / 1000, nZn = p.m / MZN, ne = 2 * Math.min(nIon, nZn), Q = ne * 96500;
      const debut = ['Une pile contient ', T('V'), ' de solution d’ions Cu²⁺ à ', T('c'), ' et une lame de zinc de ', T('m'), ' (M = ', T('M'), '), à ', T('T0'), '. Zn + Cu²⁺ → Zn²⁺ + Cu : 2 électrons échangés. F = ', T('F'), ' ; tension à vide ', T('U'), '. Elle débite ', T('I'), ' jusqu’à usure. '];
      if (q === 0) return { tokens, derivees: ['n(Cu²⁺) = c V', 'n(Zn) = frac(m|M)', 'n(e⁻) = 2 × n du réactif limitant', 'Q = n(e⁻) F'], texte: [...debut, 'Quelle quantité d’électricité Q la pile débite-t-elle, en C ?'], utiles: ['V', 'c', 'm', 'M', 'F'],
        raisons: { T0: 'La température ne change pas le calcul de la charge ou de la durée.', U: 'La tension à vide ne sert pas à calculer Q.', I: 'L’intensité ne change pas Q ; elle servira pour la durée.' },
        cherche: { bonne: 'La quantité d’électricité débitée (en C)', faux: ['La durée de fonctionnement (en h)', 'La quantité d’électrons échangés (en mol)', 'L’énergie électrique fournie (en J)'] },
        manque: null, solution: { txt: 'Q = n(e⁻) × F', val: Q, u: 'C' } };
      return { tokens, derivees: ['n(e⁻) = 2 × n du réactif limitant', 'Q = n(e⁻) F', 'Δt = frac(Q|i)'], texte: [...debut, 'Quelle est la durée de fonctionnement Δt, en heures ?'], utiles: ['V', 'c', 'm', 'M', 'F', 'I'],
        raisons: { T0: 'La température ne change pas le calcul de la charge ou de la durée.', U: 'La tension à vide ne sert pas pour la durée.' },
        cherche: { bonne: 'La durée de fonctionnement (en h)', faux: ['La quantité d’électricité débitée (en C)', 'La quantité d’électrons échangés (en mol)', 'La puissance de la pile (en W)'] },
        manque: null, solution: { txt: 'Δt = frac(Q|i)', val: Q / (p.I / 1000) / 3600, u: 'h' } };
    }),
  },
];
