// Exercices ANA, VAL et S'APP de la simulation 347 « Capacité d’un disque : diffraction et ouverture numérique » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : cap-.
// Capacités visées (jamais affichées) : relier la taille de la tache de diffraction (d = 1,22 λ / ON) à la capacité de stockage d’un disque ; comparer des supports selon λ et ON.
// Valeurs fictives : aucune valeur d’un support réel.
const DOM = 'Capacité d’un disque optique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CAP_ANA = [
  { id: 'cap-ana-tache', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, titre: 'Un laser dix fois plus puissant',
    enonce: 'Un objectif focalise le faisceau d’un laser sur la piste d’un disque optique. On remplace ce laser par un autre, de même longueur d’onde mais dix fois plus puissant. L’objectif ne change pas.', q: 'Comment évolue le diamètre de la tache sur la piste ?', options: [
      F('il est divisé par 10 : plus de puissance concentre la lumière', 'La puissance règle la quantité de lumière reçue, pas la taille de la tache.'),
      V('il ne change pas : la puissance n’intervient pas', 'La taille de la tache est fixée par la diffraction : d = frac(1,22 λ|ON) ne dépend ni de la puissance, ni de l’intensité.'),
      F('il est multiplié par 10 : plus de lumière étale la tache', 'Plus de puissance éclaire davantage la tache, mais ne l’agrandit pas : sa taille ne dépend pas de la puissance.'),
      F('il devient nul : un laser puissant concentre toute la lumière en un point', 'La diffraction impose une taille minimale : la lumière ne se concentre jamais en un point.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le diamètre de la tache ne dépend que de λ et de l’ouverture numérique, qui n’ont pas changé', 'd = frac(1,22 λ|ON) : λ et ON sont inchangées, donc d aussi.'),
      F('un laser plus puissant resserre le faisceau, donc la tache est plus petite sur la piste', 'Un faisceau plus puissant n’est pas plus fin : la puissance n’intervient pas dans la diffraction.'),
      F('un laser plus puissant a une longueur d’onde plus courte, donc une tache plus petite', 'La puissance et la longueur d’onde sont deux grandeurs indépendantes : ici λ est la même.'),
    ] } },
  { id: 'cap-ana-on', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, titre: 'Augmenter l’ouverture numérique',
    enonce: 'On remplace l’objectif d’un lecteur par un objectif d’ouverture numérique plus grande. Le laser reste le même.', q: 'Que devient le diamètre de la tache centrale ?', options: [
      F('il augmente', 'La tache est inversement proportionnelle à ON : d = frac(1,22 λ|ON).'),
      V('il diminue', 'ON est au dénominateur : plus ON est grande, plus la tache est petite.'),
      F('il ne change pas, car λ est inchangée', 'La longueur d’onde n’est pas seule en cause : ON intervient aussi dans d.'),
      F('il s’annule', 'Une tache ne peut jamais devenir un point : la diffraction impose une taille minimale.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ON est au dénominateur dans d = frac(1,22 λ|ON), donc d diminue', 'Si le dénominateur augmente, le quotient diminue.'),
      F('un objectif plus grand diffracte davantage la lumière', 'Un objectif plus ouvert capte davantage de lumière diffractée : cela resserre la tache, cela ne l’élargit pas.'),
      F('l’ouverture numérique règle la puissance, pas la taille de la tache', 'ON intervient directement dans la relation du diamètre de la tache.'),
    ] } },
  { id: 'cap-ana-lambda', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, titre: 'Changer la longueur d’onde du laser',
    enonce: 'Un lecteur utilise un laser rouge. On le remplace par un laser bleu, sans changer l’objectif.', q: 'Comment évolue la tache sur la piste ?', options: [
      V('elle devient plus petite', 'La longueur d’onde du bleu est plus courte : d = frac(1,22 λ|ON) diminue.'),
      F('elle devient plus grande', 'C’est avec une longueur d’onde plus grande que la tache augmente.'),
      F('elle ne change pas', 'La longueur d’onde intervient directement dans d = frac(1,22 λ|ON).'),
      F('elle devient bleue mais garde la même taille', 'La couleur change, et la taille aussi : d est proportionnelle à λ.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('d est proportionnelle à λ, et la lumière bleue a une λ plus courte que la rouge', 'Une longueur d’onde plus courte donne une tache plus petite.'),
      F('la lumière bleue est plus énergétique, donc elle se concentre mieux sur la piste', 'L’énergie des photons n’intervient pas dans la taille de la tache : c’est la longueur d’onde.'),
      F('d dépend uniquement de l’objectif, la couleur ne joue que sur l’aspect de la tache', 'La longueur d’onde intervient directement dans d : la tache change de taille.'),
    ] } },
  { id: 'cap-ana-capacite', schema: { type: 'capSchema', type2: 'pistes' }, domaine: DOM, titre: 'Effet d’une tache deux fois plus petite',
    enonce: 'Le pas des pistes et la longueur d’un bit sont proportionnels au diamètre d de la tache. On change de laser et d de la tache est divisé par 2.', q: 'Comment évolue la capacité du disque ?', options: [
      F('elle est multipliée par 2 environ', 'Il y a deux directions (pas et longueur de bit) : il faut un facteur 2 dans chacune.'),
      F('elle est divisée par 2', 'Une tache plus petite permet de stocker plus, pas moins.'),
      F('elle reste identique, car le laser n’a pas changé de puissance', 'La capacité dépend de la taille de la tache.'),
      V('elle est multipliée par 4', 'Pas et longueur de bit sont chacun divisés par 2 : la capacité varie comme frac(1|d²), soit × 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on gagne un facteur 2 sur le pas des pistes et sur la longueur des bits', 'Le nombre de bits d’une surface est le produit du nombre de pistes par le nombre de bits par piste : 2 × 2 = 4.'),
      F('on gagne un facteur 2 seulement, sur la longueur des bits', 'Le pas des pistes diminue aussi, dans la même proportion : le gain se produit dans les deux directions.'),
      F('la capacité ne dépend pas de la taille de la tache mais de la puissance du laser', 'La capacité est limitée par la taille de la tache, pas par la puissance.'),
    ] } },
];

export const CAP_VAL = [
  P({ id: 'cap-val-laser', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, niveau: 2, titre: 'Passer à un laser de longueur d’onde plus grande', plausible: false,
    enonce: 'Un fabricant veut augmenter la capacité de ses disques. Un technicien propose : « Remplaçons le laser rouge de 650 nm par un laser infrarouge de 780 nm, avec le même objectif : la tache sera plus petite et on pourra graver plus de données. »',
    reperes: [['Longueurs d’onde de la lumière visible', 'de 400 nm (violet) à 800 nm (rouge)']],
    estimation: { q: 'Avec le même objectif, si on passe de 650 nm à 780 nm, le diamètre de la tache est multiplié par environ…', aide: 'Calcule le rapport frac(780|650) : le diamètre de la tache est proportionnel à la longueur d’onde.', conclusion: 'La tache devrait devenir environ 20 % plus grande, et non plus petite : l’affirmation du technicien n’est pas plausible.', options: [
      V('1,2 : la tache grandit d’environ 20 %', 'Le diamètre est proportionnel à λ : frac(780|650) ≈ 1,2.'),
      F('0,83 : la tache rétrécit d’environ 17 %', 'Ce serait le rapport inverse, frac(650|780) : une longueur d’onde plus grande agrandit la tache.'),
      F('1 : la longueur d’onde n’influe pas sur la tache', 'La longueur d’onde intervient directement dans d = frac(1,22 λ|ON).'),
    ] },
    ver: 'Le diamètre de la tache est d = frac(1,22 λ|ON), proportionnel à λ : une longueur d’onde plus grande donne une tache plus grande (environ 20 % de plus ici) et donc une capacité plus faible.',
    q2: 'Quelle est l’erreur du technicien ?',
    options: [
      V('d est proportionnelle à λ : la tache grandit avec λ', 'Il faut au contraire réduire la longueur d’onde.'),
      F('la tache ne dépend que de l’ouverture numérique de l’objectif', 'λ intervient aussi dans d = frac(1,22 λ|ON).'),
      F('il faut une longueur d’onde infiniment grande', 'Ce serait l’opposé : la tache serait immense.'),
    ] }),
  P({ id: 'cap-val-on', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, niveau: 2, titre: 'Doubler l’ouverture numérique', plausible: true,
    enonce: 'Un lecteur utilise un laser de 780 nm avec un objectif d’ouverture numérique 0,40 : la tache a un diamètre d’environ 2,4 µm. Un élève affirme : « Avec un objectif d’ouverture numérique 0,80, la tache sera deux fois plus petite : environ 1,2 µm. »',
    reperes: [['Ouverture numérique maximale d’un objectif dans l’air', 'inférieure à 1']],
    estimation: { q: 'On double l’ouverture numérique de l’objectif, sans changer le laser. Le diamètre de la tache devient, à peu près…', aide: 'Le diamètre de la tache varie-t-il dans le même sens que l’ouverture numérique, ou en sens inverse ?', conclusion: 'Le résultat annoncé (environ 1,2 µm) correspond à l’ordre de grandeur attendu (environ 1,2 µm) : il est plausible.', options: [
      V('deux fois plus petit, environ 1,2 µm', 'ON double et se trouve au dénominateur : d est divisé par 2.'),
      F('deux fois plus grand, environ 4,8 µm', 'd varie en sens inverse de ON : un objectif plus ouvert donne une tache plus petite.'),
      F('quatre fois plus petit, environ 0,6 µm', 'Le diamètre est inversement proportionnel à ON, et non à ON².'),
    ] },
    ver: 'ON est au dénominateur : si ON double, d est divisé par 2. D’abord d = frac(1,22 × 780|0,40) ≈ 2 380 nm ≈ 2,4 µm, puis avec ON = 0,80 : d ≈ 1 190 nm ≈ 1,2 µm.',
    q2: 'Quelle propriété justifie ce résultat ?',
    options: [
      V('d est inversement proportionnelle à ON : d est divisé par 2', 'Doubler ON divise d par 2.'),
      F('d est proportionnelle à ON : d double quand ON double', 'C’est l’erreur classique : d varie en sens inverse de ON.'),
      F('d est inversement proportionnelle à ON² : d est divisé par 4', 'La relation est en frac(1|ON), pas en frac(1|ON²).'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
const dia = (lam, ON) => 1.22 * lam / ON / 1000;
export const CAP_SAPP = [
  {
    id: 'cap-sapp-tache', masquees: [0, 1], schema: () => ({ type: 'capSchema', type2: 'objectif' }), domaine: DOM, titre: 'Diamètre de la tache et ouverture numérique minimale', noms: ['Diamètre de la tache centrale', 'Ouverture numérique minimale'],
    gen: () => { const lam = tire([450, 500, 600, 700]), ON = tire([0.4, 0.5, 0.6, 0.7, 0.8]), dm = tire([1.2, 1.4, 1.6, 1.8, 2]); return { lam, ON, dm, P: tire([2, 5, 10]), v: tire([3.5, 4.8, 6]), d: dia(lam, ON), ONm: 1.22 * lam / 1000 / dm }; },
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser dans le vide', p.lam, 'nm'), ON: tok(`${vir(p.ON)}`, 'Ouverture numérique de l’objectif', p.ON, ''), dm: tok(`${vir(p.dm)} µm`, 'Diamètre maximal toléré pour la tache', p.dm, 'µm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), v: tok(`${vir(p.v)} m/s`, 'Vitesse de défilement de la piste', p.v, 'm/s'),
      };
      return q === 0
        ? { tokens, derivees: ['d = 1,22 λ / ON'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' est focalisé par un objectif d’ouverture numérique ', T('ON'), ' sur une piste qui défile à ', T('v'), '. Quel est le diamètre de la tache centrale ?'], utiles: ['lam', 'ON'],
          raisons: { P: 'La puissance du laser ne change pas la taille de la tache.', v: 'La vitesse de défilement de la piste ne change pas la taille de la tache.' }, cherche: { bonne: 'Le diamètre de la tache centrale', faux: ['L’ouverture numérique de l’objectif', 'La puissance reçue par la piste', 'Le pas des pistes'] }, manque: null, solution: { txt: '1,22 λ / ON', val: p.d, u: 'µm' } }
        : { tokens, derivees: ['ON ≥ 1,22 λ / d'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' est focalisé sur une piste qui défile à ', T('v'), '. La tache ne doit pas dépasser ', T('dm'), '. Quelle ouverture numérique minimale faut-il pour l’objectif ?'], utiles: ['lam', 'dm'],
          raisons: { P: 'La puissance du laser ne change pas l’ouverture numérique nécessaire.', v: 'La vitesse de défilement n’intervient pas dans la taille de la tache.' }, cherche: { bonne: 'L’ouverture numérique minimale de l’objectif', faux: ['Le diamètre de la tache obtenue', 'La longueur d’onde du laser', 'La puissance minimale du laser'] }, manque: null, solution: { txt: '1,22 λ / d', val: p.ONm, u: '' } };
    }),
  },
  {
    id: 'cap-sapp-capacite', masquees: [0, 1], schema: () => ({ type: 'capSchema', type2: 'pistes' }), domaine: DOM, titre: 'Comparer la capacité de deux supports', noms: ['Diamètre de la tache du support A', 'Rapport des capacités B / A'],
    gen: () => { const lA = tire([600, 650, 700]), oA = tire([0.4, 0.5]), lB = tire([450, 500]), oB = tire([0.6, 0.7, 0.8]); return { lA, oA, lB, oB, dA: dia(lA, oA), rap: (dia(lA, oA) / dia(lB, oB)) ** 2, e: tire([1.1, 1.2, 1.4]), P: tire([2, 5, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        lA: tok(`${p.lA} nm`, 'Longueur d’onde du laser du support A', p.lA, 'nm'), oA: tok(`${vir(p.oA)}`, 'Ouverture numérique du support A', p.oA, ''), lB: tok(`${p.lB} nm`, 'Longueur d’onde du laser du support B', p.lB, 'nm'), oB: tok(`${vir(p.oB)}`, 'Ouverture numérique du support B', p.oB, ''), e: tok(`${vir(p.e)} mm`, 'Épaisseur du disque', p.e, 'mm'), P: tok(`${p.P} mW`, 'Puissance des deux lasers', p.P, 'mW'),
      };
      return q === 0
        ? { tokens, derivees: ['dA = 1,22 λA / ONA'], texte: ['Le support A est lu avec un laser de ', T('lA'), ' et un objectif d’ouverture numérique ', T('oA'), '. Le support B utilise ', T('lB'), ' et ', T('oB'), '. Les disques ont ', T('e'), ' d’épaisseur et les lasers ', T('P'), '. Quel est le diamètre de la tache du support A ?'], utiles: ['lA', 'oA'],
          raisons: { P: 'La puissance des lasers ne change pas la taille de la tache.', lB: 'Les données du support B ne servent pas pour la tache du support A.', oB: 'Les données du support B ne servent pas pour la tache du support A.', e: 'L’épaisseur du disque ne change pas la taille de la tache.' }, cherche: { bonne: 'Le diamètre de la tache du support A', faux: ['Le diamètre de la tache du support B', 'Le rapport des capacités des deux supports', 'L’ouverture numérique du support A'] }, manque: null, solution: { txt: '1,22 λA / ONA', val: p.dA, u: 'µm' } }
        : { tokens, derivees: ['dA = 1,22 λA / ONA', 'dB = 1,22 λB / ONB', 'CB / CA = (dA / dB)²'], texte: ['Le support A est lu avec un laser de ', T('lA'), ' et un objectif d’ouverture numérique ', T('oA'), '. Le support B utilise ', T('lB'), ' et ', T('oB'), '. Les disques ont ', T('e'), ' d’épaisseur et les lasers ', T('P'), '. Combien de fois la capacité de B est-elle supérieure à celle de A ?'], utiles: ['lA', 'oA', 'lB', 'oB'],
          raisons: { e: 'L’épaisseur du disque ne change pas le rapport des capacités.', P: 'La puissance des lasers ne change pas la taille des taches, donc pas le rapport des capacités.' }, cherche: { bonne: 'Le rapport des capacités du support B sur celui du support A', faux: ['Le rapport des diamètres des taches', 'La capacité du support B en octets', 'La différence des longueurs d’onde'] }, manque: null, solution: { txt: '(dA / dB)²', val: p.rap, u: '' } };
    }),
  },
];
