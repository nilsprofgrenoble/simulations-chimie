// Exercices de la simulation 474 « Spectre d'un signal périodique : fondamental, harmoniques et timbre » (Tle STI2D). Préfixe : sti2spec-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel différent du synthétiseur ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 3, « Notion d'onde » et « Ondes sonores » ; jamais affichées à l'élève) :
//   [DEC] décomposer un signal périodique   [FOND] fréquence du fondamental   [SPEC] exploiter un spectre d'amplitude
//   [RANG] rang d'un harmonique   [TRANS] intervalle de fréquences à transmettre   [TIMB] définir et distinguer timbre et hauteur
import { son } from './sti2dSpectreModele.js';

export const STI2SPEC_DOM = 'Spectre d’un signal périodique (Tle STI2D)';
const DOM = STI2SPEC_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const spec = (titre, panneaux, lignes = []) => ({ type: 'sti2Spec', vue: 'spectre', titre, panneaux, lignes });
const sp = (s, fMax, pasF, finF, plus = {}) => ({ type: 'spectre', son: s, fMax, pasF, finF, aMax: 1.2, pas: 0.2, fin: 0.1, ...plus });
const sg = (s, tmax, pasT, plus = {}) => ({ type: 'signal', son: s, tmax, pasT, yMin: -2, yMax: 2, pas: 1, fin: 0.2, ...plus });

export const STI2SPEC_SIT = [
  // [FOND] [TIMB]
  { id: 'sti2spec-sapp-accordeur', domaine: DOM, niveau: 1, titre: 'L’écran d’un accordeur de guitare',
    construire: () => ({
      enonce: 'Un guitariste joue la corde de la devant un accordeur. L’écran affiche la note, une fréquence, une référence et l’état de la pile. Une aiguille indique trop grave à gauche, trop aiguë à droite. La guitare pèse 2 kg.',
      schema: { type: 'sti2Spec', vue: 'accordeur', titre: 'Écran de l’accordeur', note: 'LA₁', frequence: '107,0', reference: '110,0' },
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que mesure l’accordeur avec son micro ?', aide: 'L’écran indique une valeur en hertz.',
          o: [F('La période de la corde, en secondes', 'L’écran n’affiche pas de durée.'), F('Le niveau du son, en décibels', 'Le niveau ne figure pas sur l’écran.'), V('La fréquence du fondamental, en Hz', 'C’est elle qui donne la hauteur du son.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle indication de l’écran est un piège : ce n’est pas la mesure ?', aide: 'Une valeur est mesurée, une autre est le but.',
          o: [V('La fréquence de référence', 'C’est la valeur à atteindre.'), F('La fréquence mesurée', 'C’est la mesure de la corde.'), F('La position de l’aiguille', 'Elle compare mesure et référence.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la mesure de la corde jouée ?', aide: 'Prenez la valeur mesurée, pas la référence.',
          o: [F('f = 110,0 Hz', 'C’est la référence.'), V('f = 107,0 Hz', 'C’est la fréquence affichée pour la corde.'), F('T = 107,0 s', 'Une période en secondes ne s’écrit pas ainsi.')] },
      ],
      retenir: ['La hauteur d’un son est la fréquence de son fondamental.', 'Ne pas confondre valeur mesurée et référence.'],
    }) },
  // [SPEC] [RANG]
  { id: 'sti2spec-sapp-legende', domaine: DOM, niveau: 1, titre: 'Compléter la légende d’un spectre',
    construire: () => ({
      enonce: 'Un capteur collé sur un ventilateur délivre une tension périodique. Un technicien imprime son spectre d’amplitude, mais les légendes A, B, C et D sont effacées. Le ventilateur est gris, date de 2019 et pèse 3 kg.',
      schema: spec('Tension du capteur', [sp(son(50, [1, 0.5, 0.3], 0.7), 200, 50, 10, { lettres: [['A', 9, 0.86], ['B', 50, 1.09], ['C', 100, 0.64], ['D', 172, 0.1]] })]),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on retrouver ?', aide: 'Les légendes d’un spectre.',
          o: [V('Le nom des raies et de l’axe', 'On identifie les éléments du spectre.'), F('La masse du ventilateur, en kg', 'La masse ne figure pas sur un spectre.'), F('La puissance du moteur, en watts', 'Le spectre ne la donne pas.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à nommer les raies ?', aide: 'Les raies se repèrent par leur fréquence.',
          o: [F('La position des raies', 'Elle donne leur fréquence.'), V('L’année 2019 du ventilateur', 'Elle ne change pas le spectre.'), F('La hauteur des raies', 'Elle donne leur amplitude.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment traduire la raie à 0 Hz ?', aide: 'Une tension qui ne varie pas.',
          o: [F('Un harmonique de rang 1, en Hz', 'Le rang 1 est le fondamental, à 50 Hz.'), F('Le fondamental, en V', 'Le fondamental est la première raie non nulle.'), V('Une composante continue, en V', 'La raie à 0 Hz est la valeur moyenne.')] },
      ],
      retenir: ['Horizontal : la fréquence. Vertical : l’amplitude.', 'Les harmoniques sont aux multiples entiers du fondamental.'],
    }) },
];

const FLUTE = son(440, [1, 0.5, 0.2]), DIAPASON = son(440, [1]);
export const STI2SPEC_ANA = [
  // [TIMB] [SPEC]
  { id: 'sti2spec-ana-diapason', domaine: DOM, titre: 'Le diapason et la flûte',
    enonce: 'Un micro relié à un analyseur donne le spectre d’un diapason jouant un la₃. On remplace le diapason par une flûte jouant la même note.',
    schema: spec('En haut, le diapason ; en bas, la flûte', [sp(DIAPASON, 1760, 440, 110, { h: 96, pas: 0.4, fin: 0.2 }), sp(FLUTE, 1760, 440, 110, { h: 96, pas: 0.4, fin: 0.2 })]),
    q: 'Que devient le spectre ?', options: [
      F('Le fondamental monte en fréquence', 'La note est la même.'), V('Des harmoniques apparaissent', 'Le fondamental ne bouge pas.'), F('Le spectre ne change pas', 'Le timbre diffère.')],
    justification: { q: 'Pourquoi ?', options: [
      F('un instrument à vent décale toujours son fondamental', 'La note fixe le fondamental.'), V('même hauteur, mais un autre timbre', 'Les harmoniques donnent le timbre.'), F('une flûte joue plus fort, donc forcément plus aigu', 'L’intensité ne change pas la hauteur.')] } },
  // [DEC] [SPEC]
  { id: 'sti2spec-ana-chargeur', domaine: DOM, titre: 'La tension d’un chargeur usé',
    enonce: 'La tension de sortie d’un chargeur devrait être parfaitement continue. En vieillissant, elle s’est mise à onduler. Un analyseur donne son spectre.',
    schema: spec('Tension de sortie du chargeur', [sp({ ...son(100, [1.5, 0.5]), dc: 5 }, 300, 100, 20, { aMax: 6, pas: 1, fin: 0.5 })]),
    q: 'On remplace le chargeur par un neuf, qui fonctionne bien. Que voit-on sur son spectre ?', options: [
      V('Seulement la raie à 0 Hz', 'Une tension continue ne varie pas.'),
      F('Seulement la raie à 100 Hz', 'Elle correspond à l’ondulation, qui a disparu.'),
      F('Aucune raie, car la tension ne varie plus', 'La composante continue a une raie, à 0 Hz.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les raies à 100 Hz et 200 Hz forment la composante continue', 'Une composante continue a une fréquence nulle.'),
      V('l’ondulation est la somme des sinusoïdes à 100 Hz et 200 Hz', 'Sans ondulation, il reste la composante continue.'),
      F('un spectre ne montre que les signaux qui varient dans le temps', 'Il montre aussi la composante continue, à 0 Hz.'),
    ] } },
  // [FOND] [TIMB]
  { id: 'sti2spec-ana-recul', domaine: DOM, titre: 'L’avertisseur de recul',
    enonce: 'L’avertisseur de recul d’un camion émet un son pur. Le constructeur le remplace par un modèle plus grave, qui émet aussi un son pur de même amplitude.',
    schema: spec('Modèle actuel', [sp(son(1250, [1]), 2500, 500, 250)]),
    q: 'Comment le spectre du second modèle diffère-t-il ?', options: [
      F('La raie est au même endroit, mais elle est plus basse', 'La hauteur d’une raie est son amplitude, inchangée ici.'),
      F('Une deuxième raie apparaît à gauche de la première', 'Un son pur n’a qu’une raie.'),
      V('L’unique raie est déplacée vers la gauche', 'Plus grave : fréquence plus petite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un son plus grave a un fondamental de fréquence plus petite', 'Et un son pur n’a que son fondamental.'),
      F('un son plus grave contient toujours davantage d’harmoniques', 'Le nombre d’harmoniques agit sur le timbre.'),
      F('un son plus grave a toujours une amplitude plus petite', 'Hauteur et amplitude sont indépendantes.'),
    ] } },
  // [FOND] [SPEC]
  { id: 'sti2spec-ana-faible', domaine: DOM, titre: 'Un fondamental discret',
    enonce: 'Un micro enregistre une note de basson. Sur le spectre, la première raie, à 200 Hz, est plus petite que la deuxième.',
    schema: spec('Note de basson', [sp(son(200, [0.3, 1, 0.7, 0.4]), 1000, 200, 50)]),
    q: 'Quelle est la fréquence de cette note ?', options: [
      F('400 Hz, la fréquence de la raie la plus haute', 'La hauteur des raies ne désigne pas le fondamental.'),
      V('200 Hz, la fréquence de la première raie', 'Toutes les raies sont des multiples de 200 Hz.'),
      F('800 Hz, la fréquence de la dernière raie', 'C’est l’harmonique de rang 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le fondamental est toujours la raie de plus grande amplitude', 'Ce spectre montre le contraire.'),
      F('le fondamental est la moyenne des fréquences présentes', 'C’est la fréquence du signal, pas une moyenne.'),
      V('les autres raies sont à des multiples entiers de 200 Hz', '400, 600 et 800 Hz : rangs 2, 3 et 4.'),
    ] } },
];

export const STI2SPEC_VAL = [
  // [RANG]
  P({ id: 'sti2spec-val-multiple', domaine: DOM, niveau: 2, titre: 'Un harmonique à 250 Hz ?', plausible: false,
    enonce: 'Un technicien analyse le ronflement d’un transformateur. La période du signal correspond à une fréquence de 100 Hz. Il relève aussi une petite raie à 250 Hz et écrit : « 250 Hz est un harmonique du ronflement ».',
    schema: spec('Bruit relevé près du transformateur', [{ type: 'spectre', raies: [{ f: 100, a: 1 }, { f: 200, a: 0.6 }, { f: 250, a: 0.2 }, { f: 300, a: 0.3 }], fMax: 400, pasF: 100, finF: 50, aMax: 1.2, pas: 0.2, fin: 0.1 }]),
    reperes: [['Harmonique', 'multiple entier du fondamental'], ['Bruit de fond', 'raies sans lien avec le signal']],
    estimation: { q: 'Quel rang trouve-t-on pour la raie à 250 Hz ?', aide: 'Divisez 250 par 100.', conclusion: 'n = frac(250|100) = 2,5 : ce n’est pas un nombre entier.', options: [
      F('2, qui est bien entier', 'Le rang 2 est à 200 Hz.'),
      F('3, qui est bien entier', 'Le rang 3 est à 300 Hz.'),
      V('2,5, qui n’est pas entier', '250 divisé par 100.'),
    ] },
    ver: 'Un harmonique a une fréquence multiple entier de celle du signal. La raie à 250 Hz vient d’une autre source.',
    q2: 'Quelle erreur le technicien fait-il ?',
    options: [F('Il confond la période avec la fréquence', 'La fréquence est bien utilisée.'), V('Il appelle harmonique un rang non entier', 'Un harmonique a un rang entier.'), F('Il prend la raie principale pour du bruit', 'La raie à 100 Hz est bien le ronflement.')] }),
  // [FOND] [TIMB]
  P({ id: 'sti2spec-val-corde', domaine: DOM, niveau: 2, titre: 'Une corde de violon bien accordée ?', plausible: false,
    enonce: 'La corde de la d’un violon doit donner une note de fréquence 440 Hz. Un élève mesure la période du son : 2,5 ms. Il annonce : « la corde est accordée ». L’orchestre tolère un écart de 2 Hz.',
    schema: { type: 'sti2Spec', vue: 'signal', titre: 'Son de la corde', panneaux: [sg(son(400, [1, 0.6, 0.3]), 0.010, 0.001, { finT: 0.0005 })] },
    reperes: [['Note la du diapason', '440 Hz, référence des musiciens'], ['Fréquence', 'nombre de périodes par seconde']],
    estimation: { q: 'Quelle est la fréquence de cette corde ?', aide: 'f = frac(1|T), avec T en secondes.', conclusion: 'f = frac(1|0,0025) = 400 Hz.', options: [
      F('environ 440 Hz', 'La période serait un peu plus courte : environ 2,3 ms.'),
      V('environ 400 Hz', '1 divisé par 0,0025.'),
      F('environ 250 Hz', 'La période serait de 4 ms.'),
    ] },
    ver: 'La corde donne 400 Hz au lieu de 440 Hz : l’écart de 40 Hz dépasse largement les 2 Hz tolérés. La corde est trop grave.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [F('Il confond la fréquence avec l’amplitude', 'Il a bien mesuré une durée.'), F('Il mesure une période deux fois trop petite', 'La période est bien de 2,5 ms.'), V('Il n’a pas converti la période en fréquence', 'La fréquence vaut 400 Hz, pas 440.')] }),
  // [TRANS]
  P({ id: 'sti2spec-val-enregistreur', domaine: DOM, niveau: 2, titre: 'L’enregistreur d’un ornithologue', plausible: false,
    enonce: 'Un ornithologue veut enregistrer un chant d’oiseau sans changer son timbre. Le fondamental est à 3000 Hz et le chant contient des harmoniques jusqu’au rang 3. Son vieil enregistreur garde les fréquences de 100 Hz à 7000 Hz. Il affirme : « 3000 Hz est dans l’intervalle, donc tout va bien ».',
    schema: spec('Spectre du chant', [sp(son(3000, [1, 0.4, 0.2]), 12000, 3000, 1000)]),
    reperes: [['Harmonique de rang 3', 'trois fois le fondamental'], ['Timbre', 'dépend des harmoniques présents']],
    estimation: { q: 'Quelle est la plus haute fréquence à enregistrer ?', aide: 'f_n = n × f, pour le rang le plus élevé.', conclusion: 'f₃ = 3 × 3000 = 9000 Hz : c’est au-delà de 7000 Hz.', options: [
      F('3000 Hz', 'C’est la fréquence du fondamental seulement.'),
      F('6000 Hz', 'C’est l’harmonique de rang 2.'),
      V('9000 Hz', 'C’est l’harmonique de rang 3.'),
    ] },
    ver: 'L’harmonique de rang 3, à 9000 Hz, est perdu : le timbre du chant est modifié. L’enregistreur ne suffit pas.',
    q2: 'Quelle erreur l’ornithologue fait-il ?',
    options: [V('Il oublie les harmoniques du chant', 'Ils dépassent la limite de l’appareil.'), F('Il confond le fondamental avec le bruit', 'Le fondamental est bien identifié.'), F('Il choisit un intervalle beaucoup trop large', 'L’intervalle est au contraire trop étroit.')] }),
];
