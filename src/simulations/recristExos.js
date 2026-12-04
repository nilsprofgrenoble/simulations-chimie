// Exercices ANA, VAL et S'APP de la simulation 367 « Recristalliser un solide » (1re STL, SPCL). Préfixe : recrist-.
// Capacités visées (jamais affichées) : expliquer le principe d’une recristallisation en justifiant le choix du solvant ; réaliser une recristallisation, une filtration sous vide, un séchage.
const DOM = 'Recristalliser un solide';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'recristSchema' };

export const RECRIST_ANA = [
  { id: 'recrist-ana-solvant', schema: S, domaine: DOM, titre: 'Quel solvant pour recristalliser ?',
    enonce: 'On veut purifier un solide par recristallisation et on change de solvant parmi quatre. Le solide est : très soluble à froid dans le solvant A ; très peu soluble à chaud comme à froid dans le solvant B ; très soluble à chaud et peu soluble à froid dans le solvant C ; très soluble à froid et à chaud dans le solvant D.', q: 'Quel solvant convient pour recristalliser ce solide ?', options: [
      F('le solvant A, car il dissout bien le solide', 'Un solide déjà très soluble à froid reste dissous quand on refroidit : on perd presque tout le produit.'),
      F('le solvant B, car il ne dissout jamais le solide', 'Il faut pouvoir dissoudre le solide à chaud pour le purifier : avec B, on ne le met pas en solution.'),
      F('le solvant D, car il dissout bien le solide à toute température', 'Comme avec A, le solide reste dissous à froid : peu de cristaux se forment.'),
      V('le solvant C : soluble à chaud, peu soluble à froid', 'On dissout à chaud, puis le solide cristallise en refroidissant, car il est peu soluble à froid.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il faut une forte solubilité à chaud et une faible solubilité à froid', 'La solubilité qui varie beaucoup avec la température permet de dissoudre puis de faire cristalliser.'),
      F('plus le solide est soluble dans le solvant, meilleur est le solvant', 'Un solvant qui dissout trop à froid fait perdre le produit : la solubilité à froid doit rester faible.'),
      F('le solvant ne doit dissoudre le solide à aucune température', 'Sans dissolution à chaud, on ne peut ni dissoudre le produit ni éliminer les impuretés.'),
    ] } },
  { id: 'recrist-ana-exces', schema: S, domaine: DOM, titre: 'Trop de solvant',
    enonce: 'Un élève dissout son solide dans un volume de solvant bouillant cinq fois plus grand que le volume minimal nécessaire, par précaution. Il laisse refroidir, puis plonge l’erlenmeyer dans la glace.', q: 'Que va-t-il observer ?', options: [
      F('beaucoup de cristaux, comme avec le volume minimal de solvant', 'Avec cinq fois plus de solvant, la solution reste non saturée à froid : une grande part du produit reste dissoute.'),
      V('peu de cristaux, car une grande part du solide reste dissoute', 'La solubilité à froid, multipliée par un grand volume, représente une grande masse restée dissoute.'),
      F('aucun cristal, mais le solide récupéré sera plus pur', 'Un excès de solvant ne purifie pas : il ne fait que laisser dissous le produit et les impuretés.'),
      F('des cristaux plus gros et plus nombreux', 'Le nombre de cristaux dépend de la masse qui n’est plus dissoute : avec un excès de solvant, elle est plus petite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à froid, le solvant en excès garde dissoute une grande masse de produit', 'La masse restée dissoute est la solubilité à froid multipliée par le volume : elle augmente avec le volume de solvant.'),
      F('avec plus de solvant, davantage d’impuretés restent dissoutes, donc plus de cristaux', 'Les impuretés restent en solution dans les deux cas : cela ne fait pas augmenter la masse de cristaux de produit.'),
      F('avec plus de solvant, le refroidissement est plus lent, donc on récupère plus de produit', 'La vitesse de refroidissement agit sur la taille des cristaux, pas sur la masse de produit qui reste dissoute.'),
    ] } },
  { id: 'recrist-ana-rapide', schema: S, domaine: DOM, titre: 'Refroidir vite ou lentement',
    enonce: 'On refroidit une solution chaude de produit P, contenant aussi une impureté, de deux façons : A en la plongeant tout de suite dans un bain d’eau glacée, B en la laissant d’abord refroidir lentement à l’air.', q: 'Quelle prévision est la plus raisonnable ?', options: [
      F('A donne de gros cristaux très purs', 'Un refroidissement brutal ne laisse pas le temps aux cristaux de s’organiser : ils sont petits et retiennent des impuretés.'),
      F('A et B donnent exactement les mêmes cristaux', 'La vitesse de refroidissement change la taille et la pureté des cristaux.'),
      V('B donne des cristaux plus gros et plus purs que A', 'En refroidissant lentement, les cristaux se forment progressivement et laissent l’impureté en solution.'),
      F('B donne moins de produit car le refroidissement est plus long', 'Le rendement dépend de la température finale et du volume de solvant, pas de la durée du refroidissement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un refroidissement lent laisse le temps aux cristaux de se former en excluant l’impureté', 'Les cristaux grossissent progressivement : l’impureté reste dans la solution.'),
      F('un refroidissement rapide donne plus de produit, car la température finale est atteinte plus vite', 'La masse récupérée dépend de la température finale, pas de la vitesse pour l’atteindre.'),
      F('un refroidissement lent fait cristalliser l’impureté avec le produit', 'L’impureté reste en solution : c’est justement ce qu’un refroidissement lent favorise.'),
    ] } },
  { id: 'recrist-ana-lavage', schema: S, domaine: DOM, titre: 'Laver les cristaux',
    enonce: 'Après filtration sous vide, des cristaux de produit P sont sur le Büchner. On les lave soit avec beaucoup de solvant tiède, soit avec très peu de solvant glacé : on change le volume et la température du lavage.', q: 'Que prévoit-on pour la masse de cristaux récupérée ?', options: [
      V('elle est plus faible avec beaucoup de solvant tiède, qui en redissout une grande part', 'Le produit est soluble dans le solvant, d’autant plus qu’il est chaud : on en perd.'),
      F('elle est plus faible avec le solvant glacé, qui dissout davantage de cristaux', 'La solubilité baisse quand on refroidit : le solvant glacé dissout moins de produit que le solvant tiède.'),
      F('elle est la même dans les deux cas, car un lavage ne change pas la masse', 'Un lavage mal fait peut redissoudre une partie des cristaux : la masse n’est pas la même.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le produit se dissout davantage dans beaucoup de solvant tiède', 'La solubilité augmente avec la température et la masse dissoute avec le volume de solvant.'),
      F('le solvant sert à nettoyer : plus il y en a et plus il est chaud, mieux c’est', 'Un lavage trop généreux redissout le produit : on ajuste le volume et la température pour ne pas en perdre.'),
      F('les cristaux sont insolubles dans le solvant, même tiède', 'Si les cristaux étaient insolubles, on n’aurait pas pu les dissoudre à chaud pour les recristalliser.'),
    ] } },
];

export const RECRIST_VAL = [
  P({ id: 'recrist-val-tiede', schema: S, domaine: DOM, niveau: 2, titre: 'Laver avec du solvant chaud', plausible: false,
    enonce: 'Un élève lave 5,0 g de cristaux sur le Büchner avec 50 mL de solvant bouillant et pèse 4,9 g après séchage. Il dit : « le lavage à chaud n’a presque rien dissous ».',
    reperes: [['Solubilité du produit dans le solvant bouillant', '40 g/L'], ['Solubilité du produit dans le solvant glacé', '2 g/L']],
    estimation: { q: 'Quelle masse de produit 50 mL de solvant bouillant peuvent-ils dissoudre au plus ?', aide: 'Multipliez la solubilité à chaud par le volume en litres (50 mL = 0,050 L).', conclusion: 'Le solvant bouillant peut redissoudre jusqu’à 2 g : une perte de seulement 0,1 g n’est pas plausible.', options: [
      V('de l’ordre de 2 g', '40 g/L × 0,050 L = 2,0 g : le solvant bouillant est capable de redissoudre une grande part des 5,0 g de cristaux.'),
      F('de l’ordre de 0,1 g', 'Ce serait le cas avec un solvant glacé (2 g/L × 0,050 L = 0,10 g), pas avec un solvant bouillant.'),
      F('plus de 5 g', 'Il n’y a que 5,0 g de cristaux à dissoudre : on ne peut pas perdre plus que cela.'),
    ] },
    ver: 'Le solvant bouillant dissout jusqu’à 40 g/L × 0,050 L = 2,0 g : on s’attend à perdre une grande part des cristaux, pas 0,1 g. On lave avec très peu de solvant glacé (2 g/L × 0,050 L = 0,10 g au maximum).',
    q2: 'Quelle erreur explique le résultat de l’élève ?',
    options: [
      V('il a pensé que le solvant chaud redissout peu les cristaux', 'À chaud, le produit est très soluble : le solvant chaud en redissout beaucoup.'),
      F('il a pesé les cristaux avant de les avoir complètement séchés', 'Des cristaux humides pèseraient plus : l’erreur ne vient pas de là.'),
      F('il a utilisé trop peu de solvant pour laver les cristaux', 'Avec un solvant bouillant, même 50 mL suffisent à redissoudre une grande masse.'),
    ] }),
  P({ id: 'recrist-val-rendement', schema: S, domaine: DOM, niveau: 2, titre: 'Toujours moins de produit qu’au départ', plausible: true,
    enonce: 'Une technicienne recristallise 10,0 g de produit brut impur. Après filtration et séchage, elle pèse 8,4 g de cristaux purs et dit : « c’est normal de ne pas retrouver 10,0 g ».',
    reperes: [['Pureté du produit brut', 'impuretés éliminées à la recristallisation'], ['Solubilité à froid', 'jamais nulle']],
    estimation: { q: 'Après recristallisation, la masse de cristaux purs est-elle plutôt supérieure, égale ou inférieure à celle du produit brut ?', aide: 'Que devient l’impureté ? Que devient le produit resté dissous ?', options: [
      V('inférieure : l’impureté part et un peu de produit reste dissous', 'Les eaux-mères gardent l’impureté et une petite part du produit.'),
      F('égale : la recristallisation ne change que la pureté du produit', 'Une part du produit reste toujours dissoute à froid, et il y a quelques pertes lors des transferts.'),
      F('supérieure : les cristaux purs sont plus denses que le brut', 'Les cristaux ne peuvent pas peser plus que le produit brut dont ils sont issus.'),
    ] },
    ver: 'À froid, le produit n’est jamais totalement insoluble : une part reste dissoute dans les eaux-mères, et l’impureté est éliminée. S’ajoutent des pertes de transfert. 8,4 g sur 10,0 g est un résultat plausible.',
    q2: 'Pourquoi perd-on toujours un peu de produit ?',
    options: [
      V('une part du produit reste dissoute à froid', 'Sa solubilité à froid n’est jamais nulle.'),
      F('le produit est en partie détruit par la chaleur', 'Rien n’indique que le produit soit détruit : il est seulement resté dissous.'),
      F('les cristaux s’évaporent pendant le séchage', 'Un solide cristallisé ne s’évapore pas comme un liquide.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const RECRIST_SAPP = [
  { id: 'recrist-sapp-volume', schema: () => S, domaine: DOM, titre: 'Volume minimal de solvant', noms: ['Volume minimal de solvant bouillant', 'Masse de produit qui reste dissoute à froid'],
    gen: () => { const [m, s] = tire([[3, 30], [6, 60], [8, 40], [9, 30], [12, 60]]); return { m, s, f: tire([1, 2, 4]) }; },
    build: epure((p, q) => {
      const V = p.m / p.s, rest = p.f * V;
      const tokens = { m: tok(`${p.m} g`, 'Masse de produit à dissoudre', p.m, 'g'), s: tok(`${p.s} g/L`, 'Solubilité du produit dans le solvant bouillant', p.s, 'g/L'), f: tok(`${p.f} g/L`, 'Solubilité du produit dans le solvant froid', p.f, 'g/L'), E: tok('500 mL', 'Capacité de l’erlenmeyer', 500, 'mL'), Tb: tok('78 °C', 'Température d’ébullition du solvant (éthanol)', 78, '°C') };
      const intro = ['On veut recristalliser ', T('m'), ' d’un produit dans l’éthanol, qui bout à ', T('Tb'), '. La solubilité du produit est de ', T('s'), ' dans l’éthanol bouillant et de ', T('f'), ' à froid. On le dissout dans le volume minimal de solvant bouillant, dans un erlenmeyer de ', T('E'), '. '];
      const rais = { E: 'La capacité de l’erlenmeyer ne dit pas quel volume de solvant il faut.', Tb: 'La température d’ébullition du solvant n’intervient pas dans le calcul d’un volume.' };
      return q === 0
        ? { tokens, derivees: ['volume = frac(masse|solubilité à chaud)'], texte: [...intro, 'Quel volume minimal de solvant faut-il ?'], utiles: ['m', 's'], raisons: { ...rais, f: 'La solubilité à froid ne sert pas pour dissoudre à chaud.' },
          cherche: { bonne: 'Le volume minimal de solvant bouillant', faux: ['La masse de produit qui reste dissoute à froid', 'La masse de cristaux obtenue', 'La solubilité du produit à froid'] }, manque: null, solution: { txt: 'frac(m|s)', val: V, u: 'L' } }
        : { tokens, derivees: ['volume = frac(masse|solubilité à chaud)', 'masse dissoute à froid = solubilité à froid × volume'], texte: [...intro, 'Quelle masse de produit reste dissoute dans le solvant froid ?'], utiles: ['m', 's', 'f'], raisons: rais,
          cherche: { bonne: 'La masse de produit qui reste dissoute à froid', faux: ['Le volume minimal de solvant bouillant', 'La masse de cristaux obtenue', 'La masse de produit au départ'] }, manque: null, solution: { txt: 'f × frac(m|s)', val: rest, u: 'g' } };
    }) },
  { id: 'recrist-sapp-rendement', schema: () => S, domaine: DOM, titre: 'Rendement d’une recristallisation', noms: ['Masse de produit perdue', 'Rendement de la recristallisation'],
    gen: () => ({ m0: tire([4, 6, 8, 10]), r: tire([70, 75, 80, 85, 90]), T: tire([20, 0, 5]), Vs: tire([40, 50, 60]) }),
    build: epure((p, q) => {
      const m1 = Math.round(p.m0 * p.r) / 100;
      const tokens = { m0: tok(`${p.m0} g`, 'Masse de produit avant recristallisation', p.m0, 'g'), m1: tok(`${vf(m1)} g`, 'Masse de cristaux secs obtenue', m1, 'g'), T: tok(`${p.T} °C`, 'Température du bain de refroidissement', p.T, '°C'), Vs: tok(`${p.Vs} mL`, 'Volume de solvant utilisé', p.Vs, 'mL') };
      const intro = ['On recristallise ', T('m0'), ' de produit dans ', T('Vs'), ' de solvant, puis on refroidit dans un bain à ', T('T'), '. On obtient ', T('m1'), ' de cristaux secs. '];
      const rais = { T: 'La température du bain n’intervient pas dans une masse perdue ni dans un rendement.', Vs: 'Le volume de solvant ne donne pas la masse de produit récupérée.' };
      return q === 0
        ? { tokens, derivees: ['masse perdue = masse avant − masse obtenue'], texte: [...intro, 'Quelle masse de produit a été perdue ?'], utiles: ['m0', 'm1'], raisons: rais,
          cherche: { bonne: 'La masse de produit perdue', faux: ['Le rendement de la recristallisation', 'La masse de cristaux obtenue', 'La masse d’impureté'] }, manque: null, solution: { txt: 'm₀ − m₁', val: p.m0 - m1, u: 'g' } }
        : { tokens, derivees: ['rendement = frac(masse obtenue|masse avant) × 100'], texte: [...intro, 'Quel est le rendement de la recristallisation ?'], utiles: ['m0', 'm1'], raisons: rais,
          cherche: { bonne: 'Le rendement de la recristallisation', faux: ['La masse de produit perdue', 'La masse de cristaux obtenue', 'La température de fusion des cristaux'] }, manque: null, solution: { txt: '100 × frac(m₁|m₀)', val: p.r, u: '%' } };
    }) },
];
