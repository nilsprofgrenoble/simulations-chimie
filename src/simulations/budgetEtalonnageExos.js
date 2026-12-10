// Exercices ANA, VAL et S'APP de la simulation 401 « Où se cache mon incertitude ? » (BTS Métiers de la Chimie, Mesures et fiabilité). Préfixe : bie-.
// Capacités visées (jamais affichées) : comparer, à l'aide d'une relation fournie, le poids relatif des sources d'erreurs pour optimiser un processus
// de mesure ; évaluer une incertitude composée avec une formule fournie ; associer l'incertitude élargie à un niveau de confiance ; écrire U avec
// 2 chiffres significatifs ; distinguer erreur systématique et aléatoire ; comparer un résultat à une spécification pour décider.
// Situations propres au site (valeurs fictives, ordres de grandeur réalistes de dosages par étalonnage).
const DOM = 'Budget d’incertitude d’un dosage par étalonnage';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];

export const BIE_ANA = [
  { id: 'bie-ana-plus-grosse', domaine: DOM, titre: 'Où agir pour réduire l’incertitude ?',
    enonce: 'Le budget d’incertitude d’un dosage du nitrate par spectrophotométrie donne les parts suivantes : répétabilité de la préparation de l’échantillon 62 %, droite d’étalonnage 24 %, solution mère des étalons 9 %, verrerie de dilution 5 %. Le laboratoire veut réduire nettement l’incertitude.', q: 'Quel changement est le plus efficace ?', options: [
      V('refaire plusieurs préparations indépendantes de l’échantillon et moyenner', 'C’est la plus grosse part (62 %) : la réduire fait baisser nettement le total, car les incertitudes s’ajoutent en carrés.'),
      F('remplacer les pipettes graduées par des pipettes jaugées de meilleure classe', 'La verrerie ne pèse que 5 % : même divisée par deux, le total ne bouge presque pas.'),
      F('acheter une solution étalon certifiée pour les étalons de la droite', 'La solution mère ne pèse que 9 % : le gain serait faible.'),
      F('noter le résultat avec un chiffre significatif de plus dans la valeur finale', 'Écrire plus de chiffres ne change pas l’incertitude de la mesure.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on additionne les carrés des incertitudes : la plus grosse source domine', 'Réduire une source qui pèse peu ne change presque pas la racine de la somme des carrés.'),
      F('toutes les sources comptent autant, il suffit donc d’en réduire une seule', 'Les parts sont très différentes : 62 % contre 5 %.'),
      F('la répétabilité est la seule source qui existe vraiment dans ce dosage', 'Les autres sources existent, mais elles pèsent peu ici.'),
    ] } },
  { id: 'bie-ana-relire', domaine: DOM, titre: 'Relire trois fois la même cuve',
    enonce: 'Dans un dosage par étalonnage, la plus grosse part de l’incertitude vient de la répétabilité de la préparation de l’échantillon (prise d’essai, dilution, mesure). Un technicien mesure trois fois de suite l’absorbance de la même cuve et fait la moyenne des trois lectures.', q: 'Que devient la part « préparation de l’échantillon » ?', options: [
      V('elle ne diminue presque pas', 'Relire la même cuve ne répète que la lecture de l’appareil : les écarts dus à la prise d’essai et à la dilution restent les mêmes.'),
      F('elle est divisée par √3', 'Ce serait vrai pour trois préparations indépendantes, pas pour trois lectures de la même cuve.'),
      F('elle est divisée par 3', 'Même pour trois préparations indépendantes, l’incertitude ne serait divisée que par √3.'),
      F('elle devient nulle', 'Aucune répétition n’annule une incertitude.'),
    ],
    justification: { q: 'Que faudrait-il faire pour vraiment réduire cette part ?', options: [
      V('refaire la prise d’essai, la dilution et la mesure, plusieurs fois', 'Des préparations indépendantes font varier tout ce qui peut varier : leur moyenne est plus sûre.'),
      F('lire la cuve encore plus de fois pour moyenner les écarts de lecture', 'Plus de lectures de la même cuve ne répètent toujours que l’affichage.'),
      F('changer de longueur d’onde pour s’éloigner du maximum d’absorption', 'La longueur d’onde n’est pas la source de cette dispersion.'),
    ] } },
  { id: 'bie-ana-commune', domaine: DOM, titre: 'Toute la classe utilise la même solution mère',
    enonce: 'Dans une classe, les 12 groupes dosent le même échantillon. Tous préparent leurs étalons à partir de la même solution mère, qui est en réalité 1 % moins concentrée que ce qui est écrit sur le flacon. On compare les 12 résultats entre eux.', q: 'Cette erreur de 1 % se voit-elle dans la dispersion des 12 résultats ?', options: [
      V('non : elle décale tous les résultats dans le même sens', 'L’erreur est commune à tous les groupes : elle déplace tout le nuage de résultats sans l’étaler.'),
      F('oui : les résultats sont plus dispersés', 'Une erreur commune n’étale pas les résultats : elle les décale tous ensemble.'),
      F('oui : un groupe sur deux trouve 1 % de trop', 'Tous les groupes utilisent la même solution : ils sont tous décalés du même côté.'),
      F('non, car 1 % est toujours négligeable', 'Ce n’est pas une question de taille : même une grande erreur commune ne se voit pas dans la dispersion.'),
    ],
    justification: { q: 'Comment appelle-t-on cette erreur pour la classe ?', options: [
      V('une erreur systématique, qui touche la justesse', 'Une erreur commune décale toutes les mesures : c’est un défaut de justesse.'),
      F('une erreur aléatoire, qui touche la fidélité', 'Une erreur aléatoire étalerait les résultats autour de la valeur vraie.'),
      F('une erreur de lecture', 'La lecture n’est pas en cause : c’est la concentration de la solution mère.'),
    ] } },
];

export const BIE_VAL = [
  P({ id: 'bie-val-somme', domaine: DOM, niveau: 2, titre: 'Additionner les incertitudes relatives', plausible: false,
    enonce: 'Dans un dosage, trois sources indépendantes ont pour incertitudes relatives 0,8 %, 0,6 % et 0,4 %. Un élève écrit : « L’incertitude relative composée vaut 0,8 + 0,6 + 0,4 = 1,8 %. » La relation fournie est : (u/m)² = somme des carrés des incertitudes relatives.',
    reperes: [['Sources', '0,8 % ; 0,6 % ; 0,4 %'], ['Relation fournie', 'somme des carrés, puis racine']],
    estimation: { q: 'Quel ordre de grandeur donne la relation fournie ?', aide: 'Calculez 0,8² + 0,6² + 0,4², puis la racine.', conclusion: '√(0,64 + 0,36 + 0,16) = √1,16 ≈ 1,1 %, bien moins que 1,8 %.', options: [
      V('environ 1,1 %', '√(0,64 + 0,36 + 0,16) ≈ 1,08 %.'),
      F('environ 1,8 %', 'C’est la simple somme : la relation fournie additionne les carrés.'),
      F('environ 0,8 %', 'Le total est toujours au moins égal à la plus grosse source, mais il dépasse 0,8 % ici.'),
    ] },
    ver: 'Avec des sources indépendantes, on additionne les carrés : √(0,8² + 0,6² + 0,4²) ≈ 1,1 %. La somme simple (1,8 %) surestime l’incertitude.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a additionné les incertitudes au lieu de leurs carrés', 'Des erreurs indépendantes se compensent en partie : on combine en somme quadratique.'),
      F('il aurait dû garder seulement la plus grosse source, sans rien ajouter', 'Les autres sources comptent aussi, même si la plus grosse domine.'),
      F('il aurait dû multiplier les incertitudes entre elles', 'On ne multiplie pas des incertitudes entre elles.'),
    ] }),
  P({ id: 'bie-val-decision', domaine: DOM, niveau: 2, titre: 'Comprimé déclaré conforme', plausible: false,
    enonce: 'Un fabricant accepte les comprimés qui contiennent entre 13,3 et 14,7 mg de fer. Un dosage donne m = 13,45 ± 0,30 mg (incertitude élargie, niveau de confiance d’environ 95 %). L’analyste écrit : « 13,45 mg est dans la fourchette : le comprimé est conforme. »',
    reperes: [['Fourchette', '13,3 à 14,7 mg'], ['Résultat', '13,45 ± 0,30 mg']],
    estimation: { q: 'Entre quelles valeurs la masse vraie se trouve-t-elle très probablement ?', aide: 'Calculez m − U et m + U.', conclusion: 'Entre 13,15 et 13,75 mg : la zone passe sous la limite de 13,3 mg.', options: [
      V('entre 13,15 et 13,75 mg', 'm − U = 13,15 mg et m + U = 13,75 mg.'),
      F('entre 13,30 et 14,70 mg', 'C’est la fourchette du fabricant, pas la zone du résultat.'),
      F('exactement 13,45 mg', 'Un résultat de mesure n’est jamais exact : il faut tenir compte de U.'),
    ] },
    ver: 'La zone 13,15 à 13,75 mg chevauche la limite basse de 13,3 mg : la masse vraie pourrait être sous la limite. On ne peut pas déclarer le comprimé conforme avec cette incertitude.',
    q2: 'Que faudrait-il faire ?',
    options: [
      V('réduire l’incertitude (plus grosse source) puis refaire le dosage', 'Avec une zone plus étroite, on pourra peut-être conclure.'),
      F('arrondir le résultat à 13,5 mg pour sortir de la zone d’incertitude', 'Arrondir ne change pas la zone où se trouve la masse vraie.'),
      F('déclarer le comprimé non conforme dès maintenant, sans autre mesure', 'La zone est en grande partie dans la fourchette : on ne peut pas non plus conclure à la non-conformité.'),
    ] }),
  P({ id: 'bie-val-ecriture-ok', domaine: DOM, niveau: 1, titre: 'Écrire un résultat avec son incertitude élargie', plausible: true,
    enonce: 'Un calcul donne m = 13,5187 mg et une incertitude élargie U = 0,2934 mg (k = 2). Un élève écrit : « m = 13,52 ± 0,29 mg (k = 2, niveau de confiance ≈ 95 %). »',
    reperes: [['Règle', 'U avec 2 chiffres significatifs, m arrondie au même rang']],
    estimation: { q: 'À quel rang U = 0,2934 mg arrondie à 2 chiffres significatifs s’arrête-t-elle ?', aide: 'Les deux premiers chiffres non nuls de 0,2934 sont 2 et 9.', conclusion: 'U = 0,29 mg : au centième de mg, et m = 13,52 mg au même rang.', options: [
      V('au centième de mg (0,29)', 'Deux chiffres significatifs : 2 et 9.'),
      F('au dixième de mg (0,3)', 'C’est un seul chiffre significatif.'),
      F('au millième de mg (0,293)', 'C’est trois chiffres significatifs.'),
    ] },
    ver: 'U = 0,29 mg (2 chiffres significatifs), m arrondie au même rang : 13,52 mg. Le facteur d’élargissement et le niveau de confiance sont indiqués : l’écriture est correcte.',
    q2: 'Pourquoi indiquer k = 2 ou le niveau de confiance ?',
    options: [
      V('pour que le lecteur sache quelle probabilité la zone annonce', 'Une même incertitude-type donne des zones différentes selon k.'),
      F('parce que la mesure a été faite deux fois, k = 2', 'k n’est pas le nombre de mesures.'),
      F('parce que U doit toujours être doublée à la main avant d’être rendue', 'k est le facteur d’élargissement, déjà inclus dans U.'),
    ] }),
];

const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const NBSP = s => s.replace(/ /g, ' ');
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });

export const BIE_SAPP = [
  {
    id: 'bie-sapp-composee', domaine: DOM, titre: 'Incertitude composée d’un dosage par étalonnage', noms: ['Incertitude relative composée', 'Incertitude élargie'],
    gen: () => ({ e: tire([0.6, 0.7, 0.8]), d: tire([0.3, 0.4]), s: tire([0.2, 0.5, 0.6]), v: tire([0.2, 0.3]), m: tire([12.8, 13.4, 14.1]), n: tire([5, 6, 8]) }),
    build: epure((p, q) => {
      const ur = Math.sqrt(p.e ** 2 + p.d ** 2 + p.s ** 2 + p.v ** 2);
      const tokens = {
        e: tok(`${nbf(p.e)} %`, 'Préparation de l’échantillon (relative)', p.e, '%'), d: tok(`${nbf(p.d)} %`, 'Droite d’étalonnage (relative)', p.d, '%'),
        s: tok(`${nbf(p.s)} %`, 'Solution mère des étalons (relative)', p.s, '%'), v: tok(`${nbf(p.v)} %`, 'Verrerie de dilution (relative)', p.v, '%'),
        m: tok(`${nbf(p.m)} mg`, 'Masse de fer trouvée', p.m, 'mg'), n: tok(`${p.n} étalons`, 'Nombre d’étalons de la gamme', p.n, ''),
        ur: tok(`${nbf(ur, 2)} %`, 'Incertitude relative composée', ur, '%'), k: tok('k = 2', 'Facteur d’élargissement', 2, ''),
      };
      const raisons = { n: 'Le nombre d’étalons est déjà pris en compte dans l’incertitude de la droite.', m: 'La masse ne sert pas à combiner des incertitudes relatives.' };
      return q === 0
        ? { tokens, derivees: ['frac(u|m) = sqrt(somme des carrés des incertitudes relatives)'], texte: ['Un dosage du fer, avec une gamme de ', T('n'), ', donne m = ', T('m'), '. Les sources indépendantes ont pour incertitudes relatives : préparation de l’échantillon ', T('e'), ', droite ', T('d'), ', solution mère ', T('s'), ', verrerie ', T('v'), '. Quelle est l’incertitude relative composée ?'], utiles: ['e', 'd', 's', 'v'],
          raisons, cherche: { bonne: 'L’incertitude relative composée (en %)', faux: ['La masse de fer du comprimé', 'L’incertitude élargie en mg', 'Le nombre d’étalons'] }, manque: null, solution: { txt: 'frac(u|m) = sqrt(somme des carrés des quatre incertitudes relatives)', val: ur, u: '%' } }
        : { tokens, derivees: ['U = k × frac(u|m) × m'], texte: ['Un dosage du fer donne m = ', T('m'), ' avec une incertitude relative composée de ', T('ur'), ', obtenue avec une gamme de ', T('n'), '. On choisit ', T('k'), '. Quelle est l’incertitude élargie U ?'], utiles: ['m', 'ur', 'k'],
          raisons, cherche: { bonne: 'L’incertitude élargie U (en mg)', faux: ['L’incertitude relative composée', 'Le nombre d’étalons', 'La part de la plus grosse source'] }, manque: null, solution: { txt: 'U = k × frac(u|m) × m', val: 2 * ur / 100 * p.m, u: 'mg' } };
    }),
  },
];
