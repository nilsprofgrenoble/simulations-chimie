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
      F('r est plus grand que i, puisque la lumière ralentit dans un milieu plus réfringent', 'La lumière ralentit bien, mais n sin i = n′ sin r donne sin r = frac(sin i|1,47) : r est plus petit que i.'),
      V('r est plus petit que i : le rayon se rapproche de la normale', 'n sin i = n′ sin r avec n′ > n donne sin r < sin i, donc r < i.'),
      F('r est égal à i, le rayon n’est dévié que si l’incidence est rasante', 'La déviation existe dès que i n’est pas nul ; seule l’incidence normale ne dévie pas le rayon.'),
      F('on ne peut pas comparer r et i sans connaître la valeur de i', 'Le sens de la déviation ne dépend que des indices : n < n′ donne toujours r < i.'),
    ] },
  { id: 'rfl-ana-existence', schema: { type: 'rflSchema', type2: 'limite' }, domaine: DOM, titre: 'Un rayon rasant sur l’eau',
    enonce: 'Un faisceau de lumière arrive presque parallèlement à la surface d’une eau calme (incidence rasante, i voisin de 90°). La lumière vient de l’air.', q: 'Que dire du rayon réfracté dans l’eau ?', options: [
      F('il n’existe pas, car l’incidence est trop grande : on se trouve alors en réflexion totale dans l’air', 'La réflexion totale n’existe que si la lumière va vers un milieu moins réfringent ; de l’air vers l’eau, un rayon réfracté existe toujours.'),
      F('il longe la surface de l’eau, avec un angle de réfraction de 90°', 'r = 90° n’est possible que si la lumière va vers un milieu moins réfringent ; ici sin r = frac(sin i|1,33) < 1.'),
      F('il se confond avec le rayon réfléchi, car l’incidence est rasante', 'Les rayons réfléchi et réfracté sont dans deux milieux différents : ils ne se confondent jamais.'),
      V('il existe, avec un angle de réfraction r qui ne dépasse pas une valeur limite', 'Pour i = 90°, sin r = frac(1,00|1,33) : r atteint au plus la réfraction limite, environ 49°.'),
    ] },
  { id: 'rfl-ana-conditions', schema: { type: 'rflSchema', type2: 'totale' }, domaine: DOM, titre: 'Quand toute la lumière est réfléchie',
    enonce: 'Un rayon lumineux arrive sur la surface plane qui sépare deux milieux transparents. On cherche à obtenir une réflexion totale.', q: 'Quelles conditions doivent être réunies ?', options: [
      F('le rayon va vers un milieu plus réfringent et l’incidence est supérieure à l’angle limite', 'Vers un milieu plus réfringent, sin r = frac(n sin i|n′) reste inférieur à 1 : il y a toujours un rayon réfracté.'),
      F('le rayon va vers un milieu moins réfringent, quelle que soit la valeur de l’angle d’incidence', 'Il faut aussi que l’incidence dépasse l’angle limite ; en dessous, il y a un rayon réfracté.'),
      V('le rayon va vers un milieu moins réfringent et l’incidence dépasse l’angle limite', 'Il faut n > n′ et i > i lim = arcsin(frac(n′|n)).'),
      F('le rayon arrive perpendiculairement à la surface, sous incidence normale', 'Sous incidence normale, le rayon traverse la surface sans déviation (une faible partie est réfléchie).'),
    ] },
  { id: 'rfl-ana-piege', schema: { type: 'rflSchema', type2: 'deux' }, domaine: DOM, titre: 'Qui piège le mieux la lumière ?',
    enonce: 'Trois blocs transparents, en eau (n = 1,33), en verre (n = 1,52) et en diamant (n = 2,42), sont chacun entourés d’air. De la lumière, à l’intérieur de chaque bloc, arrive sur la surface qui le sépare de l’air.', q: 'Pour quel bloc la lumière est-elle totalement réfléchie pour les plus petits angles d’incidence ?', options: [
      V('pour le diamant, dont l’indice est le plus grand', 'i lim = arcsin(frac(1,00|n)) diminue quand n augmente : c’est le diamant qui a le plus petit angle limite.'),
      F('pour l’eau, dont l’indice est le plus proche de celui de l’air', 'i lim = arcsin(frac(1,00|n)) est le plus grand pour l’eau : il faut une incidence plus forte pour piéger la lumière.'),
      F('pour le verre, milieu intermédiaire entre l’eau et le diamant', 'Le verre a un angle limite intermédiaire : il est plus grand que celui du diamant.'),
      F('pour les trois, car l’angle limite ne dépend pas de l’indice du bloc', 'L’angle limite dépend de l’indice du milieu d’où vient la lumière : i lim = arcsin(frac(n′|n)).'),
    ] },
];

export const RFL_VAL = [
  P({ id: 'rfl-val-arcsin', schema: { type: 'rflSchema', type2: 'limite' }, domaine: DOM, niveau: 2, titre: 'Une calculatrice qui affiche une erreur', plausible: false,
    enonce: 'Un élève cherche l’angle limite pour un rayon qui passe de l’air (n = 1,00) dans l’eau (n′ = 1,33). Il calcule arcsin(frac(n′|n)) = arcsin(1,33) : la calculatrice affiche « erreur ». Il conclut : « il y a réflexion totale dans l’eau pour les grands angles d’incidence ».',
    reperes: [['Milieu 1 (air)', 'n = 1,00'], ['Milieu 2 (eau)', 'n′ = 1,33'], ['Calcul tenté', 'arcsin(1,33)']],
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
    id: 'rfl-sapp-snell', schema: () => ({ type: 'rflSchema', type2: 'snell' }), domaine: DOM, titre: 'Réfraction vers un milieu plus réfringent', noms: ['Angle de réfraction', 'Angle de réfraction limite'],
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
    id: 'rfl-sapp-limite', schema: () => ({ type: 'rflSchema', type2: 'totale' }), domaine: DOM, titre: 'Angle limite et indice du second milieu', noms: ['Angle limite d’incidence', 'Indice maximal du milieu 2'],
    gen: () => { const [n1, n2, m1, m2] = tire(PAIRES_DEPUIS); return { n1, n2, m1, m2, i: tire([30, 40, 50, 60]), L: tire([4.0, 6.0, 8.0]) }; },
    build: epure((p, q) => {
      const tokens = {
        n1: tok(`n = ${nf(p.n1, 2)}`, 'Indice du milieu 1', p.n1, ''), n2: tok(`n′ = ${nf(p.n2, 2)}`, 'Indice du milieu 2', p.n2, ''), i: tok(`${p.i}°`, 'Angle d’incidence', p.i, '°'),
        L: tok(`${nf(p.L, 1)} cm`, 'Longueur du bloc', p.L, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['i lim = arcsin(frac(n′|n))'], texte: ['Un bloc transparent de longueur ', T('L'), ' est entouré de ', p.m2, '. Les indices sont ', T('n1'), ' pour le bloc et ', T('n2'), ' pour le milieu extérieur. Un rayon, dans le bloc, arrive sur la surface sous l’incidence ', T('i'), '. Quel est l’angle limite d’incidence pour cette surface ?'], utiles: ['n1', 'n2'],
          raisons: { L: 'La longueur du bloc n’intervient pas dans l’angle limite.', i: 'L’angle d’incidence du rayon est celui qu’on compare à l’angle limite : il ne sert pas à le calculer.' }, cherche: { bonne: 'L’angle limite d’incidence', faux: ['L’angle de réfraction du rayon', 'L’angle de réfraction limite', 'L’indice minimal du milieu 1'] }, manque: null, solution: { txt: 'arcsin(frac(n′|n))', val: Math.asin(p.n2 / p.n1) / RAD, u: '°' } }
        : { tokens, derivees: ['n′ max = n sin i'], texte: ['Un bloc de longueur ', T('L'), ' est fait d’un matériau d’indice ', T('n1'), '. Un rayon, dans le bloc, arrive sur une surface sous l’incidence ', T('i'), '. On enrobe le bloc d’un autre matériau d’indice n′ réglable. Quelle est la valeur maximale de n′ pour que la lumière soit totalement réfléchie ?'], utiles: ['n1', 'i'],
          raisons: { L: 'La longueur du bloc n’intervient pas dans la condition de réflexion totale.' }, cherche: { bonne: 'L’indice maximal du milieu extérieur', faux: ['L’indice minimal du milieu extérieur', 'L’angle limite d’incidence', 'L’angle de réfraction du rayon'] }, manque: null, solution: { txt: 'n sin i', val: p.n1 * Math.sin(p.i * RAD), u: '' } };
    }),
  },
];
