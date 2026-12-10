// Exercices ANA, VAL et S'APP de la simulation 340 « Fibre optique : guidage, ouverture numérique et élargissement temporel » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : fib-.
// Capacités visées (jamais affichées) : expliquer le guidage par réflexion totale ; calculer l’ouverture numérique et l’angle d’acceptance ; relier l’élargissement des impulsions à la longueur et au débit maximal.
import * as M from './fibModele.js';
const DOM = 'Fibre optique : guidage et élargissement temporel';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const FIB_ANA = [
  { id: 'fib-ana-on', schema: { type: 'fibSchema', type2: 'cone' }, domaine: DOM, titre: 'Gaine moins réfringente et cône d’acceptance',
    enonce: 'Une fibre à saut d’indice a un cœur d’indice n(c). On la remplace par une fibre au même cœur, mais dont la gaine a un indice n(g) plus faible.', q: 'Que devient le cône d’acceptance (rayons acceptés à l’entrée) ?', options: [
      V('il s’élargit : l’ouverture numérique de la fibre augmente', 'O.N. = √(n(c)² − n(g)²) : avec n(g) plus petit, O.N. et l’angle d’acceptance augmentent.'),
      F('il se resserre : la fibre accepte moins de rayons', 'Erreur : croire qu’un grand écart d’indice gêne le guidage. Que devient l’angle limite à l’interface cœur-gaine ?'),
      F('il ne change pas, car il dépend seulement du cœur', 'Erreur : oublier que la gaine intervient aussi dans la réflexion totale.'),
      F('il disparaît, car la réflexion totale n’est plus possible dans la fibre', 'Erreur : confondre condition de guidage (n(c) > n(g)) et sa disparition. Ici, la condition reste vérifiée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un n(g) plus faible rend la réflexion totale possible pour des rayons plus inclinés', 'L’angle limite à l’interface diminue : davantage de rayons sont totalement réfléchis.'),
      F('une gaine moins réfringente absorbe moins de lumière, donc plus de rayons passent dans la fibre', 'Erreur : le guidage repose sur la réflexion totale, pas sur l’absorption de la gaine.'),
      F('l’ouverture numérique ne dépend que de l’indice du cœur', 'Erreur : elle dépend de n(c) et de n(g).'),
    ] } },
  { id: 'fib-ana-elarg', schema: { type: 'fibSchema', type2: 'impuls' }, domaine: DOM, titre: 'Longueur de fibre et élargissement des impulsions',
    enonce: 'Dans une fibre multimode, des impulsions lumineuses courtes entrent à intervalles réguliers. À la sortie, elles sont plus longues qu’à l’entrée, de la durée Δt.', q: 'On remplace la fibre par une fibre de même type, trois fois plus longue. Que devient Δt ?', options: [
      F('il reste le même, car les indices sont inchangés', 'Erreur : oublier que l’étalement s’accumule avec la distance parcourue.'),
      F('il est divisé par trois, car la lumière a plus de temps pour se resserrer', 'Erreur : croire que l’étalement se résorbe en route. Les trajets de longueurs différentes s’écartent davantage.'),
      F('il est multiplié par neuf', 'Erreur : prendre Δt proportionnel à L².'),
      V('il est multiplié par trois', 'Δt est proportionnel à la longueur L de la fibre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’écart entre trajet le plus court et le plus long est proportionnel à la longueur', 'Δt = frac(L n(c) (n(c) − n(g))|c n(g)) est proportionnel à L.'),
      F('l’indice du cœur augmente avec la longueur de la fibre parcourue', 'Erreur : les indices sont des propriétés du verre, indépendantes de la longueur.'),
      F('les impulsions s’élargissent comme le carré de la distance parcourue dans la fibre', 'Erreur : la loi est linéaire, pas quadratique.'),
    ] } },
  { id: 'fib-ana-rayon', schema: { type: 'fibSchema', type2: 'coupe' }, domaine: DOM, titre: 'Quel rayon arrive le dernier ?',
    enonce: 'Dans une fibre à saut d’indice, plusieurs rayons guidés partent en même temps de l’entrée : l’un suit l’axe de la fibre, les autres zigzaguent en se réfléchissant sur la gaine, avec des inclinaisons de plus en plus grandes.', q: 'Quel rayon arrive en dernier à la sortie ?', options: [
      F('celui qui suit l’axe, car il passe au milieu de la fibre', 'Erreur : confondre le milieu de la fibre et le trajet le plus long. Quel rayon parcourt la plus courte distance ?'),
      V('le plus incliné, car son trajet est le plus long', 'Dans un même milieu, la vitesse est la même : le trajet le plus long arrive en dernier.'),
      F('tous en même temps, car la lumière va à la même vitesse', 'Erreur : oublier que les trajets n’ont pas la même longueur.'),
      F('le moins incliné, car il subit moins de réflexions', 'Erreur : confondre moins de réflexions et trajet plus long. Moins de réflexions veut dire un trajet plus court.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la vitesse est la même pour tous ; le rayon le plus incliné parcourt le plus long trajet', 'Durée = frac(longueur du trajet|vitesse) : trajet plus long, durée plus grande.'),
      F('les rayons les plus inclinés vont plus vite parce qu’ils se réfléchissent davantage sur la gaine', 'Erreur : une réflexion ne modifie pas la vitesse de la lumière dans le cœur.'),
      F('le rayon qui suit l’axe est ralenti par le centre de la fibre', 'Erreur : le cœur est homogène ; la vitesse est la même partout.'),
    ] } },
];

export const FIB_VAL = [
  P({ id: 'fib-val-on', schema: { type: 'fibSchema', type2: 'cone' }, domaine: DOM, niveau: 2, titre: 'Une ouverture numérique sans le radical', plausible: false,
    enonce: 'Pour une fibre de cœur n(c) = 1,48 et de gaine n(g) = 1,46, un élève calcule O.N. = n(c)² − n(g)² = 0,0588 et conclut que l’angle d’acceptance est α(max) = arcsin(0,0588) ≈ 3,4°.',
    reperes: [['Fibre multimode à saut d’indice usuelle', 'angle d’acceptance de l’ordre de 10° à 20°'], ['sin 15°', '≈ 0,26']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’angle d’acceptance de cette fibre ?', aide: 'Les indices sont très proches, donc la fibre n’accepte qu’un cône modéré, mais pas quasi nul.', conclusion: 'L’angle annoncé (3,4°) est environ 4 fois plus petit que l’ordre de grandeur attendu (une dizaine de degrés) : il n’est pas plausible.', options: [
      V('de l’ordre de 10° à 15°', 'Pour 1,48 et 1,46, √(n(c)² − n(g)²) ≈ 0,24, soit un angle d’environ 14°.'),
      F('de l’ordre de 3°, très étroit', 'Ce serait une fibre quasi inutilisable : la valeur correspond à une ouverture numérique calculée sans le radical.'),
      F('de l’ordre de 60°', 'Un tel cône suppose un écart d’indice bien plus grand que 0,02.'),
    ] },
    ver: 'L’ouverture numérique est un radical : O.N. = √(n(c)² − n(g)²) = √0,0588 ≈ 0,243, donc α(max) = arcsin(0,243) ≈ 14°. L’élève a oublié le radical.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a utilisé des indices supérieurs à 1, ce qui n’est pas permis pour un verre', 'Les indices d’un verre valent environ 1,4 à 1,6 : ces valeurs sont raisonnables.'),
      V('il a oublié le radical √ dans la formule de l’ouverture numérique', 'Sans le radical, on obtient l’ouverture au carré et un angle trop petit.'),
      F('il aurait dû prendre l’arc cosinus au lieu de l’arc sinus', 'O.N. = sin α(max) : c’est bien l’arc sinus qu’il faut utiliser.'),
    ] }),
  P({ id: 'fib-val-debit', schema: { type: 'fibSchema', type2: 'impuls' }, domaine: DOM, niveau: 2, titre: 'Un débit adapté à une fibre courte', plausible: true,
    enonce: 'Une fibre à saut d’indice de 100 m (cœur n(c) = 1,48 ; gaine n(g) = 1,46) est annoncée pour transmettre 50 Mbit/s sans erreur, en envoyant une impulsion lumineuse par bit.',
    reperes: [['Étalement des impulsions sur 1 km de cette fibre', '≈ 70 ns'], ['Intervalle entre deux bits à 50 Mbit/s', '20 ns']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’étalement des impulsions sur 100 m ?', aide: 'L’étalement est proportionnel à la longueur de la fibre.', conclusion: 'L’étalement attendu (environ 7 ns) est plus petit que l’intervalle de 20 ns entre bits : l’annonce est plausible.', options: [
      V('environ 7 ns sur 100 m', 'Cent mètres, c’est dix fois moins que 1 km : environ 70 ns divisés par 10.'),
      F('environ 700 ns', 'Erreur : multiplier par 10 au lieu de diviser, comme si la fibre faisait 10 km.'),
      F('environ 70 ns, comme sur 1 km', 'Erreur : oublier que l’étalement dépend de la longueur de la fibre.'),
    ] },
    ver: 'Δt = frac(L n(c) (n(c) − n(g))|c n(g)) ≈ 6,8 ns, inférieur à l’intervalle de 20 ns entre bits : les impulsions restent séparées. Le débit maximal est d’environ 150 Mbit/s : 50 Mbit/s est donc réaliste.',
    q2: 'Pourquoi cette annonce est-elle crédible ?',
    options: [
      V('l’étalement reste inférieur à l’intervalle entre deux bits', 'Δt ≈ 6,8 ns < 20 ns : les impulsions voisines ne se mélangent pas.'),
      F('une fibre optique n’étale jamais les impulsions, même sur de grandes distances', 'Erreur : l’étalement existe toujours, mais il est ici négligeable devant l’intervalle entre bits.'),
      F('l’intervalle entre bits ne dépend pas du débit de la transmission choisie', 'Erreur : plus le débit est élevé, plus les bits sont rapprochés.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbr = (x, d) => M.fr(x, d);
export const FIB_SAPP = [
  {
    id: 'fib-sapp-on', masquees: [0, 1], schema: () => ({ type: 'fibSchema', type2: 'cone' }), domaine: DOM, titre: 'Ouverture numérique et angle d’acceptance', noms: ['Ouverture numérique', 'Angle d’acceptance'],
    gen: () => { const nc = tire([1.46, 1.48, 1.50, 1.52, 1.55]), ec = tire([0.01, 0.015, 0.02, 0.03, 0.04]), ng = Math.round((nc - ec) * 1000) / 1000, L = tire([1, 2, 5, 10]), al = tire([0.25, 0.35, 0.5]);
      return { nc, ng, L, al, on: M.ON(nc, ng), amax: M.alphaMax(nc, ng) }; },
    build: epure((p, q) => {
      const tokens = {
        nc: tok(nbr(p.nc, 3), 'Indice du cœur', p.nc, ''), ng: tok(nbr(p.ng, 3), 'Indice de la gaine', p.ng, ''),
        L: tok(`${p.L} km`, 'Longueur de la fibre', p.L, 'km'), al: tok(`${nbr(p.al, 2)} dB/km`, 'Atténuation linéique', p.al, 'dB/km'),
      };
      return q === 0
        ? { tokens, derivees: ['O.N. = √(n(c)² − n(g)²)'], texte: ['Une fibre à saut d’indice de ', T('L'), ' a un cœur d’indice ', T('nc'), ' et une gaine d’indice ', T('ng'), '. Son atténuation est de ', T('al'), '. Quelle est son ouverture numérique ?'], utiles: ['nc', 'ng'],
          raisons: { L: 'La longueur ne change pas l’ouverture numérique : elle ne dépend que des indices.', al: 'L’atténuation fixe la puissance reçue, pas l’ouverture numérique.' }, cherche: { bonne: 'L’ouverture numérique de la fibre', faux: ['L’angle d’acceptance de la fibre', 'L’angle limite à l’interface cœur et gaine', 'L’élargissement des impulsions'] }, manque: null, solution: { txt: '√(n(c)² − n(g)²)', val: p.on, u: '' } }
        : { tokens, derivees: ['α(max) = arcsin(O.N.)'], texte: ['Une fibre de ', T('L'), ' a un cœur d’indice ', T('nc'), ' et une gaine d’indice ', T('ng'), '. Son atténuation est de ', T('al'), '. Quel est l’angle d’acceptance à l’entrée ?'], utiles: ['nc', 'ng'],
          raisons: { L: 'La longueur ne change pas l’angle d’acceptance.', al: 'L’atténuation n’intervient pas dans l’angle d’acceptance.' }, cherche: { bonne: 'L’angle d’acceptance de la fibre', faux: ['L’ouverture numérique de la fibre', 'L’angle limite à l’interface cœur et gaine', 'La longueur maximale de la fibre'] }, manque: null, solution: { txt: 'arcsin(√(n(c)² − n(g)²))', val: p.amax, u: '°' } };
    }),
  },
  {
    id: 'fib-sapp-debit', masquees: [0, 1], schema: () => ({ type: 'fibSchema', type2: 'impuls' }), domaine: DOM, titre: 'Élargissement des impulsions et débit maximal', noms: ['Élargissement temporel', 'Débit maximal'],
    gen: () => { const nc = tire([1.46, 1.48, 1.50, 1.52]), ec = tire([0.01, 0.015, 0.02, 0.03]), ng = Math.round((nc - ec) * 1000) / 1000, L = tire([0.5, 1, 2, 3, 5, 8]) * 1000, al = tire([0.25, 0.35, 0.5]);
      return { nc, ng, L, al, dm: tire([50, 62.5]), dt: M.dtElarg(L, nc, ng) * 1e9, D: M.debitMax(L, nc, ng) / 1e6 }; },
    build: epure((p, q) => {
      const tokens = {
        nc: tok(nbr(p.nc, 3), 'Indice du cœur', p.nc, ''), ng: tok(nbr(p.ng, 3), 'Indice de la gaine', p.ng, ''),
        L: tok(`${nbr(p.L / 1000, 1)} km`, 'Longueur de la fibre', p.L, 'm'), al: tok(`${nbr(p.al, 2)} dB/km`, 'Atténuation linéique', p.al, 'dB/km'), dm: tok(`${nbr(p.dm, p.dm % 1 ? 1 : 0)} µm`, 'Diamètre du cœur', p.dm, 'µm'),
      };
      return q === 0
        ? { tokens, derivees: ['Δt = frac(L n(c) (n(c) − n(g))|c n(g))'], texte: ['Une fibre à saut d’indice de ', T('L'), ' a un cœur d’indice ', T('nc'), ' et une gaine d’indice ', T('ng'), ' ; son atténuation est de ', T('al'), ' et le diamètre de son cœur de ', T('dm'), '. Quel est l’élargissement temporel Δt d’une impulsion ?'], utiles: ['L', 'nc', 'ng'],
          raisons: { al: 'L’atténuation réduit la puissance de l’impulsion, mais ne change pas sa durée.', dm: 'Le diamètre du cœur n’intervient pas dans la formule de l’élargissement.' }, cherche: { bonne: 'L’élargissement temporel d’une impulsion', faux: ['Le débit maximal de la fibre', 'La puissance reçue en sortie', 'L’angle d’acceptance'] }, manque: null, solution: { txt: 'frac(L n(c) (n(c) − n(g))|c n(g))', val: p.dt, u: 'ns' } }
        : { tokens, derivees: ['Δt = frac(L n(c) (n(c) − n(g))|c n(g))', 'D(max) = frac(1|Δt)'], texte: ['Une fibre à saut d’indice de ', T('L'), ' a un cœur d’indice ', T('nc'), ' et une gaine d’indice ', T('ng'), ' ; son atténuation est de ', T('al'), ' et le diamètre de son cœur de ', T('dm'), '. Quel est le débit maximal en envoyant une impulsion par bit ?'], utiles: ['L', 'nc', 'ng'],
          raisons: { al: 'L’atténuation ne limite pas le débit par étalement : elle réduit la puissance.', dm: 'Le diamètre du cœur n’intervient pas dans le débit maximal calculé ici.' }, cherche: { bonne: 'Le débit maximal de la fibre', faux: ['L’élargissement temporel d’une impulsion', 'La puissance reçue en sortie', 'L’ouverture numérique'] }, manque: null, solution: { txt: 'frac(1|Δt)', val: p.D, u: 'Mbit/s' } };
    }),
  },
];
