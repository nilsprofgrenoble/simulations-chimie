// Exercices ANA, VAL et S'APP de la simulation 370 « Rendement d'une synthèse : du produit brut au produit purifié » (1re STL, SPCL). Préfixe : rdtpur-.
// Capacités visées (jamais affichées) : déterminer le réactif limitant ; calculer un rendement ; interpréter le rendement en produit purifié.
const DOM = 'Rendement d’une synthèse : du produit brut au produit purifié';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'rdtpurSchema' };

export const RDTPUR_ANA = [
  { id: 'rdtpur-ana-limitant', schema: S, domaine: DOM, titre: 'Quel est le réactif limitant ?',
    enonce: 'Une synthèse suit l’équation A + 2 B → P. On part de 0,30 mol de A et de 0,25 mol de B, puis on augmente la quantité de B jusqu’à 0,50 mol, sans changer A.', q: 'Quel est alors le réactif limitant ?', options: [
      F('A, car il y en a moins en quantité de matière que de B', 'Comparer les quantités de matière brutes ne suffit pas : il faut tenir compte des coefficients de l’équation.'),
      V('B : frac(0,50|2) = 0,25 mol, plus petit que 0,30 mol pour A', 'On compare n(A) et frac(n(B)|2) : le plus petit désigne le réactif limitant.'),
      F('aucun des deux, car les réactifs sont introduits en proportions stœchiométriques', 'Les proportions stœchiométriques seraient 0,30 mol de A pour 0,60 mol de B : ce n’est pas le cas ici.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il faut comparer n(A) et frac(n(B)|2), car l’équation consomme 2 B pour 1 A', 'Le réactif dont le rapport quantité/coefficient est le plus petit est entièrement consommé en premier.'),
      F('le réactif limitant est celui dont la quantité de matière est la plus petite', 'Cela ne tient pas compte des coefficients stœchiométriques : ici, 2 B sont consommés pour 1 A.'),
      F('le réactif limitant est celui qui a la plus petite masse molaire', 'La masse molaire n’intervient pas dans le choix du réactif limitant : seules comptent les quantités de matière et les coefficients.'),
    ] } },
  { id: 'rdtpur-ana-purifie', schema: S, domaine: DOM, titre: 'Rendement après recristallisation',
    enonce: 'On recristallise 10,0 g de produit brut contenant une impureté. Après filtration et séchage, on pèse les cristaux purs.', q: 'La masse de cristaux secs sera-t-elle plus grande, égale ou moins grande que 10,0 g ?', options: [
      V('moins grande : l’impureté part et un peu de produit reste dissous', 'La recristallisation retire l’impureté et laisse une petite part de produit dans les eaux-mères.'),
      F('égale : la recristallisation ne fait que purifier le produit brut', 'La masse change : l’impureté est éliminée, et une petite part de produit reste dissoute.'),
      F('plus grande : les cristaux purs sont plus lourds que le produit brut', 'Les cristaux sont issus du produit brut : ils ne peuvent pas peser davantage que lui.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la purification retire l’impureté et perd un peu de produit', 'La masse de produit purifié ne peut pas dépasser celle du produit brut dont il est issu.'),
      F('la recristallisation ne modifie que la pureté du produit, jamais sa masse', 'La masse baisse : l’impureté part, et du produit reste dissous dans les eaux-mères.'),
      F('les cristaux purs sont plus denses, donc leur masse est plus grande', 'Une densité plus grande ne fait pas augmenter la masse du solide récupéré.'),
    ] } },
  { id: 'rdtpur-ana-exces', schema: S, domaine: DOM, titre: 'Doubler le réactif en excès',
    enonce: 'Dans une synthèse, le réactif B est limitant. On refait la synthèse en doublant la quantité de A, réactif en excès, sans rien changer d’autre.', q: 'Que devient la masse théorique de produit ?', options: [
      F('elle double, car on a utilisé deux fois plus de réactif A', 'Doubler A ne change pas la quantité de B, qui limite la formation du produit.'),
      F('elle diminue, car l’excès de réactif consomme une partie du produit formé', 'L’excès de réactif ne détruit pas le produit : l’avancement maximal reste le même.'),
      V('elle ne change pas : elle est fixée par le réactif limitant B', 'L’avancement maximal est fixé par B, entièrement consommé.'),
      F('elle devient nulle', 'Le produit se forme toujours à partir du réactif limitant.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la quantité maximale de produit est fixée par le réactif limitant', 'Tant que B est limitant, ajouter du réactif A ne permet pas de former plus de produit.'),
      F('plus on met de réactif, plus on forme de produit, quel que soit celui qui limite', 'Le produit s’arrête de se former dès que le réactif limitant est épuisé.'),
      F('un excès de réactif ralentit la réaction jusqu’à la bloquer complètement', 'Un excès ne bloque pas la réaction : il reste simplement du réactif non consommé.'),
    ] } },
];

export const RDTPUR_VAL = [
  P({ id: 'rdtpur-val-supe', schema: S, domaine: DOM, niveau: 2, titre: 'Un rendement de 104 %', plausible: false,
    enonce: 'Un technicien calcule une masse théorique de 5,0 g de produit. Il pèse 5,2 g de produit après filtration et en déduit un rendement de 104 %, qu’il juge excellent.',
    reperes: [['Rendement d’une bonne synthèse', 'souvent entre 50 % et 95 %'], ['Solvant restant', 'peut peser plusieurs centaines de milligrammes sur un solide humide']],
    estimation: { q: 'Quelle masse de produit pur peut-on recueillir au maximum ?', aide: 'Que représente la masse théorique, calculée avec le réactif limitant ?', conclusion: 'On ne peut pas recueillir plus que la masse théorique, soit 5,0 g : un rendement de 104 % n’est pas plausible.', options: [
      V('5,0 g au plus : la masse théorique est un maximum', 'Le réactif limitant, entièrement consommé, fixe la quantité maximale de produit.'),
      F('un peu plus de 5,0 g si la réaction est très efficace', 'Même une réaction totale ne produit pas plus que ce que permet le réactif limitant.'),
      F('exactement la moitié de 5,0 g', 'Rien n’impose la moitié : le maximum est la masse théorique.'),
    ] },
    ver: 'La masse théorique est un maximum : on ne peut pas obtenir davantage de produit que ce que permet le réactif limitant. 5,2 g pour 5,0 g de théorie, soit un rendement de 104 %, signale un produit encore humide ou impur, ou une erreur de calcul.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('le produit pesé n’est pas sec ou pas pur : il contient du solvant ou des impuretés', 'La masse pesée comprend autre chose que le produit pur.'),
      F('le réactif en excès a formé du produit supplémentaire', 'Seul le réactif limitant fixe la quantité de produit : l’excès n’en forme pas davantage.'),
      F('la réaction a eu un rendement supérieur à 100 %, ce qui est possible avec un bon catalyseur', 'Un catalyseur accélère la réaction, mais il ne dépasse pas l’avancement maximal.'),
    ] }),
  P({ id: 'rdtpur-val-purifie', schema: S, domaine: DOM, niveau: 2, titre: 'Rendement et purification', plausible: true,
    enonce: 'Une technicienne trouve un rendement de 78 % pour le produit brut, puis de 62 % pour le même produit après recristallisation et séchage.',
    reperes: [['Produit brut', 'peut contenir des impuretés et du solvant'], ['Recristallisation', 'une part du produit reste dans les eaux-mères']],
    estimation: { q: 'Après purification, le rendement par rapport à la masse théorique est-il plutôt plus grand, égal ou plus petit que celui du produit brut ?', aide: 'Que devient une partie du produit à chaque étape de purification ?', options: [
      V('plus petit ou égal : le brut ne peut que perdre du produit', 'La purification ne crée pas de produit : elle ne peut que garder ou perdre une part du brut.'),
      F('plus grand : le produit est plus pur, il pèse donc plus', 'La pureté augmente, mais la masse de produit récupéré ne peut pas dépasser celle du brut.'),
      F('exactement le même : la purification ne change pas la masse', 'Chaque étape perd un peu de produit : la masse diminue.'),
    ] },
    ver: 'Chaque étape de purification (filtration, recristallisation, lavage) laisse un peu de produit : la masse de produit purifié ne peut pas dépasser celle du brut. Le rendement final (62 %) est inférieur à celui du brut (78 %) : le résultat est plausible.',
    q2: 'Pourquoi le rendement final est-il inférieur ou égal à celui du brut ?',
    options: [
      V('la purification ne crée pas de produit, elle en perd toujours un peu', 'Chaque étape garde au plus ce qu’elle reçoit.'),
      F('la purification ajoute des impuretés au produit, ce qui diminue le rendement', 'Elle sert au contraire à les éliminer.'),
      F('le rendement de la réaction dépend de la purification choisie ensuite', 'Le rendement de la réaction est défini avant toute purification.'),
    ] }),
  P({ id: 'rdtpur-val-theorique', schema: S, domaine: DOM, niveau: 2, titre: 'Masse théorique et réactif limitant', plausible: false,
    enonce: 'La synthèse suit l’équation A + 2 B → P (M(P) = 240 g/mol). On introduit 0,10 mol de A et 0,10 mol de B. Un étudiant calcule une masse théorique de 24 g, « avec 0,10 mol de P formée ».',
    reperes: [['Réactif limitant', 'celui qui est épuisé le premier']],
    estimation: { q: 'Avec 0,10 mol de B et 2 B consommées par P formée, quelle quantité maximale de P peut-on former ?', aide: 'Chaque P formée consomme deux B : combien de P peut-on former avec 0,10 mol de B ?', conclusion: 'On peut former au plus 0,05 mol de P, soit 12 g : la masse théorique de 24 g n’est pas plausible.', options: [
      V('0,05 mol, la moitié de la quantité de B', 'Il faut 2 B pour 1 P : avec 0,10 mol de B, on forme au plus 0,05 mol de P.'),
      F('0,10 mol, comme la quantité de A introduite', 'Cela suppose que A est limitant, alors que B manque avant A.'),
      F('0,20 mol, le double de la quantité de B', 'Il faut 2 B pour former 1 P : on ne peut pas en former deux fois plus que de B.'),
    ] },
    ver: 'B est limitant : avec 0,10 mol de B et 2 B consommées pour 1 P, on forme au plus 0,05 mol de P, soit 0,05 × 240 = 12 g. L’étudiant a calculé 24 g avec la quantité de A, qui est en excès.',
    q2: 'Quelle erreur explique le résultat de l’étudiant ?',
    options: [
      V('il a calculé la masse avec A, qui n’est pas le réactif limitant', 'Le produit se forme à partir du réactif limitant, ici B, en tenant compte du coefficient 2.'),
      F('il a oublié de multiplier la quantité de P par sa masse molaire', 'Il a bien multiplié par 240 g/mol : 0,10 × 240 = 24 g. L’erreur est avant.'),
      F('il a utilisé la masse molaire de B au lieu de celle de P', 'Le calcul 0,10 × 240 = 24 g utilise bien M(P).'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const RDTPUR_SAPP = [
  { id: 'rdtpur-sapp-theorique', schema: () => S, domaine: DOM, titre: 'Masse théorique de produit', noms: ['Avancement maximal', 'Masse théorique de produit'],
    gen: () => { for (;;) { const mA = tire([6, 9, 12, 15, 18]), mB = tire([3, 6, 9, 12, 15]); if (mA !== mB) return { mA, mB }; } },
    build: epure((p, q) => {
      const nA = p.mA / 120, nB = p.mB / 60, x = Math.min(nA, nB / 2), mth = x * 240;
      const tokens = { mA: tok(`${p.mA} g`, 'Masse de réactif A introduite', p.mA, 'g'), MA: tok('120 g/mol', 'Masse molaire de A', 120, 'g/mol'), mB: tok(`${p.mB} g`, 'Masse de réactif B introduite', p.mB, 'g'), MB: tok('60 g/mol', 'Masse molaire de B', 60, 'g/mol'), MP: tok('240 g/mol', 'Masse molaire du produit P', 240, 'g/mol'), Vs: tok('40 mL', 'Volume de solvant', 40, 'mL'), T: tok('60 °C', 'Température de la réaction', 60, '°C') };
      const intro = ['Dans ', T('Vs'), ' de solvant à ', T('T'), ', la synthèse suit l’équation A + 2 B → P. On introduit ', T('mA'), ' de A (', T('MA'), ') et ', T('mB'), ' de B (', T('MB'), '). La masse molaire de P est ', T('MP'), '. '];
      const rais = { Vs: 'Le volume de solvant ne change pas les quantités de matière des réactifs.', T: 'La température de la réaction ne change pas l’avancement maximal.' };
      return q === 0
        ? { tokens, derivees: ['n(A) = frac(m(A)|M(A))', 'n(B) = frac(m(B)|M(B))', 'xmax = plus petit de n(A) et frac(n(B)|2)'], texte: [...intro, 'Quel est l’avancement maximal ?'], utiles: ['mA', 'MA', 'mB', 'MB'], raisons: { ...rais, MP: 'La masse molaire de P n’intervient pas dans l’avancement maximal.' },
          cherche: { bonne: 'L’avancement maximal', faux: ['La masse théorique de produit', 'La quantité de matière de A introduite', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'xmax = min( n(A) ; frac(n(B)|2) )', val: x, u: 'mol' } }
        : { tokens, derivees: ['n(A) = frac(m(A)|M(A))', 'n(B) = frac(m(B)|M(B))', 'xmax = plus petit de n(A) et frac(n(B)|2)', 'm théorique = xmax × M(P)'], texte: [...intro, 'Quelle est la masse théorique de P ?'], utiles: ['mA', 'MA', 'mB', 'MB', 'MP'], raisons: rais,
          cherche: { bonne: 'La masse théorique de produit', faux: ['L’avancement maximal', 'La masse de produit obtenue', 'La masse totale de réactifs introduite'] }, manque: null, solution: { txt: 'm théorique = xmax × M(P)', val: mth, u: 'g' } };
    }) },
  { id: 'rdtpur-sapp-rendement', schema: () => S, domaine: DOM, titre: 'Rendement d’une synthèse purifiée', noms: ['Rendement final', 'Masse théorique de produit'],
    gen: () => { const mth = tire([8, 10, 12, 15, 20]), r = tire([55, 60, 65, 70, 75, 80]); return { mth, r, Vs: tire([30, 40, 50]) }; },
    build: epure((p, q) => {
      const mobt = Math.round(p.mth * p.r) / 100, brut = Math.round(p.mth * (p.r + 15)) / 100;
      const tokens = { mth: tok(`${vf(p.mth)} g`, 'Masse théorique de produit', p.mth, 'g'), mobt: tok(`${vf(mobt)} g`, 'Masse de produit purifié et sec obtenue', mobt, 'g'), r: tok(`${p.r} %`, 'Rendement final', p.r, '%'), brut: tok(`${vf(brut)} g`, 'Masse de produit brut avant purification', brut, 'g'), Vs: tok(`${p.Vs} mL`, 'Volume de solvant de recristallisation', p.Vs, 'mL') };
      const rais = { brut: 'Le produit brut n’est pas le produit purifié : le rendement final se calcule avec la masse purifiée.', Vs: 'Le volume de solvant ne donne pas la masse de produit.' };
      return q === 0
        ? { tokens, derivees: ['rendement = frac(masse obtenue|masse théorique) × 100'], texte: ['La masse théorique de produit est ', T('mth'), '. La synthèse donne ', T('brut'), ' de produit brut ; après recristallisation dans ', T('Vs'), ' de solvant et séchage, on obtient ', T('mobt'), ' de produit purifié. Quel est le rendement final ?'], utiles: ['mth', 'mobt'], raisons: rais,
          cherche: { bonne: 'Le rendement final', faux: ['La masse de produit perdue', 'La masse théorique', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'rendement = 100 × frac(m obtenue|m théorique)', val: p.r, u: '%' } }
        : { tokens, derivees: ['masse théorique = frac(masse obtenue|rendement)'], texte: ['La synthèse donne ', T('brut'), ' de produit brut ; après recristallisation dans ', T('Vs'), ' de solvant et séchage, on obtient ', T('mobt'), ' de produit purifié, avec un rendement final de ', T('r'), '. Quelle est la masse théorique de produit ?'], utiles: ['mobt', 'r'], raisons: rais,
          cherche: { bonne: 'La masse théorique de produit', faux: ['La masse de produit perdue', 'Le rendement final', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'm théorique = frac(m obtenue|rendement)', val: p.mth, u: 'g' } };
    }) },
];
