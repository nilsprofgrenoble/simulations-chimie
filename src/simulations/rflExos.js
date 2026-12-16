// Exercices ANA, VAL et S'APP de la simulation 334 « Réflexion totale et angle limite » (terminale STL, SPCL, Ondes, séquence 7). Préfixe : rfl-.
// Capacités visées (jamais affichées) : citer et exploiter les lois de Snell-Descartes ; établir et exploiter la relation entre l’angle de réfraction limite et les indices ; établir et exploiter les conditions de réflexion totale.
const DOM = 'Réflexion totale et angle limite';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RFL_ANA = [
  { id: 'rfl-ana-rapproche', schema: { type: 'rflSchema', type2: 'snell' }, domaine: DOM, titre: 'De l’air dans un liquide',
    enonce: 'Un rayon lumineux passe de l’air (n = 1,00) dans un liquide transparent d’indice n′ = 1,47, avec un angle d’incidence i non nul.', q: 'Que dire de l’angle de réfraction r par rapport à l’angle d’incidence i ?', options: [
      F('r est plus grand que i, puisque la lumière ralentit dans un milieu plus réfringent', 'Erreur : relier la vitesse de la lumière à un éloignement de la normale. Que donne n sin i = n′ sin r quand n′ est plus grand ?'),
      V('r est plus petit que i : le rayon se rapproche de la normale', 'n sin i = n′ sin r avec n′ > n donne sin r < sin i, donc r < i.'),
      F('r est égal à i, le rayon n’est dévié que si l’incidence est rasante', 'Erreur : croire que la déviation n’apparaît que pour de grands angles. Quand le rayon n’est-il pas dévié ?'),
      F('on ne peut pas comparer r et i sans connaître la valeur de i', 'Erreur : croire qu’il faut la valeur de i. Que compare-t-on, les indices ou les angles ?'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('n sin i = n′ sin r avec n′ > n : sin r est plus petit que sin i', 'Pour des angles de 0° à 90°, sin croît avec l’angle : r < i.'),
      F('la lumière est plus lente dans le liquide, donc elle tourne vers la surface', 'Erreur : confondre ralentissement et éloignement de la normale ; le sens se déduit de la loi de Snell-Descartes.'),
      F('à l’interface, l’angle est toujours conservé quand le milieu change', 'Erreur : confondre la réfraction avec la réflexion, où i = i′.'),
    ] } },
  { id: 'rfl-ana-existence', schema: { type: 'rflSchema', type2: 'limite' }, domaine: DOM, titre: 'Un rayon rasant sur l’eau',
    enonce: 'Un faisceau de lumière arrive presque parallèlement à la surface d’une eau calme (incidence rasante, i voisin de 90°). La lumière vient de l’air. On augmente i jusqu’à cette valeur.', q: 'Que dire du rayon réfracté dans l’eau ?', options: [
      F('il n’existe pas : on se trouve alors en réflexion totale dans l’air', 'Erreur : appliquer la réflexion totale à une lumière qui va vers un milieu plus réfringent. Dans quel sens passe-t-elle de l’air à l’eau ?'),
      F('il longe la surface de l’eau, avec un angle de réfraction de 90°', 'Erreur : croire que r augmente comme i, jusqu’à 90°. Que vaut sin r quand sin i = 1 et n′ = 1,33 ?'),
      F('il se confond avec le rayon réfléchi', 'Erreur : confondre rayon réfléchi (dans l’air) et rayon réfracté (dans l’eau).'),
      V('il existe, avec r limité à environ 49°', 'Pour i = 90°, sin r = frac(1,00|1,33) : r atteint au plus la réfraction limite, environ 49°.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('de l’air vers l’eau, sin r = frac(sin i|1,33) reste inférieur à 1 : le rayon réfracté existe', 'La lumière va vers un milieu plus réfringent.'),
      F('quand i approche 90°, toute la lumière est réfléchie par la surface de l’eau', 'Erreur : la réflexion totale n’existe que vers un milieu moins réfringent.'),
      F('toute la lumière est réfléchie, puisque l’incidence est rasante', 'Erreur : une partie de la lumière est réfléchie, mais pour un passage vers un milieu plus réfringent, une autre partie pénètre toujours dans l’eau.'),
    ] } },
  { id: 'rfl-ana-piege', schema: { type: 'rflSchema', type2: 'deux' }, domaine: DOM, titre: 'Qui piège le mieux la lumière ?',
    enonce: 'Trois blocs transparents, en eau (n = 1,33), en verre (n = 1,52) et en diamant (n = 2,42), sont chacun entourés d’air. De la lumière, à l’intérieur de chaque bloc, arrive sur la surface qui le sépare de l’air. On augmente l’angle d’incidence.', q: 'Pour quel bloc la lumière est-elle totalement réfléchie pour les plus petits angles d’incidence ?', options: [
      V('pour le diamant', 'i lim = arcsin(frac(1,00|n)) diminue quand n augmente : le diamant a le plus petit angle limite.'),
      F('pour l’eau', 'Erreur : croire que l’indice le plus proche de celui de l’air piège le mieux. Comment l’angle limite dépend-il de n ?'),
      F('pour le verre', 'Erreur : retenir le cas intermédiaire. Que classe-t-on, du plus petit au plus grand angle limite ?'),
      F('pour les trois à la même incidence', 'Erreur : croire que l’angle limite ne dépend pas du bloc.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sin(i lim) = frac(1,00|n) : plus n est grand, plus l’angle limite est petit', 'Pour l’eau 49°, le verre 41°, le diamant 24°.'),
      F('plus un milieu est dense, plus il laisse passer la lumière sans la réfléchir', 'Erreur : confondre densité et indice ; la question porte sur la réflexion à l’interface.'),
      F('l’angle limite est le même, 90°, pour tous les milieux transparents', 'Erreur : 90° est l’angle d’incidence maximal, pas l’angle limite.'),
    ] } },
];

export const RFL_VAL = [
  P({ id: 'rfl-val-arcsin', schema: { type: 'rflSchema', type2: 'limite' }, domaine: DOM, niveau: 2, titre: 'Une calculatrice qui affiche une erreur', plausible: false,
    enonce: 'Un élève cherche l’angle limite pour un rayon qui passe de l’air (n = 1,00) dans l’eau (n′ = 1,33). Il calcule arcsin(frac(n′|n)) = arcsin(1,33) : la calculatrice affiche « erreur ». Il conclut : « il y a réflexion totale dans l’eau pour les grands angles d’incidence ».',
    reperes: [['Eau vue de l’air', 'de l’air vers l’eau, un rayon réfracté existe pour toute incidence (r ≤ 49°)']],
    estimation: { q: 'Quel angle limite attend-on pour de la lumière qui passe de l’air dans l’eau ?', aide: 'Y a-t-il des angles d’incidence pour lesquels aucun rayon ne pénètre dans l’eau ?', conclusion: 'Pour de l’air vers l’eau, aucun angle limite n’existe : la conclusion « réflexion totale dans l’eau » n’est pas plausible.', options: [
      V('aucun : de l’air vers l’eau, un rayon réfracté existe toujours', 'Le rayon va vers un milieu plus réfringent : la réflexion totale ne peut pas se produire.'),
      F('environ 49°, comme pour la lumière qui sort de l’eau vers l’air', 'Erreur : reprendre la valeur de l’eau vers l’air, qui correspond au sens inverse.'),
      F('environ 90°, pour que la lumière rase la surface de séparation', 'Erreur : confondre incidence rasante et angle limite.'),
    ] },
    ver: 'De l’air vers l’eau, la lumière va vers un milieu plus réfringent : sin r = frac(sin i|1,33) reste inférieur à 1 et un rayon réfracté existe toujours. Il n’y a pas d’angle limite d’incidence, donc pas de réflexion totale ; l’erreur de la calculatrice le montre, car arcsin n’existe pas pour une valeur supérieure à 1.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il applique l’angle limite à une lumière allant vers un milieu plus réfringent', 'La réflexion totale suppose n > n′ ; ici n < n′, donc la relation de l’angle limite ne s’applique pas.'),
      F('il a oublié de passer la calculatrice en mode degrés avant de calculer l’arc sinus', 'Le mode degrés ou radians ne rend pas arcsin(1,33) calculable : arcsin n’existe pas au-delà de 1.'),
      F('il aurait dû prendre le sinus de 1,33 plutôt que son arc sinus pour trouver l’angle', 'Le sinus de 1,33 n’a pas de sens ici : le problème est que la condition de réflexion totale n’est pas remplie.'),
    ] }),
  P({ id: 'rfl-val-snell', schema: { type: 'rflSchema', type2: 'snell' }, domaine: DOM, niveau: 2, titre: 'Un rayon qui s’écarte de la normale', plausible: false,
    estimation: {
      q: 'Dans le verre, quel angle de réfraction attend-on, par rapport au cas de l’eau (r ≈ 29°) ?',
      aide: 'Compare les indices du verre et de l’eau : lequel est le plus grand ? Qu’est-ce que cela change pour le rayon ?',
      conclusion: 'Le résultat annoncé (78°) est bien supérieur à 29° : il n’est pas plausible.',
      options: [
        V('un angle inférieur à 29°', 'Le verre est plus réfringent que l’eau : le rayon se rapproche encore davantage de la normale, donc r est plus petit que 29°.'),
        F('environ 29°, comme avec l’eau', 'Le verre et l’eau n’ont pas le même indice (1,52 contre 1,33) : l’angle n’est pas le même.'),
        F('un angle compris entre 29° et 40°', 'Plus l’indice est grand, plus le rayon se rapproche de la normale : avec le verre l’angle est plus petit qu’avec l’eau, pas plus grand.'),
        F('un angle supérieur à 40°', 'En entrant dans un milieu plus réfringent, le rayon se rapproche de la normale : r est plus petit que l’angle d’incidence i = 40°.'),
      ] },
    enonce: 'Un rayon laser passe de l’air (n = 1,00) dans un bloc de verre (n′ = 1,52). L’angle d’incidence vaut i = 40°. Un élève annonce un angle de réfraction r = 78°.',
    reperes: [['Cas voisin : de l’air vers l’eau (n = 1,33), même angle d’incidence', 'r ≈ 29°'], ['Verre comparé à l’eau', 'plus réfringent (indice plus grand)']],
    ver: 'La loi n sin i = n′ sin r donne sin r = frac(n sin i|n′) = frac(1,00 × sin 40°|1,52) ≈ 0,42, soit r ≈ 25°. Le verre est plus réfringent que l’eau : l’angle doit être inférieur à 29°, et 78° est bien trop grand. L’élève a échangé les deux indices : 1,52 × sin 40° ≈ 0,98, soit 78°.',
    q2: 'Quelle erreur explique le résultat de l’élève ?',
    options: [
      V('il a échangé les deux indices dans la loi de Snell-Descartes', 'Avec les indices échangés, sin r = frac(n′ sin i|n) = 1,52 × sin 40° ≈ 0,98, soit 78° : c’est exactement la valeur annoncée.'),
      F('il a mesuré l’angle par rapport à la surface du verre et non par rapport à la normale', 'Avec cette erreur, un rayon réfracté de 25° se lirait 65° par rapport à la surface, pas 78°.'),
      F('il a laissé la calculatrice en radians', 'En radians, la calculatrice afficherait une valeur proche de 0,5 et non 78.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
const RAD = Math.PI / 180;
const PAIRES_VERS = [[1.00, 1.33, 'l’air', 'l’eau'], [1.00, 1.47, 'l’air', 'le glycérol'], [1.33, 1.52, 'l’eau', 'le verre'], [1.00, 1.62, 'l’air', 'le verre flint'], [1.33, 2.42, 'l’eau', 'le diamant'], [1.52, 2.42, 'le verre', 'le diamant']];
const PAIRES_DEPUIS = [[1.62, 1.00, 'le verre flint', 'l’air'], [1.52, 1.00, 'le verre', 'l’air'], [2.42, 1.00, 'le diamant', 'l’air'], [1.33, 1.00, 'l’eau', 'l’air'], [1.47, 1.33, 'le glycérol', 'l’eau'], [2.42, 1.33, 'le diamant', 'l’eau'], [1.62, 1.33, 'le verre flint', 'l’eau']];
export const RFL_SAPP = [
  {
    id: 'rfl-sapp-snell', masquees: [0, 1], schema: () => ({ type: 'rflSchema', type2: 'snell' }), domaine: DOM, titre: 'Réfraction vers un milieu plus réfringent', noms: ['Angle de réfraction', 'Angle de réfraction limite'],
    gen: () => { const [n1, n2, m1, m2] = tire(PAIRES_VERS); return { n1, n2, m1, m2, i: tire([20, 30, 40, 50, 60, 70]), e: tire([2.0, 3.0, 5.0]), P: tire([2, 5, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        n1: tok(`n = ${nf(p.n1, 2)}`, 'Indice du milieu 1', p.n1, ''), n2: tok(`n′ = ${nf(p.n2, 2)}`, 'Indice du milieu 2', p.n2, ''), i: tok(`${p.i}°`, 'Angle d’incidence', p.i, '°'),
        e: tok(`${nf(p.e, 1)} cm`, 'Épaisseur du bloc du milieu 2', p.e, 'cm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'),
      };
      return q === 0
        ? { tokens, derivees: ['sin r = frac(n sin i|n′)', 'r = arcsin(sin r)'], texte: ['Un faisceau laser de puissance ', T('P'), ' passe de ', p.m1, ' (indice ', T('n1'), ') dans ', p.m2, ' (indice ', T('n2'), '), à travers une surface plane. Le bloc du second milieu a une épaisseur de ', T('e'), '. L’angle d’incidence est ', T('i'), '. Quel est l’angle de réfraction ?'], utiles: ['n1', 'n2', 'i'],
          raisons: { P: 'La puissance du laser n’intervient pas dans la direction du rayon réfracté.', e: 'L’épaisseur du bloc ne change pas l’angle de réfraction sur la première surface.' }, cherche: { bonne: 'L’angle de réfraction', faux: ['L’angle d’incidence', 'L’angle de réflexion', 'L’indice du milieu 2'] }, manque: null, solution: { txt: 'arcsin(frac(n sin i|n′))', val: Math.asin(p.n1 * Math.sin(p.i * RAD) / p.n2) / RAD, u: '°' } }
        : { tokens, derivees: ['r lim = arcsin(frac(n|n′))'], texte: ['Un faisceau laser de puissance ', T('P'), ' passe de ', p.m1, ' (indice ', T('n1'), ') dans ', p.m2, ' (indice ', T('n2'), '), à travers une surface plane ; dans le montage, l’angle d’incidence vaut ', T('i'), '. Quel est l’angle de réfraction limite, obtenu en incidence rasante (90°) ?'], utiles: ['n1', 'n2'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’angle de réfraction limite.', i: 'L’angle de réfraction limite correspond à une incidence de 90° : l’angle d’incidence du montage ne sert pas.' }, cherche: { bonne: 'L’angle de réfraction limite', faux: ['L’angle de réfraction pour l’incidence du montage', 'L’angle limite d’incidence', 'L’indice du milieu 2'] }, manque: null, solution: { txt: 'arcsin(frac(n|n′))', val: Math.asin(p.n1 / p.n2) / RAD, u: '°' } };
    }),
  },
  {
    id: 'rfl-sapp-limite', masquees: [0, 1], schema: () => ({ type: 'rflSchema', type2: 'totale' }), domaine: DOM, titre: 'Angle limite et indice du second milieu', noms: ['Angle limite d’incidence', 'Indice maximal du milieu 2'],
    gen: () => { const [n1, n2, m1, m2] = tire(PAIRES_DEPUIS); return { n1, n2, m1, m2, i: tire([30, 40, 50, 60].filter(x => n1 * Math.sin(x * Math.PI / 180) >= 1.05).concat([70, 80])), L: tire([4.0, 6.0, 8.0]), e: tire([1, 2, 3]) }; },
    build: epure((p, q) => {
      const tokens = {
        n1: tok(`n = ${nf(p.n1, 2)}`, 'Indice du milieu 1', p.n1, ''), n2: tok(`n′ = ${nf(p.n2, 2)}`, 'Indice du milieu 2', p.n2, ''), i: tok(`${p.i}°`, 'Angle d’incidence', p.i, '°'),
        L: tok(`${nf(p.L, 1)} cm`, 'Longueur du bloc', p.L, 'cm'), e: tok(`${p.e} mm`, 'Épaisseur de l’enrobage', p.e, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['i lim = arcsin(frac(n′|n))'], texte: ['Un bloc transparent de longueur ', T('L'), ' est entouré de ', p.m2, '. Les indices sont ', T('n1'), ' pour le bloc et ', T('n2'), ' pour le milieu extérieur. Un rayon, dans le bloc, arrive sur la surface sous l’incidence ', T('i'), '. Quel est l’angle limite d’incidence pour cette surface ?'], utiles: ['n1', 'n2'],
          raisons: { L: 'La longueur du bloc n’intervient pas dans l’angle limite.', i: 'L’angle d’incidence du rayon est celui qu’on compare à l’angle limite : il ne sert pas à le calculer.' }, cherche: { bonne: 'L’angle limite d’incidence', faux: ['L’angle de réfraction du rayon', 'L’angle de réfraction limite', 'L’indice minimal du milieu 1'] }, manque: null, solution: { txt: 'arcsin(frac(n′|n))', val: Math.asin(p.n2 / p.n1) / RAD, u: '°' } }
        : { tokens, derivees: ['n′ max = n sin i'], texte: ['Un bloc de longueur ', T('L'), ' est fait d’un matériau d’indice ', T('n1'), '. Un rayon, dans le bloc, arrive sur une surface sous l’incidence ', T('i'), '. On enrobe le bloc, sur ', T('e'), ', d’un autre matériau d’indice n′ réglable. Quelle est la valeur maximale de n′ pour que la lumière soit totalement réfléchie ?'], utiles: ['n1', 'i'],
          raisons: { L: 'La longueur du bloc n’intervient pas dans la condition de réflexion totale.', e: 'L’épaisseur de l’enrobage n’intervient pas dans la condition de réflexion totale.' }, cherche: { bonne: 'L’indice maximal du milieu extérieur', faux: ['L’indice minimal du milieu extérieur', 'L’angle limite d’incidence', 'L’angle de réfraction du rayon'] }, manque: null, solution: { txt: 'n sin i', val: p.n1 * Math.sin(p.i * RAD), u: '' } };
    }),
  },
];
