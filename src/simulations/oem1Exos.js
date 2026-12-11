// Exercices ANA, VAL et S'APP de la simulation 428 « Lumière : spectre électromagnétique, sources et photons » (première STL, PCM). Préfixe : oem1-.
// Capacités visées (jamais affichées) : propagation dans le vide, c ; λ = c divisé par f ; classement des ondes électromagnétiques ; sources et spectres
// (laser, LED, incandescence, lampe spectrale) ; spectres d'émission et d'absorption ; E = h f ; classement selon l'énergie du photon ; raies et niveaux.
// Situations propres au site : aucune activité ni valeur de la séquence 11 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const OEM1_DOM = 'Lumière : ondes électromagnétiques et photons';
const DOM = OEM1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OEM1_ANA = [
  { id: 'oem1-ana-frequence', domaine: DOM, titre: 'Une fréquence deux fois plus grande',
    enonce: 'Deux radiations se propagent dans le vide ; la fréquence de la seconde est le double de celle de la première.', q: 'Comment se comparent les énergies de leurs photons ?', options: [
      F('elles sont égales', 'L’énergie du photon dépend de la fréquence.'),
      V('celle de la seconde est doublée', 'E = h × f : E est proportionnelle à f.'),
      F('celle de la seconde est divisée par 2', 'C’est la longueur d’onde qui est divisée par 2.'),
    ],
    justification: { q: 'Sur quelle relation repose la réponse ?', options: [
      F('λ = c divisé par f seulement', 'Elle donne λ, pas l’énergie.'),
      F('d = c × Δt', 'Elle relie distance et durée.'),
      V('E = h × f', 'Relation de Planck-Einstein.'),
    ] } },
  { id: 'oem1-ana-chaud', domaine: DOM, titre: 'Un filament de plus en plus chaud',
    enonce: 'On augmente progressivement la tension aux bornes d’une lampe à incandescence : son filament chauffe de plus en plus.', q: 'Comment évolue le spectre de sa lumière ?', options: [
      F('il devient un spectre de raies colorées', 'Un solide chaud donne toujours un spectre continu.'),
      F('il perd ses radiations bleues', 'C’est l’inverse.'),
      V('il s’enrichit en radiations bleues', 'Plus la source est chaude, plus le spectre s’étend vers le violet.'),
    ],
    justification: { q: 'Que perçoit-on ?', options: [
      V('une lumière qui passe du rouge au blanc', 'Le filament rougeoie, puis paraît de plus en plus blanc.'),
      F('une lumière qui devient verte, puis violette', 'Le spectre reste continu : pas de couleur isolée.'),
      F('aucun changement de couleur', 'La couleur dépend de la température.'),
    ] } },
  { id: 'oem1-ana-complementaire', domaine: DOM, titre: 'Émission et absorption d’un même gaz',
    enonce: 'Un gaz excité donne des raies d’émission colorées. On éclaire maintenant ce même gaz, froid, en lumière blanche.', q: 'Où apparaissent les raies noires d’absorption ?', options: [
      V('aux mêmes longueurs d’onde qu’en émission', 'Les photons absorbés et émis correspondent aux mêmes écarts entre niveaux.'),
      F('entre les raies d’émission, jamais dessus', 'Elles sont exactement à la place des raies d’émission.'),
      F('nulle part : un gaz froid ne peut rien absorber', 'Il absorbe les photons d’énergie égale à un écart entre niveaux.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un gaz absorbe toutes les couleurs', 'Il n’absorbe que certaines radiations.'),
      V('ce sont les mêmes niveaux d’énergie', 'Émission et absorption se font entre les mêmes niveaux.'),
      F('la lumière blanche contient déjà des raies noires', 'Son spectre est continu.'),
    ] } },
];

export const OEM1_VAL = [
  P({ id: 'oem1-val-mobile', domaine: DOM, niveau: 1, titre: 'L’antenne d’un téléphone', plausible: true,
    enonce: 'Un téléphone mobile communique à 900 MHz. Un élève calcule la longueur d’onde et trouve 0,33 m.',
    reperes: [['c', '3,00 × 10⁸ m/s'], ['900 MHz', '9,00 × 10⁸ Hz']],
    estimation: { q: 'Que vaut c divisé par f ?', aide: '3,00 × 10⁸ divisé par 9,00 × 10⁸.', conclusion: '0,333 m : le calcul est juste ; domaine des micro-ondes.', options: [
      F('environ 3 m', 'Ce serait pour 100 MHz.'),
      V('environ 0,33 m', '3 divisé par 9 ≈ 0,33.'),
      F('environ 0,033 m', 'Vérifiez les puissances de 10.'),
    ] },
    ver: 'Plausible : λ ≈ 0,33 m, une onde du domaine des micro-ondes, comme le Wi-Fi.',
    q2: 'Quelle relation a-t-il utilisée ?',
    options: [
      F('λ = c × f', 'On divise c par f.'),
      V('λ = c divisé par f', 'Avec f en Hz et c en m/s.'),
      F('λ = f divisé par c', 'Fraction renversée.'),
    ] }),
  P({ id: 'oem1-val-uv', domaine: DOM, niveau: 2, titre: 'Un photon ultraviolet', plausible: false,
    enonce: 'Un élève calcule l’énergie d’un photon ultraviolet de 300 nm et trouve 0,41 eV.',
    reperes: [['Photons visibles', 'de 1,5 à 3 eV environ'], ['Ultraviolet', 'plus énergétique que le visible']],
    estimation: { q: 'À quoi doit-on s’attendre pour un photon UV ?', aide: 'Comparez aux photons visibles.', conclusion: 'Plus de 3 eV : le calcul exact donne 4,1 eV.', options: [
      F('moins de 1 eV', 'Ce serait un photon infrarouge.'),
      F('entre 1,5 et 3 eV', 'C’est le visible.'),
      V('plus de 3 eV', 'λ plus petite que le visible : énergie plus grande.'),
    ] },
    ver: 'Pas plausible : un photon UV est plus énergétique qu’un photon visible ; E ≈ 4,1 eV (erreur d’une puissance de 10).',
    q2: 'Quelle erreur a-t-il probablement faite ?',
    options: [
      V('une puissance de 10 dans la conversion', '0,41 au lieu de 4,1 : facteur 10.'),
      F('il a oublié de multiplier par h', 'Il trouverait un résultat énorme.'),
      F('il a utilisé la célérité du son dans l’air', 'Le résultat serait sans rapport.'),
    ] }),
  P({ id: 'oem1-val-laser', domaine: DOM, niveau: 1, titre: 'Le spectre d’un pointeur laser', plausible: false,
    enonce: 'Un élève affirme que le spectre d’un pointeur laser rouge contient toutes les couleurs, « comme celui d’une lampe ».',
    reperes: [['Laser', 'lumière monochromatique, très directive'], ['Lampe à incandescence', 'spectre continu']],
    estimation: { q: 'Combien de raies voit-on dans le spectre d’un laser ?', aide: 'Monochromatique : une seule couleur.', conclusion: 'Une seule raie très fine.', options: [
      V('une seule raie très fine', 'Lumière monochromatique.'),
      F('quelques raies séparées', 'C’est une lampe spectrale.'),
      F('un spectre continu, du violet au rouge', 'C’est une source chaude.'),
    ] },
    ver: 'Pas plausible : la lumière d’un laser est monochromatique ; son spectre est une seule raie très fine.',
    q2: 'Quelle source donne un spectre continu ?',
    options: [
      F('une lampe spectrale à vapeur de gaz', 'Elle donne des raies.'),
      V('un filament de lampe très chaud', 'Un solide chaud émet toutes les couleurs.'),
      F('un pointeur laser vert', 'Il est aussi monochromatique.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// flamme verte d'un feu d'artifice au baryum
export const OEM1_SAPP = [
  {
    id: 'oem1-sapp-feu', domaine: DOM, titre: 'Le vert d’un feu d’artifice', noms: ['Fréquence de la raie verte', 'Énergie d’un photon de la raie verte'],
    gen: () => ({ lam: tire([524, 554]) }),
    build: epure((p, k) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde de la raie verte', p.lam * 1e-9, 'm'), c: tok('3,00 × 10⁸ m/s', 'Célérité de la lumière dans l’air', 3e8, 'm/s'),
        h: tok('6,63 × 10⁻³⁴ J·s', 'Constante de Planck', 6.63e-34, 'J·s'), m: tok('35 g', 'Masse de poudre colorante', 0.035, 'kg'), th: tok('1 900 °C', 'Température de la flamme', 1900, '°C'),
      };
      const raisons = { m: 'La masse de poudre ne fixe pas la longueur d’onde.', th: 'La température de la flamme ne sert pas au calcul.' };
      const debut = ['La couleur verte d’une fusée de feu d’artifice vient d’un sel de baryum contenu dans ', T('m'), ' de poudre, porté dans une flamme à ', T('th'), '. Les atomes excités émettent une raie verte de longueur d’onde ', T('lam'), '. Données : ', T('c'), ' ; ', T('h'), '. '];
      return k === 0
        ? { tokens, derivees: ['f = frac(c|λ)'], texte: [...debut, 'Quelle est la fréquence de cette radiation ?'], utiles: ['c', 'lam'], raisons: { ...raisons, h: 'La constante de Planck sert pour l’énergie, pas pour la fréquence.' },
          cherche: { bonne: 'La fréquence (en Hz)', faux: ['L’énergie du photon', 'La période', 'La célérité'] }, manque: null, solution: { txt: 'f = frac(c|λ)', val: 3e8 / (p.lam * 1e-9), u: 'Hz' } }
        : { tokens, derivees: ['E = h × frac(c|λ)'], texte: [...debut, 'Quelle est l’énergie d’un photon de cette raie, en joules ?'], utiles: ['h', 'c', 'lam'], raisons,
          cherche: { bonne: 'L’énergie d’un photon (en J)', faux: ['La fréquence', 'L’énergie de la fusée', 'La longueur d’onde'] }, manque: null, solution: { txt: 'E = h × frac(c|λ)', val: 6.63e-34 * 3e8 / (p.lam * 1e-9), u: 'J' } };
    }),
  },
];
