// Exercices ANA, VAL et S'APP de la simulation 340 « Fibre optique : guidage, ouverture numérique et élargissement temporel » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : fib-.
// Capacités visées (jamais affichées) : expliquer le guidage par réflexion totale ; calculer l’ouverture numérique et l’angle d’acceptance ; relier l’élargissement des impulsions à la longueur et au débit maximal.
import * as M from './fibModele.js';
const DOM = 'Fibre optique : guidage et élargissement temporel';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const FIB_ANA = [
  { id: 'fib-ana-condition', schema: { type: 'fibSchema', type2: 'coupe' }, domaine: DOM, titre: 'Condition sur les indices pour guider la lumière',
    enonce: 'Une fibre optique à saut d’indice est formée d’un cœur d’indice n(c) entouré d’une gaine d’indice n(g). Un rayon lumineux doit rester dans le cœur sur de longues distances.', q: 'Quelle condition sur les indices rend possible le guidage par réflexion totale ?', options: [
      F('n(c) < n(g) : la gaine doit être plus réfringente que le cœur', 'La réflexion totale n’existe que dans le passage d’un milieu plus réfringent vers un milieu moins réfringent : le cœur doit avoir l’indice le plus élevé.'),
      F('n(c) = n(g), pour que le rayon ne soit pas dévié', 'Avec deux indices égaux, il n’y a pas d’interface optique : le rayon traverse la gaine sans être réfléchi.'),
      V('n(c) > n(g) : le cœur doit être plus réfringent que la gaine', 'La réflexion totale se produit quand la lumière va d’un milieu d’indice élevé vers un milieu d’indice plus faible, avec un angle d’incidence supérieur à l’angle limite.'),
      F('aucune : seul l’angle du rayon compte, pas les indices', 'L’angle limite θ(l) = arcsin(n(g) / n(c)) dépend des indices : sans n(c) > n(g), il n’existe pas.'),
    ] },
  { id: 'fib-ana-on', schema: { type: 'fibSchema', type2: 'cone' }, domaine: DOM, titre: 'Gaine moins réfringente et cône d’acceptance',
    enonce: 'Une fibre à saut d’indice a un cœur d’indice n(c). On la remplace par une fibre au même cœur, mais dont la gaine a un indice n(g) plus faible.', q: 'Que devient le cône d’acceptance (rayons acceptés à l’entrée) ?', options: [
      V('il s’élargit : l’ouverture numérique augmente', 'O.N. = √(n(c)² − n(g)²) : avec n(g) plus petit, O.N. et l’angle d’acceptance augmentent.'),
      F('il se resserre : la fibre accepte moins de rayons', 'Un n(g) plus petit donne un angle limite plus petit à l’interface : davantage de rayons sont totalement réfléchis.'),
      F('il ne change pas, car il dépend seulement du cœur', 'O.N. = √(n(c)² − n(g)²) dépend aussi de n(g).'),
      F('il disparaît, car la réflexion totale n’est plus possible', 'Au contraire : plus l’écart d’indice est grand, plus la réflexion totale est facile.'),
    ] },
  { id: 'fib-ana-elarg', schema: { type: 'fibSchema', type2: 'impuls' }, domaine: DOM, titre: 'Longueur de fibre et élargissement des impulsions',
    enonce: 'Dans une fibre multimode, des impulsions lumineuses courtes entrent à intervalles réguliers. À la sortie, elles sont plus longues qu’à l’entrée, de la durée Δt.', q: 'On remplace la fibre par une fibre de même type, trois fois plus longue. Que devient Δt ?', options: [
      F('il reste le même, car les indices sont inchangés', 'Δt = frac(L n(c) (n(c) − n(g))|c n(g)) dépend de L : une fibre plus longue étale davantage les impulsions.'),
      F('il est divisé par trois, car la lumière a plus de temps pour se resserrer', 'Les trajets de longueurs différentes s’écartent davantage quand la fibre est plus longue : l’étalement augmente.'),
      F('il est multiplié par neuf : il dépend du carré de la longueur', 'Δt est proportionnel à L, non à L² : multiplier L par 3 multiplie Δt par 3.'),
      V('il est multiplié par trois : il est proportionnel à la longueur', 'Δt = frac(L n(c) (n(c) − n(g))|c n(g)) est proportionnel à L.'),
    ] },
  { id: 'fib-ana-rayon', schema: { type: 'fibSchema', type2: 'coupe' }, domaine: DOM, titre: 'Quel rayon arrive le dernier ?',
    enonce: 'Dans une fibre à saut d’indice, plusieurs rayons guidés partent en même temps de l’entrée : l’un suit l’axe de la fibre, les autres zigzaguent en se réfléchissant sur la gaine, avec des inclinaisons différentes.', q: 'Quel rayon arrive en dernier à la sortie ?', options: [
      F('celui qui suit l’axe, car il passe au milieu de la fibre', 'Le rayon axial a le trajet le plus court : il arrive en premier.'),
      V('le plus incliné, car son trajet est le plus long', 'Dans un même milieu, la lumière va à la même vitesse : le trajet le plus long (le plus incliné) arrive en dernier.'),
      F('tous en même temps, car la lumière va à la même vitesse', 'La vitesse est la même, mais les trajets ont des longueurs différentes : les arrivées sont décalées.'),
      F('le moins incliné, car il subit moins de réflexions', 'Moins de réflexions veut dire un trajet plus court, donc une arrivée plus tôt.'),
    ] },
];

export const FIB_VAL = [
  P({ id: 'fib-val-on', schema: { type: 'fibSchema', type2: 'cone' }, domaine: DOM, niveau: 2, titre: 'Une ouverture numérique sans racine', plausible: false,
    enonce: 'Pour une fibre de cœur n(c) = 1,48 et de gaine n(g) = 1,46, un élève calcule O.N. = n(c)² − n(g)² = 0,0588 et conclut que l’angle d’acceptance est α(max) = arcsin(0,0588) ≈ 3,4°.',
    reperes: [['Indice du cœur', '1,48'], ['Indice de la gaine', '1,46'], ['Calcul de l’élève', 'O.N. = n(c)² − n(g)²'], ['Résultat annoncé', 'α(max) ≈ 3,4°']],
    ver: 'L’ouverture numérique est une racine carrée : O.N. = √(n(c)² − n(g)²) = √0,0588 ≈ 0,243, donc α(max) = arcsin(0,243) ≈ 14°. L’élève a oublié la racine.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a utilisé des indices supérieurs à 1, ce qui n’est pas permis', 'Les indices d’un verre valent environ 1,4 à 1,6 : ces valeurs sont raisonnables.'),
      V('il a oublié la racine carrée dans la formule de O.N.', 'O.N. = √(n(c)² − n(g)²) : sans racine, on obtient l’ouverture au carré et un angle trop petit.'),
      F('il aurait dû prendre l’arc cosinus au lieu de l’arc sinus', 'O.N. = sin α(max) : c’est bien l’arc sinus qu’il faut utiliser.'),
    ] }),
  P({ id: 'fib-val-debit', schema: { type: 'fibSchema', type2: 'impuls' }, domaine: DOM, niveau: 2, titre: 'Un débit trop élevé pour une fibre longue', plausible: false,
    enonce: 'Une fibre à saut d’indice de 3,0 km (cœur n(c) = 1,48 ; gaine n(g) = 1,46) est annoncée pour transmettre 50 Mbit/s sans erreur, en envoyant une impulsion lumineuse par bit.',
    reperes: [['Longueur', '3,0 km'], ['Indices', '1,48 et 1,46'], ['Débit annoncé', '50 Mbit/s'], ['Intervalle entre bits', '20 ns']],
    ver: 'L’élargissement vaut Δt = frac(L n(c) (n(c) − n(g))|c n(g)) ≈ 2,0 × 10² ns, très supérieur à l’intervalle de 20 ns entre bits : les impulsions se recouvrent. Le débit maximal est d’environ 5 Mbit/s.',
    q2: 'Pourquoi cette annonce est-elle peu crédible ?',
    options: [
      V('l’étalement des impulsions dépasse l’intervalle', 'Δt ≈ 2,0 × 10² ns ≫ 20 ns : les impulsions voisines se mélangent et les bits ne se distinguent plus.'),
      F('la fibre est trop courte pour guider convenablement la lumière', 'Une fibre de 3 km est assez longue : le problème vient de l’étalement des impulsions, non de la longueur minimale.'),
      F('l’atténuation de la fibre supprime toute impulsion lumineuse', 'L’atténuation réduit la puissance (en dB/km), mais ne fixe pas le débit maximal ici.'),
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
    id: 'fib-sapp-on', schema: () => ({ type: 'fibSchema', type2: 'cone' }), domaine: DOM, titre: 'Ouverture numérique et angle d’acceptance', noms: ['Ouverture numérique', 'Angle d’acceptance'],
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
    id: 'fib-sapp-debit', schema: () => ({ type: 'fibSchema', type2: 'impuls' }), domaine: DOM, titre: 'Élargissement des impulsions et débit maximal', noms: ['Élargissement temporel', 'Débit maximal'],
    gen: () => { const nc = tire([1.46, 1.48, 1.50, 1.52]), ec = tire([0.01, 0.015, 0.02, 0.03]), ng = Math.round((nc - ec) * 1000) / 1000, L = tire([0.5, 1, 2, 3, 5, 8]) * 1000, al = tire([0.25, 0.35, 0.5]);
      return { nc, ng, L, al, dt: M.dtElarg(L, nc, ng) * 1e9, D: M.debitMax(L, nc, ng) / 1e6 }; },
    build: epure((p, q) => {
      const tokens = {
        nc: tok(nbr(p.nc, 3), 'Indice du cœur', p.nc, ''), ng: tok(nbr(p.ng, 3), 'Indice de la gaine', p.ng, ''),
        L: tok(`${nbr(p.L / 1000, 1)} km`, 'Longueur de la fibre', p.L, 'm'), al: tok(`${nbr(p.al, 2)} dB/km`, 'Atténuation linéique', p.al, 'dB/km'),
      };
      return q === 0
        ? { tokens, derivees: ['Δt = frac(L n(c) (n(c) − n(g))|c n(g))'], texte: ['Une fibre à saut d’indice de ', T('L'), ' a un cœur d’indice ', T('nc'), ' et une gaine d’indice ', T('ng'), ' ; son atténuation est de ', T('al'), '. Quel est l’élargissement temporel Δt d’une impulsion ?'], utiles: ['L', 'nc', 'ng'],
          raisons: { al: 'L’atténuation réduit la puissance de l’impulsion, mais ne change pas sa durée.' }, cherche: { bonne: 'L’élargissement temporel d’une impulsion', faux: ['Le débit maximal de la fibre', 'La puissance reçue en sortie', 'L’angle d’acceptance'] }, manque: null, solution: { txt: 'frac(L n(c) (n(c) − n(g))|c n(g))', val: p.dt, u: 'ns' } }
        : { tokens, derivees: ['Δt = frac(L n(c) (n(c) − n(g))|c n(g))', 'D(max) = frac(1|Δt)'], texte: ['Une fibre à saut d’indice de ', T('L'), ' a un cœur d’indice ', T('nc'), ' et une gaine d’indice ', T('ng'), ' ; son atténuation est de ', T('al'), '. Quel est le débit maximal en envoyant une impulsion par bit ?'], utiles: ['L', 'nc', 'ng'],
          raisons: { al: 'L’atténuation ne limite pas le débit par étalement : elle réduit la puissance.' }, cherche: { bonne: 'Le débit maximal de la fibre', faux: ['L’élargissement temporel d’une impulsion', 'La puissance reçue en sortie', 'L’ouverture numérique'] }, manque: null, solution: { txt: 'frac(1|Δt)', val: p.D, u: 'Mbit/s' } };
    }),
  },
];
