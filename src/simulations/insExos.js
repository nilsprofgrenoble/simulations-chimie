// Exercices « Instruments de mesure » rattachés à la simulation 371 « Mesurer et évaluer l'incertitude » (première STL, SPCL, Instrumentation).
// Identifiants en jfi-…-ins- (motif de la 371 dans exosDeSim.js). Domaine : celui du chapitre de la 371.
// Capacités exigibles visées (annexe 4-2-2, « Instruments de mesure ») :
//  - choisir un instrument de mesure adapté en fonction de ses caractéristiques (résolution, temps de réponse, étendue de mesure) et du cahier des charges ;
//  - exploiter une notice utilisateur pour retrouver les caractéristiques d'un instrument ;
//  - évaluation de type A de l'incertitude-type avec un instrument gradué ou jaugé ;
//  - instrument à affichage numérique : incertitude-type à partir de la documentation constructeur ;
//  - estimer l'influence d'un changement de calibre sur l'incertitude-type et choisir le calibre adapté.
// Hypothèses (rappelées dans les énoncés) : notice « ± (p % de la lecture + n digits) » = demi-étendue a, loi uniforme, u = a/√3 ;
// graduation : a = d/2, loi uniforme, u = d/(2√3) ; verrerie jaugée : tolérance du fabricant = demi-étendue, loi uniforme ;
// type A : s écart-type expérimental (division par n − 1), u = s/√n. Situations propres au site (aucune du Moodle, liste interdite : plan_371).
import { JFI_DOM } from './jfiExos.js';
const DOM = JFI_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const INS1_ANA = [
  { id: 'jfi-ana-ins-reponse', domaine: DOM, titre: 'Suivre un refroidissement rapide',
    enonce: 'On veut relever toutes les 2 s la température d’un liquide qui refroidit vite. Deux thermomètres ont la même résolution (0,1 °C) et la même étendue (−20 à 150 °C) ; la notice indique un temps de réponse de 30 s pour le premier et de 1 s pour le second.', q: 'Lequel choisir ?', options: [
      F('le premier : un temps de réponse long donne une valeur plus stable', 'Une valeur « stable » mais en retard ne suit pas la température réelle.'),
      F('n’importe lequel, puisqu’ils ont la même résolution', 'La résolution ne dit pas si l’appareil suit une température qui change vite.'),
      V('le second, dont le temps de réponse vaut 1 s seulement', 'Il suit la température d’un relevé à l’autre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le temps de réponse doit rester court devant 2 s', 'Avec 30 s, chaque relevé indiquerait une température déjà dépassée.'),
      F('un temps de réponse court améliore la résolution', 'Ce sont deux caractéristiques différentes de la notice.'),
      F('l’étendue de mesure du premier est trop petite', 'Les deux étendues sont identiques.'),
    ] } },
  { id: 'jfi-ana-ins-etendue', domaine: DOM, titre: 'Quel calibre pour une tension de 15 V ?',
    enonce: 'Un voltmètre propose trois calibres : 2 V (digit 0,001 V), 20 V (digit 0,01 V) et 200 V (digit 0,1 V). On veut mesurer une tension continue d’environ 15 V. La notice est la même sur les trois calibres.', q: 'Quel calibre choisir ?', options: [
      F('2 V, au digit le plus fin', 'La tension dépasse l’étendue du calibre : l’appareil affiche un dépassement.'),
      V('le calibre 20 V, qui contient 15 V', 'C’est le plus petit calibre dont l’étendue contient 15 V.'),
      F('200 V, pour garder une grande marge de sécurité', 'L’affichage resterait possible, mais avec un digit dix fois plus grand.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un grand calibre donne toujours le résultat le plus juste', 'Sur un grand calibre, le digit est plus grand : l’incertitude-type augmente.'),
      V('choisir le plus petit calibre qui contient la valeur', 'Le digit y est le plus petit possible sans dépassement.'),
      F('le calibre doit être égal à la valeur mesurée', 'Il doit seulement la contenir.'),
    ] } },
  { id: 'jfi-ana-ins-calibre', domaine: DOM, titre: 'Passer à un calibre plus grand',
    enonce: 'Un ampèremètre affiche 0,153 A sur le calibre 2 A (digit 0,001 A). On passe au calibre 20 A (digit 0,01 A) : il affiche 0,15 A. Notice sur les deux calibres : ± (1 % de la lecture + 3 digits).', q: 'Comment évolue l’incertitude-type ?', options: [
      F('elle diminue, car l’affichage a moins de chiffres', 'Moins de chiffres affichés, c’est une information moins fine.'),
      F('elle reste la même, car la notice est la même', 'La part « digits » de la notice dépend du calibre.'),
      V('elle augmente nettement, d’un facteur 7 environ', 'a passe d’environ 0,0045 A à 0,0315 A : 3 digits de 0,01 A pèsent beaucoup plus lourd.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le pourcentage de la lecture est multiplié par 10', 'Le pourcentage reste 1 % ; c’est la valeur du digit qui change.'),
      V('la valeur d’un digit est 10 fois plus grande', 'La part 3 digits passe de 0,003 A à 0,03 A.'),
      F('le courant mesuré a changé', 'C’est le même courant, lu sur un autre calibre.'),
    ] } },
  { id: 'jfi-ana-ins-jauge', domaine: DOM, titre: 'Prélever 20,00 mL',
    enonce: 'Pour préparer une solution étalon, on doit prélever 20,00 mL d’une solution mère le plus précisément possible. On dispose d’une éprouvette graduée de 25 mL (graduée tous les 0,5 mL) et d’une pipette jaugée de 20 mL (tolérance ± 0,03 mL).', q: 'Quel instrument choisir ?', options: [
      V('la pipette jaugée de 20 mL, la plus précise', 'u ≈ frac(0,03|√3) ≈ 0,02 mL, contre environ 0,14 mL avec l’éprouvette.'),
      F('l’éprouvette, car elle permet de mesurer plusieurs volumes', 'La polyvalence ne rend pas la mesure plus précise.'),
      F('les deux se valent pour un volume de 20 mL', 'Leurs incertitudes-types diffèrent d’un facteur 8 environ.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une pipette jaugée n’a aucune incertitude', 'Elle a une tolérance, ± 0,03 mL ici.'),
      F('l’éprouvette n’est graduée qu’en litres entiers', 'Elle est graduée en mL, tous les 0,5 mL.'),
      V('tolérance bien inférieure à la demi-graduation', '0,03 mL contre 0,25 mL de demi-étendue.'),
    ] } },
];

export const INS1_VAL = [
  P({ id: 'jfi-val-ins-multimetre', domaine: DOM, niveau: 1, titre: 'L’incertitude-type d’un voltmètre', plausible: true,
    enonce: 'Un voltmètre affiche 4,523 V sur son calibre 20 V, où le digit vaut 0,001 V. Notice : ± (0,5 % de la lecture + 2 digits). En supposant une loi uniforme, un élève annonce u ≈ 0,014 V.',
    reperes: [['Lecture', '4,523 V'], ['Notice', '± (0,5 % + 2 digits)'], ['Digit', '0,001 V']],
    estimation: { q: 'Quelle est la demi-étendue a ?', aide: 'a = frac(0,5|100) × lecture + 2 × 0,001 V.', conclusion: 'a ≈ 0,0226 + 0,002 ≈ 0,025 V, puis u = frac(a|√3) ≈ 0,014 V.', options: [
      F('0,0226 V, part de la lecture seule', 'Il manque les 2 digits.'),
      V('environ 0,025 V, les deux parts', '0,0226 + 0,002.'),
      F('0,002 V, part des digits seule', 'Il manque la part proportionnelle à la lecture.'),
    ] },
    ver: 'a = 0,0226 + 0,002 ≈ 0,0246 V ; u = frac(0,0246|√3) ≈ 0,014 V. L’affirmation est plausible.',
    q2: 'Comment le justifier ?',
    options: [
      V('u = frac(a|√3) ≈ 0,014 V', 'Loi uniforme sur l’intervalle de la notice.'),
      F('u = a = 0,025 V', 'a est la demi-étendue ; u est plus petite d’un facteur √3.'),
      F('u = 0,5 % de 4,523 V, soit 0,023 V', 'Il faut aussi les digits, puis diviser par √3.'),
    ] }),
  P({ id: 'jfi-val-ins-burette', domaine: DOM, niveau: 1, titre: 'Lire une burette graduée', plausible: false,
    enonce: 'Une burette est graduée tous les 0,1 mL. Pour une lecture unique du niveau, un élève écrit : « l’incertitude-type de lecture vaut u = 0,1 mL ».',
    reperes: [['Graduation', '0,1 mL'], ['Lectures', '1']],
    estimation: { q: 'Quelle demi-étendue prendre pour une lecture ?', aide: 'On prend une demi-graduation.', conclusion: 'a = 0,05 mL ; loi uniforme : u = frac(0,05|√3) ≈ 0,03 mL.', options: [
      F('0,1 mL', 'C’est une graduation entière.'),
      V('0,05 mL', 'Une demi-graduation.'),
      F('0,01 mL', 'Le volume ne se lit pas au centième sur cette burette.'),
    ] },
    ver: 'u = frac(0,1|2√3) ≈ 0,029 mL, plus de trois fois moins que 0,1 mL. L’affirmation n’est pas plausible.',
    q2: 'Quelle erreur repérer ?',
    options: [
      F('il fallait multiplier par √3', 'On divise par √3.'),
      V('la graduation n’est pas l’incertitude-type', 'u = frac(d|2√3) pour une loi uniforme.'),
      F('une burette n’a pas d’incertitude de lecture', 'Toute lecture sur une graduation en a une.'),
    ] }),
  P({ id: 'jfi-val-ins-repetee', domaine: DOM, niveau: 2, titre: 'Cinq prélèvements à la pipette jaugée', plausible: false,
    enonce: 'Pour contrôler une pipette jaugée de 10 mL, on pèse 5 prélèvements d’eau et on en déduit 5 volumes : écart-type expérimental s = 0,012 mL. Un élève annonce pour le volume moyen : « u = 0,012 × 5 = 0,060 mL ».',
    reperes: [['Nombre de prélèvements', '5'], ['Écart-type s', '0,012 mL']],
    estimation: { q: 'Comment obtenir l’incertitude-type de la moyenne ?', aide: 'Type A : u = frac(s|√n).', conclusion: 'u = frac(0,012|√5) ≈ 0,005 mL.', options: [
      V('diviser s par √5, racine carrée de n', 'La moyenne de 5 mesures est plus fiable qu’une mesure seule.'),
      F('multiplier s par 5, le nombre de mesures', 'Répéter les mesures ne peut pas augmenter l’incertitude de la moyenne.'),
      F('garder s tel quel pour la moyenne', 'C’est la dispersion d’une mesure isolée, pas celle de la moyenne.'),
    ] },
    ver: 'u = frac(0,012|√5) ≈ 0,0054 mL, environ 11 fois moins que 0,060 mL. L’affirmation n’est pas plausible.',
    q2: 'Quelle erreur repérer ?',
    options: [
      F('il fallait diviser par 5 et non par √5', 'Le diviseur est √n, pas n.'),
      F('il fallait utiliser la tolérance de la pipette', 'La question porte sur l’évaluation de type A à partir de la série.'),
      V('il a multiplié par n au lieu de diviser par √n', 'u = frac(s|√n) ≈ 0,005 mL.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const v2 = x => x.toFixed(2).replace('.', ','), v1 = x => x.toFixed(1).replace('.', ',');
export const INS1_SAPP = [
  {
    id: 'jfi-sapp-ins-calibre', domaine: DOM, titre: 'Une tension lue sur deux calibres', noms: ['Incertitude-type sur le calibre 20 V', 'Incertitude-type sur le calibre 200 V'],
    gen: () => { const L = tire([3.47, 7.81, 12.64, 16.93]), L2 = Math.round(L * 10) / 10; const a20 = 0.008 * L + 3 * 0.01, a200 = 0.008 * L2 + 3 * 0.1; return { L, L2, u20: a20 / Math.sqrt(3), u200: a200 / Math.sqrt(3) }; },
    build: epure((p, k) => {
      const tokens = {
        L: tok(`${v2(p.L)} V`, 'Lecture sur le calibre 20 V', p.L, 'V'), L2: tok(`${v1(p.L2)} V`, 'Lecture sur le calibre 200 V', p.L2, 'V'),
        pc: tok('0,8 %', 'Part proportionnelle à la lecture dans la notice', 0.8, '%'), nd: tok('3 digits', 'Nombre de digits dans la notice', 3, 'digits'),
        q20: tok('0,01 V', 'Valeur d’un digit sur le calibre 20 V', 0.01, 'V'), q200: tok('0,1 V', 'Valeur d’un digit sur le calibre 200 V', 0.1, 'V'),
        R: tok('10 MΩ', 'Résistance d’entrée du voltmètre', 10, 'MΩ'), t: tok('0,4 s', 'Durée d’une mesure', 0.4, 's'),
      };
      const raisons = { R: 'La résistance d’entrée ne figure pas dans la formule de la notice.', t: 'La durée d’une mesure n’intervient pas dans l’incertitude de la notice.' };
      const texte0 = ['Un voltmètre (résistance d’entrée ', T('R'), ', une mesure toutes les ', T('t'), ') affiche ', T('L'), ' sur le calibre 20 V, où un digit vaut ', T('q20'), ', puis ', T('L2'), ' sur le calibre 200 V, où un digit vaut ', T('q200'), '. Notice, la même sur les deux calibres : ± (', T('pc'), ' de la lecture + ', T('nd'), '). On suppose une loi uniforme. '];
      return k === 0
        ? { tokens, derivees: ['a = frac(p|100) × lecture + n × digit', 'u = frac(a|√3)'], texte: [...texte0, 'Quelle est l’incertitude-type u sur le calibre 20 V ?'], utiles: ['L', 'pc', 'nd', 'q20'], raisons: { ...raisons, L2: 'C’est la lecture de l’autre calibre.', q200: 'C’est le digit de l’autre calibre.' },
          cherche: { bonne: 'L’incertitude-type u sur le calibre 20 V (en V)', faux: ['La demi-étendue a (en V)', 'La tension lue (en V)', 'La valeur d’un digit (en V)'] }, manque: null, solution: { txt: 'u = frac(frac(0,8|100) × lecture + 3 × 0,01|√3)', val: p.u20, u: 'V' } }
        : { tokens, derivees: ['a = frac(p|100) × lecture + n × digit', 'u = frac(a|√3)'], texte: [...texte0, 'Quelle est l’incertitude-type u sur le calibre 200 V ?'], utiles: ['L2', 'pc', 'nd', 'q200'], raisons: { ...raisons, L: 'C’est la lecture de l’autre calibre.', q20: 'C’est le digit de l’autre calibre.' },
          cherche: { bonne: 'L’incertitude-type u sur le calibre 200 V (en V)', faux: ['La demi-étendue a (en V)', 'La tension lue (en V)', 'La valeur d’un digit (en V)'] }, manque: null, solution: { txt: 'u = frac(frac(0,8|100) × lecture + 3 × 0,1|√3)', val: p.u200, u: 'V' } };
    }),
  },
  {
    id: 'jfi-sapp-ins-pipette', domaine: DOM, titre: 'L’incertitude d’une pipette jaugée', noms: ['Incertitude-type u', 'Incertitude relative'],
    gen: () => { const [Vp, tol] = tire([[10, 0.02], [20, 0.03], [25, 0.03], [50, 0.05]]); const u = tol / Math.sqrt(3); return { Vp, tol, u, ur: 100 * u / Vp }; },
    build: epure((p, k) => {
      const tokens = {
        V: tok(`${v2(p.Vp)} mL`, 'Volume nominal de la pipette', p.Vp, 'mL'), tol: tok(`± ${v2(p.tol)} mL`, 'Tolérance donnée par le fabricant', p.tol, 'mL'),
        T: tok('20 °C', 'Température de la salle', 20, '°C'), m: tok('62 g', 'Masse de la pipette vide', 62, 'g'),
        c: tok('0,100 mol/L', 'Concentration de la solution prélevée', 0.1, 'mol/L'),
      };
      const raisons = { T: 'La température de la salle ne sert pas au calcul.', m: 'La masse de la pipette vide ne sert pas au calcul.', c: 'La concentration de la solution n’intervient pas dans l’incertitude sur le volume.' };
      const debut = ['Une pipette jaugée de ', T('V'), ' porte l’inscription ', T('tol'), '. On l’utilise dans une salle à ', T('T'), ' pour prélever une solution à ', T('c'), ' ; la pipette vide pèse ', T('m'), '. On prend la tolérance comme demi-étendue, avec une loi uniforme. '];
      return k === 0
        ? { tokens, derivees: ['u = frac(tolérance|√3)'], texte: [...debut, 'Quelle est l’incertitude-type u sur le volume prélevé ?'], utiles: ['tol'], raisons: { ...raisons, V: 'Le volume nominal ne change pas l’incertitude-type absolue.' },
          cherche: { bonne: 'L’incertitude-type u sur le volume (en mL)', faux: ['Le volume prélevé (en mL)', 'La tolérance (en mL)', 'L’incertitude relative (en %)'] }, manque: null, solution: { txt: 'u = frac(tolérance|√3)', val: p.u, u: 'mL' } }
        : { tokens, derivees: ['u = frac(tolérance|√3)', 'incertitude relative = frac(u|V) × 100'], texte: [...debut, 'Quelle est l’incertitude relative sur le volume, en % (grandeur sans unité) ?'], utiles: ['V', 'tol'], raisons,
          cherche: { bonne: 'L’incertitude relative frac(u|V) (en %)', faux: ['L’incertitude-type u (en mL)', 'La tolérance (en mL)', 'Le volume nominal (en mL)'] }, manque: null, solution: { txt: 'frac(u|V) × 100 avec u = frac(tolérance|√3)', val: p.ur, u: '%' } };
    }),
  },
];
