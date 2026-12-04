// Exercices ANA, VAL et S'APP de la simulation 336 « Réfractométrie : indice et concentration » (terminale STL, SPCL, Ondes, séquence 7). Préfixe : rfc-.
// Capacités visées (jamais affichées) : mesurer un indice de réfraction avec un réfractomètre ; étalonner (droite n = a·c + b) et déterminer une concentration ; évaluer une incertitude de type B et la propager à la concentration ; comparer à une valeur de référence (score z).
import * as M from './rfcModele.js';
const DOM = 'Réfractométrie et concentration';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RFC_ANA = [
  { id: 'rfc-ana-doublement', schema: { type: 'rfcSchema', type2: 'droite' }, domaine: DOM, titre: 'Deux fois plus de soluté',
    enonce: 'La courbe d’étalonnage d’un réfractomètre est une droite n = a·c + b, avec a > 0 et b l’indice du solvant pur. On passe d’une solution de concentration c à une solution de concentration 2c, dans le même solvant.', q: 'Que devient l’indice n lu ?', options: [
      F('il double, car n est proportionnel à c', 'Erreur : prendre n proportionnel à c. La droite passe-t-elle par l’origine ?'),
      V('il augmente de a·c : c’est la variation d’indice qui double', 'n(2c) − n(c) = a·c : l’écart à l’indice du solvant double, mais n lui-même ne double pas.'),
      F('il ne change presque pas', 'Erreur : croire que n reste voisin de celui du solvant. Tant que a n’est pas nul, n varie avec c, ce qui permet de doser.'),
      F('il diminue', 'Erreur : se tromper de sens. Une solution plus concentrée est-elle plus ou moins réfringente que le solvant ?'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('n = a·c + b : seule la partie a·c double, b reste le même', 'b est l’indice du solvant pur, indépendant de c.'),
      F('n est proportionnel à la concentration, donc double avec elle', 'Erreur : la droite d’étalonnage a une ordonnée à l’origine b non nulle.'),
      F('l’indice dépend du solvant mais pas du soluté', 'Erreur : le soluté fait varier l’indice (pente a), c’est le principe du dosage.'),
    ] } },
  { id: 'rfc-ana-graduation', schema: { type: 'rfcSchema', type2: 'serie' }, domaine: DOM, titre: 'Une échelle plus fine',
    enonce: 'On dose une solution avec un réfractomètre dont l’échelle est lue à une demi-graduation près (type B, loi rectangulaire). On remplace l’appareil par un autre, de même pente d’étalonnage, dont la graduation est deux fois plus fine.', q: 'Comment évolue l’incertitude-type u(c) sur la concentration ?', options: [
      F('elle ne change pas', 'Erreur : croire que seule la pente intervient. u(c) = frac(u(n)|a) dépend aussi de u(n).'),
      F('elle est multipliée par 2', 'Erreur : croire que plus de graduations ajoute de l’incertitude. Que devient la demi-graduation ?'),
      V('elle est divisée par 2', 'u(n) = frac(demi-graduation|√3) est divisée par 2, et u(c) = frac(u(n)|a) aussi, a étant inchangée.'),
      F('elle est divisée par √3', 'Erreur : le facteur √3 vient de la loi rectangulaire ; il est présent dans les deux cas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('u(c) = frac(u(n)|a) et u(n) est proportionnelle à la demi-graduation', 'Demi-graduation divisée par 2, pente inchangée : u(c) divisée par 2.'),
      F('la loi rectangulaire fixe la valeur de u(c), quelle que soit la graduation', 'Erreur : la loi rectangulaire donne seulement le facteur √3.'),
      F('une pente identique impose une incertitude identique', 'Erreur : la pente transforme u(n) en u(c) mais ne fixe pas u(n).'),
    ] } },
  { id: 'rfc-ana-extrapolation', schema: { type: 'rfcSchema', type2: 'droite' }, domaine: DOM, titre: 'Hors de la gamme d’étalonnage',
    enonce: 'On a étalonné un réfractomètre avec des solutions étalons dont les concentrations vont de c₁ à c₂ ; les points s’alignent sur une droite. Un échantillon donne un indice n plus élevé que celui de la solution étalon la plus concentrée.', q: 'Peut-on déduire sa concentration en prolongeant la droite ?', options: [
      F('oui : une droite se prolonge sans limite, le calcul est toujours valable', 'Erreur : confondre un modèle linéaire validé sur une gamme et une droite mathématique. Où a-t-on vérifié l’alignement ?'),
      F('oui, mais en doublant l’incertitude pour tenir compte du prolongement', 'Erreur : croire qu’un facteur arbitraire sur u(c) suffit. On ignore même si la relation reste linéaire.'),
      F('non, car un indice supérieur à celui du solvant est impossible', 'Erreur : une solution est plus réfringente que le solvant pur ; ce n’est pas le problème ici.'),
      V('non : la droite n’est validée que dans la gamme étalonnée', 'Au-delà de c₂, la linéarité n’est pas vérifiée ; il faut diluer l’échantillon ou ajouter un étalon plus concentré.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la linéarité n’est vérifiée que pour les concentrations des étalons', 'Hors de cette gamme, la relation n’est plus garantie.'),
      F('la droite d’étalonnage devient fausse dès qu’on la prolonge d’un point', 'Erreur : elle peut rester valable, mais on ne peut pas le garantir sans l’avoir vérifié.'),
      F('l’incertitude devient infinie hors de la gamme', 'Erreur : ce n’est pas une incertitude infinie ; c’est la validité du modèle qui n’est plus établie.'),
    ] } },
  { id: 'rfc-ana-temperature', schema: { type: 'rfcSchema', type2: 'abbe' }, domaine: DOM, titre: 'Un prisme plus chaud',
    enonce: 'L’indice d’une solution aqueuse diminue légèrement quand la température augmente. On étalonne un réfractomètre à 20 °C, puis on dose un échantillon avec un prisme qui s’est réchauffé à 25 °C, sans le savoir.', q: 'Quel est l’effet sur la concentration déduite de la droite d’étalonnage ?', options: [
      V('elle est sous-estimée à chaque mesure : erreur systématique', 'n lu est trop petit : la droite d’étalonnage donne une concentration trop faible, toujours dans le même sens.'),
      F('elle est surestimée, car la solution est plus chaude', 'Erreur : se tromper de sens. Comment l’indice varie-t-il quand la température augmente ?'),
      F('elle est tantôt surestimée, tantôt sous-estimée, et la moyenne corrige l’erreur', 'Erreur : prendre une erreur systématique pour une erreur aléatoire.'),
      F('elle est exacte, car l’étalonnage compense toute variation de température', 'Erreur : l’étalonnage n’a été fait qu’à 20 °C ; il ne corrige pas un écart de température ultérieur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’indice diminue quand T augmente : n lu est trop petit, toujours du même côté', 'Une erreur dans le même sens n’est pas corrigée par la moyenne.'),
      F('l’indice augmente avec la température, donc n lu est trop grand', 'Erreur : inverser le sens de variation de l’indice avec la température.'),
      F('la température ne change que l’incertitude, pas la valeur', 'Erreur : elle décale la valeur lue, ce qui est un biais, pas seulement une dispersion.'),
    ] } },
];

export const RFC_VAL = [
  P({ id: 'rfc-val-oubli-b', schema: { type: 'rfcSchema', type2: 'droite' }, domaine: DOM, niveau: 2, titre: 'Une concentration impossible', plausible: false,
    enonce: 'La droite d’étalonnage d’un réfractomètre pour des solutions de chlorure de sodium est n = a·c + b, avec a = 1,45×10⁻⁴ L/g et b = 1,3330. Un élève lit n = 1,3402 pour un échantillon, divise cet indice par la pente et annonce « c = 9 200 g/L ».',
    reperes: [['Solubilité du chlorure de sodium dans l’eau', '≈ 360 g/L'], ['Eau de mer', '≈ 35 g/L de sels']],
    estimation: { q: 'Quel ordre de grandeur de concentration attend-on pour cet échantillon ?', aide: 'L’indice lu dépasse de peu celui de l’eau pure : chaque gramme par litre ajoute environ 1,5×10⁻⁴ à l’indice.', conclusion: 'Le résultat annoncé (9 200 g/L) est environ 200 fois supérieur à l’ordre de grandeur attendu (quelques dizaines de g/L) : il n’est pas plausible.', options: [
      V('de l’ordre de 50 g/L', 'L’écart d’indice (0,0072) divisé par la pente donne environ 50 g/L, comparable à l’eau de mer.'),
      F('de l’ordre de 9 000 g/L', 'Aucune solution de sel ne contient autant de soluté : la solubilité du sel est d’environ 360 g/L.'),
      F('de l’ordre de 0,05 g/L', 'Ce serait mille fois trop petit : l’écart d’indice mesuré correspond à plusieurs dizaines de g/L.'),
    ] },
    ver: 'Une solution aqueuse ne peut pas contenir 9 200 g de sel par litre : le résultat est absurde. L’élève a oublié de retrancher l’indice du solvant : c = frac(n − b|a) = frac(1,3402 − 1,3330|1,45×10⁻⁴) ≈ 50 g/L.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a utilisé la pente en g/L au lieu de L/g', 'Une pente mal exprimée donnerait un autre ordre de grandeur ; ici le calcul correspond à un indice divisé par a sans retrait de b.'),
      V('il a oublié de retrancher b avant de diviser par a', 'La droite ne passe pas par l’origine : n − b est la variation d’indice due au soluté.'),
      F('il aurait dû multiplier n par la pente au lieu de le diviser', 'Multiplier n par a donnerait environ 2×10⁻⁴, sans rapport avec une concentration.'),
    ] }),
  P({ id: 'rfc-val-incertitude', schema: { type: 'rfcSchema', type2: 'serie' }, domaine: DOM, niveau: 2, titre: 'Une incertitude microscopique', plausible: false,
    enonce: 'Un réfractomètre de graduation 0,0005 est lu à une demi-graduation près, soit u(n) ≈ 1,4×10⁻⁴ (loi rectangulaire). La pente d’étalonnage est a = 1,45×10⁻⁴ L/g. Pour un échantillon à 50 g/L, un élève annonce « u(c) = 2,1×10⁻⁸ g/L » après avoir multiplié u(n) par la pente.',
    reperes: [['Solution de NaCl à 50 g/L', 'indice supérieur d’environ 0,007 à celui de l’eau pure'], ['Écart d’indice pour 1 g/L', '≈ 10⁻⁴']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour u(c) ?', aide: 'Une incertitude de 1,4×10⁻⁴ sur l’indice correspond à combien de g/L, sachant qu’1 g/L change l’indice d’environ 10⁻⁴ ?', conclusion: 'L’incertitude annoncée (2,1×10⁻⁸ g/L) est environ 50 millions de fois plus petite que l’ordre de grandeur attendu (1 g/L) : elle n’est pas plausible.', options: [
      V('de l’ordre de 1 g/L', 'Une erreur de 1,4×10⁻⁴ sur l’indice correspond à environ 1 g/L.'),
      F('de l’ordre de 10⁻⁸ g/L', 'Erreur : multiplier u(n) par la pente au lieu de diviser, ce qui donne une valeur absurdement petite.'),
      F('de l’ordre de 10 g/L, soit 20 % de c', 'Ce serait dix fois plus que ce que donne la lecture à une demi-graduation près.'),
    ] },
    ver: 'Une incertitude de 10⁻⁸ g/L sur 50 g/L est irréaliste pour une lecture à 0,00025 près. L’élève a multiplié au lieu de diviser : c = frac(n − b|a) donne u(c) = frac(u(n)|a) = frac(1,4×10⁻⁴|1,45×10⁻⁴) ≈ 1,0 g/L.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a multiplié u(n) par a au lieu de diviser : u(c) = frac(u(n)|a)', 'c = frac(n − b|a) : l’incertitude se propage avec le même facteur frac(1|a), d’où u(c) de l’ordre de 1 g/L.'),
      F('il aurait dû ajouter u(n) à la concentration pour obtenir l’incertitude', 'Erreur : on n’ajoute pas une incertitude à une valeur ; u(c) est un écart-type, exprimé en g/L.'),
      F('il aurait dû prendre u(n) = 0,00025 sans diviser par √3', 'Le facteur √3 est correct pour une loi rectangulaire ; l’erreur est sur le passage de u(n) à u(c).'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const C0 = [12, 18, 27, 35, 44, 53, 61, 72, 85];
const nbr = (x, d) => M.fr(x, d);
export const RFC_SAPP = [
  {
    id: 'rfc-sapp-dosage', schema: () => ({ type: 'rfcSchema', type2: 'abbe' }), domaine: DOM, titre: 'Dosage par réfractométrie et incertitude', noms: ['Concentration de l’échantillon', 'Incertitude-type sur la concentration'],
    gen: () => { const res = tire([0.001, 0.0005]), n = M.lireN(M.nSol(tire(C0)), res), c = M.concentration(n), u = M.uConc(M.uB(res)); return { res, n, c, u, T: tire([20, 22]), V: tire([2, 5, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        n: tok(nbr(p.n, 4), 'Indice lu pour l’échantillon', p.n, ''), b: tok('1,3330', 'Indice du solvant pur (ordonnée à l’origine)', 1.333, ''), a: tok('1,45 × 10⁻⁴ L/g', 'Pente de la droite d’étalonnage', 1.45e-4, 'L/g'),
        g: tok(nbr(p.res, p.res === 0.001 ? 3 : 4), 'Graduation de l’échelle', p.res, ''), T: tok(`${p.T} °C`, 'Température du prisme', p.T, '°C'), V: tok(`${p.V} gouttes`, 'Volume déposé sur le prisme', p.V, 'gouttes'),
      };
      return q === 0
        ? { tokens, derivees: ['c = frac(n − b|a)'], texte: ['La droite d’étalonnage d’un réfractomètre (solutions de chlorure de sodium) a pour ordonnée à l’origine ', T('b'), ' et pour pente ', T('a'), '. On dépose ', T('V'), ' d’échantillon sur le prisme, à ', T('T'), ' (comme l’étalonnage), et on lit l’indice ', T('n'), '. Quelle est la concentration de l’échantillon ?'], utiles: ['n', 'b', 'a'],
          raisons: { V: 'Le volume déposé n’intervient pas : la mesure porte sur une couche mince de solution.', T: 'La température est celle de l’étalonnage : elle n’intervient pas dans le calcul.' }, cherche: { bonne: 'La concentration de l’échantillon', faux: ['L’incertitude sur l’indice lu', 'L’indice du solvant pur', 'La variation d’indice due au soluté'] }, manque: null, solution: { txt: 'frac(n − b|a)', val: p.c, u: 'g/L' } }
        : { tokens, derivees: ['u(n) = frac(demi-graduation|√3)', 'u(c) = frac(u(n)|a)'], texte: ['Une droite d’étalonnage (solutions de chlorure de sodium) a pour ordonnée ', T('b'), ' et pour pente ', T('a'), '. Sur ', T('V'), ' d’échantillon à ', T('T'), ', on lit l’indice ', T('n'), ' sur une échelle graduée ', T('g'), ', à une demi-graduation près (loi rectangulaire). Quelle est l’incertitude-type sur la concentration ?'], utiles: ['g', 'a'],
          raisons: { n: 'La valeur lue de l’indice n’intervient pas dans l’incertitude de lecture.', b: 'L’ordonnée à l’origine n’intervient pas : seule la pente transforme u(n) en u(c).', V: 'Le volume déposé n’intervient pas dans l’incertitude de lecture.', T: 'La température est celle de l’étalonnage : elle n’intervient pas ici.' }, cherche: { bonne: 'L’incertitude-type sur la concentration', faux: ['L’incertitude-type sur l’indice lu', 'La concentration de l’échantillon', 'L’incertitude relative sur la concentration, en pourcentage'] }, manque: null, solution: { txt: 'frac(demi-graduation/√3|a)', val: p.u, u: 'g/L' } };
    }),
  },
  {
    id: 'rfc-sapp-etalons', schema: () => ({ type: 'rfcSchema', type2: 'droite' }), domaine: DOM, titre: 'Interpolation entre deux étalons', noms: ['Concentration de l’échantillon', 'Incertitude-type sur la concentration'],
    gen: () => {
      const c1 = tire([0, 10, 20]), c2 = tire([60, 80, 100]), res = tire([0.001, 0.0005]), n1 = Math.round(M.nSol(c1) * 1e4) / 1e4, n2 = Math.round(M.nSol(c2) * 1e4) / 1e4;
      const n = M.lireN(M.nSol(tire(C0)), res), c = c1 + (n - n1) * (c2 - c1) / (n2 - n1), u = (M.uB(res)) * (c2 - c1) / (n2 - n1);
      return { c1, c2, n1, n2, n, res, c, u, V: tire([2, 5, 10]) };
    },
    build: epure((p, q) => {
      const tokens = {
        c1: tok(`${p.c1} g/L`, 'Concentration de l’étalon 1', p.c1, 'g/L'), n1: tok(nbr(p.n1, 4), 'Indice de l’étalon 1', p.n1, ''), c2: tok(`${p.c2} g/L`, 'Concentration de l’étalon 2', p.c2, 'g/L'), n2: tok(nbr(p.n2, 4), 'Indice de l’étalon 2', p.n2, ''),
        n: tok(nbr(p.n, 4), 'Indice lu pour l’échantillon', p.n, ''), g: tok(nbr(p.res, p.res === 0.001 ? 3 : 4), 'Graduation de l’échelle', p.res, ''), V: tok(`${p.V} gouttes`, 'Volume déposé sur le prisme', p.V, 'gouttes'), T: tok('20 °C', 'Température de l’étalonnage et de la mesure', 20, '°C'),
      };
      return q === 0
        ? { tokens, derivees: ['pente = frac(n₂ − n₁|c₂ − c₁)', 'c = c₁ + frac(n − n₁|pente)'], texte: ['On étalonne un réfractomètre avec deux solutions de chlorure de sodium : ', T('c1'), ' donne l’indice ', T('n1'), ' et ', T('c2'), ' donne l’indice ', T('n2'), ', à ', T('T'), ' (indices alignés avec les concentrations). Un échantillon (', T('V'), ' sur le prisme) donne l’indice ', T('n'), '. Quelle est sa concentration ?'], utiles: ['c1', 'n1', 'c2', 'n2', 'n'],
          raisons: { V: 'Le volume déposé n’intervient pas : la mesure porte sur une couche mince de solution.', T: 'La température est la même pour l’étalonnage et la mesure : elle n’intervient pas dans le calcul.' }, cherche: { bonne: 'La concentration de l’échantillon', faux: ['La pente de la droite d’étalonnage', 'L’indice du solvant pur', 'L’incertitude sur la concentration'] }, manque: null, solution: { txt: 'c₁ + frac(n − n₁|pente)', val: p.c, u: 'g/L' } }
        : { tokens, derivees: ['pente = frac(n₂ − n₁|c₂ − c₁)', 'u(n) = frac(demi-graduation|√3)', 'u(c) = frac(u(n)|pente)'], texte: ['On étalonne un réfractomètre avec deux solutions de chlorure de sodium : ', T('c1'), ' donne l’indice ', T('n1'), ' et ', T('c2'), ' donne l’indice ', T('n2'), ', à ', T('T'), ' (indices alignés). Un échantillon (', T('V'), ' sur le prisme) est lu sur une échelle graduée ', T('g'), ', à une demi-graduation près (loi rectangulaire). Quelle est l’incertitude-type sur sa concentration ?'], utiles: ['c1', 'n1', 'c2', 'n2', 'g'],
          raisons: { V: 'Le volume déposé n’intervient pas dans l’incertitude de lecture.', T: 'La température est la même pour l’étalonnage et la mesure : elle n’intervient pas ici.' }, cherche: { bonne: 'L’incertitude-type sur la concentration', faux: ['L’incertitude-type sur l’indice lu', 'La concentration de l’échantillon', 'La pente de la droite d’étalonnage'] }, manque: null, solution: { txt: 'frac(demi-graduation/√3|pente)', val: p.u, u: 'g/L' } };
    }),
  },
];
