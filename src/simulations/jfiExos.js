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
    enonce: 'Un pH-mètre est plongé dans un tampon de pH certifié 7,00. Six lectures successives donnent 7,21 ; 7,20 ; 7,22 ; 7,19 ; 7,21 ; 7,20 (moyenne 7,205, étendue 0,03). On change l’étalonnage pour supprimer le décalage qui affectait toutes les lectures de la même valeur, puis on refait six lectures dans le même tampon.', q: 'Que prévoit-on pour la moyenne et pour la dispersion des nouvelles lectures ?', options: [
      V('la moyenne se rapproche de 7,00 ; la dispersion reste voisine', 'La correction supprime l’erreur systématique (justesse) ; les fluctuations aléatoires des lectures (fidélité) ne sont pas modifiées.'),
      F('la moyenne se rapproche de 7,00 et la dispersion diminue aussi, car l’appareil est mieux réglé', 'On a confondu justesse et fidélité : corriger un décalage ne resserre pas les lectures.'),
      F('la moyenne reste vers 7,20, mais les lectures se resserrent', 'La correction agit sur le décalage de la moyenne, pas sur l’étalement des lectures.'),
      F('ni la moyenne ni la dispersion des lectures ne changent après le réglage', 'Retirer le décalage systématique rapproche la moyenne de la valeur certifiée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’étalonnage corrige l’erreur systématique (justesse), pas les fluctuations aléatoires', 'Hypothèse : le décalage est le même pour toutes les lectures ; les fluctuations restent aléatoires.'),
      F('corriger l’étalonnage rend aussi l’appareil plus fidèle, donc moins dispersé', 'La fidélité décrit la dispersion des lectures : elle dépend des fluctuations aléatoires, pas du décalage.'),
      F('la dispersion des lectures dépend seulement de leur moyenne, pas de l’appareil', 'La dispersion se mesure par l’écart-type : elle ne dépend pas de la valeur moyenne.'),
    ] } },
  { id: 'jfi-ana-moyenner', domaine: DOM, titre: 'Pourquoi répéter une mesure',
    enonce: 'Un technicien mesure 4 fois la même grandeur dans les mêmes conditions et calcule la moyenne et son incertitude-type de type A. Il refait ensuite une série de 16 mesures, avec le même écart-type s des lectures. On suppose les mesures indépendantes, avec des fluctuations aléatoires de loi voisine de la loi normale.', q: 'Que devient l’incertitude-type de la moyenne en passant de 4 à 16 mesures ?', options: [
      F('elle est divisée par 4, comme le nombre de mesures', 'On a divisé par n, alors que l’incertitude-type de la moyenne diminue comme 1/√n.'),
      V('elle est divisée par 2', 'u(x̄) = frac(s|√n) : √16 = 4 et √4 = 2, donc le rapport est frac(2|4)... soit un facteur 2 sur l’incertitude.'),
      F('elle ne change pas : elle ne dépend que de s', 'Le nombre de mesures intervient : u(x̄) = frac(s|√n).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('u(x̄) = frac(s|√n) : multiplier n par 4 divise u(x̄) par 2', 'La moyenne de plusieurs mesures indépendantes fluctue moins qu’une mesure isolée, mais seulement comme 1/√n.'),
      F('u(x̄) = frac(s|n) : multiplier n par 4 divise u(x̄) par 4', 'Le diviseur est √n, pas n : la diminution est plus lente.'),
      F('quel que soit n, la moyenne est égale à la valeur vraie', 'Aucune moyenne n’est exactement la valeur vraie : elle est seulement moins dispersée.'),
    ] } },
  { id: 'jfi-ana-compatibilite', domaine: DOM, titre: 'Comparer un résultat à une référence',
    enonce: 'Un résultat est écrit pH = 4,12 avec une incertitude-type de 0,03 ; la valeur certifiée du tampon est 4,00. Critère retenu : compatible si l’écart est inférieur à 2 u (fluctuations de loi voisine de la loi normale). On refait la mesure avec un appareil trois fois moins précis (u = 0,09) et on lit encore 4,12.', q: 'Que devient la conclusion de la comparaison avec 4,00 ?', options: [
      F('elle reste « non compatible », car la valeur lue est la même', 'La conclusion dépend aussi de u, qui a changé : on compare l’écart à 2 u.'),
      V('le résultat devient compatible : l’écart 0,12 est inférieur à 2 u = 0,18', 'Avec u = 0,03, 2 u = 0,06 (non compatible) ; avec u = 0,09, 2 u = 0,18 : le même écart passe sous le seuil.'),
      F('le résultat se rapproche de 4,00, car l’appareil est moins précis que le précédent', 'La valeur lue ne change pas : seule l’incertitude, donc le seuil 2 u, change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus u est grande, plus l’intervalle est large : compatible ne veut pas dire plus juste', 'Un appareil moins précis rend le critère moins exigeant, sans rapprocher le résultat de la référence.'),
      F('un appareil moins précis donne une valeur plus proche de la référence, donc plus juste qu’avant', 'La valeur lue est la même : l’imprécision n’a pas rapproché le résultat.'),
      F('la compatibilité ne dépend jamais de l’incertitude-type de la mesure', 'Le critère compare l’écart à 2 u : la compatibilité dépend de u.'),
    ] } },
];

export const JFI_VAL = [
  P({ id: 'jfi-val-u-moyenne', domaine: DOM, niveau: 1, titre: 'Incertitude-type d’une moyenne', plausible: true,
    enonce: 'Cinq lectures indépendantes d’un pH-mètre ont une moyenne de 7,04 et un écart-type s = 0,03. Un élève annonce l’incertitude-type de la moyenne : u = 0,013.',
    reperes: [['Résolution d’un pH-mètre de paillasse', '0,01']],
    estimation: { q: 'Quelle incertitude-type attend-on à peu près pour la moyenne de ces cinq lectures indépendantes ?', aide: 'La moyenne de plusieurs lectures est moins dispersée qu’une lecture isolée, mais pas dans le rapport 5.', options: [
      V('de l’ordre de 0,01 : plus petite que 0,03, mais pas cinq fois', 'Le facteur de réduction est la racine carrée de 5, environ 2,2 : on attend environ 0,014.'),
      F('de l’ordre de 0,006 : 0,03 divisé par 5, le nombre de lectures', 'On a divisé par n au lieu de √n : la diminution est plus lente.'),
      F('de l’ordre de 0,03 : l’écart-type lui-même, sans changement', 'L’écart-type décrit les lectures isolées : la moyenne est moins dispersée.'),
    ] },
    ver: 'u = frac(s|√n) = frac(0,03|√5) ≈ 0,013 : le résultat de l’élève est correct (hypothèse : lectures indépendantes, mêmes conditions).',
    q2: 'Comment vérifier ce résultat ?',
    options: [
      V('en divisant l’écart-type par √5', 'C’est la relation du type A : u = frac(s|√n).'),
      F('en divisant l’écart-type par 5', 'On divise par √n, pas par n.'),
      F('en prenant l’écart-type lui-même, 0,03', 'L’écart-type décrit les lectures isolées ; la moyenne est moins dispersée.'),
    ] }),
  P({ id: 'jfi-val-compatible-faux', domaine: DOM, niveau: 2, titre: 'Une compatibilité trop vite annoncée', plausible: false,
    enonce: 'Un résultat est écrit pH = 3,52 avec une incertitude-type u = 0,03. Un technicien affirme qu’il est compatible avec la valeur certifiée 3,60, « car les deux valeurs diffèrent de moins de 0,1 ». Le critère de la classe est : écart < 2 u (fluctuations de loi voisine de la loi normale).',
    reperes: [['Étendue usuelle de l’échelle de pH en TP', 'de 0 à 14']],
    estimation: { q: 'Avec u = 0,03 et le critère de la classe, quel écart maximal accepte-t-on pour dire que le résultat est compatible ?', aide: 'Calculez 2 u, puis comparez avec l’écart entre 3,52 et 3,60.', conclusion: 'Le seuil est 2 u = 0,06 ; l’écart vaut 0,08 : il le dépasse. Le résultat n’est pas compatible, l’affirmation du technicien n’est pas plausible.', options: [
      V('moins de 0,06', '2 × 0,03 = 0,06 : au-delà, le résultat n’est pas compatible.'),
      F('moins de 0,1', 'Ce seuil fixe ne dépend pas de l’incertitude du résultat : il ne correspond pas au critère.'),
      F('moins de 0,03', 'On a comparé l’écart à u au lieu de 2 u : le critère de la classe est plus large.'),
    ] },
    ver: '2 u = 0,06 et l’écart vaut 0,08 : il dépasse 2 u. Le résultat n’est pas compatible avec 3,60. Le seuil « 0,1 » n’a aucun rapport avec l’incertitude du résultat.',
    q2: 'Quelle erreur a commise le technicien ?',
    options: [
      V('il a pris un seuil fixe, 0,1, au lieu de 2 u', 'Le seuil doit dépendre de l’incertitude du résultat.'),
      F('il a comparé l’écart à u seulement, au lieu de 2 u', 'Avec u, le seuil serait 0,03, encore plus strict : ce n’est pas ce qu’il a fait.'),
      F('il a comparé l’écart à la valeur mesurée elle-même', 'La valeur mesurée n’est pas un seuil d’écart.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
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
        nd: tok(`${p.nd} digits`, 'Nombre de digits dans la notice', p.nd, 'digits'), q: tok('0,1 µS/cm', 'Valeur d’un digit sur ce calibre', 0.1, 'µS/cm'),
        T: tok('25,0 °C', 'Température de la solution', 25, '°C'), t: tok('2 min', 'Durée de stabilisation de l’affichage', 2, 'min'),
      };
      const raisons = { T: 'La température de la solution ne figure pas dans la formule de la notice.', t: 'La durée de stabilisation n’intervient pas dans le calcul de l’incertitude de la notice.' };
      const debut = ['Un conductimètre affiche ', T('L'), ' dans une solution à ', T('T'), ', après ', T('t'), ' de stabilisation. Sa notice indique : ± (', T('pc'), ' de la lecture + ', T('nd'), '), un digit valant ', T('q'), '. '];
      return k === 0
        ? { tokens, derivees: ['a = frac(p|100) × L + n × q'], texte: [...debut, 'Quelle est la demi-étendue a de l’intervalle garanti ?'], utiles: ['L', 'pc', 'nd', 'q'], raisons,
          cherche: { bonne: 'La demi-étendue a de l’intervalle (en µS/cm)', faux: ['L’incertitude-type u', 'La conductivité vraie de la solution', 'La valeur d’un digit'] }, manque: null, solution: { txt: 'a = frac(p|100) × L + n × q', val: p.a, u: 'µS/cm' } }
        : { tokens, derivees: ['a = frac(p|100) × L + n × q', 'u = frac(a|√3)'], texte: [...debut, 'Quelle incertitude-type u retenir, en supposant une loi uniforme ?'], utiles: ['L', 'pc', 'nd', 'q'], raisons,
          cherche: { bonne: 'L’incertitude-type u de la mesure (en µS/cm)', faux: ['La demi-étendue a de l’intervalle', 'La lecture corrigée de la notice', 'La valeur d’un digit'] }, manque: null, solution: { txt: 'u = frac(a|√3) avec a = frac(p|100) × L + n × q', val: p.u, u: 'µS/cm' } };
    }),
  },
];
