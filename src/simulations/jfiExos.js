// Exercices ANA, VAL et S'APP de la simulation 371 « Mesurer et évaluer l'incertitude » (première STL, SPCL, Instrumentation). Préfixe : jfi-.
// Capacités visées (jamais affichées) : justesse et fidélité ; moyenne, écart-type et incertitude-type de type A ; incertitude de type B d'une notice (p % de la lecture + n digits, loi uniforme) ;
// écriture du résultat ; compatibilité avec une valeur de référence (critère retenu : écart < 2 u).
// Situations propres au site (pH-mètre dans un tampon, conductimètre, pipette graduée) : aucune situation des documents Moodle de la séquence.
export const JFI_DOM = 'Mesurer et évaluer l’incertitude';
const DOM = JFI_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const JFI_ANA = [
  { id: 'jfi-ana-juste-fidele', domaine: DOM, titre: 'Fidèle sans être juste',
    enonce: 'Un pH-mètre est plongé dans un tampon de pH certifié 7,00. Six lectures successives donnent 7,21 ; 7,20 ; 7,22 ; 7,19 ; 7,21 ; 7,20.', q: 'Comment qualifier cette série de mesures ?', options: [
      F('juste et fidèle, car les lectures sont très proches les unes des autres', 'Des lectures groupées montrent la fidélité, mais leur valeur moyenne (7,205) est loin de 7,00 : la série n’est pas juste.'),
      F('juste, mais pas fidèle, car les lectures ne sont pas toutes identiques', 'Les lectures varient très peu (étendue 0,03) : la série est fidèle. C’est l’accord avec 7,00 qui manque.'),
      V('fidèle, mais pas juste : les lectures sont groupées, loin de 7,00', 'La fidélité décrit la dispersion des lectures ; la justesse, l’accord de leur moyenne avec la valeur de référence.'),
      F('ni juste ni fidèle, car aucune lecture ne vaut exactement 7,00', 'Aucune lecture exacte n’est exigée : la fidélité se juge sur la dispersion, la justesse sur la moyenne.'),
    ] },
  { id: 'jfi-ana-moyenner', domaine: DOM, titre: 'Pourquoi répéter une mesure',
    enonce: 'Un technicien mesure 16 fois la même grandeur dans les mêmes conditions et calcule la moyenne. Il constate que l’incertitude-type de cette moyenne est quatre fois plus petite que l’écart-type des lectures.', q: 'Comment l’expliquer ?', options: [
      F('parce que la moyenne est toujours égale à la valeur vraie', 'Aucune moyenne n’est exactement la valeur vraie ; elle est seulement moins dispersée qu’une lecture isolée.'),
      V('parce que u(x̄) = s/√n avec √16 = 4', 'L’incertitude-type de la moyenne diminue comme 1/√n : pour n = 16, elle vaut s/4.'),
      F('parce que u(x̄) = s/n avec n = 16', 'Le diviseur est √n, pas n : la diminution est plus lente que 1/n.'),
      F('parce que les 16 lectures ont été arrondies à 4 chiffres', 'L’arrondi des lectures n’explique pas ce rapport de 4.'),
    ] },
  { id: 'jfi-ana-notice-u', domaine: DOM, titre: 'De la notice à l’incertitude-type',
    enonce: 'La notice d’un conductimètre garantit que la valeur lue est exacte à ± 3 µS/cm près, sans autre information sur la répartition des valeurs possibles dans cet intervalle.', q: 'Quelle incertitude-type retenir ?', options: [
      F('u = 3 µS/cm, la demi-étendue de l’intervalle', 'La demi-étendue n’est pas une incertitude-type : on la divise pour tenir compte de la répartition des valeurs.'),
      V('u = frac(3|√3) ≈ 1,7 µS/cm, avec une loi uniforme', 'Toutes les valeurs de l’intervalle étant également possibles, on divise la demi-étendue par √3.'),
      F('u = frac(3|3) = 1 µS/cm, en divisant par le nombre de bornes', 'On divise par √3, pas par 3 ni par le nombre de bornes.'),
      F('u = 3 × √3 ≈ 5,2 µS/cm, pour être sûr de ne rien oublier', 'On ne multiplie pas par √3 : l’incertitude-type est plus petite que la demi-étendue.'),
    ] },
  { id: 'jfi-ana-compatibilite', domaine: DOM, titre: 'Comparer un résultat à une référence',
    enonce: 'Un résultat est écrit pH = 4,12 ± 0,03 (incertitude-type). La valeur certifiée du tampon est 4,00. On retient la convention : un résultat est compatible avec la référence si l’écart est inférieur à 2 u.', q: 'Que conclure ?', options: [
      F('compatible : l’écart (0,12) est plus petit que 4,12', 'Il faut comparer l’écart à 2 u, pas à la valeur mesurée.'),
      V('pas compatible : l’écart 0,12 dépasse 2 u = 0,06', 'L’écart vaut 4 u : bien au-delà de 2 u. On soupçonne une erreur systématique (étalonnage, par exemple).'),
      F('compatible : l’écart (0,12) est plus petit que 4 u', 'Le critère retenu est 2 u, pas 4 u.'),
      F('on ne peut pas conclure sans connaître le nombre de mesures', 'L’incertitude-type donnée suffit : elle tient déjà compte du nombre de mesures.'),
    ] },
];

export const JFI_VAL = [
  P({ id: 'jfi-val-doubler-n', domaine: DOM, niveau: 1, titre: 'Doubler le nombre de mesures', plausible: false,
    enonce: 'Un élève affirme : « Pour diviser par deux l’incertitude-type de ma moyenne, il me suffit de doubler le nombre de mesures. » L’écart-type des lectures est supposé inchangé.',
    reperes: [['Incertitude de la moyenne', 'u = frac(s|√n)']],
    ver: 'u = frac(s|√n) : pour la diviser par 2, il faut multiplier n par 4, pas par 2. Doubler n ne la divise que par √2 ≈ 1,4.',
    q2: 'Quelle est la bonne correction ?',
    options: [
      V('il faut multiplier le nombre de mesures par 4', 'Comme √4 = 2, quatre fois plus de mesures divisent u par 2.'),
      F('il faut multiplier le nombre de mesures par 8', 'Huit fois plus de mesures diviseraient u par √8 ≈ 2,8 : trop.'),
      F('l’affirmation est exacte pour n supérieur à 30', 'La relation u = s/√n ne dépend pas de la taille de la série.'),
    ] }),
  P({ id: 'jfi-val-u-moyenne', domaine: DOM, niveau: 1, titre: 'Incertitude-type d’une moyenne', plausible: true,
    enonce: 'Cinq lectures d’un pH-mètre ont une moyenne de 7,04 et un écart-type s = 0,03. Un élève annonce l’incertitude-type de la moyenne : u = 0,013.',
    reperes: [['Nombre de lectures', '5'], ['Écart-type', '0,03']],
    ver: 'u = frac(s|√n) = frac(0,03|√5) ≈ 0,013 : le résultat de l’élève est correct.',
    q2: 'Comment vérifier ce résultat ?',
    options: [
      V('en divisant l’écart-type par √5', 'C’est la relation du type A : u = s/√n.'),
      F('en divisant l’écart-type par 5', 'On divise par √n, pas par n.'),
      F('en prenant l’écart-type lui-même, 0,03', 'L’écart-type décrit les lectures isolées ; la moyenne est moins dispersée.'),
    ] }),
  P({ id: 'jfi-val-compatible-faux', domaine: DOM, niveau: 2, titre: 'Une compatibilité trop vite annoncée', plausible: false,
    enonce: 'Un résultat est écrit pH = 3,52 ± 0,03 (incertitude-type). Un technicien affirme qu’il est compatible avec la valeur certifiée 3,60, « car les deux valeurs diffèrent de moins de 0,1 ». Le critère de la classe est : écart < 2 u.',
    reperes: [['Écart à la référence', '0,08'], ['u', '0,03']],
    ver: '2 u = 0,06 et l’écart vaut 0,08 : il dépasse 2 u. Le résultat n’est pas compatible avec 3,60. Le seuil « 0,1 » n’a aucun rapport avec l’incertitude du résultat.',
    q2: 'Que faut-il comparer ?',
    options: [
      V('l’écart à la référence et 2 u', 'C’est le critère retenu : 0,08 est supérieur à 0,06.'),
      F('l’écart à la référence et une valeur fixée à l’avance, 0,1', 'Le seuil doit dépendre de l’incertitude, pas d’une valeur arbitraire.'),
      F('l’écart à la référence et la valeur mesurée', 'La valeur mesurée n’est pas un seuil d’écart.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// notice « ± (p % de la lecture + n digits) » : demi-étendue a = p/100 × L + n × q ; u = a / √3
export const JFI_SAPP = [
  {
    id: 'jfi-sapp-notice', domaine: DOM, titre: 'Incertitude-type d’une mesure d’après la notice', noms: ['Demi-étendue a', 'Incertitude-type u'],
    gen: () => { const L = tire([85.4, 112.6, 146.3, 171.8]), pc = tire([1, 1.5, 2]), nd = tire([1, 2, 3]), q = 0.1, a = pc / 100 * L + nd * q; return { L, pc, nd, q, a, u: a / Math.sqrt(3) }; },
    build: epure((p, k) => {
      const f = v => String(v).replace('.', ',');
      const tokens = {
        L: tok(`${f(p.L)} µS/cm`, 'Lecture affichée', p.L, 'µS/cm'), pc: tok(`${f(p.pc)} %`, 'Part proportionnelle à la lecture dans la notice', p.pc, '%'),
        nd: tok(`${p.nd} digits`, 'Nombre de digits dans la notice', p.nd, 'digits'), q: tok('0,1 µS/cm', 'Valeur d’un digit sur ce calibre', 0.1, 'µS/cm'),
        T: tok('25,0 °C', 'Température de la solution', 25, '°C'), t: tok('2 min', 'Durée de stabilisation de l’affichage', 2, 'min'),
      };
      const raisons = { T: 'La température de la solution ne figure pas dans la formule de la notice.', t: 'La durée de stabilisation n’intervient pas dans le calcul de l’incertitude de la notice.' };
      const debut = ['Un conductimètre affiche ', T('L'), ' dans une solution à ', T('T'), ', après ', T('t'), ' de stabilisation. Sa notice indique : ± (', T('pc'), ' de la lecture + ', T('nd'), '), un digit valant ', T('q'), '. '];
      return k === 0
        ? { tokens, derivees: ['a = frac(p|100) × L + n × q'], texte: [...debut, 'Quelle est la demi-étendue a de l’intervalle garanti ?'], utiles: ['L', 'pc', 'nd', 'q'], raisons,
          cherche: { bonne: 'La demi-étendue a de l’intervalle (en µS/cm)', faux: ['L’incertitude-type u', 'La conductivité vraie de la solution', 'La valeur d’un digit'] }, manque: null, solution: { txt: 'a = frac(p|100) × L + n × q', val: p.a, u: 'µS/cm' } }
        : { tokens, derivees: ['a = frac(p|100) × L + n × q', 'u = frac(a|√3)'], texte: [...debut, 'Quelle incertitude-type u retenir, en supposant une loi uniforme ?'], utiles: ['L', 'pc', 'nd', 'q'], raisons,
          cherche: { bonne: 'L’incertitude-type u de la mesure (en µS/cm)', faux: ['La demi-étendue a de l’intervalle', 'La lecture corrigée de la notice', 'La valeur d’un digit'] }, manque: null, solution: { txt: 'u = frac(a|√3) avec a = frac(p|100) × L + n × q', val: p.u, u: 'µS/cm' } };
    }),
  },
];
