// Exercices ANA, VAL et S'APP de la simulation 329 « Colonne d’air : tuyau ouvert, tuyau fermé » (terminale STL, SPCL, Ondes, séquence 5). Préfixe : tuy-.
// Capacités visées (jamais affichées) : interpréter les modes propres d’une colonne d’air avec le modèle des ondes stationnaires ; établir et exploiter la relation entre la longueur
// d’un tuyau et la fréquence de ses modes propres ; expliquer le principe des instruments à vent ; caractériser un son par sa hauteur et son timbre.
// La célérité du son est toujours donnée (v = 340 m/s) ; les modes sont repérés par leur rang h (tuyau ouvert : h = 1, 2, 3… ; tuyau fermé à une extrémité : h = 1, 3, 5…).
const DOM = 'Colonne d’air';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const TUY_ANA = [
  { id: 'tuy-ana-extremites', schema: { type: 'tuyTube', type2: 'ferme' }, domaine: DOM, titre: 'Extrémités d’un tuyau fermé',
    enonce: 'Un tuyau est fermé à l’une de ses extrémités et ouvert à l’autre. Un haut-parleur l’excite à une fréquence pour laquelle une onde stationnaire s’établit dans l’air.', q: 'Que sont les extrémités pour le mouvement de l’air ?', options: [
      F('un ventre du côté fermé et un nœud du côté ouvert, car l’air peut y bouger', 'C’est l’inverse : l’air ne peut pas bouger contre la paroi fermée (nœud) et bouge au maximum à l’ouverture (ventre).'),
      F('un nœud aux deux extrémités, comme pour une corde fixée à ses bouts', 'À l’extrémité ouverte, l’air n’est pas retenu : il y bouge au maximum, c’est un ventre.'),
      V('un nœud du côté fermé et un ventre du côté ouvert', 'Contre la paroi fermée, l’air ne peut pas avancer : nœud. À l’ouverture, il bouge au maximum : ventre.'),
      F('un ventre aux deux extrémités, quelle que soit la fermeture', 'L’extrémité fermée bloque le mouvement de l’air : c’est un nœud, pas un ventre.'),
    ] },
  { id: 'tuy-ana-quart', schema: { type: 'tuyTube', type2: 'ferme' }, domaine: DOM, titre: 'Longueur du tuyau fermé et longueur d’onde',
    enonce: 'Un tuyau fermé à une extrémité et ouvert à l’autre résonne sur son mode fondamental (le plus grave).', q: 'Quelle relation lie la longueur L du tuyau à la longueur d’onde λ ?', options: [
      F('L est égale à λ, car le tuyau contient une onde complète', 'Le tuyau ne contient qu’une fraction de la longueur d’onde : de nœud à ventre, c’est un quart de λ.'),
      F('L est égale à la moitié de λ, comme pour un tuyau ouvert aux deux bouts', 'La moitié de λ correspond au tuyau ouvert aux deux bouts (ventre à ventre). Ici, de nœud à ventre, c’est un quart.'),
      V('L est égale au quart de λ', 'De nœud (côté fermé) à ventre (côté ouvert) consécutifs, il y a un quart de longueur d’onde : L = frac(λ|4).'),
      F('L est égale au double de λ, car l’onde fait un aller-retour', 'λ est plus grande que L, pas plus petite : L = frac(λ|4).'),
    ] },
  { id: 'tuy-ana-impairs', schema: { type: 'tuyTube', type2: 'ferme' }, domaine: DOM, titre: 'Harmoniques d’un tuyau fermé',
    enonce: 'Un tuyau fermé à une extrémité est excité successivement à des fréquences croissantes. Son mode fondamental a pour fréquence f₁.', q: 'Quelles fréquences peut-il émettre ?', options: [
      F('tous les multiples entiers de f₁ : 2f₁, 3f₁, 4f₁…, comme un tuyau ouvert', 'Dans un tuyau fermé, les rangs pairs n’existent pas : on ne peut pas placer un nœud d’un côté et un ventre de l’autre avec un nombre pair de quarts de longueur d’onde.'),
      V('seulement les multiples impairs de f₁ : 3f₁, 5f₁…', 'Nœud d’un côté, ventre de l’autre : un nombre impair de quarts de longueur d’onde, donc f = h × f₁ avec h = 1, 3, 5…'),
      F('seulement les multiples pairs de f₁ : 2f₁, 4f₁, 6f₁…', 'C’est l’inverse : le rang 2 n’existe pas dans un tuyau fermé, les rangs possibles sont impairs.'),
      F('uniquement f₁, car un seul mode peut s’établir', 'Plusieurs modes existent : f₁, 3f₁, 5f₁…'),
    ] },
  { id: 'tuy-ana-octave', schema: { type: 'tuyTube', type2: 'deux' }, domaine: DOM, titre: 'Même longueur, tuyau ouvert ou fermé',
    enonce: 'Deux tuyaux de même longueur L sont excités sur leur mode fondamental : l’un est ouvert aux deux bouts, l’autre est fermé à une extrémité.', q: 'Comment comparer leurs fondamentaux ?', options: [
      F('le tuyau fermé a un fondamental deux fois plus haut que l’autre', 'Pour le tuyau fermé, λ₁ = 4L : plus grande que 2L, donc la fréquence est plus basse, pas plus haute.'),
      F('les deux fondamentaux sont identiques, car la longueur L est la même', 'La longueur d’onde du fondamental n’est pas la même : 2L pour le tuyau ouvert, 4L pour le tuyau fermé.'),
      F('le tuyau fermé a un fondamental quatre fois plus bas que l’autre', 'Le rapport des longueurs d’onde est 4L à 2L, soit 2, pas 4.'),
      V('le tuyau fermé a un fondamental deux fois plus bas', 'f₁ = frac(v|4L) pour le tuyau fermé contre frac(v|2L) pour le tuyau ouvert : fréquence divisée par 2, une octave plus bas.'),
    ] },
];

export const TUY_VAL = [
  P({ id: 'tuy-val-rang2', schema: { type: 'tuyTube', type2: 'ferme' }, domaine: DOM, niveau: 2, titre: 'Mode suivant d’un tuyau fermé', plausible: false,
    enonce: 'Un élève étudie un tuyau fermé à une extrémité dont le fondamental vaut f₁ = 100 Hz. Il annonce : « le mode suivant a pour fréquence 2 × 100 = 200 Hz ».',
    reperes: [['Fondamental', 'f₁ = 100 Hz'], ['Prévision annoncée', '200 Hz']],
    ver: 'Dans un tuyau fermé à une extrémité, seuls les rangs impairs existent : après f₁ vient 3f₁ = 300 Hz. Il n’y a pas de mode propre à 200 Hz.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié de convertir les hertz en kilohertz avant de calculer', 'Toutes les valeurs sont en hertz : l’erreur n’est pas dans l’unité.'),
      V('le rang 2 n’existe pas : le mode suivant est 3f₁', 'Seuls les rangs impairs existent : 3 × 100 Hz = 300 Hz.'),
      F('il aurait dû diviser f₁ par 2 plutôt que de la multiplier par 2', 'Les modes sont plus aigus que le fondamental : on multiplie f₁, mais par un entier impair.'),
    ] }),
  P({ id: 'tuy-val-longueur', schema: { type: 'tuyTube', type2: 'ouvert' }, domaine: DOM, niveau: 2, titre: 'Doubler la fréquence d’un tuyau ouvert', plausible: false,
    enonce: 'Une élève veut obtenir, avec un tuyau ouvert aux deux bouts, un fondamental deux fois plus élevé que celui d’un tuyau donné. Elle propose : « il faut doubler la longueur du tuyau ».',
    reperes: [['Objectif', 'fondamental deux fois plus élevé'], ['Proposition', 'longueur multipliée par 2']],
    ver: 'f₁ = frac(v|2L) est inversement proportionnelle à L : pour doubler f₁, il faut diviser la longueur par 2. Doubler la longueur diviserait f₁ par 2.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle pense que la célérité du son double quand on double la longueur du tuyau', 'Elle n’a pas fait cette hypothèse, et v ne dépend pas de la longueur du tuyau.'),
      F('elle a confondu le tuyau ouvert avec un tuyau fermé à une extrémité', 'Ce serait une erreur sur le facteur 2 ou 4, pas sur le sens de variation.'),
      V('f₁ varie en sens inverse de la longueur du tuyau', 'Plus le tuyau est long, plus le son est grave : il faut raccourcir le tuyau de moitié.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const TUY_SAPP = [
  {
    id: 'tuy-sapp-ouvert', schema: () => ({ type: 'tuyTube', type2: 'ouvert' }), domaine: DOM, titre: 'Tuyau ouvert aux deux bouts', noms: ['Fréquence du fondamental', 'Fréquence d’un mode propre'],
    gen: () => ({ L: tire([0.4, 0.5, 0.6, 0.85, 1]), v: 340, d: tire([2, 3, 4]), h: tire([2, 3, 4]) }),
    build: epure((p, q) => {
      const tokens = {
        L: tok(`${nf(p.L, 2)} m`, 'Longueur du tuyau', p.L, 'm'), v: tok(`${p.v} m/s`, 'Célérité du son dans l’air', p.v, 'm/s'), d: tok(`${p.d} cm`, 'Diamètre du tuyau', p.d, 'cm'), h: tok(`${p.h}`, 'Rang du mode excité', p.h, ''),
      };
      const raisons = { d: 'Le diamètre ne sert pas : le tuyau est supposé étroit.' };
      const debut = ['Un tuyau ouvert aux deux bouts, de longueur ', T('L'), ' et de diamètre ', T('d'), ', est rempli d’air où le son se propage à la célérité ', T('v'), '. '];
      const f1 = p.v / (2 * p.L);
      return q === 0
        ? { tokens, derivees: ['f₁ = frac(v|2L)'], texte: [...debut, 'Quelle est la fréquence f₁ du mode fondamental ?'], utiles: ['L', 'v'],
          raisons, cherche: { bonne: 'La fréquence du mode fondamental', faux: ['La longueur d’onde du fondamental', 'Le diamètre du tuyau', 'Le rang du mode excité'] }, manque: null, solution: { txt: 'frac(v|2 × L)', val: f1, u: 'Hz' } }
        : { tokens, derivees: ['f₁ = frac(v|2L)', 'f_h = h × f₁'], texte: [...debut, 'Un haut-parleur excite le mode de rang ', T('h'), ' (h fuseaux). Quelle est la fréquence de ce mode ?'], utiles: ['L', 'v', 'h'],
          raisons, cherche: { bonne: 'La fréquence du mode de rang h', faux: ['La fréquence du fondamental', 'La longueur d’onde de ce mode', 'Le diamètre du tuyau'] }, manque: null, solution: { txt: 'h × frac(v|2 × L)', val: p.h * f1, u: 'Hz' } };
    }),
  },
  {
    id: 'tuy-sapp-ferme', schema: () => ({ type: 'tuyTube', type2: 'ferme' }), domaine: DOM, titre: 'Tuyau fermé à une extrémité', noms: ['Longueur du tuyau', 'Fréquence d’un mode propre'],
    gen: () => ({ f: tire([85, 100, 170, 250]), L: tire([0.25, 0.34, 0.5, 0.85]), v: 340, h: tire([3, 5]), T: tire([15, 20]) }),
    build: epure((p, q) => {
      const tokens = {
        f: tok(`${p.f} Hz`, 'Fréquence du fondamental voulue', p.f, 'Hz'), L: tok(`${nf(p.L, 2)} m`, 'Longueur du tuyau', p.L, 'm'), v: tok(`${p.v} m/s`, 'Célérité du son dans l’air', p.v, 'm/s'), h: tok(`${p.h}`, 'Rang du mode excité', p.h, ''), T: tok(`${p.T} °C`, 'Température de l’air', p.T, '°C'),
      };
      const raisons = { T: 'La température ne sert pas : la célérité est donnée.' };
      return q === 0
        ? { tokens, derivees: ['L = frac(v|4 × f₁)'], texte: ['On veut fabriquer un tuyau fermé à une extrémité dont le fondamental a pour fréquence ', T('f'), '. L’air est à ', T('T'), ' et le son s’y propage à la célérité ', T('v'), '. Quelle longueur de tuyau faut-il ?'], utiles: ['f', 'v'],
          raisons, cherche: { bonne: 'La longueur du tuyau', faux: ['La longueur d’onde du fondamental', 'La température de l’air', 'Le rang du mode'] }, manque: null, solution: { txt: 'frac(v|4 × f₁)', val: p.v / (4 * p.f), u: 'm' } }
        : { tokens, derivees: ['f₁ = frac(v|4L)', 'f_h = h × f₁'], texte: ['Un tuyau fermé à une extrémité mesure ', T('L'), '. L’air est à ', T('T'), ' et le son s’y propage à la célérité ', T('v'), '. Il résonne sur le mode de rang ', T('h'), '. Quelle est la fréquence de ce mode ?'], utiles: ['L', 'v', 'h'],
          raisons, cherche: { bonne: 'La fréquence du mode de rang h', faux: ['La fréquence du fondamental', 'La longueur d’onde de ce mode', 'La température de l’air'] }, manque: null, solution: { txt: 'h × frac(v|4 × L)', val: p.h * p.v / (4 * p.L), u: 'Hz' } };
    }),
  },
];
void T;
