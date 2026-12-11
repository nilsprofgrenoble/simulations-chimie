// Exercices ANA, VAL et S'APP de la simulation 424 « Cinétique : vitesse, temps de demi-réaction et catalyse » (première STL, PCM). Préfixe : cin1-.
// Capacités visées (jamais affichées) : vitesse de disparition ou d'apparition (nombre dérivé, tableur) ; temps de demi-réaction ;
// facteurs cinétiques (température, concentration) ; catalyseur, catalyses homogène, hétérogène, enzymatique.
// Situations propres au site : aucune activité, espèce d'activité ni valeur de la séquence 4 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const CIN1_DOM = 'Cinétique : vitesse, temps de demi-réaction, catalyse';
const DOM = CIN1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CIN1_ANA = [
  { id: 'cin1-ana-trempe', domaine: DOM, titre: 'Arrêter une réaction pour la doser',
    enonce: 'Pour doser un réactif à un instant précis, on prélève un peu du mélange réactionnel et on le verse aussitôt dans de l’eau glacée.', q: 'Quel est l’effet de cette opération sur la réaction dans le prélèvement ?', options: [
      F('elle l’accélère pour la terminer avant le dosage du réactif', 'Le froid ne rend pas une réaction plus rapide.'),
      V('elle la ralentit fortement : on « fige » la composition', 'Dilution et refroidissement réduisent la vitesse : c’est une trempe.'),
      F('elle n’a aucun effet sur la vitesse de la réaction en cours', 'La température et la concentration sont des facteurs cinétiques.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('l’eau est un catalyseur de toutes les réactions chimiques', 'L’eau n’est pas un catalyseur universel.'),
      V('froid et dilution : deux facteurs qui ralentissent', 'Les deux facteurs cinétiques agissent dans le même sens.'),
      F('le froid détruit les réactifs du mélange', 'Les réactifs sont toujours là : on peut justement les doser.'),
    ] } },
  { id: 'cin1-ana-courbes', domaine: DOM, titre: 'Trois courbes de suivi',
    enonce: 'On suit la concentration d’un même réactif dans trois béchers : A (20 °C), B (40 °C), C (20 °C avec un catalyseur). Les trois concentrations initiales sont identiques.', q: 'Quel bécher a forcément la vitesse initiale la plus faible ?', options: [
      V('le bécher A', 'Il n’a ni chauffage ni catalyseur.'),
      F('le bécher B', 'Le chauffage accélère la réaction.'),
      F('le bécher C', 'Le catalyseur accélère la réaction.'),
    ],
    justification: { q: 'Pourquoi ne peut-on pas classer B et C entre eux ?', options: [
      F('un catalyseur peut ralentir une réaction', 'Un catalyseur accélère la réaction.'),
      F('la température ne change pas la vitesse de réaction des réactifs', 'La température est un facteur cinétique.'),
      V('on ignore lequel des deux effets est le plus fort', 'Il faudrait comparer les courbes mesurées.'),
    ] } },
  { id: 'cin1-ana-fin', domaine: DOM, titre: 'Une réaction qui ralentit',
    enonce: 'Lors du suivi d’une réaction à température constante, la vitesse de disparition du réactif limitant vaut 0,040 mmol·L⁻¹·s⁻¹ au départ et 0,010 mmol·L⁻¹·s⁻¹ une heure plus tard.', q: 'Comment expliquer cette diminution ?', options: [
      F('le catalyseur a été consommé au cours de la réaction', 'Un catalyseur n’est pas consommé.'),
      F('la température du mélange a augmenté', 'La température est constante et, de plus, la chaleur accélérerait.'),
      V('la concentration du réactif a diminué', 'Moins de réactif : réaction plus lente.'),
    ],
    justification: { q: 'Quel facteur cinétique intervient ?', options: [
      V('la concentration des réactifs', 'Elle diminue au fil de la réaction.'),
      F('la couleur du mélange', 'La couleur n’est pas un facteur cinétique.'),
      F('le volume du bécher utilisé pour la réaction', 'Le volume du récipient ne change pas la vitesse volumique.'),
    ] } },
];

export const CIN1_VAL = [
  P({ id: 'cin1-val-negatif', domaine: DOM, niveau: 1, titre: 'Une vitesse négative', plausible: false,
    enonce: 'Un élève trace la tangente à la courbe c(t) d’un réactif et trouve une pente de −0,15 mmol·L⁻¹·min⁻¹. Il écrit : « vitesse de disparition = −0,15 mmol·L⁻¹·min⁻¹ ».',
    reperes: [['Définition', 'v = − dc/dt'], ['Réactif', 'c diminue']],
    estimation: { q: 'Quel est le signe d’une vitesse de disparition ?', aide: 'Prenez l’opposé de la pente.', conclusion: 'Positif : v = −(−0,15) = 0,15 mmol·L⁻¹·min⁻¹.', options: [
      F('négatif', 'Ce serait la pente elle-même.'),
      V('positif', 'Opposé d’une pente négative.'),
      F('nul', 'La concentration change.'),
    ] },
    ver: 'Pas plausible : la vitesse de disparition est l’opposé de la pente, soit +0,15 mmol·L⁻¹·min⁻¹.',
    q2: 'Quelle étape l’élève a-t-il oubliée ?',
    options: [
      F('changer d’unité', 'L’unité choisie est correcte, le problème est le signe.'),
      V('prendre l’opposé de la pente', 'C’est la définition d’une vitesse de disparition.'),
      F('tracer la tangente au bon instant de la courbe', 'La tangente n’est pas en cause.'),
    ] }),
  P({ id: 'cin1-val-demi', domaine: DOM, niveau: 2, titre: 'Le temps de demi-réaction d’un produit', plausible: true,
    enonce: 'Lors d’un suivi, la concentration d’un produit atteint 3,6 mmol·L⁻¹ en fin de réaction et vaut 1,8 mmol·L⁻¹ à t = 12 min. Une élève conclut : t½ = 12 min.',
    reperes: [['Produit', 't½ : moitié de la valeur finale'], ['Valeur finale', '3,6 mmol·L⁻¹']],
    estimation: { q: 'Quelle concentration de produit correspond à t½ ?', aide: 'La moitié de la valeur finale.', conclusion: '3,6 divisé par 2 = 1,8 mmol·L⁻¹, atteinte à 12 min.', options: [
      V('1,8 mmol·L⁻¹', 'La moitié de 3,6 mmol·L⁻¹.'),
      F('3,6 mmol·L⁻¹', 'C’est la valeur finale.'),
      F('0,9 mmol·L⁻¹', 'C’est un quart de la valeur finale.'),
    ] },
    ver: 'Plausible : pour un produit, t½ est la date où sa concentration atteint la moitié de sa valeur finale.',
    q2: 'Pourquoi peut-on utiliser le produit plutôt que le réactif ?',
    options: [
      F('parce qu’un produit se forme toujours plus vite qu’un réactif', 'Ce n’est pas une question de vitesse.'),
      F('le réactif n’a pas de t½', 'Le réactif limitant en a un, le même.'),
      V('l’avancement y vaut la moitié de sa valeur finale', 'Réactif ou produit donnent la même date.'),
    ] }),
  P({ id: 'cin1-val-equation', domaine: DOM, niveau: 1, titre: 'Le catalyseur dans l’équation', plausible: false,
    enonce: 'Pour la décomposition de l’eau oxygénée catalysée par les ions fer(III), un élève écrit : 2 H₂O₂ + Fe³⁺ → 2 H₂O + O₂.',
    reperes: [['Catalyseur', 'ni réactif ni produit'], ['Fin de réaction', 'Fe³⁺ retrouvé intact']],
    estimation: { q: 'Où doit apparaître le catalyseur ?', aide: 'Il n’est ni consommé ni formé.', conclusion: 'Nulle part dans l’équation : 2 H₂O₂ → 2 H₂O + O₂ ; on peut le noter au-dessus de la flèche.', options: [
      F('parmi les réactifs, à gauche de la flèche', 'Il serait alors consommé.'),
      F('parmi les produits, à droite de la flèche', 'Il serait alors formé.'),
      V('nulle part (au plus sur la flèche)', 'Il ne fait pas partie du bilan.'),
    ] },
    ver: 'Pas plausible : un catalyseur n’apparaît pas dans l’équation ; de plus, celle de l’élève n’est équilibrée ni en charges ni en élément fer.',
    q2: 'Quelle observation montre que Fe³⁺ n’est pas un réactif ?',
    options: [
      V('on le retrouve intact en fin de réaction', 'Il n’a pas été consommé.'),
      F('la réaction produit un gaz qui se dégage du tube', 'Cela concerne le dioxygène.'),
      F('la solution reste à la même température', 'Cela ne dit rien du rôle de Fe³⁺.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// dégradation d'un colorant alimentaire dans une boisson exposée à la lumière, suivie par spectrophotométrie
export const CIN1_SAPP = [
  {
    id: 'cin1-sapp-colorant', domaine: DOM, titre: 'Un colorant qui pâlit au soleil', noms: ['Vitesse de disparition', 'Temps de demi-réaction'],
    gen: () => { const c0 = tire([24, 30, 36, 40]), th = tire([20, 25, 30, 40]), c1 = c0 * Math.pow(0.5, 5 / th); return { c0, th, c1: Number(c1.toPrecision(3)), dt: 5 }; },
    build: epure((p, k) => {
      const tokens = {
        c0: tok(`${p.c0} µmol·L⁻¹`, 'Concentration du colorant au départ', p.c0, 'µmol·L⁻¹'), c1: tok(`${String(p.c1).replace('.', ',')} µmol·L⁻¹`, 'Concentration du colorant 5 min plus tard', p.c1, 'µmol·L⁻¹'),
        dt: tok('5 min', 'Durée entre les deux mesures', 5, 'min'), th: tok(`${p.th} min`, 'Durée pour que la concentration du colorant soit divisée par deux', p.th, 'min'),
        lam: tok('520 nm', 'Longueur d’onde de mesure du spectrophotomètre', 520, 'nm'), V: tok('33 cL', 'Volume de la bouteille', 33, 'cL'),
      };
      const raisons = { lam: 'La longueur d’onde sert à la mesure, pas au calcul.', V: 'Une vitesse volumique ne dépend pas du volume de la bouteille.' };
      const debut = ['Une boisson rouge exposée au soleil pâlit : son colorant se dégrade. On mesure au spectrophotomètre (à ', T('lam'), ') sa concentration dans une bouteille de ', T('V'), ' : ', T('c0'), ' au départ, puis ', T('c1'), ' après ', T('dt'), '. La concentration du colorant est divisée par deux en ', T('th'), '. '];
      return k === 0
        ? { tokens, derivees: ['v ≈ − frac(c₁ − c₀|Δt)'], texte: [...debut, 'Quelle est la valeur approchée de la vitesse de disparition du colorant pendant les 5 premières minutes ?'], utiles: ['c0', 'c1', 'dt'], raisons: { ...raisons, th: 'La durée de demi-réaction n’est pas utile pour ce calcul.' },
          cherche: { bonne: 'La vitesse de disparition (en µmol·L⁻¹·min⁻¹)', faux: ['Le temps de demi-réaction', 'La concentration finale', 'La longueur d’onde'] }, manque: null, solution: { txt: 'v ≈ − frac(c₁ − c₀|Δt)', val: (p.c0 - p.c1) / 5, u: 'µmol·L⁻¹·min⁻¹' } }
        : { tokens, derivees: ['c = frac(c₀|2) à t = t½'], texte: [...debut, 'Quelle est la concentration du colorant à la date t½ ?'], utiles: ['c0'], raisons: { ...raisons, c1: 'La mesure à 5 min ne sert pas ici.', dt: 'La durée entre les mesures ne sert pas ici.', th: 'La valeur de t½ ne change pas le calcul : à cette date, il reste la moitié du colorant.' },
          cherche: { bonne: 'La concentration du colorant à t½ (en µmol·L⁻¹)', faux: ['La vitesse de disparition', 'La concentration au départ', 'La durée t½'] }, manque: null, solution: { txt: 'c = frac(c₀|2)', val: p.c0 / 2, u: 'µmol·L⁻¹' } };
    }),
  },
];
