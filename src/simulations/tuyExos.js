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
  { id: 'tuy-ana-octave', schema: { type: 'tuyTube', type2: 'deux' }, domaine: DOM, titre: 'Fermer un tuyau ouvert',
    enonce: 'Un tuyau ouvert aux deux bouts résonne sur son mode fondamental. On le remplace par un tuyau de même longueur L, mais fermé à une extrémité, excité lui aussi sur son mode fondamental.', q: 'Comment évolue la fréquence du fondamental ?', options: [
      F('elle est multipliée par 2', 'Pour le tuyau fermé, λ₁ = 4L : plus grande que 2L, donc la fréquence est plus basse, pas plus haute.'),
      F('elle ne change pas, car la longueur L est la même', 'La longueur d’onde du fondamental n’est pas la même : 2L pour le tuyau ouvert, 4L pour le tuyau fermé.'),
      V('elle est divisée par 2 (une octave plus bas)', 'f₁ = frac(v|4L) pour le tuyau fermé contre frac(v|2L) pour le tuyau ouvert : fréquence divisée par 2.'),
      F('elle est divisée par 4', 'Le rapport des longueurs d’onde est 4L à 2L, soit 2, pas 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la longueur d’onde du fondamental est 2L dans les deux cas, car L est la même', 'Dans le tuyau fermé, il y a un nœud d’un côté et un ventre de l’autre : seul un quart de longueur d’onde tient dans L.'),
      V('dans le tuyau fermé, L = frac(λ₁|4) au lieu de frac(λ₁|2) : λ₁ double, donc f₁ est divisée par 2', 'De nœud à ventre, il y a un quart de longueur d’onde ; de ventre à ventre, une demi.'),
      F('fermer une extrémité augmente la célérité du son dans le tuyau', 'La célérité du son dépend de l’air, pas de la fermeture du tuyau.'),
    ] } },
];

export const TUY_VAL = [
  P({ id: 'tuy-val-rang2', schema: { type: 'tuyTube', type2: 'ferme' }, domaine: DOM, niveau: 2, titre: 'Mode suivant d’un tuyau fermé', plausible: false,
    enonce: 'Un élève étudie un tuyau fermé à une extrémité dont le fondamental vaut f₁ = 100 Hz. Il annonce : « le mode propre suivant a pour fréquence 2 × 100 = 200 Hz ».',
    reperes: [['Tuyau fermé à une extrémité', 'nœud côté fermé, ventre côté ouvert'], ['Tuyau ouvert aux deux bouts', 'ventre à chaque extrémité']],
    estimation: { q: 'Quelle fréquence attend-on pour le mode propre qui suit le fondamental ?', aide: 'Dessinez la corde d’air avec un nœud d’un côté et un ventre de l’autre : combien de quarts de longueur d’onde tiennent dans le tuyau pour le mode suivant ?', conclusion: 'Le mode suivant d’un tuyau fermé est à 3 f₁ = 300 Hz : aucun mode propre n’existe à 200 Hz.', options: [
      F('200 Hz, le double du fondamental', 'Ce serait le cas d’un tuyau ouvert aux deux bouts : ici, un nœud et un ventre imposent un nombre impair de quarts d’onde.'),
      V('300 Hz, le triple du fondamental', 'Nœud d’un côté et ventre de l’autre : seuls les rangs impairs existent (f₁, 3 f₁, 5 f₁…).'),
      F('150 Hz, une fois et demie le fondamental', 'Aucun mode ne tombe à 1,5 f₁ : les fréquences sont des multiples entiers impairs de f₁.'),
    ] },
    ver: 'Dans un tuyau fermé à une extrémité, seuls les rangs impairs existent : après f₁ vient 3 f₁ = 300 Hz. Il n’y a pas de mode propre à 200 Hz.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié de convertir les hertz en kilohertz avant de calculer', 'Toutes les valeurs sont en hertz : l’erreur n’est pas dans l’unité.'),
      F('il aurait dû diviser f₁ par 2 plutôt que de la multiplier par 2', 'Les modes sont plus aigus que le fondamental : on multiplie f₁, mais par un entier impair.'),
      V('le rang 2 n’existe pas : le mode suivant est 3 f₁', 'Seuls les rangs impairs existent : 3 × 100 Hz = 300 Hz.'),
    ] }),
  P({ id: 'tuy-val-longueur', schema: { type: 'tuyTube', type2: 'ouvert' }, domaine: DOM, niveau: 2, titre: 'Doubler la fréquence d’un tuyau ouvert', plausible: true,
    enonce: 'Une élève veut obtenir, avec un tuyau ouvert aux deux bouts, un fondamental deux fois plus élevé que celui d’un tuyau donné. Elle propose : « il faut diviser la longueur du tuyau par 2 ».',
    reperes: [['Tuyau d’orgue ouvert de 2,4 m', 'fondamental voisin de 70 Hz'], ['Flûte traversière (environ 0,6 m)', 'fondamental voisin de 280 Hz']],
    estimation: { q: 'Pour un fondamental deux fois plus aigu, comment doit varier la longueur du tuyau ?', aide: 'Les repères comparent un grand et un petit tuyau : lequel donne le son le plus aigu ?', conclusion: 'Un tuyau deux fois plus court donne un son une octave plus haut : la proposition de l’élève est plausible.', options: [
      F('elle doit doubler', 'Un tuyau plus long donne un son plus grave, pas plus aigu.'),
      V('elle doit être divisée par 2 environ', 'Les tuyaux courts sont les plus aigus : 2,4 m donne 70 Hz, 0,6 m donne 280 Hz, soit quatre fois plus.'),
      F('elle ne change pas : seul le diamètre du tuyau compte', 'Pour un tuyau étroit, c’est la longueur qui fixe le fondamental, pas le diamètre.'),
    ] },
    ver: 'f₁ = frac(v|2L) est inversement proportionnelle à L : pour doubler f₁, il faut diviser la longueur par 2.',
    q2: 'Pourquoi cette proposition est-elle cohérente ?',
    options: [
      F('la célérité du son double quand on divise la longueur du tuyau par 2', 'La célérité dépend de l’air, pas de la longueur du tuyau.'),
      F('f₁ ne dépend que de la forme du tuyau, pas de sa longueur', 'Pour un tuyau étroit, f₁ = frac(v|2L) dépend de la longueur L.'),
      V('f₁ = frac(v|2L) varie en sens inverse de la longueur du tuyau', 'Plus le tuyau est court, plus le son est aigu : L divisée par 2, f₁ multipliée par 2.'),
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
    id: 'tuy-sapp-ouvert', masquees: [0, 1], schema: () => ({ type: 'tuyTube', type2: 'ouvert' }), domaine: DOM, titre: 'Tuyau ouvert aux deux bouts', noms: ['Fréquence du fondamental', 'Fréquence d’un mode propre'],
    gen: () => { const T = tire([15, 20, 25]); return { L: tire([0.4, 0.5, 0.6, 0.85, 1]), T, v: Math.round(331 + 0.6 * T), d: tire([2, 3, 4]), h: tire([2, 3, 4]) }; },
    build: epure((p, q) => {
      const tokens = {
        L: tok(`${nf(p.L, 2)} m`, 'Longueur du tuyau', p.L, 'm'), v: tok(`${p.v} m/s`, 'Célérité du son dans l’air', p.v, 'm/s'), d: tok(`${p.d} cm`, 'Diamètre du tuyau', p.d, 'cm'), h: tok(`${p.h}`, 'Rang du mode excité', p.h, ''), T: tok(`${p.T} °C`, 'Température de l’air', p.T, '°C'),
      };
      const raisons = { d: 'Le diamètre ne sert pas : le tuyau est supposé étroit.', T: 'La température ne sert pas : la célérité est donnée.' };
      const debut = ['Un tuyau ouvert aux deux bouts, de longueur ', T('L'), ' et de diamètre ', T('d'), ', est rempli d’air à ', T('T'), ', où le son se propage à la célérité ', T('v'), '. '];
      const f1 = p.v / (2 * p.L);
      return q === 0
        ? { tokens, derivees: ['f₁ = frac(v|2L)'], texte: [...debut, 'Quelle est la fréquence f₁ du mode fondamental ?'], utiles: ['L', 'v'],
          raisons, cherche: { bonne: 'La fréquence du mode fondamental', faux: ['La longueur d’onde du fondamental', 'Le diamètre du tuyau', 'Le rang du mode excité'] }, manque: null, solution: { txt: 'frac(v|2 × L)', val: f1, u: 'Hz' } }
        : { tokens, derivees: ['f₁ = frac(v|2L)', 'f_h = h × f₁'], texte: [...debut, 'Un haut-parleur excite le mode de rang ', T('h'), ' (h fuseaux). Quelle est la fréquence de ce mode ?'], utiles: ['L', 'v', 'h'],
          raisons, cherche: { bonne: 'La fréquence du mode de rang h', faux: ['La fréquence du fondamental', 'La longueur d’onde de ce mode', 'Le diamètre du tuyau'] }, manque: null, solution: { txt: 'h × frac(v|2 × L)', val: p.h * f1, u: 'Hz' } };
    }),
  },
  {
    id: 'tuy-sapp-ferme', masquees: [0, 1], schema: () => ({ type: 'tuyTube', type2: 'ferme' }), domaine: DOM, titre: 'Tuyau fermé à une extrémité', noms: ['Longueur du tuyau', 'Fréquence d’un mode propre'],
    gen: () => { const T = tire([15, 20, 25]); return { f: tire([85, 100, 170, 250]), L: tire([0.25, 0.34, 0.5, 0.85]), v: Math.round(331 + 0.6 * T), h: tire([3, 5]), T, d: tire([2, 3, 4]) }; },
    build: epure((p, q) => {
      const tokens = {
        f: tok(`${p.f} Hz`, 'Fréquence du fondamental voulue', p.f, 'Hz'), L: tok(`${nf(p.L, 2)} m`, 'Longueur du tuyau', p.L, 'm'), v: tok(`${p.v} m/s`, 'Célérité du son dans l’air', p.v, 'm/s'), h: tok(`${p.h}`, 'Rang du mode excité', p.h, ''), T: tok(`${p.T} °C`, 'Température de l’air', p.T, '°C'), d: tok(`${p.d} cm`, 'Diamètre du tuyau', p.d, 'cm'),
      };
      const raisons = { T: 'La température ne sert pas : la célérité est donnée.', d: 'Le diamètre ne sert pas : le tuyau est supposé étroit.' };
      return q === 0
        ? { tokens, derivees: ['L = frac(v|4 × f₁)'], texte: ['On veut fabriquer un tuyau fermé à une extrémité, de diamètre ', T('d'), ', dont le fondamental a pour fréquence ', T('f'), '. L’air est à ', T('T'), ' et le son s’y propage à la célérité ', T('v'), '. Quelle longueur de tuyau faut-il ?'], utiles: ['f', 'v'],
          raisons, cherche: { bonne: 'La longueur du tuyau', faux: ['La longueur d’onde du fondamental', 'La température de l’air', 'Le rang du mode'] }, manque: null, solution: { txt: 'frac(v|4 × f₁)', val: p.v / (4 * p.f), u: 'm' } }
        : { tokens, derivees: ['f₁ = frac(v|4L)', 'f_h = h × f₁'], texte: ['Un tuyau fermé à une extrémité, de diamètre ', T('d'), ', mesure ', T('L'), '. L’air est à ', T('T'), ' et le son s’y propage à la célérité ', T('v'), '. Il résonne sur le mode de rang ', T('h'), '. Quelle est la fréquence de ce mode ?'], utiles: ['L', 'v', 'h'],
          raisons, cherche: { bonne: 'La fréquence du mode de rang h', faux: ['La fréquence du fondamental', 'La longueur d’onde de ce mode', 'La température de l’air'] }, manque: null, solution: { txt: 'h × frac(v|4 × L)', val: p.h * p.v / (4 * p.L), u: 'Hz' } };
    }),
  },
];
void T;
