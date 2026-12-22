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
      enonce: 'Un guitariste joue la corde de la devant un accordeur électronique. L’écran affiche la note, une fréquence, une référence et l’état de la pile. Une aiguille indique si la corde est trop grave (à gauche) ou trop aiguë (à droite). La guitare pèse 2 kg.',
      schema: { type: 'sti2Spec', vue: 'accordeur', titre: 'Écran de l’accordeur', note: 'LA₁', frequence: '107,0', reference: '110,0' },
      etapes: [
        { id: 'grandeur', titre: 'La grandeur mesurée', q: 'Quelle grandeur l’accordeur mesure-t-il avec son micro ?', aide: 'L’unité est le hertz.',
          o: [F('L’amplitude du son produit par la corde', 'Une amplitude mesurée par un micro s’exprimerait en volts.'), V('La fréquence du fondamental', 'Elle est en hertz et fixe la hauteur de la note.'), F('La période du son, en secondes', 'Une période ne s’exprime pas en hertz.')] },
        { id: 'mesure', titre: 'Mesure ou référence ?', q: 'Quelle valeur correspond à la corde qui vient d’être jouée ?', aide: 'L’abréviation « réf. » signale la valeur à atteindre.',
          o: [V('107,0 Hz', 'C’est la valeur affichée à côté du nom de la note.'), F('110,0 Hz', 'C’est la référence : la fréquence d’une corde bien accordée.'), F('80 %', 'C’est la charge de la pile.')] },
        { id: 'ecart', titre: 'La corde est-elle juste ?', q: 'Que montre l’écran ?', aide: 'Regardez de quel côté penche l’aiguille.',
          o: [F('La corde est bien accordée', 'L’aiguille serait au centre.'), F('La corde est trop aiguë', 'L’aiguille pencherait à droite.'), V('La corde est trop grave', 'L’aiguille penche à gauche : 107,0 Hz est inférieur à 110,0 Hz.')] },
        { id: 'hauteur', titre: 'Le mot juste', q: 'Quelle qualité du son change quand le guitariste tend davantage la corde ?', aide: 'Un son est plus ou moins grave ou aigu.',
          o: [F('Son timbre seulement', 'Le timbre distingue deux instruments qui jouent la même note.'), V('Sa hauteur', 'La fréquence du fondamental augmente : le son est plus aigu.'), F('Son volume', 'Il dépend de la force avec laquelle on pince la corde.')] },
      ],
      retenir: ['La hauteur d’un son est la fréquence de son fondamental, en hertz.', 'Ne pas confondre valeur mesurée et valeur de référence.', 'Plus la fréquence est grande, plus le son est aigu.'],
    }) },
  // [SPEC] [RANG]
  { id: 'sti2spec-sapp-legende', domaine: DOM, niveau: 1, titre: 'Compléter la légende d’un spectre',
    construire: () => ({
      enonce: 'Un capteur de vibrations est collé sur le carter d’un ventilateur. Il délivre une tension périodique. Un technicien imprime son spectre d’amplitude, mais les légendes A, B, C et D sont effacées. Le ventilateur est gris et date de 2019.',
      schema: spec('Tension du capteur', [sp(son(50, [1, 0.5, 0.3], 0.7), 200, 50, 10, { lettres: [['A', 9, 0.86], ['B', 50, 1.09], ['C', 100, 0.64], ['D', 172, 0.1]] })]),
      etapes: [
        { id: 'a', titre: 'La raie A', q: 'Quelle légende convient à la raie A ?', aide: 'Lisez sa fréquence sur l’axe horizontal.',
          o: [F('Fondamental', 'Le fondamental n’est pas à 0 Hz.'), F('Harmonique de rang 1', 'Le rang 1 est le fondamental.'), V('Composante continue', 'Elle est à 0 Hz : elle ne varie pas dans le temps.')] },
        { id: 'b', titre: 'La raie B', q: 'Quelle légende convient à la raie B ?', aide: 'C’est la première raie après 0 Hz ; les autres sont à deux fois et trois fois sa fréquence.',
          o: [V('Fondamental', 'Sa fréquence est celle du signal.'), F('Valeur maximale du signal', 'Une raie donne l’amplitude d’une seule sinusoïde.'), F('Composante continue', 'Elle serait à 0 Hz.')] },
        { id: 'c', titre: 'La raie C', q: 'Quelle légende convient à la raie C ?', aide: 'Comparez sa position à celle de la raie B.',
          o: [F('Harmonique de rang 3', 'La raie de rang 3 est la suivante, à 150 Hz.'), V('Harmonique de rang 2', 'Sa fréquence est le double de celle du fondamental.'), F('Fondamental', 'Le fondamental est la raie B.')] },
        { id: 'd', titre: 'L’axe D', q: 'Quelle grandeur faut-il écrire le long de l’axe horizontal, près de D ?', aide: 'Un spectre n’a pas d’axe des temps.',
          o: [F('Le temps, en millisecondes', 'C’est l’axe de la courbe du signal, pas du spectre.'), F('L’amplitude, en volts', 'C’est l’axe vertical.'), V('La fréquence, en hertz', 'La position d’une raie donne sa fréquence.')] },
      ],
      retenir: ['Axe horizontal : fréquence. Axe vertical : amplitude.', 'Raie à 0 Hz : composante continue.', 'Les harmoniques sont aux multiples entiers de la fréquence du fondamental.'],
    }) },
];

const FLUTE = son(440, [1, 0.5, 0.2]), DIAPASON = son(440, [1]);
export const STI2SPEC_ANA = [
  // [TIMB] [SPEC]
  { id: 'sti2spec-ana-diapason', domaine: DOM, titre: 'Le diapason et la flûte',
    enonce: 'Un diapason et une flûte jouent la même note, un la₃. Un micro relié à un analyseur donne leurs spectres.',
    schema: spec('En haut, le diapason ; en bas, la flûte', [sp(DIAPASON, 1760, 440, 110, { h: 96, pas: 0.4, fin: 0.2 }), sp(FLUTE, 1760, 440, 110, { h: 96, pas: 0.4, fin: 0.2 })]),
    q: 'Comment comparer ces deux sons ?', options: [
      F('Même timbre, mais la flûte est plus aiguë', 'Les deux fondamentaux sont à 440 Hz.'),
      V('Même hauteur, mais des timbres différents', 'Même fondamental, harmoniques différents.'),
      F('Même hauteur et même timbre, car c’est la même note', 'La flûte a des harmoniques, pas le diapason.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la flûte a plus de raies, donc une fréquence plus élevée', 'La hauteur ne dépend que du fondamental.'),
      F('les raies les plus hautes ont la même amplitude', 'Cela ne dit rien de la hauteur ni du timbre.'),
      V('les fondamentaux sont à la même fréquence, les harmoniques diffèrent', 'Le son du diapason est pur, celui de la flûte est complexe.'),
    ] } },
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
    enonce: 'L’avertisseur de recul d’un camion émet un son pur. Le constructeur prépare un second modèle, plus grave, qui émet lui aussi un son pur de même amplitude.',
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
    reperes: [['Fréquence du ronflement', '100 Hz'], ['Raie étudiée', '250 Hz'], ['Rang', 'n = frac(f_n|f)']],
    estimation: { q: 'Quel rang trouve-t-on pour la raie à 250 Hz ?', aide: 'Divisez 250 par 100.', conclusion: 'n = frac(250|100) = 2,5 : ce n’est pas un nombre entier.', options: [
      F('2, qui est bien entier', 'Le rang 2 est à 200 Hz.'),
      F('3, qui est bien entier', 'Le rang 3 est à 300 Hz.'),
      V('2,5, qui n’est pas entier', '250 divisé par 100.'),
    ] },
    ver: 'Un harmonique a une fréquence multiple entier de celle du signal. La raie à 250 Hz vient d’une autre source.',
    q2: 'Quelle raie serait un harmonique de ce ronflement ?',
    options: [
      V('une raie à 400 Hz', '400 = 4 × 100 : rang 4.'),
      F('une raie à 150 Hz', '150 n’est pas un multiple entier de 100.'),
      F('une raie à 50 Hz', 'Un harmonique est à une fréquence supérieure à celle du fondamental.'),
    ] }),
  // [FOND] [TIMB]
  P({ id: 'sti2spec-val-corde', domaine: DOM, niveau: 2, titre: 'Une corde de violon bien accordée ?', plausible: false,
    enonce: 'La corde de la d’un violon doit donner une note de fréquence 440 Hz. Un élève mesure la période du son : 2,5 ms. Il annonce : « la corde est accordée ». L’orchestre tolère un écart de 2 Hz.',
    schema: { type: 'sti2Spec', vue: 'signal', titre: 'Son de la corde', panneaux: [sg(son(400, [1, 0.6, 0.3]), 0.010, 0.001, { finT: 0.0005 })] },
    reperes: [['Note attendue', '440 Hz'], ['Période mesurée', '2,5 ms = 0,0025 s'], ['Écart toléré', '2 Hz']],
    estimation: { q: 'Quelle est la fréquence de cette corde ?', aide: 'f = frac(1|T), avec T en secondes.', conclusion: 'f = frac(1|0,0025) = 400 Hz.', options: [
      F('environ 440 Hz', 'La période serait un peu plus courte : environ 2,3 ms.'),
      V('environ 400 Hz', '1 divisé par 0,0025.'),
      F('environ 250 Hz', 'La période serait de 4 ms.'),
    ] },
    ver: 'La corde donne 400 Hz au lieu de 440 Hz : l’écart de 40 Hz dépasse largement les 2 Hz tolérés. La corde est trop grave.',
    q2: 'Qu’est-ce qui n’est pas correct dans ce son ?',
    options: [
      F('son timbre, à cause des harmoniques', 'Les harmoniques sont normaux pour un violon.'),
      F('son amplitude, qui est trop faible', 'L’amplitude n’intervient pas dans l’accord.'),
      V('sa hauteur, qui est trop grave', '400 Hz au lieu de 440 Hz.'),
    ] }),
  // [TRANS]
  P({ id: 'sti2spec-val-enregistreur', domaine: DOM, niveau: 2, titre: 'L’enregistreur d’un ornithologue', plausible: false,
    enonce: 'Un ornithologue veut enregistrer un chant d’oiseau sans changer son timbre. Le fondamental est à 3000 Hz et le chant contient des harmoniques jusqu’au rang 3. Son vieil enregistreur garde les fréquences de 100 Hz à 7000 Hz. Il affirme : « 3000 Hz est dans l’intervalle, donc tout va bien ».',
    schema: spec('Spectre du chant', [sp(son(3000, [1, 0.4, 0.2]), 12000, 3000, 1000)]),
    reperes: [['Fondamental', '3000 Hz'], ['Harmoniques', 'rangs 2 et 3'], ['Enregistreur', '100 Hz à 7000 Hz']],
    estimation: { q: 'Quelle est la plus haute fréquence à enregistrer ?', aide: 'f_n = n × f, pour le rang le plus élevé.', conclusion: 'f₃ = 3 × 3000 = 9000 Hz : c’est au-delà de 7000 Hz.', options: [
      F('3000 Hz', 'C’est la fréquence du fondamental seulement.'),
      F('6000 Hz', 'C’est l’harmonique de rang 2.'),
      V('9000 Hz', 'C’est l’harmonique de rang 3.'),
    ] },
    ver: 'L’harmonique de rang 3, à 9000 Hz, est perdu : le timbre du chant est modifié. L’enregistreur ne suffit pas.',
    q2: 'Quel intervalle minimal faut-il ?',
    options: [
      F('de 100 Hz à 3000 Hz', 'Les harmoniques seraient perdus.'),
      V('de 3000 Hz à 9000 Hz', 'De la première raie à la dernière.'),
      F('de 6000 Hz à 9000 Hz', 'Le fondamental serait perdu.'),
    ] }),
];
