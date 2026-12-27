// ====================================================
//  « SELON VOUS », cinquième série : force d'un acide, concentration et pH (TG, TSTL). Acide chlorhydrique (fort) et acide éthanoïque (faible, pKa 4,76), à 25 °C.
//  Dans chaque schéma : g et d, ce que contient chaque bécher (gauche : acide chlorhydrique ; droite : acide éthanoïque).
//  Situations 1 et 2 : { h : points H₃O⁺, ah : points d'acide qui n'ont pas réagi, ph }. Situation 3 : ml, volume de soude versé à l'équivalence (1 point = 1 mL de soude).
//  Idée « le pH ne dépend que de la concentration » : 49 % des 92 élèves de Hoe et Subramaniam (2016). Les autres sont des erreurs courantes, sans étude chiffrée ici.
//  Mécanique commune : selonModele.js. Dessins : SelonAcides.jsx. Calculs de pH vérifiés dans selonModele.test.mjs avec acidesBasesModele.js.
// ====================================================
const base = { type: 'selon', serie: 'acides', niveaux: ['TG', 'TSTL'], objet: 'bechers', duree: 5, vrai: 'Les vraies solutions' };
const FORT = { nom: 'Un acide fort, c’est un acide concentré.', marche: 'Dans la vie courante, « fort » veut souvent dire « concentré », comme pour un café.' };

export const ACIDES = [
  { ...base, cle: 'selon-acides-ph-doigt', nom: '1. Même concentration', montage: 'ph', c: [0.01, 0.01], sous: ['0,010 mol/L', '0,010 mol/L'],
    enonce: 'Deux solutions ont la même concentration apportée, 0,010 mol/L : une d’acide chlorhydrique (acide fort), une d’acide éthanoïque (acide faible).',
    question: 'Que vaut le pH de chaque solution ?', note: 'Un pH plus petit : une solution plus acide.',
    options: [
      { g: { h: 25, ah: 0, ph: 2 }, d: { h: 25, ah: 0, ph: 2 }, idee: 'concentration', suivi: true, nom: 'le même pH', vu: 'Pour avoir aussi un pH de 2,0, il faudrait que toutes les molécules d’acide éthanoïque réagissent avec l’eau. Seules 4 % environ réagissent.' },
      { g: { h: 25, ah: 0, ph: 2 }, d: { h: 1, ah: 24, ph: 3.4 }, ok: true, nom: 'pH plus petit pour l’acide fort', vu: 'Toutes les molécules de l’acide fort ont réagi avec l’eau. Pour l’acide faible, seulement 4 % environ.' },
      { g: { h: 1, ah: 24, ph: 3.4 }, d: { h: 25, ah: 0, ph: 2 }, idee: 'inverse', nom: 'pH plus grand pour l’acide fort', vu: 'Un pH plus grand veut dire moins d’ions H₃O⁺. C’est l’acide fort qui en libère le plus.' },
    ],
    raisons: [
      { txt: 'Même concentration, donc autant d’ions H₃O⁺.', idee: 'concentration' },
      { txt: 'Un acide fort a un pH élevé.', idee: 'inverse' },
      { txt: 'L’acide éthanoïque réagit peu avec l’eau.', ok: true },
      { txt: 'L’acide chlorhydrique est le plus concentré.', idee: 'fort' },
    ],
    idees: {
      concentration: { nom: 'Le pH ne dépend que de la concentration.', marche: 'C’est vrai si l’on compare deux solutions d’un même acide.', echoue: 'Un acide faible ne réagit que partiellement avec l’eau : à concentration égale, il libère moins d’ions H₃O⁺.' },
      inverse: { nom: 'Plus l’acide est fort, plus le pH est grand.', marche: 'Le pH varie bien avec la quantité d’ions H₃O⁺.', echoue: 'Il varie en sens inverse : plus la concentration en ions H₃O⁺ est grande, plus le pH est petit.' },
      fort: { ...FORT, echoue: 'Ici, les deux concentrations sont égales. « Fort » veut dire que toutes les molécules réagissent avec l’eau.' },
    },
    garder: 'La force d’un acide dit quelle part de ses molécules réagit avec l’eau. À concentration égale, l’acide le plus fort donne le pH le plus petit.',
    debat: 'Où sont les molécules d’acide éthanoïque qui n’ont pas réagi ?', reponse: 'Elles sont toujours dans la solution, sous la forme CH₃COOH.' },

  { ...base, cle: 'selon-acides-dilue-doigt', nom: '2. Fort, mais dilué', montage: 'ph', c: [1e-4, 0.1], sous: ['0,00010 mol/L', '0,10 mol/L'],
    enonce: 'Une solution d’acide chlorhydrique (acide fort) est très diluée : 0,00010 mol/L. Une solution d’acide éthanoïque (acide faible) est à 0,10 mol/L.',
    question: 'Quelle solution a le pH le plus petit ?', note: 'Un pH plus petit : une solution plus acide.', reduit: true,
    options: [
      { g: { h: 13, ah: 0, ph: 2.9 }, d: { h: 1, ah: 20, ph: 4 }, mots: ['pH petit', 'pH grand'], idee: 'force', aussi: ['fort'], suivi: true, nom: 'l’acide chlorhydrique', vu: 'Pour cela, la solution d’acide chlorhydrique devrait être environ 13 fois plus concentrée.' },
      { g: { h: 1, ah: 0, ph: 4 }, d: { h: 1, ah: 20, ph: 4 }, mots: ['même pH', 'même pH'], idee: 'compense', nom: 'les deux ont le même pH', vu: 'La solution d’acide éthanoïque contient environ 13 fois plus d’ions H₃O⁺ : son pH est plus petit.' },
      { g: { h: 1, ah: 0, ph: 4 }, d: { h: 13, ah: 20, ph: 2.9 }, mots: ['pH grand', 'pH petit'], ok: true, nom: 'l’acide éthanoïque', vu: 'L’acide éthanoïque est faible, mais 1000 fois plus concentré. Il y a environ 13 fois plus d’ions H₃O⁺ dans sa solution.' },
    ],
    raisons: [
      { txt: 'La concentration en ions H₃O⁺ y est la plus grande.', ok: true },
      { txt: 'Un acide fort a toujours le pH le plus petit.', idee: 'force' },
      { txt: 'Quand il est concentré, l’acide éthanoïque devient fort.', idee: 'fort' },
      { txt: 'L’un est fort, l’autre concentré : cela se compense.', idee: 'compense' },
    ],
    idees: {
      force: { nom: 'Un acide fort a toujours le pH le plus petit.', marche: 'C’est vrai quand les deux solutions ont la même concentration.', echoue: 'Ici, l’acide fort est 1000 fois moins concentré. Même si toutes ses molécules réagissent, il donne peu d’ions H₃O⁺.' },
      fort: { ...FORT, echoue: 'Même à 0,10 mol/L, moins de 2 % des molécules d’acide éthanoïque réagissent avec l’eau : il reste un acide faible.' },
      compense: { nom: 'Force et concentration se compensent toujours.', marche: 'Les deux jouent bien sur le pH, et l’une peut compenser l’autre.', echoue: 'Il faut comparer les ions H₃O⁺ : ici, l’écart de concentration l’emporte nettement.' },
    },
    garder: 'Le pH dépend de la force de l’acide et de sa concentration. « Fort » et « concentré » sont deux choses différentes.',
    debat: 'Peut-on rendre un acide fort en le concentrant ?', reponse: 'Non : la force est une propriété de l’acide dans l’eau. Diluer ou concentrer change le pH, pas le Ka.' },

  { ...base, cle: 'selon-acides-soude-doigt', nom: '3. Combien de soude ? (quelques semaines plus tard)', montage: 'soude', n: 10, sous: ['10 mL', '10 mL'], vrai: 'Les vrais titrages',
    enonce: 'On titre 10 mL d’acide chlorhydrique (fort), puis 10 mL d’acide éthanoïque (faible). Les deux solutions acides et la soude ont la même concentration.',
    question: 'Quel volume de soude faut-il pour atteindre l’équivalence ?', note: 'En bleu : le volume de soude versé à l’équivalence.',
    options: [
      { ml: [10, 10], ok: true, nom: 'le même volume', vu: 'Il y a autant d’acide dans les deux béchers. La soude réagit avec tout l’acide, y compris les molécules CH₃COOH.' },
      { ml: [10, 5], idee: 'moins', suivi: true, nom: 'moins pour l’acide éthanoïque', vu: 'Avec moins de soude, il resterait des molécules CH₃COOH : l’équivalence ne serait pas atteinte.' },
      { ml: [10, 15], idee: 'resiste', nom: 'plus pour l’acide éthanoïque', vu: 'À 10 mL, tout l’acide a déjà réagi. La suite serait de la soude en trop.' },
    ],
    raisons: [
      { txt: 'L’acide éthanoïque libère moins d’ions H₃O⁺.', idee: 'moins' },
      { txt: 'La soude réagit avec tout l’acide, même CH₃COOH.', ok: true },
      { txt: 'Un acide faible réagit moins bien avec la soude.', idee: 'resiste' },
      { txt: 'Les deux solutions ont le même pH au départ.', idee: 'concentration' },
    ],
    idees: {
      moins: { nom: 'La soude ne réagit qu’avec les ions H₃O⁺ déjà présents.', marche: 'L’acide éthanoïque contient bien moins d’ions H₃O⁺ au départ.', echoue: 'Les ions HO⁻ réagissent aussi avec les molécules CH₃COOH. Tout l’acide apporté compte.' },
      resiste: { nom: 'Un acide faible réagit mal avec la soude.', marche: 'Avec l’eau, c’est vrai : il réagit peu.', echoue: 'Avec les ions HO⁻, la réaction est totale. Chaque molécule CH₃COOH consomme un ion HO⁻.' },
      concentration: { nom: 'Le pH ne dépend que de la concentration.', marche: 'C’est vrai si l’on compare deux solutions d’un même acide.', echoue: 'Ici, les pH de départ sont différents. Les volumes sont égaux parce que les quantités d’acide sont égales.' },
    },
    garder: 'À l’équivalence, la soude a réagi avec tout l’acide apporté. Le volume dépend de la quantité d’acide, pas de sa force.',
    debat: 'Le pH à l’équivalence est-il le même dans les deux cas ?', reponse: 'Non : à 25 °C, il vaut 7 pour l’acide chlorhydrique et il est plus grand que 7 pour l’acide éthanoïque, à cause des ions CH₃COO⁻.' },
];
