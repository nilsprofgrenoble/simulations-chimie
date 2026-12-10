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
    enonce: 'On mesure l’indice d’un milieu transparent par réfraction, avec un rapporteur gradué au degré : n = frac(sin i|sin r). On compare deux séries de mesures, l’une avec une incidence faible, l’autre avec une incidence plus grande, avec la même incertitude de lecture sur chaque angle (type B, indépendante pour i et pour r).', q: 'Pour quelle série l’incertitude relative sur n est-elle la plus petite ?', options: [
      F('pour l’incidence faible, car les angles lus près de la normale sont plus précis', 'Erreur : croire que la lecture est plus précise près de la normale. La graduation est la même partout.'),
      F('elle est la même, puisque l’incertitude de lecture sur l’angle est la même', 'Erreur : oublier que l’effet d’une même erreur sur un angle dépend de la fonction sinus, plus ou moins raide selon l’angle.'),
      V('pour l’incidence plus grande', 'Quand les angles augmentent, tan i et tan r augmentent : les termes frac(u(i)|tan i) et frac(u(r)|tan r) de la somme quadratique diminuent.'),
      F('pour l’incidence faible, car i et r sont alors presque égaux et leurs erreurs se compensent', 'Erreur : croire que les erreurs se compensent. Elles sont indépendantes : elles se composent quadratiquement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une même erreur d’angle change moins le sinus, en valeur relative, quand l’angle est grand', 'u(n)/n est de l’ordre de √((frac(u(i)|tan i))² + (frac(u(r)|tan r))²).'),
      F('le rapporteur est plus précis pour les grands angles, car ses graduations y sont plus fines', 'Erreur : la précision de lecture est la même sur toute la graduation.'),
      F('les erreurs sur i et sur r s’annulent dans le rapport des sinus, quel que soit l’angle', 'Erreur : elles ne s’annulent pas ; leurs effets s’ajoutent quadratiquement.'),
    ] } },
  { id: 'ind-ana-demi', schema: { type: 'indSchema', type2: 'lecture' }, domaine: DOM, titre: 'Un rapporteur plus fin',
    enonce: 'On lit un angle sur un rapporteur gradué au degré, en estimant la valeur à une demi-graduation près (loi rectangulaire, incertitude de type B). On remplace ce rapporteur par un autre, gradué au demi-degré, lu de la même façon.', q: 'Comment évolue l’incertitude-type de lecture sur un angle ?', options: [
      V('elle est divisée par 2', 'u = frac(a|√3) avec a = demi-graduation : a passe de 0,5° à 0,25°, donc u est divisée par 2.'),
      F('elle est divisée par √3', 'Erreur : le facteur √3 vient de la loi rectangulaire ; il intervient dans les deux cas.'),
      F('elle ne change pas', 'Erreur : croire que l’incertitude dépend de l’opérateur et non de l’instrument.'),
      F('elle est divisée par 4', 'Erreur : croire que u dépend du nombre de graduations. Elle dépend de la demi-graduation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('u est proportionnelle à la demi-graduation a : u = frac(a|√3), et a est divisée par 2', 'La loi rectangulaire fixe seulement le facteur √3.'),
      F('u est proportionnelle au carré de la graduation, donc elle est divisée par 4', 'Erreur : mettre un carré qui n’existe pas dans ce modèle.'),
      F('plus il y a de graduations, plus l’opérateur se trompe en lisant l’angle', 'Erreur : une graduation plus fine réduit l’incertitude de lecture.'),
    ] } },
  { id: 'ind-ana-systematique', schema: { type: 'indSchema', type2: 'montage' }, domaine: DOM, titre: 'Un rapporteur mal placé',
    enonce: 'Par réfraction, on calcule n = frac(sin i|sin r) (air vers le milieu). Le rapporteur est posé avec un léger décalage : tous les angles d’incidence lus sont plus grands de 2° que les vrais, alors que les angles de réfraction sont lus correctement.', q: 'Quel est l’effet sur les valeurs de n calculées, quand on répète la mesure ?', options: [
      F('elles sont toutes trop petites', 'Erreur : se tromper de sens. Un angle d’incidence lu trop grand donne-t-il un sinus trop grand ou trop petit ?'),
      F('elles sont tantôt trop grandes, tantôt trop petites, et la moyenne corrige l’erreur', 'Erreur : prendre une erreur systématique pour une erreur aléatoire.'),
      F('elles sont les mêmes que sans décalage', 'Erreur : croire qu’un décalage d’angle se compense dans le rapport, alors qu’il ne touche que sin i.'),
      V('elles sont toutes trop grandes, et la moyenne ne corrige pas l’erreur', 'sin i lu > sin i vrai à r correct : n calculé > n vrai à chaque mesure ; la moyenne garde ce biais.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’erreur est toujours dans le même sens : erreur systématique, qu’une moyenne ne réduit pas', 'Répéter la mesure réduit l’incertitude aléatoire, pas le biais.'),
      F('l’erreur varie au hasard d’une mesure à l’autre, donc elle se moyenne sur la série', 'Erreur : une erreur aléatoire se moyenne, pas une erreur toujours dans le même sens.'),
      F('une erreur sur un seul des deux angles n’a pas d’effet sur le rapport des sinus', 'Erreur : n dépend de sin i et de sin r ; toute erreur sur l’un se retrouve dans n.'),
    ] } },
  { id: 'ind-ana-z', schema: { type: 'indSchema', type2: 'ecart' }, domaine: DOM, titre: 'Des mesures plus précises',
    enonce: 'Deux méthodes indépendantes donnent pour un même milieu les résultats n₁ ± u₁ et n₂ ± u₂, avec un écart |n₁ − n₂| donné. On refait les deux mesures avec un instrument deux fois plus précis : u₁ et u₂ sont divisées par 2, l’écart entre les valeurs mesurées reste le même.', q: 'Que devient le score z = frac(|n₁ − n₂||√(u₁² + u₂²)) ?', options: [
      F('il est divisé par 2 environ', 'Erreur : croire que de meilleures mesures font baisser z. Que devient le dénominateur ?'),
      V('il est multiplié par 2', 'Le dénominateur √(u₁² + u₂²) est divisé par 2 : un même écart devient plus significatif, et deux résultats compatibles peuvent cesser de l’être.'),
      F('il ne change pas', 'Erreur : oublier que z compare l’écart aux incertitudes, qui ont changé.'),
      F('il est multiplié par 4', 'Erreur : compter les carrés comme un facteur 4 en dehors du radical.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le numérateur est inchangé et le dénominateur est divisé par 2', 'Le facteur 2 sort du radical : chaque incertitude est divisée par 2, donc leur combinaison quadratique aussi.'),
      F('le numérateur et le dénominateur sont tous deux divisés par 2', 'Erreur : l’écart entre les valeurs mesurées reste le même.'),
      F('z ne mesure que l’écart entre les valeurs, pas les incertitudes', 'Erreur : z est le rapport de l’écart aux incertitudes combinées.'),
    ] } },
];

export const IND_VAL = [
  P({ id: 'ind-val-inverse', schema: { type: 'indSchema', type2: 'montage' }, domaine: DOM, niveau: 2, titre: 'Un indice inférieur à 1', plausible: false,
    enonce: 'Un élève mesure l’indice d’un milieu transparent par réfraction, la lumière allant de l’air vers le milieu. Il lit i = 60° et r = 40° sur le rapporteur, puis calcule n = frac(sin r|sin i) = 0,74 et conclut : « l’indice du milieu est n = 0,74 ».',
    reperes: [['Indice de l’eau', '1,33'], ['Indice du verre', '≈ 1,5'], ['Indice de l’air', '1,00']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’indice d’un milieu transparent usuel ?', aide: 'Comparez avec les indices de l’air, de l’eau et du verre.', conclusion: 'Le résultat annoncé (0,74) est inférieur à l’indice de l’air : il n’est pas plausible.', options: [
      V('entre 1,3 et 1,6, donc supérieur à celui de l’air', 'La lumière est plus lente dans un milieu transparent que dans le vide : n > 1.'),
      F('autour de 0,7, soit nettement inférieur à celui de l’air', 'Erreur : n < 1 signifierait une lumière plus rapide que dans le vide.'),
      F('autour de 10, bien supérieur à celui du verre et de l’eau', 'Les indices des milieux transparents usuels ne dépassent guère 2,5.'),
    ] },
    ver: 'Dans un milieu transparent, l’indice est supérieur à 1 (celui de l’air) : un résultat de 0,74 est impossible. L’élève a inversé le rapport : n = frac(sin i|sin r) = frac(sin 60°|sin 40°) ≈ 1,35, le sinus de l’angle dans l’air étant au numérateur.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a lu les angles à partir de la surface au lieu de la normale', 'Avec des angles lus depuis la surface, on obtiendrait un autre résultat ; ici l’indice inférieur à 1 est le signe d’un rapport inversé.'),
      V('il a inversé le rapport des sinus', 'Le sinus de l’angle dans l’air (i) est au numérateur : n = frac(sin i|sin r).'),
      F('il a oublié de convertir les angles en radians avant de calculer les sinus', 'Avec une calculatrice en radians, les sinus de 60 et de 40 seraient bien différents : le résultat ne serait pas 0,74.'),
    ] }),
  P({ id: 'ind-val-incertitude', schema: { type: 'indSchema', type2: 'lecture' }, domaine: DOM, niveau: 2, titre: 'Une incertitude liée à la lecture au degré', plausible: true,
    enonce: 'Un élève mesure l’indice d’un milieu par réfraction, avec i = 50° et r = 31° lus sur un rapporteur gradué au degré, à une demi-graduation près. Il calcule n = 1,49 et annonce n = 1,49 ± 0,014.',
    reperes: [['Rapporteur gradué au degré', 'précision de lecture de l’ordre du demi-degré'], ['Indices usuels', 'donnés à 2 ou 3 décimales']],
    estimation: { q: 'Quel ordre de grandeur d’incertitude relative attend-on sur n avec ce rapporteur ?', aide: 'Un demi-degré, c’est environ 0,009 rad, à comparer à la tangente de chaque angle (environ 1,2 et 0,6).', conclusion: 'L’incertitude annoncée (environ 1 % de n) correspond à l’ordre de grandeur attendu : elle est plausible.', options: [
      V('de l’ordre de 1 %, soit ±0,01 à ±0,02', 'Une demi-graduation de 0,5°, divisée par tan i et tan r, donne quelques millièmes pour chaque angle.'),
      F('de l’ordre de 0,02 %, soit ±0,0003 environ', 'Erreur : prendre pour incertitude le nombre de chiffres de la calculatrice.'),
      F('de l’ordre de 10 %, soit ±0,15 environ', 'Ce serait dix fois plus que ce que donne une lecture à un demi-degré près.'),
    ] },
    ver: 'Hypothèses : incertitudes de lecture de type B (loi rectangulaire, demi-graduation 0,5°), indépendantes pour i et pour r. u(i) = u(r) ≈ 0,29° ≈ 0,0050 rad ; frac(u(n)|n) ≈ √((frac(0,0050|tan 50°))² + (frac(0,0050|tan 31°))²) ≈ 0,0094, donc u(n) ≈ 0,014. Le résultat annoncé est plausible.',
    q2: 'Quel raisonnement justifie cette incertitude ?',
    options: [
      V('l’incertitude de lecture des angles (type B) se propage jusqu’à n', 'Elle est de l’ordre de 1 %, comme annoncé.'),
      F('l’incertitude est donnée par le nombre de chiffres affichés par la calculatrice', 'Erreur : les chiffres affichés ne mesurent pas la précision de la mesure.'),
      F('une mesure unique n’a pas d’incertitude', 'Erreur : toute mesure, même unique, est entachée d’une incertitude de lecture.'),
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
    id: 'ind-sapp-refraction', masquees: [0, 1], schema: () => ({ type: 'indSchema', type2: 'montage' }), domaine: DOM, titre: 'Indice par réfraction et incertitude', noms: ['Indice du milieu', 'Incertitude-type sur l’indice'],
    gen: () => { const nv = tire(NS), i = tire([40, 45, 50, 55, 60, 65]), m = M.mesureRefraction(nv, i); return { i, r: m.rLu, n: m.n, u: m.u, P: tire([2, 5]), L: tire([6, 8, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        i: tok(`${p.i}°`, 'Angle d’incidence lu (dans l’air)', p.i, '°'), r: tok(`${p.r}°`, 'Angle de réfraction lu (dans le milieu)', p.r, '°'),
        g: tok('1°', 'Graduation du rapporteur', 1, '°'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), L: tok(`${p.L} cm`, 'Diamètre de l’hémicylindre', p.L, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['n = frac(sin i|sin r)'], texte: ['Un laser de puissance ', T('P'), ' éclaire la face plane d’un hémicylindre de diamètre ', T('L'), ', posé sur un rapporteur gradué en ', T('g'), ' : angle ', T('i'), ' dans l’air, angle ', T('r'), ' dans le milieu. Quel est l’indice du milieu ?'], utiles: ['i', 'r'],
          raisons: { P: 'La puissance du laser n’intervient pas dans la loi de Snell-Descartes.', L: 'Le diamètre de l’hémicylindre n’intervient pas : le rayon sort sans déviation par la face courbe.', g: 'La graduation sert à l’incertitude, pas à la valeur de l’indice.' }, cherche: { bonne: 'L’indice du milieu', faux: ['L’angle limite du milieu', 'L’incertitude sur l’angle d’incidence', 'L’angle de réflexion'] }, manque: null, solution: { txt: 'frac(sin i|sin r)', val: p.n, u: '' } }
        : { tokens, derivees: ['u(angle) = frac(a|√3) avec a = demi-graduation', 'frac(u(n)|n) = √((frac(u(i)|tan i))² + (frac(u(r)|tan r))²)', 'u(n) = n × frac(u(n)|n)'], texte: ['Un laser de puissance ', T('P'), ' éclaire la face plane d’un hémicylindre de diamètre ', T('L'), ', posé sur un rapporteur gradué en ', T('g'), ' : angle ', T('i'), ' dans l’air, angle ', T('r'), ' dans le milieu. Chaque angle est lu à une demi-graduation près. Quelle est l’incertitude-type sur l’indice ?'], utiles: ['i', 'r', 'g'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’incertitude de lecture des angles.', L: 'Le diamètre de l’hémicylindre n’intervient pas dans l’incertitude de l’indice.' }, cherche: { bonne: 'L’incertitude-type sur l’indice', faux: ['L’incertitude-type sur l’angle', 'L’indice du milieu', 'L’incertitude relative sur l’indice, en pourcentage'] }, manque: null, solution: { txt: 'n × √((frac(u(i)|tan i))² + (frac(u(r)|tan r))²)', val: p.u, u: '' } };
    }),
  },
  {
    id: 'ind-sapp-limite', masquees: [0, 1], schema: () => ({ type: 'indSchema', type2: 'limite' }), domaine: DOM, titre: 'Indice par l’angle limite et incertitude', noms: ['Indice du milieu', 'Incertitude-type sur l’indice'],
    gen: () => { const nv = tire(NS), m = M.mesureLimite(nv); return { il: m.ilLu, n: m.n, u: m.u, P: tire([2, 5]), L: tire([6, 8, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        il: tok(`${p.il}°`, 'Angle limite lu au rapporteur', p.il, '°'),
        g: tok('1°', 'Graduation du rapporteur', 1, '°'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), L: tok(`${p.L} cm`, 'Diamètre de l’hémicylindre', p.L, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['n = frac(1|sin i lim)'], texte: ['Un laser de puissance ', T('P'), ' arrive de l’intérieur d’un hémicylindre de diamètre ', T('L'), ' sur sa face plane (air de l’autre côté) ; rapporteur gradué en ', T('g'), '. On augmente l’incidence jusqu’à ce que le rayon réfracté disparaisse : l’angle limite lu est ', T('il'), '. Quel est l’indice du milieu ?'], utiles: ['il'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’angle limite.', L: 'Le diamètre de l’hémicylindre n’intervient pas : le rayon arrive radialement sur la face courbe.', g: 'La graduation sert à l’incertitude, pas à la valeur de l’indice.' }, cherche: { bonne: 'L’indice du milieu', faux: ['L’angle de réfraction dans l’air', 'L’incertitude sur l’angle limite', 'L’indice de l’air'] }, manque: null, solution: { txt: 'frac(1|sin i lim)', val: p.n, u: '' } }
        : { tokens, derivees: ['u(angle) = frac(a|√3) avec a = demi-graduation', 'frac(u(n)|n) = frac(u(i lim)|tan i lim)', 'u(n) = n × frac(u(n)|n)'], texte: ['Un laser de puissance ', T('P'), ' arrive de l’intérieur d’un hémicylindre de diamètre ', T('L'), ' sur sa face plane (air de l’autre côté) ; rapporteur gradué en ', T('g'), '. L’angle limite lu est ', T('il'), ', à une demi-graduation près. Quelle est l’incertitude-type sur l’indice ?'], utiles: ['il', 'g'],
          raisons: { P: 'La puissance du laser n’intervient pas dans l’incertitude de lecture.', L: 'Le diamètre de l’hémicylindre n’intervient pas dans l’incertitude de l’indice.' }, cherche: { bonne: 'L’incertitude-type sur l’indice', faux: ['L’incertitude-type sur l’angle limite', 'L’indice du milieu', 'L’incertitude relative sur l’indice, en pourcentage'] }, manque: null, solution: { txt: 'n × frac(u(i lim)|tan i lim)', val: p.u, u: '' } };
    }),
  },
];
