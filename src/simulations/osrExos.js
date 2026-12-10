// Exercices ANA, VAL et S'APP de la simulation 323 « Oscillations forcées et résonance » (terminale STL, SPCL, Ondes, séquence 1). Préfixe : osr-.
// Capacités visées (jamais affichées) : résonance (fréquence de résonance, facteur de qualité) ; lien qualitatif entre Q et amortissement.
const DOM = 'Oscillations forcées et résonance';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OSR_ANA = [
  { id: 'osr-ana-frequence', schema: { type: 'osrExcite' }, domaine: DOM, titre: 'Fréquence en régime permanent',
    enonce: 'Une masse suspendue à un ressort a une fréquence propre de 3,0 Hz. Un moteur l’excite d’abord à 2,0 Hz ; on remplace ensuite ce réglage par 4,0 Hz. Dans chaque cas, on attend la fin du régime transitoire.', q: 'À quelle fréquence la masse oscille-t-elle en régime permanent, avec le moteur réglé sur 4,0 Hz ?', options: [
      F('à 3,0 Hz, sa fréquence propre', 'En oscillation forcée, c’est l’excitateur qui impose le rythme : la fréquence propre ne s’impose pas.'),
      F('à 7,0 Hz, la somme des deux fréquences', 'Les deux fréquences ne s’additionnent pas en régime permanent : seule la fréquence de l’excitateur subsiste.'),
      V('à 4,0 Hz, la fréquence du moteur', 'En régime permanent, l’oscillateur oscille à la fréquence de l’excitateur.'),
      F('à 2,0 Hz, comme avec le premier réglage', 'Le réglage a changé : la fréquence de la masse suit celle du moteur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('après le régime transitoire, l’oscillateur retrouve sa fréquence propre et oscille librement', 'Le régime transitoire fait intervenir la fréquence propre ; en régime permanent, la fréquence est celle de l’excitateur.'),
      V('en régime permanent, l’excitateur impose la fréquence ; la fréquence propre ne joue que sur l’amplitude', 'La masse suit le moteur : 4,0 Hz.'),
      F('la fréquence est la moyenne de la fréquence propre et de celle du moteur excitateur', 'Aucune moyenne n’intervient : seule la fréquence de l’excitateur subsiste.'),
    ] } },
  { id: 'osr-ana-amortissement', schema: { type: 'osrCourbe', deux: true }, domaine: DOM, titre: 'Ajouter des frottements à un oscillateur excité',
    enonce: 'On trace la courbe de résonance d’un oscillateur excité par un moteur dont on fait varier la fréquence. On refait ensuite l’expérience en augmentant l’amortissement (frottements plus importants), sans rien changer d’autre.', q: 'Que prévoit-on pour le pic de résonance ?', options: [
      F('il est plus haut et plus étroit', 'Un amortissement plus fort dissipe plus d’énergie : le pic est plus bas, pas plus haut.'),
      F('il est inchangé, car la fréquence propre n’a pas changé', 'La fréquence propre est la même, mais la hauteur et la largeur du pic dépendent de l’amortissement.'),
      F('il est plus bas et plus étroit', 'Un pic plus bas va avec une résonance moins sélective, donc plus large, pas plus étroite.'),
      V('il est plus bas et plus large', 'Un amortissement fort dissipe plus d’énergie : l’amplitude maximale diminue et la résonance est moins sélective.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus d’énergie est dissipée par période : l’amplitude maximale baisse et la résonance est moins sélective', 'Le pic s’abaisse et s’élargit : le facteur de qualité diminue.'),
      F('les frottements ajoutent de l’énergie au système à chaque période, ce qui élargit le pic', 'Les frottements dissipent de l’énergie : ils ne lui en ajoutent pas.'),
      F('la fréquence de résonance dépend seulement de la masse, donc le pic ne change pas du tout', 'La fréquence de résonance reste voisine de f₀, mais la hauteur et la largeur du pic dépendent de l’amortissement.'),
    ] } },
  { id: 'osr-ana-qualite', schema: { type: 'osrCourbe', bande: true }, domaine: DOM, titre: 'Largeur de bande et facteur de qualité',
    enonce: 'La résonance d’un oscillateur a lieu à la fréquence fres, avec une largeur de bande Δf. On modifie l’oscillateur : fres reste la même, mais la largeur de bande devient deux fois plus grande.', q: 'Que devient le facteur de qualité Q = frac(fres|Δf) ?', options: [
      F('il est multiplié par 2', 'Q est inversement proportionnel à Δf : une bande plus large donne un Q plus petit.'),
      F('il ne change pas, car fres est inchangée', 'Q dépend aussi de Δf : si Δf change, Q change.'),
      V('il est divisé par 2', 'Q = frac(fres|Δf) : si Δf double, Q est divisé par 2.'),
      F('il est divisé par 4', 'Q varie comme l’inverse de Δf, pas comme son carré : le facteur est 2, pas 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Q est proportionnel à Δf : une bande plus large donne un meilleur facteur de qualité', 'Q = frac(fres|Δf) : Δf est au dénominateur, Q diminue quand Δf augmente.'),
      V('Q = frac(fres|Δf) : fres ne change pas, Δf double, donc Q est divisé par 2', 'Une résonance plus large est moins sélective : Q est plus petit.'),
      F('Q ne dépend que de la fréquence de résonance', 'Q dépend du rapport de fres à la largeur de bande Δf.'),
    ] } },
];

export const OSR_VAL = [
  P({ id: 'osr-val-frequence', schema: { type: 'osrExcite' }, domaine: DOM, niveau: 2, titre: 'Fréquence d’un oscillateur forcé', plausible: false,
    enonce: 'Un oscillateur de fréquence propre 2,0 Hz est excité par un moteur qui tourne à 5,0 Hz. Un élève affirme : « en régime permanent, l’oscillateur oscille à sa fréquence propre, 2,0 Hz ».',
    reperes: [['Régime permanent', 'oscillations stabilisées, après le régime transitoire'], ['Fréquence propre', 'fréquence des oscillations libres de l’oscillateur']],
    estimation: { q: 'À quelle fréquence attend-on les oscillations en régime permanent ?', aide: 'Qui impose le rythme des oscillations quand un moteur excite l’oscillateur de façon continue ?', conclusion: 'Le moteur impose sa fréquence : on attend 5,0 Hz, et non 2,0 Hz. L’affirmation n’est pas plausible.', options: [
      F('2,0 Hz, la fréquence propre', 'La fréquence propre ne s’impose que pour des oscillations libres.'),
      F('3,5 Hz, une valeur intermédiaire', 'Aucune moyenne n’intervient : une seule fréquence subsiste en régime permanent.'),
      V('5,0 Hz, la fréquence du moteur', 'En régime permanent, l’oscillateur suit l’excitateur.'),
    ] },
    ver: 'En régime permanent, l’oscillateur oscille à la fréquence imposée par l’excitateur, ici 5,0 Hz. La fréquence propre ne joue que dans l’amplitude (résonance) et dans le régime transitoire.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il pense que le moteur ne fournit pas d’énergie', 'L’énoncé ne parle pas de l’énergie apportée par le moteur.'),
      F('il confond la résonance avec le régime transitoire', 'L’énoncé ne parle ni de résonance ni de transitoire : l’erreur est sur la fréquence.'),
      V('c’est l’excitateur qui impose la fréquence', 'L’oscillateur oscille à la fréquence du moteur, pas à sa fréquence propre.'),
    ] }),
  P({ id: 'osr-val-q', schema: { type: 'osrCourbe', bande: true }, domaine: DOM, niveau: 2, titre: 'Calcul d’un facteur de qualité', plausible: false,
    enonce: 'Une élève lit sur une courbe de résonance : fres = 10 Hz et une largeur de bande Δf = 0,50 Hz. Elle calcule Q = frac(Δf|fres) = 0,050 et conclut : « la résonance est très marquée ».',
    reperes: [['Pic très étroit', 'résonance très sélective, Q de l’ordre de plusieurs dizaines'], ['Pic très large', 'résonance peu marquée, Q de l’ordre de l’unité ou moins']],
    estimation: { q: 'En comparant fres et Δf, quel ordre de grandeur attend-on pour Q ?', aide: 'Combien de fois la largeur de bande Δf tient-elle dans la fréquence fres ? Un pic étroit donne-t-il un grand ou un petit facteur de qualité ?', conclusion: 'Un pic étroit donne un grand facteur de qualité, de l’ordre de 20. Une valeur de 0,050 correspondrait à un pic très large : elle n’est pas plausible.', options: [
      F('de l’ordre de 0,05', 'Ce serait le rapport inversé : Q est plus grand que 1 quand le pic est étroit.'),
      V('de l’ordre de 20', 'fres est 20 fois plus grande que Δf : Q est de l’ordre de 20.'),
      F('de l’ordre de 5', 'Ce ne correspond pas au rapport de 10 Hz à 0,50 Hz, qui vaut 20.'),
    ] },
    ver: 'Le facteur de qualité est Q = frac(fres|Δf) = frac(10|0,50) = 20. Un Q inférieur à 1 correspondrait à un pic très large : la conclusion de l’élève serait fausse.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle a confondu les hertz et les kilohertz', 'Les deux valeurs sont en hertz : l’erreur n’est pas dans l’unité.'),
      V('elle a inversé le rapport', 'Q = frac(10|0,50) = 20 : une valeur élevée, qui correspond bien à un pic étroit.'),
      F('elle devrait exprimer Q en hertz', 'Q est un rapport de deux fréquences : il n’a pas d’unité.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const OSR_SAPP = [
  {
    id: 'osr-sapp-qualite', schema: () => ({ type: 'osrCourbe', bande: true }), domaine: DOM, titre: 'Facteur de qualité d’une résonance', noms: ['Largeur de bande', 'Facteur de qualité'],
    gen: () => { const fr = tire([5, 8, 10, 12, 20, 25]), Q = tire([5, 8, 10, 16, 20]), df = fr / Q; return { fr, df: Math.round(df * 100) / 100, amp: tire([2.5, 4, 6, 8]), m: tire([0.2, 0.5, 1]) }; },
    build: epure((p, q) => {
      const tokens = {
        fr: tok(`${nf(p.fr)} Hz`, 'Fréquence de résonance', p.fr, 'Hz'), df: tok(`${nf(p.df, 2)} Hz`, 'Largeur de bande', p.df, 'Hz'), amp: tok(`${nf(p.amp)} cm`, 'Amplitude maximale', p.amp, 'cm'), m: tok(`${nf(p.m, 1)} kg`, 'Masse de l’oscillateur', p.m, 'kg'),
      };
      const raisons = { amp: 'L’amplitude maximale ne sert pas à calculer le facteur de qualité.', m: 'La masse ne sert pas à calculer le facteur de qualité.' };
      const debut = ['La courbe de résonance d’un oscillateur de masse ', T('m'), ' présente un maximum de ', T('amp'), ' à la fréquence ', T('fr'), '. Sa largeur de bande est ', T('df'), '. '];
      const Q = p.fr / p.df;
      return q === 0
        ? { tokens, derivees: ['Q = frac(fres|Δf)'], texte: [...debut, 'Quel est le facteur de qualité Q de la résonance ?'], utiles: ['fr', 'df'],
          raisons, cherche: { bonne: 'Le facteur de qualité de la résonance', faux: ['L’amplitude maximale', 'La masse de l’oscillateur', 'La fréquence propre en hertz'] }, manque: null, solution: { txt: 'frac(fres|Δf)', val: Q, u: '' } }
        : { tokens, derivees: ['Δf′ = frac(fres|Q′), avec Q′ = 2 × Q'], texte: [...debut, 'On double le facteur de qualité sans changer la fréquence de résonance. Quelle est alors la largeur de bande ?'], utiles: ['df'],
          raisons: { ...raisons, fr: 'La fréquence de résonance n’est pas nécessaire : il suffit de savoir que Q double et que Q est inversement proportionnel à Δf.' }, cherche: { bonne: 'La nouvelle largeur de bande', faux: ['L’amplitude maximale', 'La masse de l’oscillateur', 'Le nouveau facteur de qualité'] }, manque: null, solution: { txt: 'frac(Δf|2)', val: p.df / 2, u: 'Hz' } };
    }),
  },
  {
    id: 'osr-sapp-propre', schema: () => ({ type: 'osrExcite', symboles: true }), domaine: DOM, titre: 'Fréquence d’excitation à la résonance', noms: ['Fréquence propre', 'Période de l’excitateur'],
    gen: () => ({ T0: tire([0.2, 0.25, 0.4, 0.5, 0.8, 1.25]), m: tire([0.2, 0.5, 1]), Q: tire([8, 10, 15, 20]) }),
    build: epure((p, q) => {
      const tokens = { T0: tok(`${nf(p.T0, 2)} s`, 'Période propre', p.T0, 's'), m: tok(`${nf(p.m, 1)} kg`, 'Masse de l’oscillateur', p.m, 'kg'), Q: tok(`${p.Q}`, 'Facteur de qualité', p.Q, '') };
      const raisons = { m: 'La masse ne sert pas : la période propre est donnée.', Q: 'Le facteur de qualité n’est pas utile : l’amortissement est faible, donc fres ≈ f₀.' };
      const debut = ['Un oscillateur de masse ', T('m'), ' a un facteur de qualité ', T('Q'), ' et une période propre ', T('T0'), '. '];
      return q === 0
        ? { tokens, derivees: ['f₀ = frac(1|T₀)', 'fres ≈ f₀ (amortissement faible)'], texte: [...debut, 'À quelle fréquence faut-il l’exciter pour obtenir la résonance ?'], utiles: ['T0'],
          raisons, cherche: { bonne: 'La fréquence d’excitation à la résonance', faux: ['La largeur de bande', 'La masse de l’oscillateur', 'Le facteur de qualité'] }, manque: null, solution: { txt: 'frac(1|T₀)', val: 1 / p.T0, u: 'Hz' } }
        : { tokens, derivees: ['T = T₀ (excitation à la résonance)'], texte: [...debut, 'Quelle est la période du mouvement imposé par l’excitateur lorsque la résonance est atteinte ?'], utiles: ['T0'],
          raisons, cherche: { bonne: 'La période de l’excitateur à la résonance', faux: ['La largeur de bande', 'La masse de l’oscillateur', 'Le facteur de qualité'] }, manque: null, solution: { txt: 'T₀ (la période est l’inverse de fres ≈ f₀)', val: p.T0, u: 's' } };
    }),
  },
];
void T;
