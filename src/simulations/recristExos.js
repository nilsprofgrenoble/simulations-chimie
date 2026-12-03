// Exercices ANA, VAL et S'APP de la simulation 367 « Recristalliser un solide » (1re STL, SPCL). Préfixe : recrist-.
// Capacités visées (jamais affichées) : expliquer le principe d’une recristallisation en justifiant le choix du solvant ; réaliser une recristallisation, une filtration sous vide, un séchage.
const DOM = 'Recristalliser un solide';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'recristSchema' };

export const RECRIST_ANA = [
  { id: 'recrist-ana-solvant', schema: S, domaine: DOM, titre: 'Quel solvant pour recristalliser ?',
    enonce: 'On veut purifier un solide par recristallisation. On dispose de quatre solvants. Le solide est : très soluble à froid dans le solvant A ; très peu soluble à chaud comme à froid dans le solvant B ; très soluble à chaud et peu soluble à froid dans le solvant C ; très soluble à froid et à chaud dans le solvant D.', q: 'Quel solvant convient pour recristalliser ce solide ?', options: [
      F('le solvant A, car il dissout bien le solide', 'Si le solide est déjà très soluble à froid, il ne cristallise presque pas en refroidissant : on le perd.'),
      F('le solvant B, car il ne dissout jamais le solide', 'Il faut pouvoir dissoudre le solide à chaud : B ne le dissout pas.'),
      F('le solvant D, car il dissout bien le solide à toute température', 'Comme avec A, le solide reste dissous à froid : pas de cristaux.'),
      V('le solvant C : soluble à chaud, peu soluble à froid', 'On dissout à chaud, puis le solide cristallise en refroidissant, car il est peu soluble à froid.'),
    ] },
  { id: 'recrist-ana-exces', schema: S, domaine: DOM, titre: 'Trop de solvant',
    enonce: 'Un élève dissout son solide dans un grand excès de solvant bouillant, par précaution. Il laisse refroidir, puis plonge l’erlenmeyer dans la glace.', q: 'Que va-t-il observer ?', options: [
      F('beaucoup de cristaux, comme avec le volume minimal de solvant', 'Avec un excès, la solution reste non saturée à froid : le solide reste dissous.'),
      V('peu de cristaux, car une grande part du solide reste dissoute', 'La solubilité à froid, multipliée par un grand volume, représente une grande masse restée dissoute.'),
      F('aucun cristal, mais le solide devient plus pur', 'Le solide n’est pas plus pur : il est seulement resté dissous.'),
      F('des cristaux plus gros et plus nombreux', 'La taille dépend de la vitesse de refroidissement ; le nombre dépend de la masse qui n’est plus dissoute.'),
    ] },
  { id: 'recrist-ana-rapide', schema: S, domaine: DOM, titre: 'Refroidir vite ou lentement',
    enonce: 'On refroidit une solution chaude de produit P, contenant aussi une impureté, de deux façons : A en la plongeant tout de suite dans un bain d’eau glacée, B en la laissant d’abord refroidir lentement à l’air.', q: 'Quelle prévision est la plus raisonnable ?', options: [
      F('A donne de gros cristaux très purs', 'Un refroidissement brutal donne de petits cristaux qui retiennent l’impureté.'),
      F('A et B donnent exactement les mêmes cristaux', 'La vitesse de refroidissement change la taille et la pureté des cristaux.'),
      V('B donne des cristaux plus gros et plus purs que A', 'En refroidissant lentement, les cristaux se forment progressivement et laissent l’impureté en solution.'),
      F('B donne moins de produit car le refroidissement est plus long', 'Le rendement dépend de la température finale, pas de la vitesse.'),
    ] },
  { id: 'recrist-ana-lavage', schema: S, domaine: DOM, titre: 'Laver les cristaux',
    enonce: 'Après filtration sous vide, des cristaux de produit P sont sur le Büchner. On les lave soit avec beaucoup de solvant tiède, soit avec très peu de solvant glacé.', q: 'Que peut-on prévoir ?', options: [
      V('beaucoup de solvant tiède redissout une grande part des cristaux', 'Le produit est soluble dans le solvant, d’autant plus qu’il est chaud : on perd du produit.'),
      F('le solvant glacé redissout davantage de cristaux que le tiède', 'La solubilité baisse quand on refroidit : le solvant glacé dissout moins.'),
      F('le lavage ne change jamais la masse de produit récupérée, quelle que soit la température du solvant', 'Un lavage mal fait peut redissoudre une partie des cristaux.'),
      F('le lavage sert à dissoudre l’impureté solide', 'On lave pour éliminer le liquide qui mouille les cristaux (eaux-mères), qui contient l’impureté dissoute.'),
    ] },
];

export const RECRIST_VAL = [
  P({ id: 'recrist-val-tiede', schema: S, domaine: DOM, niveau: 2, titre: 'Laver avec du solvant chaud', plausible: false,
    enonce: 'Un élève affirme : « Pour bien nettoyer les cristaux sur le Büchner, on les lave avec du solvant bouillant, qui dissout mieux les impuretés. »',
    reperes: [['Solvant chaud', 'dissout aussi les cristaux de P'], ['Solvant froid', 'dissout très peu P'], ['But du lavage', 'chasser les eaux-mères, sans perdre P']],
    ver: 'Le solvant chaud dissout beaucoup le produit : on redissoudrait les cristaux. On lave avec très peu de solvant froid, pour entraîner les eaux-mères qui mouillent les cristaux sans perdre de produit.',
    q2: 'Comment lave-t-on les cristaux ?',
    options: [
      V('avec très peu de solvant froid', 'Le produit y est peu soluble.'),
      F('avec beaucoup de solvant bouillant', 'On redissoudrait les cristaux.'),
      F('on ne lave jamais, pour ne rien perdre', 'Les eaux-mères restent sinon sur les cristaux.'),
    ] }),
  P({ id: 'recrist-val-rendement', schema: S, domaine: DOM, niveau: 2, titre: 'Toujours moins de produit qu’au départ', plausible: true,
    enonce: 'Une technicienne affirme : « Une recristallisation réussie donne toujours moins de produit qu’on n’en avait au départ, même si le produit obtenu est très pur. »',
    reperes: [['À froid', 'une petite part de P reste dissoute'], ['Transferts, filtration', 'quelques pertes'], ['Résultat', 'masse récupérée inférieure à la masse de P introduite']],
    ver: 'À froid, le produit n’est jamais totalement insoluble : une part reste dissoute dans les eaux-mères. S’ajoutent les pertes de transfert. La masse récupérée est donc inférieure à celle de P au départ. L’affirmation est plausible.',
    q2: 'Pourquoi perd-on toujours un peu de produit ?',
    options: [
      V('une part du produit reste dissoute dans le solvant froid', 'Sa solubilité à froid n’est jamais nulle.'),
      F('le produit est détruit par la chaleur', 'Rien ne dit qu’il est détruit.'),
      F('les cristaux s’évaporent pendant le séchage', 'Un solide cristallisé ne s’évapore pas comme un liquide.'),
    ] }),
  P({ id: 'recrist-val-froid', schema: S, domaine: DOM, niveau: 2, titre: 'Un solvant qui dissout bien à froid', plausible: false,
    enonce: 'Un élève affirme : « Le meilleur solvant de recristallisation est celui dans lequel le produit est le plus soluble à froid, car il se dissout alors très facilement. »',
    reperes: [['Très soluble à froid', 'pas de cristaux en refroidissant'], ['Solvant idéal', 'soluble à chaud, peu soluble à froid'], ['Conséquence', 'on perdrait presque tout le produit']],
    ver: 'Si le produit est très soluble à froid, il reste dissous quand on refroidit : on ne récupère presque rien. Le bon solvant dissout beaucoup à chaud et peu à froid.',
    q2: 'Quelle propriété cherche-t-on ?',
    options: [
      V('une solubilité qui augmente fortement avec la température', 'Elle permet de dissoudre à chaud, puis de cristalliser à froid.'),
      F('une solubilité très élevée à toute température', 'Il ne cristalliserait pas.'),
      F('une solubilité nulle à chaud', 'On ne pourrait pas dissoudre le produit.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const RECRIST_SAPP = [
  { id: 'recrist-sapp-volume', schema: () => S, domaine: DOM, titre: 'Volume minimal de solvant', noms: ['Volume minimal de solvant bouillant', 'Masse de produit qui reste dissoute à froid'],
    gen: () => { const [m, s] = tire([[3, 30], [6, 60], [8, 40], [9, 30], [12, 60]]); return { m, s, f: tire([1, 2, 4]) }; },
    build: epure((p, q) => {
      const V = p.m / p.s, rest = p.f * V;
      const tokens = { m: tok(`${p.m} g`, 'Masse de produit à dissoudre', p.m, 'g'), s: tok(`${p.s} g/L`, 'Solubilité du produit dans le solvant bouillant', p.s, 'g/L'), f: tok(`${p.f} g/L`, 'Solubilité du produit dans le solvant froid', p.f, 'g/L') };
      const intro = ['On veut recristalliser ', T('m'), ' d’un produit. Sa solubilité dans le solvant est de ', T('s'), ' à l’ébullition et de ', T('f'), ' à froid. On dissout le produit dans le volume minimal de solvant bouillant. '];
      return q === 0
        ? { tokens, derivees: ['volume = masse / solubilité à chaud'], texte: [...intro, 'Quel volume minimal de solvant faut-il ?'], utiles: ['m', 's'], raisons: { f: 'La solubilité à froid ne sert pas pour dissoudre à chaud.' },
          cherche: { bonne: 'Le volume minimal de solvant bouillant', faux: ['La masse de produit qui reste dissoute à froid', 'La masse de cristaux obtenue', 'La solubilité du produit à froid'] }, manque: null, solution: { txt: 'm / s', val: V, u: 'L' } }
        : { tokens, derivees: ['volume = masse / solubilité à chaud', 'masse dissoute à froid = solubilité à froid × volume'], texte: [...intro, 'Quelle masse de produit reste dissoute dans le solvant froid ?'], utiles: ['m', 's', 'f'], raisons: {},
          cherche: { bonne: 'La masse de produit qui reste dissoute à froid', faux: ['Le volume minimal de solvant bouillant', 'La masse de cristaux obtenue', 'La masse de produit au départ'] }, manque: null, solution: { txt: 'f × m / s', val: rest, u: 'g' } };
    }) },
  { id: 'recrist-sapp-rendement', schema: () => S, domaine: DOM, titre: 'Rendement d’une recristallisation', noms: ['Masse de produit perdue', 'Rendement de la recristallisation'],
    gen: () => ({ m0: tire([4, 5, 8, 10]), r: tire([70, 75, 80, 85, 90]), T: tire([20, 0, 5]) }),
    build: epure((p, q) => {
      const m1 = p.m0 * p.r / 100;
      const tokens = { m0: tok(`${p.m0} g`, 'Masse de produit avant recristallisation', p.m0, 'g'), m1: tok(`${vf(m1)} g`, 'Masse de cristaux secs obtenue', m1, 'g'), T: tok(`${p.T} °C`, 'Température du bain de refroidissement', p.T, '°C') };
      const intro = ['On recristallise ', T('m0'), ' de produit, refroidi dans un bain à ', T('T'), '. On obtient ', T('m1'), ' de cristaux secs. '];
      return q === 0
        ? { tokens, derivees: ['masse perdue = masse avant − masse obtenue'], texte: [...intro, 'Quelle masse de produit a été perdue ?'], utiles: ['m0', 'm1'], raisons: { T: 'La température du bain n’intervient pas dans une masse perdue.' },
          cherche: { bonne: 'La masse de produit perdue', faux: ['Le rendement de la recristallisation', 'La masse de cristaux obtenue', 'La masse d’impureté'] }, manque: null, solution: { txt: 'm₀ − m₁', val: p.m0 - m1, u: 'g' } }
        : { tokens, derivees: ['rendement = masse obtenue / masse avant × 100'], texte: [...intro, 'Quel est le rendement de la recristallisation ?'], utiles: ['m0', 'm1'], raisons: { T: 'La température du bain n’intervient pas dans le rendement.' },
          cherche: { bonne: 'Le rendement de la recristallisation', faux: ['La masse de produit perdue', 'La masse de cristaux obtenue', 'La température de fusion des cristaux'] }, manque: null, solution: { txt: '100 × m₁ / m₀', val: p.r, u: '%' } };
    }) },
];
