// Exercices ANA, VAL et S'APP de la simulation 327 « Onde stationnaire : l’onde qui va et l’onde qui revient » (terminale STL, SPCL, Ondes, séquence 5). Préfixe : ost-.
// Capacités visées (jamais affichées) : distinguer une onde stationnaire d’une onde progressive ; l’interpréter comme la superposition de deux ondes progressives ;
// établir et exploiter la relation entre la longueur d’onde et la distance entre deux nœuds ou deux ventres.
const DOM = 'Ondes stationnaires';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OST_ANA = [
  { id: 'ost-ana-absorbeur', schema: { type: 'ostCorde', bout: 'absorbeur', n: 3 }, domaine: DOM, titre: 'Remplacer le mur par un absorbeur',
    enonce: 'Une corde attachée à un mur, secouée à l’autre bout, présente des fuseaux immobiles séparés par des nœuds. Sans changer la fréquence de la main, on remplace le mur par un bac de sable qui absorbe toute l’onde arrivant à l’extrémité.', q: 'Que prévoit-on d’observer ensuite sur la corde ?', options: [
      F('les mêmes nœuds et les mêmes fuseaux, car la fréquence est la même', 'La fréquence ne suffit pas : sans onde renvoyée, il n’y a plus rien à superposer à l’onde incidente.'),
      F('des fuseaux plus petits, car le sable ralentit l’onde', 'Le sable absorbe l’onde mais ne la renvoie pas : aucun fuseau ne se forme.'),
      V('plus de nœuds : l’onde avance sans revenir', 'Sans onde réfléchie, il n’y a pas de superposition : on observe une onde progressive, tous les points vibrent avec la même amplitude.'),
      F('un seul nœud, situé au niveau du bac de sable', 'Un nœud isolé ne fait pas une onde stationnaire : il en faut plusieurs, liés à la superposition de deux ondes.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les nœuds dépendent seulement de la fréquence de la main', 'La fréquence compte, mais il faut aussi une onde réfléchie : c’est la superposition qui crée les nœuds.'),
      V('il n’y a plus d’onde réfléchie à superposer à l’onde incidente', 'Une onde stationnaire naît de la superposition d’une onde incidente et d’une onde réfléchie.'),
      F('le sable est un obstacle fixe : il impose un nœud et donc des fuseaux', 'Un obstacle qui absorbe sans renvoyer n’impose aucun nœud : c’est la réflexion qui compte.'),
    ] } },
  { id: 'ost-ana-doubler', schema: { type: 'ostRepere', n: 2 }, domaine: DOM, titre: 'Distance entre deux nœuds',
    enonce: 'Sur une corde, on observe une onde stationnaire. On double la fréquence de la main et on retrouve une onde stationnaire. La célérité de l’onde sur la corde n’a pas changé.', q: 'Que devient la distance entre deux nœuds consécutifs ?', options: [
      F('elle est multipliée par 2', 'Quand la fréquence augmente, la longueur d’onde diminue : la distance entre deux nœuds diminue aussi.'),
      V('elle est divisée par 2', 'La longueur d’onde λ = frac(v|f) est divisée par 2, et la distance entre deux nœuds vaut la moitié de λ.'),
      F('elle ne change pas, car la célérité est la même', 'La célérité est la même, mais la longueur d’onde est frac(v|f) : elle change avec f.'),
      F('elle est divisée par 4', 'La distance entre deux nœuds est proportionnelle à λ, et λ est divisée par 2 (pas par 4).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la célérité ne change pas : l’onde stationnaire garde donc les mêmes nœuds', 'La célérité est la même, mais la position des nœuds dépend de la longueur d’onde, qui varie avec f.'),
      F('la distance entre nœuds ne dépend que de la longueur de la corde', 'La corde fixe les fréquences possibles, mais la distance entre nœuds vaut la moitié de la longueur d’onde.'),
      V('la distance entre deux nœuds vaut frac(λ|2), avec λ = frac(v|f) : elle varie en sens inverse de f', 'À v fixée, f double donc λ et la distance entre nœuds sont divisées par 2.'),
    ] } },
];

export const OST_VAL = [
  P({ id: 'ost-val-distance', schema: { type: 'ostRepere', n: 3 }, domaine: DOM, niveau: 2, titre: 'Longueur d’onde et nœuds', plausible: false,
    enonce: 'Sur une corde fixée à un mur, un élève mesure 0,30 m entre deux nœuds consécutifs d’une onde stationnaire. Il en déduit : « la longueur d’onde est λ = 0,30 m ».',
    reperes: [['Fuseau', 'la « bosse » de la corde comprise entre deux nœuds consécutifs'], ['Longueur d’onde', 'distance entre deux crêtes (ou deux creux) successifs d’une onde progressive']],
    estimation: { q: 'Quelle longueur d’onde attend-on environ ?', aide: 'Comptez combien de fuseaux (une bosse vers le haut, une bosse vers le bas) il faut pour parcourir une longueur d’onde.', conclusion: 'Un fuseau n’est que la moitié d’une longueur d’onde : λ vaut environ 0,60 m, et la valeur annoncée (0,30 m) n’est pas plausible.', options: [
      F('environ 0,15 m', 'Ce serait la moitié de la distance entre nœuds : une longueur d’onde est plus grande qu’un seul fuseau.'),
      V('environ 0,60 m, le double de la distance entre nœuds', 'Une longueur d’onde contient deux fuseaux : une bosse vers le haut et une vers le bas.'),
      F('environ 0,30 m, comme la distance entre nœuds', 'Entre deux nœuds consécutifs, il n’y a qu’un fuseau, c’est-à-dire seulement la moitié d’une longueur d’onde.'),
    ] },
    ver: 'La distance entre deux nœuds consécutifs vaut la moitié de la longueur d’onde : λ = 2 × 0,30 m = 0,60 m.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû mesurer la distance entre un nœud et un ventre', 'Cette distance vaut frac(λ|4), ce qui ne donne pas directement λ : l’erreur est ailleurs.'),
      V('il a pris la distance entre nœuds pour λ', 'Entre deux nœuds consécutifs, il n’y a que frac(λ|2) : il manque un facteur 2.'),
      F('il aurait dû convertir 0,30 m en centimètres', 'Le mètre convient : l’erreur ne vient pas de l’unité.'),
    ] }),
  P({ id: 'ost-val-progresse', schema: { type: 'ostRepere', n: 2 }, domaine: DOM, niveau: 2, titre: 'Une onde stationnaire avance-t-elle ?', plausible: false,
    enonce: 'Une élève regarde une onde stationnaire sur une corde et affirme : « on voit bien la perturbation avancer le long de la corde, de la main vers le mur, à la célérité de l’onde, 8,0 m/s ».',
    reperes: [['Corde', 'longueur 2,4 m, fixée à un mur'], ['Nœud', 'point de la corde qui reste immobile']],
    estimation: { q: 'Un point de la corde est un nœud à l’instant initial. Où se trouve ce nœud 0,50 s plus tard ?', aide: 'Si la perturbation avançait à 8,0 m/s, de quelle distance le motif aurait-il avancé en 0,50 s ? Est-ce ce que l’on observe pour un nœud ?', conclusion: 'Un nœud ne bouge jamais : le motif de l’onde stationnaire reste en place, il n’avance pas. L’affirmation n’est pas plausible.', options: [
      F('4,0 m plus loin, car 8,0 m/s × 0,50 s = 4,0 m', 'Ce serait le cas d’une onde progressive, où le motif avance à la célérité de l’onde.'),
      V('au même endroit : un nœud reste immobile', 'Dans une onde stationnaire, les nœuds restent en place ; les autres points oscillent sur place.'),
      F('à 2,0 m plus loin, car le motif avance moitié moins vite', 'Le motif ne se déplace pas du tout : aucune vitesse d’avance ne lui correspond.'),
    ] },
    ver: 'Dans une onde stationnaire, le motif ne se déplace pas : chaque point de la corde oscille sur place, et les nœuds restent immobiles. Ce qui avance, ce sont les deux ondes progressives dont elle est la superposition.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle confond la fréquence et la période', 'L’énoncé ne parle ni de fréquence ni de période.'),
      F('elle oublie que la corde est attachée à un mur fixe', 'Le mur est justement ce qui produit l’onde stationnaire : ce n’est pas l’objet de l’erreur.'),
      V('elle décrit une onde progressive', 'Dans l’onde stationnaire, le motif reste en place : les points oscillent sur place.'),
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
    id: 'ost-sapp-distance', masquees: [0, 1], schema: () => ({ type: 'ostRepere', n: 3 }), domaine: DOM, titre: 'Nœuds d’une onde stationnaire sur une corde', noms: ['Longueur d’onde', 'Distance entre deux nœuds'],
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
    id: 'ost-sapp-celerite', masquees: [0, 1], schema: () => ({ type: 'ostRepere', n: 2 }), domaine: DOM, titre: 'Célérité d’après les nœuds', noms: ['Longueur d’onde', 'Célérité'],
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
