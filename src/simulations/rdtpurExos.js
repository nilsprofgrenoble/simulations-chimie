// Exercices ANA, VAL et S'APP de la simulation 370 « Rendement d'une synthèse : du produit brut au produit purifié » (1re STL, SPCL). Préfixe : rdtpur-.
// Capacités visées (jamais affichées) : déterminer le réactif limitant ; calculer un rendement ; interpréter le rendement en produit purifié.
const DOM = 'Rendement d’une synthèse : du produit brut au produit purifié';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'rdtpurSchema' };

export const RDTPUR_ANA = [
  { id: 'rdtpur-ana-limitant', schema: S, domaine: DOM, titre: 'Quel est le réactif limitant ?',
    enonce: 'Une synthèse suit l’équation A + 2 B → P. On mélange 0,30 mol de A et 0,50 mol de B.', q: 'Quel est le réactif limitant ?', options: [
      F('A, car il y en a moins en quantité de matière que de B', 'Il faut tenir compte des nombres stœchiométriques : on compare les quantités divisées par les coefficients.'),
      V('B : 0,50 divisé par 2 vaut 0,25 mol, plus petit que 0,30 mol pour A', 'On compare n(A) / 1 = 0,30 mol et n(B) / 2 = 0,25 mol : le plus petit désigne le réactif limitant.'),
      F('aucun des deux, car les réactifs sont introduits en proportions stœchiométriques', 'Les proportions stœchiométriques seraient 0,30 mol de A pour 0,60 mol de B : ce n’est pas le cas.'),
      F('les deux, puisqu’ils sont tous les deux entièrement consommés dans la réaction', 'Un seul réactif est entièrement consommé quand il n’y a pas proportions stœchiométriques.'),
    ] },
  { id: 'rdtpur-ana-cent', schema: S, domaine: DOM, titre: 'Rendement de 108 %',
    enonce: 'Un élève pèse son produit après filtration et calcule un rendement de 108 %.', q: 'Que peut-on en conclure ?', options: [
      F('la synthèse est meilleure que prévu, car la réaction a produit plus que la théorie', 'Une transformation ne peut pas donner plus que la quantité maximale prévue par l’avancement maximal.'),
      F('le réactif limitant est mal identifié, ce qui fait augmenter la masse théorique', 'Cela fausse le rendement, mais ne suffit pas à justifier une masse pesée supérieure à la théorie.'),
      V('le produit pesé n’est pas sec ou pas pur : il contient du solvant ou des impuretés', 'Un rendement supérieur à 100 % est impossible : la masse pesée comprend autre chose que le produit.'),
      F('la balance est forcément déréglée', 'Une cause bien plus probable est un produit humide ou impur.'),
    ] },
  { id: 'rdtpur-ana-purifie', schema: S, domaine: DOM, titre: 'Rendement après recristallisation',
    enonce: 'Un produit brut pèse 10,0 g. Après recristallisation, on obtient 8,2 g de cristaux secs, plus purs.', q: 'Comment interpréter la perte de 1,8 g ?', options: [
      F('c’est une erreur de manipulation, à corriger pour atteindre un rendement de 100 %', 'Une purification entraîne toujours une perte de produit, qu’on ne peut pas supprimer.'),
      V('une perte inévitable : du produit reste dissous, mais le produit est plus pur', 'La purification élimine des impuretés et laisse un peu de produit dans les eaux-mères : le rendement baisse, la pureté augmente.'),
      F('une preuve que le produit brut était impur à 18 %', 'La masse perdue contient du produit et des impuretés : on ne peut pas en déduire la pureté.'),
      F('une preuve que la recristallisation n’a servi à rien', 'Elle a servi à améliorer la pureté, même au prix d’une perte.'),
    ] },
  { id: 'rdtpur-ana-exces', schema: S, domaine: DOM, titre: 'Doubler le réactif en excès',
    enonce: 'Dans une synthèse, le réactif B est limitant. On refait la synthèse en doublant la quantité de A, réactif en excès, sans rien changer d’autre.', q: 'Que devient la masse théorique de produit ?', options: [
      F('elle double, car on a utilisé deux fois plus de réactif A', 'La masse théorique dépend du réactif limitant, pas de l’excès.'),
      F('elle diminue, car l’excès de réactif ralentit la formation du produit', 'L’excès ne change pas l’avancement maximal.'),
      V('elle ne change pas : elle est fixée par le réactif limitant B', 'L’avancement maximal est fixé par B, entièrement consommé.'),
      F('elle devient nulle', 'Le produit se forme toujours à partir du réactif limitant.'),
    ] },
];

export const RDTPUR_VAL = [
  P({ id: 'rdtpur-val-supe', schema: S, domaine: DOM, niveau: 2, titre: 'Un rendement de 104 %', plausible: false,
    enonce: 'Un technicien affirme : « J’obtiens un rendement de 104 % : ma synthèse a donné plus de produit que la théorie, c’est un excellent résultat. »',
    reperes: [['Masse théorique', 'maximum possible, calculé avec le réactif limitant'], ['Rendement', 'quotient de la masse obtenue par la masse théorique'], ['Plus de 100 %', 'produit impur ou non sec']],
    ver: 'La masse théorique est un maximum : on ne peut pas obtenir davantage de produit que ce que permet le réactif limitant. Un rendement de 104 % signale un produit encore humide ou impur, ou une erreur de calcul. L’affirmation n’est pas plausible.',
    q2: 'Que faire ?',
    options: [
      V('sécher le produit et vérifier sa pureté avant de recalculer', 'On élimine le solvant et on contrôle la pureté.'),
      F('garder la valeur, car elle prouve que la réaction est très efficace', 'Un rendement supérieur à 100 % est impossible.'),
      F('arrondir le rendement à 100 %, sans autre vérification de la masse', 'On ne corrige pas un résultat aberrant en l’arrondissant.'),
    ] }),
  P({ id: 'rdtpur-val-purifie', schema: S, domaine: DOM, niveau: 2, titre: 'Rendement et purification', plausible: true,
    enonce: 'Une enseignante affirme : « Le rendement en produit purifié est toujours inférieur ou égal au rendement de la réaction seule. »',
    reperes: [['Réaction', 'donne le produit brut'], ['Purification', 'perd toujours un peu de produit'], ['Produit purifié', 'masse inférieure ou égale à celle du brut']],
    ver: 'Chaque étape de purification (filtration, recristallisation, lavage) laisse un peu de produit : la masse de produit purifié ne peut pas dépasser celle du brut. Le rendement final est donc inférieur ou égal à celui de la réaction. L’affirmation est plausible.',
    q2: 'Pourquoi ?',
    options: [
      V('la purification ne crée pas de produit, elle en perd toujours un peu', 'Chaque étape garde au plus ce qu’elle reçoit.'),
      F('la purification ajoute des impuretés au produit, ce qui augmente sa masse', 'Elle sert au contraire à les éliminer.'),
      F('le rendement de la réaction dépend de la purification choisie ensuite', 'Il est défini avant toute purification.'),
    ] }),
  P({ id: 'rdtpur-val-theorique', schema: S, domaine: DOM, niveau: 2, titre: 'Masse théorique et réactif limitant', plausible: true,
    enonce: 'Un étudiant affirme : « Pour calculer la masse théorique de produit, je pars de la quantité de matière du réactif limitant et du coefficient de la réaction. »',
    reperes: [['Réactif limitant', 'entièrement consommé, fixe l’avancement maximal'], ['Avancement maximal', 'xmax = n(limitant) / coefficient'], ['Masse théorique', 'xmax × M(P) × coefficient de P']],
    ver: 'Le réactif limitant détermine l’avancement maximal, donc la quantité maximale de produit formé : la masse théorique se calcule à partir de lui. L’affirmation est plausible.',
    q2: 'Pourquoi à partir du réactif limitant ?',
    options: [
      V('parce qu’il est entièrement consommé et fixe la quantité maximale de produit', 'Le réactif en excès ne limite pas la formation du produit.'),
      F('parce qu’il a toujours la plus grande masse molaire des réactifs de la synthèse', 'La masse molaire n’intervient pas dans le choix du réactif limitant.'),
      F('parce qu’il est le seul à réagir, les autres réactifs ne participant pas à la réaction', 'Tous les réactifs participent à la réaction.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const RDTPUR_SAPP = [
  { id: 'rdtpur-sapp-theorique', schema: () => S, domaine: DOM, titre: 'Masse théorique de produit', noms: ['Avancement maximal', 'Masse théorique de produit'],
    gen: () => { for (;;) { const mA = tire([6, 9, 12, 15, 18]), mB = tire([3, 6, 9, 12, 15]); if (Math.abs(mA / 120 - mB / 120) > 0.01) return { mA, mB }; } },
    build: epure((p, q) => {
      const nA = p.mA / 120, nB = p.mB / 60, x = Math.min(nA, nB / 2), mth = x * 150;
      const tokens = { mA: tok(`${p.mA} g`, 'Masse de réactif A introduite', p.mA, 'g'), MA: tok('120 g/mol', 'Masse molaire de A', 120, 'g/mol'), mB: tok(`${p.mB} g`, 'Masse de réactif B introduite', p.mB, 'g'), MB: tok('60 g/mol', 'Masse molaire de B', 60, 'g/mol'), MP: tok('150 g/mol', 'Masse molaire du produit P', 150, 'g/mol') };
      const intro = ['La synthèse suit l’équation A + 2 B → P. On introduit ', T('mA'), ' de A (', T('MA'), ') et ', T('mB'), ' de B (', T('MB'), '). La masse molaire de P est ', T('MP'), '. '];
      return q === 0
        ? { tokens, derivees: ['n(A) = m(A) / M(A)', 'n(B) = m(B) / M(B)', 'xmax = plus petit de n(A) et n(B) / 2'], texte: [...intro, 'Quel est l’avancement maximal ?'], utiles: ['mA', 'MA', 'mB', 'MB'], raisons: { MP: 'La masse molaire de P n’intervient pas dans l’avancement maximal.' },
          cherche: { bonne: 'L’avancement maximal', faux: ['La masse théorique de produit', 'La quantité de matière de A introduite', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'min(n(A) ; n(B) / 2)', val: x, u: 'mol' } }
        : { tokens, derivees: ['n(A) = m(A) / M(A)', 'n(B) = m(B) / M(B)', 'xmax = plus petit de n(A) et n(B) / 2', 'm théorique = xmax × M(P)'], texte: [...intro, 'Quelle est la masse théorique de P ?'], utiles: ['mA', 'MA', 'mB', 'MB', 'MP'], raisons: {},
          cherche: { bonne: 'La masse théorique de produit', faux: ['L’avancement maximal', 'La masse de produit obtenue', 'La masse totale de réactifs introduite'] }, manque: null, solution: { txt: 'xmax × M(P)', val: mth, u: 'g' } };
    }) },
  { id: 'rdtpur-sapp-rendement', schema: () => S, domaine: DOM, titre: 'Rendement d’une synthèse purifiée', noms: ['Rendement final', 'Masse théorique de produit'],
    gen: () => { const mth = tire([8, 10, 12, 15, 20]), r = tire([55, 60, 65, 70, 75, 80]); return { mth, r }; },
    build: epure((p, q) => {
      const mobt = p.mth * p.r / 100;
      const tokens = { mth: tok(`${vf(p.mth)} g`, 'Masse théorique de produit', p.mth, 'g'), mobt: tok(`${vf(Math.round(mobt * 100) / 100)} g`, 'Masse de produit purifié et sec obtenue', Math.round(mobt * 100) / 100, 'g'), r: tok(`${p.r} %`, 'Rendement final', p.r, '%') };
      return q === 0
        ? { tokens, derivees: ['rendement = masse obtenue / masse théorique × 100'], texte: ['La masse théorique de produit est ', T('mth'), '. Après filtration, recristallisation et séchage, on obtient ', T('mobt'), ' de produit purifié. Quel est le rendement final ?'], utiles: ['mth', 'mobt'], raisons: { r: 'C’est ce qu’on cherche.' },
          cherche: { bonne: 'Le rendement final', faux: ['La masse de produit perdue', 'La masse théorique', 'La masse de produit obtenue'] }, manque: null, solution: { txt: '100 × m obtenue / m théorique', val: p.r, u: '%' } }
        : { tokens, derivees: ['masse théorique = masse obtenue / rendement'], texte: ['On obtient ', T('mobt'), ' de produit purifié et sec, avec un rendement final de ', T('r'), '. Quelle est la masse théorique de produit ?'], utiles: ['mobt', 'r'], raisons: { mth: 'C’est ce qu’on cherche.' },
          cherche: { bonne: 'La masse théorique de produit', faux: ['La masse de produit perdue', 'Le rendement final', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'm obtenue / R', val: p.mth, u: 'g' } };
    }) },
];
