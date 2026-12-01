// Exercices ANA, VAL et S'APP de la simulation 327 « Onde stationnaire : l’onde qui va et l’onde qui revient » (terminale STL, SPCL, Ondes, séquence 5). Préfixe : ost-.
// Capacités visées (jamais affichées) : distinguer une onde stationnaire d’une onde progressive ; l’interpréter comme la superposition de deux ondes progressives ;
// établir et exploiter la relation entre la longueur d’onde et la distance entre deux nœuds ou deux ventres.
const DOM = 'Ondes stationnaires';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OST_ANA = [
  { id: 'ost-ana-nature', schema: { type: 'ostCorde', bout: 'mur', n: 3 }, domaine: DOM, titre: 'Quelle onde voit-on sur la corde ?',
    enonce: 'Une corde tendue est attachée à un mur. Une personne la secoue à l’autre bout avec une fréquence réglée de façon à voir des fuseaux immobiles, séparés par des points qui ne bougent pas.', q: 'Quel type d’onde observe-t-on ?', options: [
      F('une onde progressive qui avance vers le mur sans jamais revenir', 'Dans une onde progressive, le motif avance et tous les points vibrent avec la même amplitude : ici des points restent immobiles.'),
      F('une onde progressive qui avance du mur vers la main, sans onde dans l’autre sens', 'Les fuseaux ne se déplacent pas le long de la corde : ce n’est pas une onde progressive.'),
      V('une onde stationnaire', 'Le motif reste en place, avec des nœuds immobiles et des ventres de grande amplitude : c’est une onde stationnaire.'),
      F('aucune onde, puisque certains points de la corde ne bougent pas', 'Les points immobiles sont les nœuds : ils font partie de l’onde stationnaire, qui est bien présente.'),
    ] },
  { id: 'ost-ana-absorbeur', schema: { type: 'ostCorde', bout: 'absorbeur', n: 3 }, domaine: DOM, titre: 'Pourquoi pas de nœuds ?',
    enonce: 'On secoue une corde dont l’autre bout est plongé dans un bac de sable qui absorbe toute l’onde. Quelle que soit la fréquence choisie, on ne voit jamais de nœuds ni de ventres.', q: 'Quelle est l’explication ?', options: [
      F('la fréquence de la main est toujours trop faible pour créer des nœuds', 'Le problème ne vient pas de la fréquence : même en la changeant, l’onde n’est pas renvoyée.'),
      V('il n’y a pas d’onde réfléchie à superposer à l’onde incidente', 'Une onde stationnaire naît de la superposition d’une onde incidente et d’une onde réfléchie : sans réflexion, il n’y en a pas.'),
      F('la corde est trop longue pour que l’onde se superpose avec elle-même', 'La longueur de la corde n’est pas en cause : c’est l’absence d’onde qui revient qui empêche l’onde stationnaire.'),
      F('l’absorbeur renvoie l’onde avec une amplitude trop petite pour être vue', 'L’absorbeur ne renvoie rien : s’il renvoyait une onde, on verrait au moins des nœuds partiels.'),
    ] },
  { id: 'ost-ana-doubler', schema: { type: 'ostRepere', n: 2 }, domaine: DOM, titre: 'Distance entre deux nœuds',
    enonce: 'Sur une corde, on observe une onde stationnaire. On double la fréquence de la main et on retrouve une onde stationnaire. La célérité de l’onde sur la corde n’a pas changé.', q: 'Que devient la distance entre deux nœuds consécutifs ?', options: [
      F('elle est multipliée par 2', 'Quand la fréquence augmente, la longueur d’onde diminue : la distance entre deux nœuds diminue aussi.'),
      F('elle ne change pas, car la célérité est la même', 'La célérité est la même, mais la longueur d’onde est v divisée par f : elle change avec f.'),
      V('elle est divisée par 2', 'La longueur d’onde λ = v divisée par f est divisée par 2, et la distance entre deux nœuds vaut la moitié de λ.'),
      F('elle est divisée par 4', 'La distance entre deux nœuds est proportionnelle à λ, et λ est divisée par 2 (pas par 4).'),
    ] },
  { id: 'ost-ana-noeud', schema: { type: 'ostRepere', n: 3, lettres: true }, domaine: DOM, titre: 'Un point qui ne bouge jamais',
    enonce: 'Sur une corde fixée à ses deux bouts, on observe une onde stationnaire. Les points A à G, régulièrement espacés, sont repérés sur le schéma. Le point C reste immobile, alors que les points B et D vibrent avec la plus grande amplitude.', q: 'Pourquoi le point C reste-t-il immobile ?', options: [
      F('aucune onde n’arrive jusqu’en C', 'Les ondes passent bien par C : c’est leur effet combiné qui est nul.'),
      V('les deux ondes s’y compensent à chaque instant', 'En un nœud, l’onde incidente et l’onde réfléchie ont des effets opposés à tout instant : leur somme est nulle.'),
      F('le point C est trop proche d’une extrémité de la corde pour pouvoir bouger', 'C est au milieu du schéma, loin des extrémités : sa position ne vient pas d’une proximité avec un bout.'),
      F('l’onde incidente y est absorbée par la corde', 'Il n’y a pas d’absorption ici : l’onde est renvoyée aux extrémités, et la corde continue de vibrer ailleurs.'),
    ] },
];

export const OST_VAL = [
  P({ id: 'ost-val-distance', schema: { type: 'ostRepere', n: 3 }, domaine: DOM, niveau: 2, titre: 'Longueur d’onde et nœuds', plausible: false,
    enonce: 'Un élève mesure la distance entre deux nœuds consécutifs d’une onde stationnaire sur une corde : 0,30 m. Il en déduit : « la longueur d’onde est donc λ = 0,30 m ».',
    reperes: [['Mesure', 'distance entre deux nœuds consécutifs : 0,30 m'], ['Résultat annoncé', 'λ = 0,30 m']],
    ver: 'La distance entre deux nœuds consécutifs vaut la moitié de la longueur d’onde : λ = 2 × 0,30 m = 0,60 m.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a pris la distance entre nœuds pour λ', 'Entre deux nœuds consécutifs, il n’y a que λ/2 : il manque un facteur 2.'),
      F('il aurait dû mesurer la distance entre un nœud et un ventre', 'Cette distance vaut λ/4, ce qui ne donne pas directement λ : l’erreur est ailleurs.'),
      F('il aurait dû convertir 0,30 m en centimètres', 'Le mètre convient : l’erreur ne vient pas de l’unité.'),
    ] }),
  P({ id: 'ost-val-progresse', schema: { type: 'ostRepere', n: 2 }, domaine: DOM, niveau: 2, titre: 'Une onde stationnaire avance-t-elle ?', plausible: false,
    enonce: 'Une élève regarde une onde stationnaire sur une corde et affirme : « on voit bien la perturbation avancer le long de la corde, de la main vers le mur, à la célérité de l’onde ».',
    reperes: [['Situation', 'corde fixée à un mur, secouée à la main'], ['Observation', 'nœuds immobiles et ventres de grande amplitude']],
    ver: 'Dans une onde stationnaire, le motif ne se déplace pas : chaque point de la corde oscille sur place, et les nœuds restent immobiles. Ce qui avance, ce sont les deux ondes progressives dont elle est la superposition.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle confond la fréquence et la période', 'L’énoncé ne parle ni de fréquence ni de période.'),
      V('elle décrit une onde progressive', 'Dans l’onde stationnaire, le motif reste en place : les points oscillent sur place.'),
      F('elle oublie que la corde est attachée à un mur fixe', 'Le mur est justement ce qui produit l’onde stationnaire : ce n’est pas l’objet de l’erreur.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00A0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const OST_SAPP = [
  {
    id: 'ost-sapp-distance', schema: () => ({ type: 'ostRepere', n: 3 }), domaine: DOM, titre: 'Nœuds d’une onde stationnaire sur une corde', noms: ['Longueur d’onde', 'Distance entre deux nœuds'],
    gen: () => { const lam = tire([0.4, 0.6, 0.8, 1.2, 1.5, 2.4]), f = tire([5, 8, 10, 12, 15, 20, 25]); return { lam, f, v: Math.round(lam * f * 100) / 100, L: tire([1.8, 2.4, 3.0, 3.6]), a: tire([1.5, 2, 3, 4]) }; },
    build: epure((p, q) => {
      const tokens = {
        v: tok(`${nf(p.v)} m/s`, 'Célérité de l’onde sur la corde', p.v, 'm/s'), f: tok(`${nf(p.f, 0)} Hz`, 'Fréquence de la main', p.f, 'Hz'), L: tok(`${nf(p.L)} m`, 'Longueur de la corde', p.L, 'm'), a: tok(`${nf(p.a)} cm`, 'Amplitude au ventre', p.a, 'cm'),
      };
      const raisons = { L: 'La longueur de la corde ne sert pas : on cherche une grandeur de l’onde, pas de la corde.', a: 'L’amplitude ne sert pas à calculer une longueur d’onde.' };
      const debut = ['Sur une corde de longueur ', T('L'), ', fixée à un mur, on observe une onde stationnaire d’amplitude ', T('a'), ' au ventre. La main vibre à la fréquence ', T('f'), ' et l’onde se propage à la célérité ', T('v'), '. '];
      return q === 0
        ? { tokens, derivees: ['λ = frac(v|f)'], texte: [...debut, 'Quelle est la longueur d’onde λ ?'], utiles: ['v', 'f'],
          raisons, cherche: { bonne: 'La longueur d’onde', faux: ['La distance entre deux nœuds', 'La longueur de la corde', 'La période de la main'] }, manque: null, solution: { txt: 'frac(v|f)', val: p.lam, u: 'm' } }
        : { tokens, derivees: ['λ = frac(v|f)', 'd = frac(λ|2)'], texte: [...debut, 'Quelle est la distance d entre deux nœuds consécutifs ?'], utiles: ['v', 'f'],
          raisons, cherche: { bonne: 'La distance entre deux nœuds consécutifs', faux: ['La longueur d’onde', 'La longueur de la corde', 'L’amplitude au ventre'] }, manque: null, solution: { txt: 'frac(v|2 × f)', val: p.lam / 2, u: 'm' } };
    }),
  },
  {
    id: 'ost-sapp-celerite', schema: () => ({ type: 'ostRepere', n: 2 }), domaine: DOM, titre: 'Célérité d’après les nœuds', noms: ['Longueur d’onde', 'Célérité'],
    gen: () => { const d = tire([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), f = tire([10, 12, 15, 20, 25, 30]); return { d, f, L: tire([1.5, 2.0, 2.5, 3.0]), m: tire([20, 50, 100]) }; },
    build: epure((p, q) => {
      const tokens = {
        d: tok(`${nf(p.d, 2)} m`, 'Distance entre deux nœuds consécutifs', p.d, 'm'), f: tok(`${nf(p.f, 0)} Hz`, 'Fréquence de la main', p.f, 'Hz'), L: tok(`${nf(p.L)} m`, 'Longueur de la corde', p.L, 'm'), m: tok(`${p.m} g`, 'Masse suspendue', p.m, 'g'),
      };
      const raisons = { L: 'La longueur de la corde ne sert pas : la distance entre nœuds suffit.', m: 'La masse suspendue ne sert pas : on mesure directement la distance entre les nœuds.' };
      const debut = ['Une corde de longueur ', T('L'), ' est tendue par une masse de ', T('m'), '. On observe une onde stationnaire pour une fréquence de la main égale à ', T('f'), ' ; deux nœuds consécutifs sont distants de ', T('d'), '. '];
      return q === 0
        ? { tokens, derivees: ['λ = 2 × d'], texte: [...debut, 'Quelle est la longueur d’onde λ ?'], utiles: ['d'],
          raisons: { ...raisons, f: 'La fréquence ne sert pas : λ se déduit seulement de la distance entre deux nœuds.' }, cherche: { bonne: 'La longueur d’onde', faux: ['La célérité de l’onde', 'La longueur de la corde', 'La période de la main'] }, manque: null, solution: { txt: '2 × d', val: 2 * p.d, u: 'm' } }
        : { tokens, derivees: ['λ = 2 × d', 'v = λ × f'], texte: [...debut, 'Quelle est la célérité v de l’onde sur la corde ?'], utiles: ['d', 'f'],
          raisons, cherche: { bonne: 'La célérité de l’onde sur la corde', faux: ['La longueur d’onde', 'La longueur de la corde', 'La masse suspendue'] }, manque: null, solution: { txt: '2 × d × f', val: 2 * p.d * p.f, u: 'm/s' } };
    }),
  },
];
void T;
