// Exercices ANA, VAL et S'APP de la simulation 415 « L'appareil photo numérique » (première STL, SPCL, Image). Préfixe : app1-.
// Capacités visées (jamais affichées) : modèle de l'appareil ; éclairement et nombre d'ouverture, énergie et temps de pose ; zoom optique et numérique ;
// profondeur de champ et photorécepteur ; angle de champ, focale et capteur ; pixel ; sensibilité et résolution.
// Situations propres au site : aucune situation des documents Moodle de la séquence 6 ni de l'ECE « capteur APN » (liste interdite : claude/suivi_voieB_1STL.md).
export const APP1_DOM = 'L’appareil photo numérique';
const DOM = APP1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const APP1_ANA = [
  { id: 'app1-ana-telephone', domaine: DOM, titre: 'Mise au point : reflex ou téléphone',
    enonce: 'Un reflex (objectif de 35 mm) et un téléphone (objectif de 5 mm) font la mise au point sur un objet à 40 cm, après avoir visé l’horizon.', q: 'Comment se comparent les déplacements de leurs objectifs ?', options: [
      F('ils sont égaux, la distance est la même', 'Le déplacement dépend beaucoup de la focale.'),
      V('celui du téléphone est bien plus petit', 'Environ 0,06 mm pour le téléphone contre 3,4 mm pour le reflex.'),
      F('celui du téléphone est bien plus grand', 'C’est l’inverse : une focale courte demande un très petit déplacement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le capteur du téléphone est plus sensible', 'La sensibilité ne joue pas sur la position de l’image.'),
      F('le téléphone n’a pas besoin de mise au point', 'Il en a besoin, mais le déplacement est minuscule.'),
      V('OA′ − f′ ≈ frac(f′²|L) : il croît comme f′²', 'Avec L = 400 mm : 25/400 ≈ 0,06 mm contre 1 225/400 ≈ 3 mm.'),
    ] } },
  { id: 'app1-ana-capteur', domaine: DOM, titre: 'Même objectif, capteur plus petit',
    enonce: 'On monte le même objectif de 50 mm sur un appareil plein format (36 mm de large), puis sur un appareil APS-C (23,5 mm de large), au même endroit, en visant un paysage.', q: 'Que devient l’angle de champ sur l’APS-C ?', options: [
      F('il augmente : on voit plus large', 'Un capteur plus petit reçoit une partie plus petite de l’image.'),
      F('il ne change pas : il ne dépend que de f′', 'Il dépend aussi de la largeur du capteur.'),
      V('il diminue : on voit plus étroit', 'tan(α/2) = frac(ℓ|2 f′) : ℓ plus petit, α plus petit.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le capteur ne garde que le centre de l’image', 'L’image formée par l’objectif est la même ; le petit capteur en recueille une partie.'),
      F('la focale devient plus longue sur l’APS-C', 'La focale d’un objectif ne change pas avec l’appareil.'),
      F('le diaphragme se ferme sur un petit capteur', 'Le diaphragme ne dépend pas du capteur.'),
    ] } },
  { id: 'app1-ana-ouvrir', domaine: DOM, titre: 'Ouvrir le diaphragme sans changer le temps de pose',
    enonce: 'Un portrait est bien exposé à N = 8. Le photographe passe à N = 2,8 sans changer le temps de pose ni la mise au point.', q: 'Que devient la photo ?', options: [
      V('plus claire, l’arrière-plan plus flou', 'Plus de lumière (environ 8 fois) et une profondeur de champ plus faible.'),
      F('plus sombre, l’arrière-plan plus net', 'Ouvrir le diaphragme laisse entrer plus de lumière.'),
      F('identique : seul le temps de pose compte', 'L’éclairement varie comme frac(1|N²).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('N petit veut dire petit diamètre D', 'N = frac(f′|D) : N petit, D grand.'),
      F('le temps de pose dépend de N', 'Le temps de pose est réglé à part.'),
      V('éclairement × 8, cônes plus larges', 'Éclairement × 8 ; taches des plans éloignés plus grandes.'),
    ] } },
  { id: 'app1-ana-numerique', domaine: DOM, titre: 'Zoom numérique et nombre de pixels',
    enonce: 'Un téléphone de 12 millions de pixels fait un zoom numérique ×2 (il recadre au centre la moitié de la largeur et de la hauteur).', q: 'Combien de pixels du capteur forment la photo recadrée ?', options: [
      F('toujours 12 millions', 'Le recadrage écarte des pixels : ils ne sont pas remplacés.'),
      F('6 millions', 'On garde la moitié de la largeur ET la moitié de la hauteur.'),
      V('3 millions', 'frac(1|2) × frac(1|2) = frac(1|4) de 12 millions.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’aire gardée est le quart du capteur', 'Moitié en largeur, moitié en hauteur.'),
      F('le zoom numérique double la focale', 'La focale ne change pas.'),
      F('les pixels deviennent deux fois plus petits', 'Ils restent les mêmes ; on les agrandit à l’affichage.'),
    ] } },
];

export const APP1_VAL = [
  P({ id: 'app1-val-pixel', domaine: DOM, niveau: 1, titre: 'Les pixels d’un téléphone', plausible: true,
    enonce: 'Une notice annonce un capteur de téléphone de 6,4 mm de large, avec 8 160 pixels sur la largeur. Un élève en déduit des photorécepteurs d’environ 0,8 µm.',
    reperes: [['Largeur du capteur', '6,4 mm'], ['Pixels sur la largeur', '8 160']],
    estimation: { q: 'Quel ordre de grandeur attend-on ?', aide: '6,4 mm = 6 400 µm.', conclusion: 'frac(6 400 µm|8 160) ≈ 0,8 µm.', options: [
      V('moins d’un micromètre', '6 400 µm répartis sur 8 160 pixels.'),
      F('quelques millimètres', 'Le capteur entier ne fait que 6,4 mm.'),
      F('environ 50 µm, comme un cheveu fin', 'Ce serait seulement 128 pixels sur la largeur.'),
    ] },
    ver: 'frac(6,4 mm|8 160) = 0,78 µm : l’affirmation est plausible. Ce sont de très petits photorécepteurs, qui reçoivent peu de lumière chacun.',
    q2: 'Comment le justifier ?',
    options: [
      F('8 160 × 6,4 ≈ 52 000 µm', 'On divise la largeur par le nombre de pixels, on ne multiplie pas.'),
      V('frac(6 400 µm|8 160) ≈ 0,78 µm', 'Conversion en µm puis division.'),
      F('le capteur fait 50 millions de pixels', 'Le nombre total ne donne pas directement la largeur d’un pixel.'),
    ] }),
  P({ id: 'app1-val-champ', domaine: DOM, niveau: 2, titre: 'Le champ d’un téléobjectif', plausible: false,
    enonce: 'Sur un forum, on lit : « avec un téléobjectif de 200 mm sur un plein format (36 mm de large), l’angle de champ horizontal est d’environ 60° ».',
    reperes: [['Focale', '200 mm'], ['Largeur du capteur', '36 mm']],
    estimation: { q: 'Que vaut à peu près frac(ℓ|2 f′) ?', aide: 'ℓ = 36 mm ; f′ = 200 mm.', conclusion: 'frac(36|400) = 0,09 : angle petit, α ≈ 2 × 0,09 rad ≈ 10°.', options: [
      F('environ 1, ℓ et 2 f′ étant voisins', 'Il faudrait f′ ≈ 18 mm.'),
      V('environ 0,1', 'frac(36|400) = 0,09.'),
      F('environ 10', 'ℓ est bien plus petit que 2 f′.'),
    ] },
    ver: 'tan(α/2) = 0,09, α ≈ 10°. Un angle de 60° correspond à une focale courte (environ 31 mm). L’affirmation n’est pas plausible.',
    q2: 'Quelle erreur repérer ?',
    options: [
      F('il fallait prendre la hauteur du capteur', 'Avec 24 mm, on trouve encore moins (≈ 7°).'),
      F('la formule n’est pas valable à 200 mm', 'Elle vaut pour un objet à l’infini, quelle que soit la focale.'),
      V('une focale longue donne un champ étroit', 'f′ grand, α petit : un téléobjectif « resserre » le cadre.'),
    ] }),
  P({ id: 'app1-val-pose', domaine: DOM, niveau: 2, titre: 'Fermer le diaphragme', plausible: false,
    enonce: 'Une photo est bien exposée à N = 2,8 avec 1/1000 s. Un élève affirme : « à N = 11, il suffit de 1/500 s pour garder la même exposition ».',
    reperes: [['N', '2,8 puis 11'], ['Temps de pose', '1/1000 s']],
    estimation: { q: 'Par combien est divisé l’éclairement en passant de N = 2,8 à N = 11 ?', aide: 'L’éclairement varie comme frac(1|N²) ; frac(11|2,8) ≈ 4.', conclusion: 'Environ 4² ≈ 15 : il faut un temps de pose environ 15 fois plus long, soit environ 1/60 s.', options: [
      F('par 2, comme pour un seul cran', 'Ce serait N multiplié par 1,4 seulement.'),
      F('par 4', 'C’est le rapport des N, pas celui de leurs carrés.'),
      V('par 15 environ', 'frac(11²|2,8²) ≈ 15.'),
    ] },
    ver: 'Il faut t × 15, soit environ 1/65 s : 1/500 s donnerait une photo environ 8 fois trop sombre. L’affirmation n’est pas plausible.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      V('t doit croître comme N²', 'Pour garder frac(t|N²) constant.'),
      F('t doit croître comme N', 'C’est l’aire de l’ouverture qui compte, donc N².'),
      F('le temps de pose ne dépend pas de N', 'Il faut le compenser quand on ferme le diaphragme.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const APP1_SAPP = [
  {
    id: 'app1-sapp-portrait', domaine: DOM, titre: 'Un portrait au téléobjectif', noms: ['Position du capteur', 'Diamètre de l’ouverture'],
    gen: () => { const f = tire([85, 105, 135]), L = tire([2000, 2500, 4000]), N = tire([2, 2.8, 4]); return { f, L, N, s: (L * f) / (L - f), D: f / N }; },
    build: epure((p, k) => {
      const tokens = {
        f: tok(`${p.f} mm`, 'Distance focale de l’objectif', p.f, 'mm'), L: tok(`${String(p.L / 1000).replace('.', ',')} m`, 'Distance entre la personne et l’objectif', p.L, 'mm'),
        N: tok(`f/${String(p.N).replace('.', ',')}`, 'Nombre d’ouverture', p.N, ''), iso: tok('400 ISO', 'Sensibilité réglée', 400, 'ISO'), t: tok('1/250 s', 'Temps de pose', 1 / 250, 's'),
      };
      const raisons = { iso: 'La sensibilité ne change ni la position de l’image ni l’ouverture.', t: 'Le temps de pose ne change ni la position de l’image ni le diamètre de l’ouverture.' };
      const debut = ['Pour un portrait, une photographe utilise un objectif de ', T('f'), ' réglé sur ', T('N'), ', à ', T('t'), ' et ', T('iso'), '. Son modèle se tient à ', T('L'), ' de l’objectif. '];
      return k === 0
        ? { tokens, derivees: ['frac(1|OA′) = frac(1|f′) + frac(1|OA)'], texte: [...debut, 'À quelle distance de l’objectif se trouve le capteur quand la mise au point est faite ?'], utiles: ['f', 'L'], raisons: { ...raisons, N: 'Le nombre d’ouverture ne change pas la position de l’image.' },
          cherche: { bonne: 'La distance objectif-capteur OA′ (en mm)', faux: ['La distance focale', 'Le diamètre de l’ouverture', 'La taille de l’image'] }, manque: null, solution: { txt: 'frac(1|OA′) = frac(1|f′) + frac(1|OA)', val: p.s, u: 'mm' } }
        : { tokens, derivees: ['D = frac(f′|N)'], texte: [...debut, 'Quel est le diamètre de l’ouverture du diaphragme ?'], utiles: ['f', 'N'], raisons: { ...raisons, L: 'La distance de la personne ne change pas le diamètre du diaphragme.' },
          cherche: { bonne: 'Le diamètre D de l’ouverture (en mm)', faux: ['Le nombre d’ouverture', 'La distance objectif-capteur', 'La largeur du capteur'] }, manque: null, solution: { txt: 'D = frac(f′|N)', val: p.D, u: 'mm' } };
    }),
  },
];
