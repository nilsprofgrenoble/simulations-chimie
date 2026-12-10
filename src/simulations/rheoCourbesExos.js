// Exercices ANA (prévoir sans calculer), VAL (plausible ?) et S'APP (repérer les données utiles) de la simulation 217
// « Courbes d'écoulement et de viscosité : lire un rhéogramme » (BTS MDC, formulation).
// Préfixe d'identifiants : rhc- ; domaine « Rhéologie ». Branchés dans AtelierAnalyserBanque.js (PREVOIR),
// AtelierValiderBanque.js et AtelierDonneesBanque.js. La famille REA (calculs) est dans RheoCourbesRealiser.jsx.
// Capacités du référentiel : « gradient de vitesse, contrainte de cisaillement, viscosité dynamique et cinématique » ;
// « identifier à partir de rhéogrammes (courbe de viscosité, courbe d'écoulement) les comportements : newtonien, plastique idéal,
// plastique non idéal, pseudoplastique, rhéoépaississant, thixotrope ».

const DOM = 'Rhéologie';
const NB = ' ';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = (o) => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const tire = (t) => t[Math.floor(Math.random() * t.length)];

// ───────────── ANA : prévoir sans calculer ─────────────
export const RHC_ANA = [
  { id: 'rhc-ana-newton', domaine: DOM, titre: 'Gradient triplé pour un fluide newtonien',
    enonce: 'Le glycérol est un fluide newtonien. Dans un viscosimètre, on triple le gradient de vitesse γ̇ en gardant la même température.', q: 'Que deviennent la contrainte de cisaillement τ et la viscosité η ?', options: [
      V('τ est multipliée par 3 ; η ne change pas', 'Pour un fluide newtonien, η est constante : τ = η × γ̇ est proportionnelle à γ̇, donc multipliée par 3.'),
      F('τ ne change pas ; η est multipliée par 3', 'C’est l’inverse : η est une propriété du fluide, constante pour un newtonien, et τ suit γ̇.'),
      F('τ et η sont toutes deux multipliées par 3', 'Si η était multipliée par 3, la courbe d’écoulement ne serait pas une droite : ce ne serait pas un fluide newtonien.'),
      F('τ est multipliée par 3 ; η est divisée par 3', 'Une viscosité qui diminue quand γ̇ augmente est celle d’un fluide rhéofluidifiant, pas d’un newtonien.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('η est une propriété du fluide newtonien, indépendante de γ̇ : τ = η × γ̇ suit donc γ̇', 'Pour un fluide newtonien, la courbe d’écoulement est une droite passant par l’origine : sa pente η est constante.'),
      F('Cisaillé trois fois plus fort, le fluide résiste trois fois plus : η est multipliée par 3', 'C’est la contrainte τ qui est multipliée par 3. La viscosité η = frac(τ|γ̇) reste constante pour un fluide newtonien.'),
      F('La viscosité baisse toujours quand on cisaille plus vite', 'C’est le comportement d’un fluide rhéofluidifiant, pas celui du glycérol, qui est newtonien.'),
    ] } },
  { id: 'rhc-ana-pseudo', domaine: DOM, titre: 'Gradient doublé pour un shampooing',
    enonce: 'Un shampooing est un fluide pseudoplastique, sans seuil d’écoulement. On double le gradient de vitesse, de 10 s⁻¹ à 20 s⁻¹.', q: 'Que peut-on prévoir pour τ et η ?', options: [
      V('τ augmente, mais de moins du double ; η diminue', 'La courbe d’écoulement s’incurve vers le bas : τ augmente moins vite que γ̇, donc η = frac(τ|γ̇) diminue.'),
      F('τ est exactement doublée et η ne change pas', 'Ce serait le cas d’un fluide newtonien. Ici la viscosité dépend du gradient.'),
      F('τ est doublée et η est doublée aussi', 'Une viscosité qui augmente avec γ̇ est celle d’un rhéoépaississant, pas d’un pseudoplastique.'),
      F('τ diminue, car le shampooing devient plus fluide', 'C’est η qui diminue. La contrainte τ = η × γ̇ augmente quand même, car γ̇ augmente plus que η ne diminue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('La courbe d’écoulement s’incurve vers l’axe de γ̇ : sa pente η diminue quand γ̇ augmente', 'Pour un fluide pseudoplastique, τ augmente avec γ̇ mais moins vite que γ̇ : la viscosité n’est pas constante.'),
      F('La contrainte est proportionnelle à γ̇ pour tout fluide : doubler γ̇ double τ', 'La proportionnalité de τ à γ̇ ne vaut que pour un fluide newtonien, dont la viscosité est constante.'),
      F('Un fluide devenu plus fluide oppose moins de résistance : τ diminue', 'η diminue, mais γ̇ double : la contrainte τ = η × γ̇ augmente quand même, car γ̇ croît plus vite que η ne baisse.'),
    ] } },
  { id: 'rhc-ana-seuil', domaine: DOM, titre: 'Un ketchup sur une assiette qu’on incline',
    enonce: 'Un ketchup est un fluide plastique non idéal, de contrainte seuil τ₀ ≈ 15 Pa. On incline peu à peu une assiette portant une cuillère de ketchup : la contrainte due à son poids passe de 5 Pa à 25 Pa.',
    q: 'Que prévoir pour le ketchup ?', options: [
      V('Il reste immobile tant que la contrainte est inférieure à 15 Pa, puis il s’écoule', 'Sous le seuil, le produit se comporte en solide ; au-delà de τ₀, il s’écoule.'),
      F('Il s’écoule dès que l’assiette est inclinée, lentement au début : sa viscosité est très grande mais constante', 'Un fluide à seuil n’a pas de viscosité constante et ne s’écoule pas du tout sous τ₀ (en pratique).'),
      F('Il s’écoule dès 5 Pa comme un fluide newtonien, mais lentement', 'Un newtonien n’a pas de seuil : le ketchup, lui, ne coule pas sous 15 Pa.'),
      F('Il reste immobile jusqu’à 25 Pa, la contrainte maximale atteinte', 'Le seuil est de 15 Pa : au-delà de cette valeur, le ketchup s’écoule même si la contrainte continue d’augmenter.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Sous 15 Pa, la contrainte ne suffit pas à rompre la structure : le produit reste solide, puis il s’écoule au-delà', 'Un fluide à seuil ne s’écoule qu’une fois la contrainte seuil τ₀ dépassée.'),
      F('Un liquide finit toujours par couler, même sous une contrainte très faible', 'C’est vrai d’un fluide sans seuil (newtonien, pseudoplastique). Un fluide à seuil ne s’écoule pas sous τ₀.'),
      F('Plus un produit est visqueux, plus il coule lentement : il coule donc très lentement dès 5 Pa', 'La viscosité décrit l’écoulement une fois le seuil franchi. Sous le seuil, il n’y a aucun écoulement à décrire.'),
    ] } },
  { id: 'rhc-ana-thixo', schema: { type: 'cisaillement' }, domaine: DOM, titre: 'Une contrainte plus faible à la descente',
    enonce: 'On mesure la contrainte de cisaillement d’une crème en montant γ̇ de 1 à 300 s⁻¹, puis en le redescendant de 300 à 1 s⁻¹. Pour chaque gradient, la contrainte à la descente est plus faible qu’à la montée.', q: 'Quel comportement est mis en évidence ?', options: [
      V('Thixotrope : la structure détruite se reforme lentement', 'Le cisaillement détruit la structure ; elle ne se reconstruit pas instantanément : la viscosité est plus faible au retour.'),
      F('Rhéoépaississant : le cisaillement épaissit la crème', 'Un rhéoépaississant aurait une viscosité qui augmente avec γ̇. Ici, c’est l’effet de l’histoire du produit qui est visible.'),
      F('Newtonien : la crème a toujours la même viscosité', 'Un newtonien aurait des courbes aller et retour superposées.'),
      F('Plastique idéal : la crème possède un seuil d’écoulement', 'Le seuil se lit à l’ordonnée à l’origine de la courbe. L’écart entre aller et retour traduit autre chose : l’effet du temps.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('La structure détruite à l’aller ne se reforme que lentement : au retour, elle est moins reconstruite', 'La viscosité dépend de l’histoire du produit : c’est la signature d’un comportement thixotrope.'),
      F('Une viscosité qui baisse quand γ̇ augmente prouve la thixotropie', 'Cette baisse décrit la rhéofluidification, qui existe sans écart entre l’aller et le retour. La thixotropie se lit dans l’écart entre les deux courbes.'),
      F('La crème s’est échauffée pendant la mesure : moins visqueuse, elle donne moins de contrainte', 'Un léger échauffement est possible, mais l’effet thixotrope se reconnaît à l’influence du temps de repos, pas à la température.'),
    ] } },
  { id: 'rhc-ana-droite-seuil', domaine: DOM, titre: 'Une droite qui coupe l’axe des τ',
    enonce: 'La courbe d’écoulement d’un produit est une droite qui coupe l’axe des τ en 20 Pa. Au-delà, la contrainte augmente proportionnellement à γ̇.', q: 'Quel comportement identifier ?', options: [
      V('Plastique idéal : seuil de 20 Pa, puis viscosité constante', 'Une droite qui ne passe pas par l’origine traduit un seuil (20 Pa), puis une viscosité constante : plastique idéal.'),
      F('Newtonien : toute droite d’écoulement est celle d’un newtonien', 'Un newtonien donne une droite passant par l’origine. Ici, la droite coupe l’axe à 20 Pa.'),
      F('Plastique non idéal : la courbe devrait s’incurver après le seuil', 'Après le seuil, la droite signifie une viscosité constante. Un plastique non idéal s’incurverait.'),
      F('Pseudoplastique : un seuil de 20 Pa ne change pas ce comportement', 'Un pseudoplastique n’a pas de seuil : sa courbe part de l’origine et s’incurve.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('La droite ne passe pas par l’origine : seuil de 20 Pa, puis viscosité constante', 'L’ordonnée à l’origine donne le seuil ; la pente, constante, donne la viscosité : c’est un plastique idéal.'),
      F('Toute courbe d’écoulement rectiligne est celle d’un fluide newtonien, même avec un seuil', 'Un newtonien donne une droite passant par l’origine. Une droite qui coupe l’axe des τ traduit un seuil.'),
      F('Un seuil entraîne toujours une courbe qui s’incurve ensuite vers l’axe de γ̇', 'Après le seuil, la courbe peut rester rectiligne (plastique idéal) ou s’incurver (plastique non idéal) : ici, elle reste droite.'),
    ] } },
  { id: 'rhc-ana-palier', domaine: DOM, titre: 'Contrainte aux très bas gradients',
    enonce: 'Un rhéomètre mesure la contrainte d’une crème en diminuant le gradient de vitesse jusqu’à 0,001 s⁻¹. La contrainte baisse, puis reste sur un palier à 12 Pa sans descendre plus bas.', q: 'Que peut-on conclure ?', options: [
      V('La crème a un seuil d’écoulement d’environ 12 Pa', 'Un palier de contrainte non nul aux très bas gradients est la signature d’un seuil : ici τ₀ ≈ 12 Pa.'),
      F('La crème est newtonienne, de viscosité 12 Pa·s', 'Un newtonien aurait une contrainte proportionnelle à γ̇, qui tend vers 0 avec lui.'),
      F('La mesure est fausse, car τ devrait tendre vers 0', 'C’est vrai seulement sans seuil. Un fluide à seuil garde une contrainte non nulle.'),
      F('La crème est thixotrope, car la contrainte ne baisse plus', 'La thixotropie concerne l’effet du temps (aller-retour), pas un palier de contrainte.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Un palier de contrainte non nul aux très bas gradients traduit une contrainte seuil', 'Tant que τ reste sous le seuil, le produit ne s’écoule pas : la contrainte mesurée ne descend pas plus bas.'),
      F('Pour tout fluide, τ tend vers 0 avec γ̇ : un palier est forcément une dérive de l’appareil', 'C’est vrai pour un fluide sans seuil. Un palier non nul n’est pas forcément une dérive : il est la signature d’un seuil, à confirmer par une mesure répétée.'),
      F('Le palier de 12 Pa donne la viscosité du produit au repos : 12 Pa·s', 'Une contrainte (en Pa) n’est pas une viscosité (en Pa·s) : η = frac(τ|γ̇) varie fortement quand γ̇ tend vers 0.'),
    ] } },
];

// ───────────── VAL : plausible ? ─────────────
export const RHC_VAL = [
  P({ id: 'rhc-val-conversion', domaine: DOM, niveau: 1, titre: 'Viscosité d’une huile silicone : unité', plausible: false,
    enonce: 'Un viscosimètre indique une contrainte de cisaillement τ = 25 Pa pour un gradient γ̇ = 2,0 s⁻¹ sur une huile silicone épaisse. Un élève calcule la viscosité de l’huile et trouve η = 12 500 Pa·s.',
    reperes: [['Eau', 'environ 1 mPa·s'], ['Glycérol', 'environ 1,4 Pa·s'], ['Miel', 'environ 10 Pa·s']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour la viscosité de cette huile ?', aide: 'Rapportez 25 Pa à 2 s⁻¹, sans calculatrice : le résultat est en pascal-seconde.', conclusion: 'Le résultat annoncé (12 500 Pa·s) est mille fois plus grand que l’ordre de grandeur attendu (10 Pa·s) : il n’est pas plausible.', options: [
      F('de l’ordre de 10⁴ Pa·s', 'Ce serait mille fois plus épais que du miel : le produit ne coulerait pratiquement plus.'),
      V('de l’ordre de 10 Pa·s', '25 Pa pour 2 s⁻¹ font environ 12 Pa·s : une huile silicone très visqueuse, comparable à du miel.'),
      F('de l’ordre de 10⁻² Pa·s', 'Ce serait la viscosité d’une huile alimentaire : bien plus fluide que ce que donnent 25 Pa à seulement 2 s⁻¹.'),
    ] },
    ver: 'η = frac(25|2,0) = 12,5 Pa·s, soit 12 500 mPa·s. L’élève a écrit le bon nombre avec la mauvaise unité : 12 500 Pa·s serait mille fois plus visqueux que le miel.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('Il a écrit la valeur en mPa·s avec l’unité Pa·s', '12,5 Pa·s = 12 500 mPa·s : le nombre trouvé est correct en mPa·s.'),
      F('Il a divisé γ̇ par τ au lieu de diviser τ par γ̇', 'frac(2,0|25) = 0,080 : ce n’est pas 12 500.'),
      F('Il a multiplié τ par γ̇ au lieu de les diviser entre eux', '25 × 2,0 = 50 : ce n’est pas 12 500.'),
    ] }),
  P({ id: 'rhc-val-newtonienne', domaine: DOM, niveau: 2, titre: 'Peinture A : newtonienne ?', plausible: false,
    enonce: 'Pour la peinture A, on mesure η = 18 290 mPa·s à γ̇ = 1 s⁻¹ et η = 874 mPa·s à γ̇ = 300 s⁻¹. Un élève conclut : « La peinture est newtonienne, car sa viscosité reste de l’ordre de plusieurs centaines de mPa·s ».',
    reperes: [['Eau', '1 mPa·s à tous les gradients'], ['Glycérol', 'environ 1 400 mPa·s à tous les gradients']],
    estimation: { q: 'De quel facteur la viscosité de la peinture change-t-elle quand γ̇ passe de 1 à 300 s⁻¹ ?', aide: 'Comparez 18 290 et 874 en ordre de grandeur : combien de fois l’un contient-il l’autre ?', conclusion: 'Un facteur voisin de 20 n’est pas compatible avec une viscosité constante : l’affirmation « newtonienne » n’est pas plausible.', options: [
      F('elle est à peu près inchangée', 'Entre 18 290 et 874 mPa·s, la viscosité n’est pas du tout constante.'),
      V('elle est divisée par environ 20', 'frac(18 290|874) ≈ 21 : la viscosité chute d’un facteur proche de 20.'),
      F('elle est multipliée par environ 20', 'Le sens est inversé : la viscosité diminue quand γ̇ augmente.'),
    ] },
    ver: 'La viscosité est divisée par frac(18 290|874) ≈ 21 entre 1 et 300 s⁻¹ : elle n’est pas constante. La peinture est rhéofluidifiante (pseudoplastique), pas newtonienne.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      V('Il juge sur l’ordre de grandeur de η, pas sur sa constance quand γ̇ varie', 'Une viscosité newtonienne est constante : ici elle est divisée par 21.'),
      F('Il a confondu viscosité et contrainte de cisaillement dans ses calculs', 'Les valeurs données sont bien des viscosités, en mPa·s.'),
      F('Il n’a pas converti les mPa·s en Pa·s avant de comparer les valeurs', 'La conversion d’unité ne change pas le rapport des deux viscosités, qui reste proche de 21.'),
    ] }),
  P({ id: 'rhc-val-thixo-ok', domaine: DOM, niveau: 2, titre: 'Peinture A : perte de viscosité', plausible: true,
    enonce: 'Pour la peinture A, à γ̇ = 1 s⁻¹, la viscosité vaut 18 290 mPa·s à la montée et 15 110 mPa·s à la descente. Un élève calcule une perte de 17 % et conclut que la peinture est thixotrope, mais faiblement.',
    reperes: [['Fluide non thixotrope', 'courbes aller et retour confondues'], ['Peinture très thixotrope', 'plusieurs dizaines de pour cent de perte']],
    estimation: { q: 'La viscosité baisse d’environ 3 000 mPa·s sur 18 000. Quel ordre de grandeur attend-on pour la perte relative ?', aide: 'Quelle fraction de 18 000 représentent 3 000 ?', conclusion: 'Le résultat annoncé (17 %) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      F('de l’ordre de 80 %', '80 % de perte laisserait moins de 4 000 mPa·s au retour : on est loin de 15 110.'),
      V('de l’ordre de 15 à 20 %', '3 000 sur 18 000 font un sixième, soit environ 17 %.'),
      F('de l’ordre de 1 %', '1 % de perte ne ferait baisser la viscosité que d’environ 180 mPa·s.'),
    ] },
    ver: 'frac(18 290 − 15 110|18 290) ≈ 0,174, soit 17 % : le calcul est correct. La viscosité est plus faible au retour, donc la peinture est bien thixotrope, avec une perte modérée.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : frac(18 290 − 15 110|18 290) ≈ 17 %, descente sous la montée', 'La perte relative se calcule par rapport à la valeur de départ ; une descente plus basse que la montée signifie thixotrope.'),
      F('Pas cohérent : la perte vaut frac(15 110|18 290) ≈ 83 % de la valeur de départ', 'Ce rapport est la part de viscosité conservée. La perte est le complément : 100 % − 83 % ≈ 17 %.'),
      F('Pas cohérent : une perte non nulle prouve que la peinture est newtonienne', 'Un newtonien aurait des courbes aller et retour superposées, donc aucune perte.'),
    ] }),
  P({ id: 'rhc-val-seuil-extrapole', domaine: DOM, niveau: 2, titre: 'Un seuil lu au viscosimètre', plausible: false,
    enonce: 'Un technicien mesure une peinture au viscosimètre entre 1 et 300 s⁻¹ et ajuste un modèle : il annonce « seuil d’écoulement = 13,5 Pa, mesuré avec précision ». Avec le même ajustement, un autre technicien trouve 10 Pa ou 15 Pa, avec presque la même qualité d’ajustement.',
    reperes: [['Seuil', 'palier de τ aux très bas gradients'], ['Rhéomètre', 'peut descendre à 0,001 s⁻¹']],
    estimation: { q: 'Le palier de contrainte se lit vers 10⁻³ s⁻¹. De quel facteur le plus bas gradient mesuré ici est-il éloigné de cette zone ?', aide: 'Comparez 1 s⁻¹ et 0,001 s⁻¹.', conclusion: 'La mesure s’arrête mille fois au-dessus des gradients où se lit le seuil : « mesuré avec précision » n’est pas plausible.', options: [
      F('d’aucun facteur : 1 s⁻¹ est déjà un très bas gradient', '1 s⁻¹ est mille fois plus grand que 10⁻³ s⁻¹ : le palier n’est pas atteint.'),
      V('d’un facteur d’environ 1 000, soit trois décades', '1 s⁻¹ contre 10⁻³ s⁻¹ : le seuil est extrapolé sur trois décades, d’où des valeurs différentes selon l’ajustement.'),
      F('d’un facteur d’environ 10', 'Un facteur 10 mènerait à 0,1 s⁻¹, encore loin de 10⁻³ s⁻¹.'),
    ] },
    ver: 'Sans mesure sous 1 s⁻¹, le seuil est seulement extrapolé : plusieurs valeurs ajustent aussi bien les données. Pour le mesurer, il faut descendre aux très bas gradients et lire le palier de contrainte.',
    q2: 'Quelle est l’erreur du technicien ?',
    options: [
      V('Son seuil est extrapolé : aucune mesure sous 1 s⁻¹', 'Le seuil se lit aux très bas gradients ; ici il est déduit d’un ajustement.'),
      F('Un seuil ne peut jamais être mesuré, même avec un rhéomètre', 'Un rhéomètre le lit sur un palier de contrainte aux très bas gradients.'),
      F('Un modèle ne peut pas décrire une peinture', 'Le modèle peut décrire la courbe ; le problème est le domaine de gradients.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const T = (id) => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff, quoi, use: { val, u } });
const epure = (f) => (p, q) => { const b = f(p, q); const dans = ([k]) => b.texte.some((t) => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dans)) }; };

export const RHC_SAPP = [
  {
    id: 'rhc-sapp-viscosimetre', domaine: DOM, titre: 'Un viscosimètre rotatif : quelle donnée utiliser ?', noms: ['Viscosité dynamique de l’échantillon', 'Gradient de vitesse imposé par le moteur'],
    gen: () => { const N = tire([10, 50, 100, 200, 500, 1000]); const tau = tire([12, 25, 48, 90, 150, 240]); return { N, g: Math.round(0.3 * N * 10) / 10, tau, C: tire([0.2, 0.4, 0.8, 1.5, 2.4]), T: tire([21.8, 22.5, 23.1]) }; },
    build: epure((p, q) => {
      const tokens = {
        N: tok(`${p.N}${NB}tr/min`, 'Vitesse de rotation du mobile', p.N, 'tr/min'),
        g: tok(`${String(p.g).replace('.', ',')}${NB}s⁻¹`, 'Gradient de vitesse imposé', p.g, 's⁻¹'),
        tau: tok(`${p.tau}${NB}Pa`, 'Contrainte de cisaillement mesurée', p.tau, 'Pa'),
        C: tok(`${String(p.C).replace('.', ',')}${NB}mN·m`, 'Couple mesuré par le capteur', p.C, 'mN·m'),
        T: tok(`${String(p.T).replace('.', ',')}${NB}°C`, 'Température de l’échantillon', p.T, '°C'),
        k: tok('0,30', 'Coefficient du mobile : γ̇ = 0,30 × N', 0.3, 's⁻¹ par tr/min'),
      };
      const debut = ['Un viscosimètre rotatif fait tourner un mobile à la vitesse ', T('N'), '. Pour ce mobile, γ̇ = ', T('k'), ' × N, avec N en tr/min. Le capteur indique un couple ', T('C'), ', ce qui correspond à une contrainte ', T('tau'), ' ; l’échantillon est à ', T('T'), '. '];
      if (q === 0) {
        return { tokens, derivees: [], texte: [...debut, 'Le gradient de vitesse imposé est ', T('g'), '. Quelle est la viscosité dynamique de l’échantillon ?'], utiles: ['tau', 'g'],
          raisons: { N: 'La vitesse de rotation fixe le gradient, mais le gradient est déjà donné : on n’a pas besoin de N pour calculer η.', C: 'Le couple a déjà été converti en contrainte τ : on utilise τ, pas le couple.', T: 'La température ne figure pas dans la relation η = frac(τ|γ̇).', k: 'Le coefficient sert à passer de N à γ̇ ; ici γ̇ est donné.' },
          cherche: { bonne: 'La viscosité dynamique de l’échantillon', faux: ['La contrainte de cisaillement qui correspond au couple', 'La vitesse de rotation à imposer', 'La viscosité cinématique de l’échantillon'] },
          manque: null, solution: { txt: 'La viscosité est la contrainte divisée par le gradient : η = frac(τ|γ̇)', val: (p.tau / p.g) * 1000, u: 'mPa·s' } };
      }
      return { tokens, derivees: [], texte: [...debut, 'Quel gradient de vitesse le moteur impose-t-il à l’échantillon ?'], utiles: ['N', 'k'],
        raisons: { tau: 'La contrainte donne accès à la viscosité, pas au gradient imposé par le moteur.', C: 'Le couple mesuré dépend de l’échantillon ; le gradient est fixé par le moteur.', T: 'La température ne fixe pas le gradient imposé.' },
        cherche: { bonne: 'Le gradient de vitesse imposé par le moteur', faux: ['La contrainte de cisaillement de l’échantillon', 'La viscosité dynamique de l’échantillon', 'Le couple exercé sur le mobile'] },
        manque: null, solution: { txt: 'Pour ce mobile, γ̇ = 0,30 × N, avec N en tr/min', val: p.g, u: 's⁻¹' } };
    }),
  },
  {
    id: 'rhc-sapp-perte', domaine: DOM, titre: 'Montée et descente de γ̇ : quelles viscosités comparer ?', noms: ['Perte relative de viscosité', 'Écart de viscosité entre montée et descente'],
    gen: () => {
      const a = tire([18290, 28049, 12548, 17608]); const pc = tire([14, 19, 26, 31]);
      return { a, r: Math.round(a * (1 - pc / 100) / 10) * 10, g: tire([1, 2]), gmax: tire([220, 300]), dt: tire([2, 5]) };
    },
    build: epure((p, q) => {
      const tokens = {
        a: tok(`${p.a.toLocaleString('fr-FR').replace(/\s/g, NB)}${NB}mPa·s`, 'Viscosité à la montée', p.a, 'mPa·s'),
        r: tok(`${p.r.toLocaleString('fr-FR').replace(/\s/g, NB)}${NB}mPa·s`, 'Viscosité à la descente', p.r, 'mPa·s'),
        g: tok(`${p.g}${NB}s⁻¹`, 'Gradient de la comparaison', p.g, 's⁻¹'),
        gmax: tok(`${p.gmax}${NB}s⁻¹`, 'Gradient maximal atteint', p.gmax, 's⁻¹'),
        dt: tok(`${p.dt}${NB}s`, 'Durée de chaque palier', p.dt, 's'),
      };
      const debut = ['Une peinture est cisaillée : on monte γ̇ jusqu’à ', T('gmax'), ', avec des paliers de ', T('dt'), ', puis on le redescend. À γ̇ = ', T('g'), ', la viscosité vaut ', T('a'), ' à la montée et ', T('r'), ' à la descente. '];
      const raisons = { g: 'Le gradient est le même pour les deux viscosités comparées : il ne sert pas dans le calcul.', gmax: 'Le gradient maximal ne sert pas : on compare deux viscosités au même gradient.', dt: 'La durée des paliers ne figure pas dans le calcul de l’écart.' };
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'Quelle est la perte relative de viscosité, en pourcentage de la valeur à la montée ?'], utiles: ['a', 'r'], raisons,
        cherche: { bonne: 'La perte relative de viscosité entre montée et descente', faux: ['Le temps de reconstruction de la structure', 'Le rapport des gradients maximal et minimal', 'La viscosité moyenne de la peinture'] },
        manque: null, solution: { txt: 'La perte relative est frac(η montée − η descente|η) montée', val: ((p.a - p.r) / p.a) * 100, u: '%' } };
      return { tokens, derivees: [], texte: [...debut, 'De combien la viscosité a-t-elle diminué entre la montée et la descente ?'], utiles: ['a', 'r'], raisons,
        cherche: { bonne: 'L’écart de viscosité entre montée et descente', faux: ['La somme des viscosités mesurées', 'Le gradient pour lequel la viscosité s’annule', 'La durée totale de la mesure'] },
        manque: null, solution: { txt: 'L’écart est la différence entre les deux viscosités : η montée − η descente', val: p.a - p.r, u: 'mPa·s' } };
    }),
  },
];
