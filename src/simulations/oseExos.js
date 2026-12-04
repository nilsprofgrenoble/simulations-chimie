// Exercices ANA, VAL et S'APP de la simulation 322 « Énergie d'un oscillateur et entretien des oscillations » (terminale STL, SPCL, Ondes, séquence 1). Préfixe : ose-.
// Capacités visées (jamais affichées) : échanges d'énergie en mécanique et en électricité ; rôle d'un dispositif d'entretien ; analogies mécanique-électricité.
const DOM = 'Énergie d’un oscillateur';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OSE_ANA = [
  { id: 'ose-ana-doubler', schema: { type: 'oseChariot' }, domaine: DOM, titre: 'Écarter deux fois plus le chariot',
    enonce: 'Un chariot relié à un ressort est lâché sans vitesse après avoir été écarté de sa position d’équilibre. On recommence l’expérience, avec le même ressort, en l’écartant deux fois plus loin.', q: 'Que devient l’énergie mécanique initiale du système ?', options: [
      F('elle est multipliée par 2', 'L’énergie potentielle élastique ½ k x² varie comme le carré de l’élongation, pas comme l’élongation.'),
      F('elle ne change pas, car le ressort est le même', 'L’énergie dépend de l’élongation : un ressort plus étiré emmagasine plus d’énergie.'),
      V('elle est multipliée par 4', 'Ep = ½ k x² : si x double, x² est multiplié par 4, donc l’énergie aussi.'),
      F('elle est divisée par 2', 'Un ressort plus étiré emmagasine davantage d’énergie, pas moins.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’énergie élastique est proportionnelle à l’élongation', 'L’énergie n’est pas proportionnelle à x : elle varie comme x².'),
      V('l’énergie élastique ½ k x² varie comme le carré de l’élongation : 2² = 4', 'Doubler x multiplie x² par 4, donc l’énergie aussi.'),
      F('l’énergie ne dépend que de la raideur k, qui n’a pas changé', 'Elle dépend de k et de l’élongation x : x a doublé.'),
    ] } },
  { id: 'ose-ana-chaleur', schema: { type: 'oseChariot', amort: true }, domaine: DOM, titre: 'Amplitude divisée par deux avec frottements',
    enonce: 'Un chariot relié à un ressort et à un amortisseur oscille avec des amplitudes de plus en plus petites. Au bout de quelques oscillations, son amplitude est passée de 8 cm à 4 cm.', q: 'Comment a varié son énergie mécanique ?', options: [
      F('elle a augmenté, car le chariot est devenu plus lent', 'Un chariot plus lent a moins d’énergie cinétique : l’énergie mécanique n’augmente pas.'),
      V('elle a été divisée par 4', 'L’énergie mécanique est proportionnelle au carré de l’amplitude : (frac(1|2))² = frac(1|4). L’énergie perdue est dissipée sous forme de chaleur.'),
      F('elle est restée constante, car l’énergie se conserve', 'Avec des frottements, l’énergie mécanique ne se conserve pas : elle est dissipée sous forme de chaleur.'),
      F('elle a été divisée par 2', 'L’énergie mécanique varie comme le carré de l’amplitude : diviser l’amplitude par 2 divise l’énergie par 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('au maximum d’élongation, l’énergie est ½ k x² : elle varie comme le carré de l’amplitude', 'Amplitude divisée par 2, énergie divisée par 4 ; la différence est dissipée par les frottements.'),
      F('l’énergie mécanique est proportionnelle à l’amplitude', 'L’énergie élastique ½ k x² varie comme le carré de l’amplitude, pas comme l’amplitude.'),
      F('la diminution de l’amplitude ne dépend pas de l’énergie : elle vient du ressort qui s’use', 'Le ressort ne change pas : l’amplitude diminue parce que l’énergie est dissipée par les frottements.'),
    ] } },
];

export const OSE_VAL = [
  P({ id: 'ose-val-constante', schema: { type: 'oseChariot', amort: true }, domaine: DOM, niveau: 2, titre: 'Énergie mécanique d’un oscillateur amorti', plausible: false,
    enonce: 'Un chariot relié à un ressort de raideur 40 N/m oscille avec une amplitude de 8,0 cm. Avec un amortisseur, l’amplitude tombe à 4,0 cm après quelques oscillations. Un élève affirme : « l’énergie mécanique est restée égale à 0,13 J ».',
    reperes: [['Soulever 1 kg de 1 cm', 'demande environ 0,1 J'], ['Énergie élastique à l’élongation maximale', 'toute l’énergie mécanique (vitesse nulle)']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’énergie mécanique quand l’amplitude est de 4,0 cm ?', aide: 'À l’élongation maximale, toute l’énergie est élastique. Comparez l’énergie à 8,0 cm et à 4,0 cm.', conclusion: 'L’énergie élastique varie comme le carré de l’élongation : elle est environ 4 fois plus petite, de l’ordre de 0,03 J. La valeur 0,13 J n’est pas plausible.', options: [
      F('environ 0,13 J, comme au départ', 'Avec des frottements, l’énergie mécanique diminue : elle n’est pas restée la même.'),
      V('environ 0,03 J', 'L’amplitude est divisée par 2, l’énergie par 4 : frac(0,128|4) ≈ 0,03 J.'),
      F('environ 0,06 J, la moitié', 'Un facteur 2 sur l’amplitude donne un facteur 4 sur l’énergie, car celle-ci varie comme le carré.'),
    ] },
    ver: 'Avec des frottements, l’amplitude diminue donc l’énergie potentielle maximale diminue : l’énergie mécanique décroît, ici de 0,13 J à 0,032 J. L’énergie perdue est dissipée sous forme de chaleur.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il pense que l’énergie cinétique est maximale à l’élongation maximale', 'L’énoncé ne dit rien de tel : l’erreur concerne l’énergie mécanique totale.'),
      V('il oublie que les frottements dissipent de l’énergie mécanique', 'Les frottements transforment de l’énergie mécanique en chaleur : Ec + Ep diminue.'),
      F('il confond l’énergie et la puissance', 'L’énoncé parle bien d’énergie : la confusion n’est pas là.'),
    ] }),
  P({ id: 'ose-val-entretien', schema: { type: 'oseLC', resistance: true }, domaine: DOM, niveau: 2, titre: 'Rôle d’un dispositif d’entretien', plausible: true,
    enonce: 'Dans un circuit RLC, la résistance dissipe 2,0 mJ à chaque période. Un dispositif d’entretien apporte 2,0 mJ à chaque période. Une élève affirme : « l’amplitude des oscillations reste constante ».',
    reperes: [['Résistance du circuit', '10 Ω'], ['Amplitude de la tension au départ', '5,0 V']],
    estimation: { q: 'À chaque période, l’énergie du circuit varie de : (apport) − (dissipation). Que prévoit-on pour l’amplitude ?', aide: 'Calculez le bilan d’énergie sur une période : combien reste-t-il à la fin par rapport au début ?', conclusion: 'Le bilan est nul : l’énergie du circuit ne change pas d’une période à l’autre, donc l’amplitude reste constante. L’affirmation est plausible.', options: [
      F('elle diminue lentement, malgré l’apport', 'Elle diminuerait si l’apport était inférieur aux pertes : ici ils sont égaux.'),
      V('elle reste constante : le bilan d’énergie est nul', '2,0 mJ − 2,0 mJ = 0 : l’énergie du circuit ne varie pas.'),
      F('elle augmente indéfiniment, car de l’énergie est apportée', 'Elle augmenterait si l’apport dépassait les pertes ; ici il ne fait que les compenser.'),
    ] },
    ver: 'Pour maintenir une amplitude constante, il suffit d’apporter à chaque période exactement l’énergie dissipée : c’est le cas ici (2,0 mJ pour 2,0 mJ).',
    q2: 'Pourquoi l’amplitude reste-t-elle constante ?',
    options: [
      V('l’apport compense exactement les pertes de chaque période', 'L’énergie du circuit est la même au début et à la fin de chaque période.'),
      F('le dispositif d’entretien supprime la résistance du circuit', 'La résistance dissipe toujours de l’énergie : le dispositif ne fait que compenser.'),
      F('l’énergie apportée n’est pas dissipée, elle s’accumule dans le circuit', 'Si l’énergie s’accumulait, l’amplitude augmenterait : ici l’apport ne fait que compenser les pertes.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const OSE_SAPP = [
  {
    id: 'ose-sapp-ressort', schema: () => ({ type: 'oseChariot', symboles: true }), domaine: DOM, titre: 'Énergie emmagasinée par le ressort d’un chariot', noms: ['Énergie potentielle élastique', 'Énergie mécanique'],
    gen: () => { const k = tire([20, 25, 40, 50, 80]), m = tire([0.2, 0.5, 1]); return { k, x: tire([3, 4, 5, 6, 8]), m, T: Math.round(2 * Math.PI * Math.sqrt(m / k) * 100) / 100 }; },
    build: epure((p, q) => {
      const tokens = {
        k: tok(`${p.k} N/m`, 'Raideur du ressort', p.k, 'N/m'), x: tok(`${p.x} cm`, 'Élongation initiale', p.x, 'cm'), m: tok(`${nf(p.m)} kg`, 'Masse du chariot', p.m, 'kg'), T: tok(`${nf(p.T, 2)} s`, 'Période des oscillations', p.T, 's'),
      };
      const raisons = { m: 'La masse ne sert pas à calculer l’énergie emmagasinée par le ressort.', T: 'La période n’intervient pas dans le calcul d’une énergie potentielle élastique.' };
      const debut = ['Un chariot de masse ', T('m'), ' est relié à un ressort de raideur ', T('k'), '. On l’écarte de ', T('x'), ' de sa position d’équilibre, puis on le lâche sans vitesse ; il oscille avec une période ', T('T'), ', sans frottements. '];
      const Ep = 0.5 * p.k * (p.x / 100) ** 2;
      return q === 0
        ? { tokens, derivees: ['Ep = frac(1|2) × k × x²'], texte: [...debut, 'Quelle est l’énergie potentielle élastique du ressort à l’instant du lâcher ?'], utiles: ['k', 'x'],
          raisons, cherche: { bonne: 'L’énergie potentielle élastique du ressort', faux: ['L’énergie cinétique du chariot', 'La période des oscillations', 'La masse du chariot'] }, manque: null, solution: { txt: 'frac(1|2) × k × x²', val: Ep, u: 'J' } }
        : { tokens, derivees: ['Em = Ep (au lâcher, Ec = 0)'], texte: [...debut, 'Quelle est l’énergie mécanique du système pendant tout le mouvement ?'], utiles: ['k', 'x'],
          raisons, cherche: { bonne: 'L’énergie mécanique du système', faux: ['L’énergie cinétique à l’équilibre uniquement', 'La période des oscillations', 'La masse du chariot'] }, manque: null, solution: { txt: 'frac(1|2) × k × x² (Ec = 0 au lâcher)', val: Ep, u: 'J' } };
    }),
  },
  {
    id: 'ose-sapp-vitesse', schema: () => ({ type: 'oseChariot', symboles: true }), domaine: DOM, titre: 'Énergie cinétique et vitesse d’un chariot', noms: ['Énergie cinétique', 'Vitesse maximale'],
    gen: () => { for (;;) { const m = tire([0.2, 0.25, 0.5, 1]), v = tire([0.3, 0.4, 0.5, 0.8]), k = tire([20, 40, 80]), x0 = v * Math.sqrt(m / k) * 100; if (x0 >= 2 && x0 <= 12) return { m, v, k, x0: Math.round(x0 * 10) / 10, T: Math.round(2 * Math.PI * Math.sqrt(m / k) * 100) / 100 }; } },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${nf(p.m, 2)} kg`, 'Masse du chariot', p.m, 'kg'), v: tok(`${nf(p.v)} m/s`, 'Vitesse du chariot', p.v, 'm/s'), k: tok(`${p.k} N/m`, 'Raideur du ressort', p.k, 'N/m'), E: tok(`${nf(0.5 * p.m * p.v * p.v, 3)} J`, 'Énergie mécanique', 0.5 * p.m * p.v * p.v, 'J'),
        x0: tok(`${nf(p.x0, 1)} cm`, 'Amplitude des oscillations', p.x0 / 100, 'm'), T: tok(`${nf(p.T, 2)} s`, 'Période des oscillations', p.T, 's'),
      };
      const raisonK = 'La raideur du ressort ne sert pas à calculer l’énergie cinétique ni la vitesse à partir de l’énergie.';
      return q === 0
        ? { tokens, derivees: ['Ec = frac(1|2) × m × v²'], texte: ['Un chariot de masse ', T('m'), ' relié à un ressort de raideur ', T('k'), ' oscille avec une amplitude ', T('x0'), '. Il passe par sa position d’équilibre à la vitesse ', T('v'), '. Quelle est son énergie cinétique à cet instant ?'], utiles: ['m', 'v'],
          raisons: { k: raisonK, x0: 'L’amplitude ne sert pas : la vitesse et la masse suffisent pour l’énergie cinétique.' }, cherche: { bonne: 'L’énergie cinétique du chariot', faux: ['L’énergie potentielle élastique à l’équilibre', 'La raideur du ressort', 'La vitesse du chariot'] }, manque: null, solution: { txt: 'frac(1|2) × m × v²', val: 0.5 * p.m * p.v * p.v, u: 'J' } }
        : { tokens, derivees: ['v = sqrt(frac(2 × Em|m))'], texte: ['Un chariot de masse ', T('m'), ' relié à un ressort de raideur ', T('k'), ' oscille sans frottements avec une période ', T('T'), ' ; son énergie mécanique est ', T('E'), '. Quelle est sa vitesse maximale, atteinte au passage par l’équilibre ?'], utiles: ['m', 'E'],
          raisons: { k: raisonK, T: 'La période ne sert pas : l’énergie mécanique et la masse suffisent pour la vitesse.' }, cherche: { bonne: 'La vitesse maximale du chariot', faux: ['L’énergie cinétique du chariot', 'La raideur du ressort', 'La masse du chariot'] }, manque: null, solution: { txt: 'sqrt(frac(2 × Em|m))', val: p.v, u: 'm/s' } };
    }),
  },
];
void T;
