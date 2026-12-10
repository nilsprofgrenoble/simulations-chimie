// Exercices ANA, VAL et S'APP de la simulation 262 « Looping : vitesse en chaque point et hauteur minimale de départ ». Préfixe : lpg-.
// Capacités visées (jamais affichées) : conservation de Em (vitesse en un point d'après l'altitude, indépendante de la masse) ; condition de contact au sommet ADMISE (v ≥ sqrt(g R)).
const DOM = 'Looping : vitesse en chaque point et hauteur minimale de départ';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const LPG_ANA = [
  { id: 'lpg-ana-masse', domaine: DOM, titre: 'Deux wagons dans le même looping',
    enonce: 'Deux wagons, l’un de 200 kg et l’autre de 400 kg, sont lâchés sans vitesse de la même hauteur au sommet d’une pente qui mène à un looping. On néglige les frottements.', q: 'Comment se comparent leurs vitesses au sommet du looping ?', options: [
      F('le wagon le plus lourd est plus rapide, car son énergie potentielle est plus grande', 'Son énergie cinétique à acquérir est aussi plus grande : la masse se simplifie.'),
      V('elles sont égales : la masse se simplifie dans l’égalité des énergies', 'Em est conservée : m g H = m g (2R) + ½ m v², la masse m se simplifie et v ne dépend que de H et de R.'),
      F('le wagon le plus léger est plus rapide, car il est plus facile à accélérer', 'Le poids du wagon léger est plus petit aussi : au final les deux vitesses sont égales.'),
      F('on ne peut pas répondre sans connaître la hauteur et le rayon', 'Les deux wagons partent de la même hauteur dans le même looping : leurs vitesses sont égales, quelles que soient ces valeurs.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un wagon plus lourd est plus freiné par le rail, ce qui compense son énergie plus grande', 'On néglige les frottements : le rail ne retire aucune énergie.'),
      F('les deux wagons ont la même énergie cinétique au sommet', 'L’énergie cinétique du wagon lourd est deux fois plus grande ; ce sont les vitesses qui sont égales.'),
      V('la masse est présente dans tous les termes de la conservation de Em et disparaît du résultat', 'm g H = m g (2R) + ½ m v² donne v² = 2 g (H − 2R), sans m.'),
    ] } },
  { id: 'lpg-ana-bas-haut', domaine: DOM, titre: 'En bas ou en haut du looping',
    enonce: 'Un wagon lâché sans vitesse d’une hauteur H passe par le point le plus bas du looping, puis monte jusqu’à son sommet. On néglige les frottements.', q: 'En montant du point le plus bas au sommet, la vitesse du wagon augmente-t-elle, diminue-t-elle ou reste-t-elle la même ?', options: [
      F('elle augmente : le wagon accélère en montant dans le looping', 'En montant, l’altitude augmente : Epp augmente et Ec diminue.'),
      F('elle reste la même : l’énergie mécanique est conservée, donc la vitesse aussi', 'C’est Em = Ec + Epp qui est conservée, pas Ec : quand Epp augmente, Ec diminue.'),
      V('elle diminue : de l’énergie cinétique devient de l’énergie potentielle', 'Em est conservée : au sommet Epp = m g (2R) est plus grande qu’en bas (Epp = 0), donc Ec, donc v, est plus petite.'),
      F('elle reste la même : le wagon revient au même point du cercle', 'Le sommet et le point le plus bas sont à des altitudes différentes (2R d’écart).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la conservation de l’énergie mécanique impose une vitesse constante tout au long du looping', 'Em conservée ne veut pas dire Ec conservée : l’énergie se répartit entre Ec et Epp.'),
      V('à Em constante, l’énergie potentielle gagnée en montant est prise sur l’énergie cinétique', 'Entre le bas et le sommet, Epp augmente de m g (2R) : Ec diminue de la même quantité.'),
      F('le rail pousse le wagon vers le haut et le freine à chaque instant de la montée', 'La réaction du rail est perpendiculaire au mouvement : elle ne change pas la vitesse. C’est le poids qui ralentit le wagon en montée.'),
    ] } },
  { id: 'lpg-ana-rayon', domaine: DOM, titre: 'Un looping plus grand',
    enonce: 'Un wagon est lâché sans vitesse d’une hauteur H qui lui permet de passer un looping de rayon R. On le lâche de la même hauteur dans un looping de rayon 1,5 fois plus grand, qu’il parvient encore à franchir. On néglige les frottements.', q: 'Comment sa vitesse au sommet évolue-t-elle ?', options: [
      F('elle est plus grande : un grand looping laisse plus de place pour accélérer', 'Ce n’est pas la place qui compte, mais l’altitude du sommet : elle augmente avec R.'),
      F('elle est identique : elle ne dépend que de la hauteur de départ H', 'Elle dépend de la différence d’altitude H − 2R entre le départ et le sommet.'),
      V('plus petite : le sommet est plus haut, donc moins d’énergie cinétique', 'v² = 2 g (H − 2R) : quand R augmente, 2R augmente et v diminue.'),
      F('elle est identique : la masse et la hauteur H n’ont pas changé', 'Le rayon change l’altitude du sommet, donc la vitesse au sommet.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un grand looping a un rail plus long à parcourir, donc le wagon va moins vite en haut', 'La longueur du rail n’intervient pas sans frottement : seule compte la différence d’altitude entre le départ et le sommet.'),
      V('le sommet est à 2R : plus R est grand, plus il est haut et moins il reste d’énergie cinétique', 'v² = 2 g (H − 2R) : à H fixée, H − 2R diminue quand R augmente.'),
      F('la hauteur de départ est la même, donc l’énergie cinétique au sommet est la même quel que soit R', 'L’énergie cinétique dépend de H − 2R : le sommet n’est plus à la même altitude.'),
    ] } },
  { id: 'lpg-ana-hmin', domaine: DOM, titre: 'Doubler le rayon du looping',
    enonce: 'Pour passer un looping de rayon R, un wagon doit partir au moins d’une hauteur H minimale (on néglige les frottements et on admet que la vitesse au sommet doit être au moins sqrt(g R)). On double le rayon du looping.', q: 'Que devient la hauteur minimale de départ ?', options: [
      F('elle est multipliée par 4 : la vitesse minimale dépend de R au carré', 'La vitesse minimale sqrt(gR) est proportionnelle à sqrt(R), et H minimale à R.'),
      F('elle ne change pas : le wagon aura plus de vitesse dans un plus grand looping', 'Plus grand looping, sommet plus haut : il faut partir de plus haut.'),
      V('elle double : H minimale est proportionnelle à R, car H = 2,5 R', 'H minimale = 2R + R/2 : ½ m v² = ½ m g R au sommet, plus l’énergie potentielle m g (2R). Elle est proportionnelle à R.'),
      F('elle est un peu plus que doublée, car la vitesse au sommet doit rester non nulle', 'Cette vitesse non nulle est déjà comprise dans le calcul : H minimale = 2,5 R exactement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('2R et frac(R|2) sont tous deux proportionnels à R : H = 2,5 R', 'm g H = m g (2R) + ½ m g R donne H = 2,5 R, proportionnelle à R.'),
      F('le sommet est deux fois plus haut, donc il suffit de doubler seulement le terme 2R', 'Le terme frac(R|2), venant de la vitesse minimale, est lui aussi proportionnel à R : il double aussi.'),
      F('l’énergie cinétique au sommet est proportionnelle à R², donc H est multipliée par 4', 'Ec = ½ m g R au sommet est proportionnelle à R, pas à R².'),
    ] } },
];

export const LPG_VAL = [
  P({ id: 'lpg-val-sommet', domaine: DOM, niveau: 1, titre: 'Vitesse au sommet : une altitude oubliée', plausible: false,
    enonce: 'Un élève calcule la vitesse au sommet d’un looping de rayon 3,0 m pour un wagon lâché sans vitesse d’une hauteur de 12 m : « m g H = ½ m v², donc v = sqrt(2 g H) = sqrt(2 × 9,8 × 12) ≈ 15 m/s. » Le wagon est à 6,0 m d’altitude au sommet.',
    reperes: [['Intensité de la pesanteur g', '9,8 N/kg']],
    estimation: { q: 'Le wagon est lâché de 12 m. Au sommet du looping il est déjà monté à 6 m, la moitié de sa hauteur de départ. Que reste-t-il, au sommet, de l’énergie potentielle de départ sous forme d’énergie cinétique ?', aide: 'Au départ, toute l’énergie est potentielle. Au sommet, une partie est encore potentielle (altitude 6 m), le reste est devenu cinétique.', conclusion: 'Il reste la moitié de l’énergie de départ pour l’énergie cinétique : la vitesse est de l’ordre de 0,7 fois celle du point le plus bas, soit environ 11 m/s et non 15 m/s. L’affirmation n’est pas plausible.', options: [
      F('toute : l’énergie potentielle du départ est entièrement devenue cinétique', 'Ce serait le cas au point le plus bas. Au sommet, le wagon est à 6 m d’altitude : il a gardé de l’énergie potentielle.'),
      V('la moitié : l’autre moitié est encore sous forme d’énergie potentielle à 6 m', 'Epp(sommet) = m g × 6 est la moitié de m g × 12 : l’énergie cinétique vaut l’autre moitié.'),
      F('rien : le wagon est arrêté au sommet', 'Le wagon doit encore avancer au sommet pour passer : il y est en mouvement.'),
    ] },
    ver: 'Au sommet, le wagon a déjà gagné 6,0 m d’altitude : m g H = m g (2R) + ½ m v², donc v = sqrt(2 g (H − 2R)) = sqrt(2 × 9,8 × 6,0) ≈ 11 m/s. Les 15 m/s sont la vitesse au point le plus bas.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié de diviser par la masse du wagon', 'La masse se simplifie : elle n’intervient pas dans la vitesse.'),
      F('il a mal utilisé la conservation de l’énergie : elle ne s’applique pas dans un looping', 'La conservation de Em s’applique : l’erreur porte sur l’altitude utilisée.'),
      V('il a oublié l’énergie potentielle que le wagon a au sommet', 'Au sommet Epp = m g (2R) n’est pas nulle : il faut H − 2R dans la formule.'),
    ] }),
  P({ id: 'lpg-val-hmin', domaine: DOM, niveau: 2, titre: 'Hauteur minimale pour un looping de 4 m de rayon', plausible: true,
    enonce: 'Un élève écrit : « Pour un looping de rayon 4,0 m, la vitesse minimale au sommet est sqrt(g R) = sqrt(9,8 × 4,0) ≈ 6,3 m/s. Le sommet est à 8,0 m : m g H = m g × 8,0 + ½ m × 6,3², donc H = 8,0 + frac(6,3²|2 × 9,8) = 10 m. »',
    reperes: [['Une maison de 3 étages', 'environ 10 m de haut'], ['Intensité de la pesanteur g', '9,8 N/kg']],
    estimation: { q: 'Le sommet du looping est à 8 m du point le plus bas, et le wagon doit encore y avoir de la vitesse pour passer. De quelle hauteur doit-il partir au minimum, à peu près ?', aide: 'Si le wagon partait exactement de 8 m, que lui resterait-il comme énergie cinétique au sommet ?', conclusion: 'Il doit partir d’un peu plus de 8 m : 10 m est plausible.', options: [
      F('exactement 8 m, la hauteur du sommet', 'À 8 m de départ, l’énergie cinétique serait nulle au sommet : le wagon n’y arriverait qu’à l’arrêt et décrocherait du rail.'),
      V('un peu plus de 8 m, par exemple 10 m', 'Il faut ajouter à l’énergie potentielle du sommet l’énergie cinétique minimale nécessaire pour passer.'),
      F('environ 16 m, le double de la hauteur du sommet', 'Doubler la hauteur est excessif : l’énergie cinétique minimale demandée au sommet est modeste.'),
    ] },
    ver: 'H = 2R + frac(R|2) = 2,5 R = 10 m pour R = 4,0 m : le calcul est juste.',
    q2: 'Que devient la hauteur minimale si le rayon du looping double ?',
    options: [
      F('elle est multipliée par 4, car elle dépend de R au carré', 'H = 2,5 R est proportionnelle à R, pas à R².'),
      V('elle double : H = 2,5 R est proportionnelle à R', 'Avec R doublé, H minimale passe de 2,5 R à 2,5 × 2R = 5R : elle double.'),
      F('elle ne change pas : seule la vitesse du wagon compte', 'Un sommet plus haut demande une hauteur de départ plus grande.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const LPG_SAPP = [
  {
    id: 'lpg-sapp-vitesses', masquees: [0, 1], domaine: DOM, titre: 'Wagon dans un looping : vitesse en bas et au sommet', noms: ['Vitesse du wagon au point le plus bas', 'Vitesse du wagon au sommet du looping'],
    gen: () => { for (;;) { const R = tire([2, 3, 4, 5]), H = tire([8, 10, 12, 15]); if (H > 2.6 * R) return { m: tire([150, 200, 300, 500]), H, R, t: tire([20, 30, 45]) }; } },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${p.m} kg`, 'Masse du wagon', p.m, 'kg'), H: tok(`${p.H} m`, 'Hauteur de départ au-dessus du point le plus bas', p.H, 'm'),
        R: tok(`${p.R} m`, 'Rayon du looping', p.R, 'm'), t: tok(`${p.t} s`, 'Durée du hissage jusqu’au point de départ', p.t, 's'),
      };
      const debut = ['Un wagon de masse ', T('m'), ' est lâché sans vitesse d’une hauteur ', T('H'), ' au-dessus du point le plus bas d’un looping circulaire de rayon ', T('R'), '. Un treuil l’a hissé jusqu’à ce point de départ en ', T('t'), '. On néglige les frottements, g = 9,8 N/kg, origine des altitudes au point le plus bas. '];
      if (q === 0) return { tokens, derivees: ['Em conservée : m g H = ½ m v²', 'v = sqrt(2 × g × H)'], texte: [...debut, 'Quelle est la vitesse du wagon au point le plus bas, en m/s ?'], utiles: ['H'],
        raisons: { m: 'La masse se simplifie dans la conservation de l’énergie.', R: 'Au point le plus bas z = 0 : le rayon du looping n’intervient pas.', t: 'La durée du hissage ne sert pas : elle n’intervient pas dans la conservation de l’énergie.' },
        cherche: { bonne: 'La vitesse du wagon au point le plus bas (en m/s)', faux: ['L’énergie cinétique du wagon au sommet (en J)', 'La hauteur minimale de départ (en m)', 'La force exercée par le rail au sommet (en N)'] },
        manque: null, solution: { txt: 'v = sqrt(2 × g × H)', val: Math.sqrt(2 * 9.8 * p.H), u: 'm/s' } };
      return { tokens, derivees: ['altitude du sommet z = 2 × R', 'm g H = m g (2R) + ½ m v²', 'v = sqrt(2 × g × (H − 2 × R))'], texte: [...debut, 'Quelle est la vitesse du wagon au sommet du looping, en m/s ?'], utiles: ['H', 'R'],
        raisons: { m: 'La masse se simplifie dans la conservation de l’énergie.', t: 'La durée du hissage ne sert pas : elle n’intervient pas dans la conservation de l’énergie.' },
        cherche: { bonne: 'La vitesse du wagon au sommet du looping (en m/s)', faux: ['La vitesse du wagon au point le plus bas (en m/s)', 'L’énergie potentielle au départ (en J)', 'La durée du parcours du looping (en s)'] },
        manque: null, solution: { txt: 'v = sqrt(2 × g × (H − 2 × R))', val: Math.sqrt(2 * 9.8 * (p.H - 2 * p.R)), u: 'm/s' } };
    }),
  },
  {
    id: 'lpg-sapp-hmin', masquees: [0, 1], schema: () => ({ type: 'looping' }), domaine: DOM, titre: 'Franchir le looping : vitesse minimale et hauteur de départ', noms: ['Vitesse minimale au sommet du looping', 'Hauteur minimale de départ'],
    gen: () => ({ m: tire([150, 200, 300, 500]), R: tire([2, 3, 4, 5, 6]), L: tire([20, 30, 40]) }),
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${p.m} kg`, 'Masse du wagon', p.m, 'kg'), R: tok(`${p.R} m`, 'Rayon du looping', p.R, 'm'), L: tok(`${p.L} m`, 'Longueur de la pente d’accès', p.L, 'm'),
      };
      const debut = ['Un wagon de masse ', T('m'), ' part sans vitesse en haut d’une pente de longueur ', T('L'), ' qui mène à un looping circulaire de rayon ', T('R'), '. Sans frottement ; g = 9,8 N/kg. Il reste au contact du rail au sommet si sa vitesse y est au moins sqrt(g × R). '];
      if (q === 0) return { tokens, derivees: ['v minimale au sommet = sqrt(g × R)'], texte: [...debut, 'Quelle est la vitesse minimale au sommet du looping, en m/s ?'], utiles: ['R'],
        raisons: { m: 'La vitesse minimale ne dépend pas de la masse.', L: 'La longueur de la pente n’intervient pas dans cette condition.' },
        cherche: { bonne: 'La vitesse minimale au sommet du looping (en m/s)', faux: ['La hauteur minimale de départ (en m)', 'L’énergie cinétique au point le plus bas (en J)', 'Le temps de passage du looping (en s)'] },
        manque: null, solution: { txt: 'v minimale = sqrt(g × R)', val: Math.sqrt(9.8 * p.R), u: 'm/s' } };
      return { tokens, derivees: ['m g H = m g (2R) + ½ m v²', 'avec v² = g × R : H = 2 × R + frac(R|2) = 2,5 × R'], texte: [...debut, 'Quelle est la hauteur minimale de départ, au-dessus du point bas, en m ?'], utiles: ['R'],
        raisons: { m: 'La masse se simplifie dans la conservation de l’énergie.', L: 'Sans frottement, seule la hauteur compte, pas la longueur de la pente.' },
        cherche: { bonne: 'La hauteur minimale de départ (en m)', faux: ['La vitesse du wagon au point le plus bas (en m/s)', 'Le travail du poids sur tout le parcours (en J)', 'La durée de la descente (en s)'] },
        manque: null, solution: { txt: 'H minimale = 2,5 × R', val: 2.5 * p.R, u: 'm' } };
    }),
  },
];
