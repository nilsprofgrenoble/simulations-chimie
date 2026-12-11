// Exercices ANA, VAL et S'APP de la simulation 425 « Décrire un mouvement rectiligne » (première STL, PCM). Préfixe : mvt1-.
// Capacités visées (jamais affichées) : référentiel ; ordres de grandeur de vitesses et d'accélérations ; vitesse moyenne et nombre dérivé ;
// accélération pour un mouvement rectiligne à accélération constante ; méthode d'Euler et influence du pas.
// Situations propres au site : aucune activité ni valeur de la séquence 6 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const MVT1_DOM = 'Mouvement rectiligne : vitesse, accélération, méthode d’Euler';
const DOM = MVT1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const MVT1_ANA = [
  { id: 'mvt1-ana-tapis', domaine: DOM, titre: 'Sur un tapis roulant',
    enonce: 'Dans un aéroport, un voyageur marche à 1,2 m/s sur un tapis roulant qui avance lui-même à 0,8 m/s, dans le même sens.', q: 'Quelle est la vitesse du voyageur par rapport au sol ?', options: [
      F('0,4 m/s, la différence des deux vitesses', 'Le tapis l’emporte dans le même sens : les vitesses s’ajoutent.'),
      V('2,0 m/s', 'Dans le référentiel terrestre : 1,2 + 0,8 = 2,0 m/s.'),
      F('1,2 m/s, sa vitesse de marche', 'C’est sa vitesse dans le référentiel du tapis.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('une vitesse ne dépend pas du référentiel', 'Elle en dépend : 1,2 m/s par rapport au tapis, 2,0 m/s par rapport au sol.'),
      V('la vitesse dépend du référentiel : le tapis avance', 'On ajoute les deux vitesses de même sens.'),
      F('le voyageur est immobile par rapport au tapis', 'Il marche : il avance aussi par rapport au tapis.'),
    ] } },
  { id: 'mvt1-ana-pas', domaine: DOM, titre: 'Deux pas pour Euler',
    enonce: 'Pour un objet qui accélère, on calcule sa position à t = 5 s par la méthode d’Euler, une fois avec un pas de 1 s, une fois avec un pas de 0,1 s.', q: 'Quel calcul donne la position la plus proche de la vraie ?', options: [
      F('celui avec le pas de 1 s', 'Avec un grand pas, l’hypothèse « vitesse constante pendant le pas » est moins juste.'),
      F('les deux donnent exactement le même résultat', 'Le résultat dépend du pas.'),
      V('celui avec le pas de 0,1 s', 'Un pas plus petit rend l’approximation plus juste.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('pendant un pas court, la vitesse varie peu', 'L’erreur faite à chaque pas est plus petite.'),
      F('un calcul plus long est toujours plus juste', 'Ce n’est pas la longueur qui compte mais la taille du pas.'),
      F('un petit pas supprime toute erreur', 'L’erreur diminue sans disparaître.'),
    ] } },
  { id: 'mvt1-ana-signe', domaine: DOM, titre: 'Un cycliste qui freine',
    enonce: 'Un cycliste roule en ligne droite dans le sens de l’axe Ox et freine régulièrement jusqu’à l’arrêt.', q: 'Quel est le signe de la coordonnée aₓ de son accélération ?', options: [
      F('positif, car il avance dans le sens de l’axe', 'Le signe de l’accélération ne dépend pas du sens du mouvement seul.'),
      V('négatif', 'Sa vitesse diminue : a = dv/dt est négative.'),
      F('nul, car il finit par s’arrêter', 'Pendant le freinage, sa vitesse change : a ≠ 0.'),
    ],
    justification: { q: 'Comment est orienté son vecteur accélération ?', options: [
      F('dans le sens du mouvement', 'Ce serait le cas s’il accélérait.'),
      F('perpendiculairement à la route', 'Le mouvement est rectiligne : le vecteur est le long de la route.'),
      V('dans le sens opposé au mouvement', 'Vecteurs vitesse et accélération de sens opposés : la vitesse diminue.'),
    ] } },
];

export const MVT1_VAL = [
  P({ id: 'mvt1-val-bus', domaine: DOM, niveau: 1, titre: 'L’accélération d’un bus', plausible: false,
    enonce: 'Un bus passe de 0 à 50 km/h en 10 s. Un élève calcule : a = 50 divisé par 10 = 5 m/s².',
    reperes: [['1 m/s', '3,6 km/h'], ['Voiture qui démarre', 'environ 2 à 3 m/s²']],
    estimation: { q: 'Que vaut 50 km/h en m/s ?', aide: 'Divisez par 3,6.', conclusion: '50 km/h ≈ 13,9 m/s, d’où a ≈ 1,4 m/s².', options: [
      V('environ 14 m/s', '50 divisé par 3,6.'),
      F('environ 180 m/s', 'C’est 50 × 3,6 : la conversion est inversée.'),
      F('environ 50 m/s', 'L’unité n’a pas été convertie.'),
    ] },
    ver: 'Pas plausible : a ≈ 13,9 divisé par 10 ≈ 1,4 m/s². 5 m/s² serait une accélération de voiture de sport, pas de bus.',
    q2: 'Quelle erreur l’élève a-t-il commise ?',
    options: [
      F('il a divisé au lieu de multiplier', 'La division Δv par Δt est correcte.'),
      V('il n’a pas converti les km/h en m/s', 'L’unité m/s² exige une vitesse en m/s et une durée en s.'),
      F('il a oublié que le bus part de l’arrêt', 'Il a bien pris Δv = 50 − 0.'),
    ] }),
  P({ id: 'mvt1-val-sprint', domaine: DOM, niveau: 2, titre: 'La vitesse d’une sprinteuse', plausible: true,
    enonce: 'Une sprinteuse court un 100 m en 11,0 s. Un article affirme qu’au milieu de la course, sa vitesse atteint environ 10,5 m/s.',
    reperes: [['Vitesse moyenne', '100 m en 11,0 s'], ['Départ', 'vitesse nulle']],
    estimation: { q: 'Quelle est sa vitesse moyenne ?', aide: 'Distance divisée par durée.', conclusion: '100 divisé par 11,0 ≈ 9,1 m/s. Partie de 0, elle doit dépasser cette moyenne pendant une partie de la course.', options: [
      F('environ 11 m/s', 'C’est la durée, pas une vitesse.'),
      V('environ 9,1 m/s', '100 divisé par 11,0.'),
      F('environ 1 100 m/s', 'On divise la distance par la durée.'),
    ] },
    ver: 'Plausible : la moyenne vaut 9,1 m/s ; comme la vitesse est nulle au départ, elle doit dépasser 9,1 m/s plus tard, et 10,5 m/s est un ordre de grandeur réaliste.',
    q2: 'Pourquoi la vitesse à une date peut-elle dépasser la vitesse moyenne ?',
    options: [
      V('la vitesse varie au cours de la course', 'Plus lente au départ, plus rapide ensuite.'),
      F('la vitesse moyenne est toujours la plus grande', 'C’est faux dès que la vitesse varie.'),
      F('le chronomètre est imprécis', 'L’imprécision ne change pas le raisonnement.'),
    ] }),
  P({ id: 'mvt1-val-voiture', domaine: DOM, niveau: 1, titre: 'Un démarrage record', plausible: false,
    enonce: 'Une publicité affirme qu’une voiture familiale démarre avec une accélération de 30 m/s².',
    reperes: [['Chute libre', 'environ 10 m/s²'], ['Voiture familiale', '0 à 100 km/h en 10 s environ']],
    estimation: { q: 'Quelle accélération pour 0 à 100 km/h en 10 s ?', aide: '100 km/h ≈ 28 m/s.', conclusion: 'a ≈ 28 divisé par 10 ≈ 2,8 m/s², dix fois moins que 30 m/s².', options: [
      F('environ 28 m/s²', 'C’est la vitesse (en m/s), pas l’accélération.'),
      F('environ 10 m/s²', 'Ce serait une voiture de course.'),
      V('environ 3 m/s²', '28 m/s gagnés en 10 s.'),
    ] },
    ver: 'Pas plausible : une voiture familiale accélère d’environ 3 m/s². 30 m/s², c’est trois fois l’accélération d’une chute libre.',
    q2: 'Quelle comparaison permet de juger vite ?',
    options: [
      F('comparer à la vitesse maximale de la voiture', 'Vitesse et accélération sont deux grandeurs différentes.'),
      V('comparer à l’accélération d’une chute libre', 'Une voiture familiale reste bien en dessous de 10 m/s².'),
      F('comparer à la masse de la voiture', 'La masse ne donne pas d’ordre de grandeur d’accélération.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const f2 = x => x.toFixed(2).replace('.', ',');
// une skateuse qui accélère sur une rampe plane, filmée image par image
export const MVT1_SAPP = [
  {
    id: 'mvt1-sapp-skate', domaine: DOM, titre: 'Une skateuse filmée', noms: ['Vitesse moyenne', 'Accélération moyenne'],
    gen: () => { const dt = tire([0.2, 0.25]), x1 = tire([1.2, 1.5, 1.8]), dx = tire([0.6, 0.7, 0.8]), v1 = Math.ceil(10 * dx / dt) / 10 + tire([0, 0.5]),   // vitesse mesurée ensuite ≥ vitesse moyenne filmée (elle accélère)
       dv = tire([0.6, 0.9, 1.2]), D = tire([0.5, 1.0]); return { dt, x1, x2: x1 + dx, v1, v2: v1 + dv, D }; },
    build: epure((p, k) => {
      const tokens = {
        dt: tok(`${f2(p.dt)} s`, 'Durée entre deux images', p.dt, 's'), x1: tok(`${f2(p.x1)} m`, 'Position sur une image', p.x1, 'm'), x2: tok(`${f2(p.x2)} m`, 'Position sur l’image suivante', p.x2, 'm'),
        v1: tok(`${f2(p.v1)} m/s`, 'Vitesse au début de l’intervalle', p.v1, 'm/s'), v2: tok(`${f2(p.v2)} m/s`, 'Vitesse à la fin de l’intervalle', p.v2, 'm/s'), D: tok(`${f2(p.D)} s`, 'Durée entre les deux vitesses mesurées', p.D, 's'),
        m: tok('52 kg', 'Masse de la skateuse avec sa planche', 52, 'kg'),
      };
      const debut = ['Une skateuse (', T('m'), ' avec sa planche) accélère en ligne droite. Une vidéo donne une image toutes les ', T('dt'), ' : elle est à ', T('x1'), ' puis à ', T('x2'), ' sur deux images successives. Un capteur indique ensuite ', T('v1'), ' puis ', T('v2'), ' à ', T('D'), ' d’intervalle. '];
      return k === 0
        ? { tokens, derivees: ['v(moy) = frac(x₂ − x₁|Δt)'], texte: [...debut, 'Quelle est sa vitesse moyenne entre les deux images ?'], utiles: ['x1', 'x2', 'dt'], raisons: { m: 'La masse ne sert pas à décrire le mouvement.', v1: 'Les vitesses du capteur ne servent pas ici.', v2: 'Les vitesses du capteur ne servent pas ici.', D: 'Cette durée concerne le capteur.' },
          cherche: { bonne: 'La vitesse moyenne (en m/s)', faux: ['L’accélération', 'La distance totale', 'La durée de la vidéo'] }, manque: null, solution: { txt: 'v(moy) = frac(x₂ − x₁|Δt)', val: (p.x2 - p.x1) / p.dt, u: 'm/s' } }
        : { tokens, derivees: ['a(moy) = frac(v₂ − v₁|Δt)'], texte: [...debut, 'Quelle est son accélération moyenne entre les deux mesures du capteur ?'], utiles: ['v1', 'v2', 'D'], raisons: { m: 'La masse ne sert pas à calculer une accélération à partir des vitesses.', x1: 'Les positions ne servent pas ici.', x2: 'Les positions ne servent pas ici.', dt: 'C’est la durée entre deux images, pas entre les deux vitesses.' },
          cherche: { bonne: 'L’accélération moyenne (en m/s²)', faux: ['La vitesse moyenne', 'La variation de position', 'La durée entre deux images'] }, manque: null, solution: { txt: 'a(moy) = frac(v₂ − v₁|Δt)', val: (p.v2 - p.v1) / p.D, u: 'm/s²' } };
    }),
  },
];
