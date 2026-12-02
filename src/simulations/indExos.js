// Exercices ANA, VAL et S'APP de la simulation 335 « Mesurer un indice : réfraction, angle limite et incertitude » (terminale STL, SPCL, Ondes, séquence 7). Préfixe : ind-.
// Capacités visées (jamais affichées) : mesurer un indice de réfraction (réfraction, angle limite) ; évaluer une incertitude de type B et la propager ; comparer deux résultats de mesure (score z) ; distinguer erreurs aléatoires et systématiques.
import * as M from './indModele.js';
const DOM = 'Mesure d’un indice de réfraction et incertitude';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const IND_ANA = [
  { id: 'ind-ana-incidence', schema: { type: 'indSchema', type2: 'montage' }, domaine: DOM, titre: 'Quelle incidence choisir ?',
    enonce: 'On mesure l’indice d’un milieu transparent par réfraction, avec un rapporteur gradué au degré : n = sin i / sin r. On compare deux séries de mesures, l’une avec une incidence faible, l’autre avec une incidence plus grande, avec la même incertitude de lecture sur chaque angle.', q: 'Pour quelle série l’incertitude relative sur n est-elle la plus petite ?', options: [
      F('pour l’incidence faible, car les angles lus près de la normale sont plus précis', 'Le rapporteur a la même graduation partout : l’incertitude sur chaque angle ne dépend pas de sa valeur.'),
      F('elle est la même, puisque l’incertitude de lecture sur l’angle est la même', 'L’incertitude sur les angles est la même, mais son effet sur n ne l’est pas : u(n)/n = √((frac(u(i)|tan i))² + (frac(u(r)|tan r))²) dépend de i et de r.'),
      V('pour l’incidence plus grande, car tan i et tan r y sont plus grandes', 'Quand les angles augmentent, tan i et tan r augmentent : les termes frac(u(i)|tan i) et frac(u(r)|tan r) de la somme quadratique diminuent.'),
      F('pour l’incidence faible, car i et r sont alors presque égaux et leurs erreurs se compensent', 'Les incertitudes de type B sur i et sur r sont indépendantes : elles se composent quadratiquement et ne se compensent pas.'),
    ] },
  { id: 'ind-ana-demi', schema: { type: 'indSchema', type2: 'lecture' }, domaine: DOM, titre: 'Un rapporteur plus fin',
    enonce: 'On lit un angle sur un rapporteur gradué au degré, en estimant la valeur à une demi-graduation près (loi rectangulaire, incertitude de type B). On remplace ce rapporteur par un autre, gradué au demi-degré, lu de la même façon.', q: 'Comment évolue l’incertitude-type de lecture sur un angle ?', options: [
      V('elle est divisée par 2, comme la demi-graduation', 'u = frac(a|√3) avec a = demi-graduation : a passe de 0,5° à 0,25°, donc u est divisée par 2.'),
      F('elle est divisée par √3, car la loi est rectangulaire', 'Le facteur √3 est déjà dans la formule u = frac(a|√3) pour les deux rapporteurs ; seul a change.'),
      F('elle ne change pas, car elle dépend surtout de l’œil de l’opérateur', 'Dans ce modèle, l’intervalle de lecture est une demi-graduation : plus la graduation est fine, plus u est petite.'),
      F('elle est divisée par 4, car on lit deux fois plus de graduations', 'Le nombre de graduations n’intervient pas : u est proportionnelle à la demi-graduation a, donc divisée par 2 seulement.'),
    ] },
  { id: 'ind-ana-systematique', schema: { type: 'indSchema', type2: 'montage' }, domaine: DOM, titre: 'Un rapporteur mal placé',
    enonce: 'Par réfraction, on calcule n = sin i / sin r (air vers le milieu). Le rapporteur est posé avec un léger décalage : tous les angles d’incidence lus sont trop grands de 2°, alors que les angles de réfraction sont lus correctement.', q: 'Quel est l’effet sur les valeurs de n calculées, quand on répète la mesure ?', options: [
      F('elles sont toutes trop petites, car l’erreur est toujours du même côté de la valeur vraie', 'Le sens est le bon (toujours du même côté), mais sin i lu est trop grand, donc n calculé est trop grand et non trop petit.'),
      F('elles sont tantôt trop grandes, tantôt trop petites, et la moyenne corrige l’erreur', 'Ce serait une erreur aléatoire. Ici l’écart est toujours dans le même sens : la moyenne ne le corrige pas.'),
      F('elles sont les mêmes que sans décalage, car un décalage d’angle se compense dans le rapport', 'Un décalage de 2° sur i seul ne se compense pas : sin i change, sin r non, donc le rapport change.'),
      V('elles sont toutes trop grandes : erreur systématique, non corrigée par la moyenne', 'sin i lu > sin i vrai à r correct : n calculé > n vrai, à chaque mesure ; la moyenne garde ce biais.'),
    ] },
  { id: 'ind-ana-z', schema: { type: 'indSchema', type2: 'ecart' }, domaine: DOM, titre: 'Des mesures plus précises',
    enonce: 'Deux méthodes donnent pour un même milieu les résultats n₁ ± u₁ et n₂ ± u₂, avec un écart |n₁ − n₂| donné. On refait les deux mesures avec un instrument deux fois plus précis : u₁ et u₂ sont divisées par 2, l’écart entre les valeurs mesurées reste le même.', q: 'Que devient le score z = |n₁ − n₂| / √(u₁² + u₂²) ?', options: [
      F('il est divisé par 2, car les mesures sont meilleures', 'Quand les incertitudes diminuent, le dénominateur diminue : z augmente.'),
      V('il est multiplié par 2 : un même écart devient plus significatif', 'Le dénominateur √(u₁² + u₂²) est divisé par 2 : z est multiplié par 2, et deux résultats compatibles peuvent cesser de l’être.'),
      F('il ne change pas, car l’écart entre les valeurs est le même', 'z compare l’écart aux incertitudes : si les incertitudes changent, z change.'),
      F('il est multiplié par 4, car les incertitudes interviennent au carré', 'Les carrés sont sous la racine : √(u₁² + u₂²) est divisé par 2 et non par 4, donc z est multiplié par 2.'),
    ] },
];

export const IND_VAL = [
  P({ id: 'ind-val-inverse', schema: { type: 'indSchema', type2: 'montage' }, domaine: DOM, niveau: 2, titre: 'Un indice inférieur à 1', plausible: false,
    enonce: 'Un élève mesure l’indice d’un milieu transparent par réfraction, la lumière allant de l’air vers le milieu. Il lit i = 60° et r = 40° sur le rapporteur, puis calcule n = sin r / sin i = 0,74 et conclut : « l’indice du milieu est n = 0,74 ».',
    reperes: [['Lumière', 'air → milieu'], ['Angle d’incidence', '60°'], ['Angle de réfraction', '40°'], ['Résultat annoncé', 'n = 0,74']],
    ver: 'Dans un milieu transparent, l’indice est supérieur à 1 (celui de l’air) : un résultat de 0,74 est impossible. L’élève a inversé le rapport : n = frac(sin i|sin r) = frac(sin 60°|sin 40°) ≈ 1,35, le sinus de l’angle dans l’air étant au numérateur.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a lu les angles à partir de la surface au lieu de la normale', 'Avec les angles lus depuis la surface, on obtiendrait un autre résultat, mais ce n’est pas ce que montre l’énoncé : l’indice trouvé est inférieur à 1, signe d’un rapport inversé.'),
      V('il a inversé le rapport des sinus : n = sin i / sin r', 'Le sinus de l’angle dans l’air (i) est au numérateur : n = frac(sin i|sin r) > 1 quand r < i.'),
      F('il a oublié de convertir les angles en radians avant de calculer les sinus', 'Avec une calculatrice en radians, les sinus de 60 et de 40 seraient bien différents (l’un est négatif) : le résultat ne serait pas 0,74.'),
    ] }),
  P({ id: 'ind-val-incertitude', schema: { type: 'indSchema', type2: 'lecture' }, domaine: DOM, niveau: 2, titre: 'Une incertitude trop petite', plausible: false,
    enonce: 'Un élève mesure l’indice d’un milieu par réfraction, avec i = 50° et r = 31° lus sur un rapporteur gradué au degré. Il calcule n = 1,49 et annonce le résultat n = 1,49 ± 0,0003 « car la calculatrice affiche beaucoup de chiffres ».',
    reperes: [['Rapporteur', 'gradué au degré'], ['Angle d’incidence', '50°'], ['Angle de réfraction', '31°'], ['Résultat annoncé', 'n = 1,49 ± 0,0003']],
    ver: 'Les angles sont lus au degré : u(i) = u(r) ≈ 0,29° ≈ 0,005 rad. La propagation donne u(n) de l’ordre de 0,014 (environ 1 % de n). Une incertitude de 0,0003 est environ cinquante fois trop petite : le nombre de chiffres de la calculatrice ne dit rien sur la précision de la mesure.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû annoncer une incertitude plus grande que n lui-même', 'Une incertitude plus grande que n n’aurait aucun sens : l’incertitude est ici de l’ordre de 1 % de n.'),
      F('il aurait dû donner une incertitude nulle, puisque la mesure a été faite une seule fois', 'Une mesure unique a quand même une incertitude (lecture, appareil) : elle n’est jamais nulle.'),
      V('il a tiré l’incertitude des chiffres de la calculatrice, pas de la lecture', 'L’incertitude vient de la lecture au degré des angles et se propage jusqu’à n : environ 0,014, bien supérieure à 0,0003.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const NS = [1.36, 1.41, 1.44, 1.49, 1.53, 1.57, 1.61];
export const IND_SAPP = [
  {
    id: 'ind-sapp-refraction', schema: () => ({ type: 'indSchema', type2: 'montage' }), domaine: DOM, titre: 'Indice par réfraction et incertitude', noms: ['Indice du milieu', 'Incertitude-type sur l’indice'],
    gen: () => { const nv = tire(NS), i = tire([40, 45, 50, 55, 60, 65]), m = M.mesureRefraction(nv, i); return { i, r: m.rLu, n: m.n, u: m.u, P: tire([2, 5]), L: tire([6, 8, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        i: tok(`${p.i}°`, 'Angle d’incidence lu (dans l’air)', p.i, '°'), r: tok(`${p.r}°`, 'Angle de réfraction lu (dans le milieu)', p.r, '°'),
        g: tok('1°', 'Graduation du rapporteur', 1, '°'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), L: tok(`${p.L} cm`, 'Diamètre de l’hémicylindre', p.L, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['n = frac(sin i|sin r)'], texte: ['Un faisceau laser de puissance ', T('P'), ' arrive de l’air sur la face plane d’un hémicylindre transparent de diamètre ', T('L'), ', posé sur un rapporteur gradué en ', T('g'), '. Il fait l’angle ', T('i'), ' avec la normale dans l’air et l’angle ', T('r'), ' dans le milieu. Quel est l’indice du milieu ?'], utiles: ['i', 'r'],
          raisons: { P: 'La puissance du laser n’intervient pas dans la loi de Snell-Descartes.', L: 'Le diamètre de l’hémicylindre n’intervient pas : le rayon sort sans déviation par la face courbe.', g: 'La graduation sert à l’incertitude, pas à la valeur de l’indice.' }, cherche: { bonne: 'L’indice du milieu', faux: ['L’angle limite du milieu', 'L’incertitude sur l’angle d’incidence', 'L’angle de réflexion'] }, manque: null, solution: { txt: 'frac(sin i|sin r)', val: p.n, u: '' } }
        : { tokens, derivees: ['u(angle) = frac(a|√3) avec a = demi-graduation', 'frac(u(n)|n) = √((frac(u(i)|tan i))² + (frac(u(r)|tan r))²)', 'u(n) = n × frac(u(n)|n)'], texte: ['Un faisceau laser de puissance ', T('P'), ' arrive de l’air sur la face plane d’un hémicylindre transparent de diamètre ', T('L'), ', posé sur un rapporteur gradué en ', T('g'), '. Il fait l’angle ', T('i'), ' avec la normale dans l’air et l’angle ', T('r'), ' dans le milieu. Chaque angle est lu à une demi-graduation près. Quelle est l’incertitude-type sur l’indice ?'], utiles: ['i', 'r', 'g'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’incertitude de lecture des angles.', L: 'Le diamètre de l’hémicylindre n’intervient pas dans l’incertitude de l’indice.' }, cherche: { bonne: 'L’incertitude-type sur l’indice', faux: ['L’incertitude-type sur l’angle', 'L’indice du milieu', 'L’incertitude relative sur l’indice, en pourcentage'] }, manque: null, solution: { txt: 'n × √((frac(u(i)|tan i))² + (frac(u(r)|tan r))²)', val: p.u, u: '' } };
    }),
  },
  {
    id: 'ind-sapp-limite', schema: () => ({ type: 'indSchema', type2: 'limite' }), domaine: DOM, titre: 'Indice par l’angle limite et incertitude', noms: ['Indice du milieu', 'Incertitude-type sur l’indice'],
    gen: () => { const nv = tire(NS), m = M.mesureLimite(nv); return { il: m.ilLu, n: m.n, u: m.u, P: tire([2, 5]), L: tire([6, 8, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        il: tok(`${p.il}°`, 'Angle limite lu au rapporteur', p.il, '°'),
        g: tok('1°', 'Graduation du rapporteur', 1, '°'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), L: tok(`${p.L} cm`, 'Diamètre de l’hémicylindre', p.L, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['n = frac(1|sin i lim)'], texte: ['Un faisceau laser de puissance ', T('P'), ' arrive de l’intérieur d’un hémicylindre transparent de diamètre ', T('L'), ' sur le centre de sa face plane, avec de l’air de l’autre côté. Le rapporteur est gradué en ', T('g'), '. On augmente l’incidence jusqu’à ce que le rayon réfracté disparaisse : l’angle limite lu est ', T('il'), '. Quel est l’indice du milieu ?'], utiles: ['il'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’angle limite.', L: 'Le diamètre de l’hémicylindre n’intervient pas : le rayon arrive radialement sur la face courbe.', g: 'La graduation sert à l’incertitude, pas à la valeur de l’indice.' }, cherche: { bonne: 'L’indice du milieu', faux: ['L’angle de réfraction dans l’air', 'L’incertitude sur l’angle limite', 'L’indice de l’air'] }, manque: null, solution: { txt: 'frac(1|sin i lim)', val: p.n, u: '' } }
        : { tokens, derivees: ['u(angle) = frac(a|√3) avec a = demi-graduation', 'frac(u(n)|n) = frac(u(i lim)|tan i lim)', 'u(n) = n × frac(u(n)|n)'], texte: ['Un faisceau laser de puissance ', T('P'), ' arrive de l’intérieur d’un hémicylindre transparent de diamètre ', T('L'), ' sur le centre de sa face plane, avec de l’air de l’autre côté. Le rapporteur est gradué en ', T('g'), '. L’angle limite lu est ', T('il'), ', à une demi-graduation près. Quelle est l’incertitude-type sur l’indice ?'], utiles: ['il', 'g'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’incertitude de lecture.', L: 'Le diamètre de l’hémicylindre n’intervient pas dans l’incertitude de l’indice.' }, cherche: { bonne: 'L’incertitude-type sur l’indice', faux: ['L’incertitude-type sur l’angle limite', 'L’indice du milieu', 'L’incertitude relative sur l’indice, en pourcentage'] }, manque: null, solution: { txt: 'n × frac(u(i lim)|tan i lim)', val: p.u, u: '' } };
    }),
  },
];
