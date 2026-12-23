// Exercices de la simulation 470 « Principe fondamental de la dynamique » (terminale STI2D, « Énergie mécanique »). Préfixe : sti2dyn-.
// Calibrage sur les annales (claude/sti2d_calibrage_annales.md) : un objet réel ; formule littérale avant l'application numérique ; un seul calcul
// (REA : AtelierRealiserBanque.jsx, famille sti2dyn-calcul) ; les S'APP ne calculent jamais.
// Capacités visées (BO, annexe 3, terminale STI2D, « Énergie mécanique » ; jamais affichées à l'élève) :
//   [ACC→F]  « Déterminer, à partir de l'accélération, la résultante des forces appliquées à un système dont le mouvement est rectiligne. »
//   [F→ACC]  « Déterminer les caractéristiques de l'accélération d'un système […] à partir des forces extérieures appliquées. »
//   [CHUTE]  « Exploiter numériquement des résultats expérimentaux pour valider le modèle de la chute libre. »
//   [AIR]    « Exploiter des mesures pour modéliser une force de résistance aérodynamique lors d'un déplacement […] à vitesse constante. »
//   [SOLIDE] « Exploiter la relation entre la variation d'énergie cinétique […] pour déterminer une force de frottement supposée constante. »
export const STI2DYN_DOM = 'Principe fondamental de la dynamique (Tle STI2D)';
const DOM = STI2DYN_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const objet = (o, titre, lignes) => ({ type: 'sti2Dyn', objet: o, titre, lignes });

// ───────────── S'APP (situations à étapes, sans calcul) ─────────────
export const STI2DYN_SIT = [
  // [ACC→F]
  { id: 'sti2dyn-sapp-tram', domaine: DOM, niveau: 1, titre: 'Quelle force pour faire démarrer un tramway ?',
    construire: () => ({
      enonce: 'Un bureau d’études veut connaître la force motrice nécessaire au démarrage d’un tramway sur une voie droite et horizontale. La rame compte 6 portes, elle est peinte en blanc et un capteur enregistre sa vitesse au cours du temps.',
      schema: objet('tram', 'Tramway au démarrage', ['voie droite et horizontale', 'vitesse enregistrée par un capteur']),
      etapes: [
        { id: 'systeme', titre: 'Quel système ?', q: 'Quel système faut-il étudier ?',
          aide: 'La force cherchée met quelque chose en mouvement.',
          o: [
            V('La rame entière, assimilée à un point', 'La force motrice s’exerce sur elle.'),
            F('La voie, avec ses rails et ses traverses', 'La voie agit sur le système : elle ne bouge pas.'),
            F('Une seule porte de la rame du tramway', 'On cherche la force qui fait avancer toute la rame.'),
          ] },
        { id: 'forces', titre: 'Quelles forces horizontales ?', q: 'Quelles forces agissent dans la direction du mouvement ?',
          aide: 'Une pousse la rame, les autres la retiennent.',
          o: [
            F('Le poids de la rame et le soutien des rails', 'Ces deux forces sont verticales et se compensent.'),
            V('La force motrice et les frottements', 'Elles sont opposées, sur l’axe de la voie.'),
            F('La force motrice et la vitesse de la rame', 'La vitesse n’est pas une force.'),
          ] },
        { id: 'donnees', titre: 'Quelles données ?', q: 'Quelles informations faut-il réunir ?',
          aide: 'La force est liée à la masse et à l’accélération.',
          o: [
            F('Le nombre de portes et la couleur de la rame', 'Ces informations ne servent pas.'),
            F('La longueur de la voie et l’heure de départ', 'Elles ne donnent ni la masse ni l’accélération.'),
            V('La masse, la courbe v(t) et les frottements', 'La courbe donne l’accélération.'),
          ] },
        { id: 'relation', titre: 'Quelle démarche ?', q: 'Dans quel ordre raisonner ? (on ne calcule pas)',
          aide: 'Commencez par ce que le capteur permet d’obtenir.',
          o: [
            V('La pente de v(t), puis ΣF = m × a, puis le bilan des forces', 'La force motrice vaut la résultante plus les frottements.'),
            F('Le poids de la rame, qui donne directement la force motrice', 'Le poids est vertical : il ne fait pas avancer la rame.'),
            F('La vitesse finale multipliée par la masse de la rame', 'Ce produit n’est pas une force.'),
          ] },
      ],
      retenir: ['Sur une courbe v(t), l’accélération est la pente.', 'La résultante des forces vaut m × a.', 'La force motrice doit aussi vaincre les frottements.'],
    }) },
  // [AIR]
  { id: 'sti2dyn-sapp-cycliste', domaine: DOM, niveau: 1, titre: 'Mesurer la résistance de l’air sur un cycliste',
    construire: () => ({
      enonce: 'Une équipe cycliste veut un modèle de la résistance de l’air qui s’exerce sur un coureur. Elle dispose d’une soufflerie dont la vitesse de l’air se règle. Le coureur porte un maillot jaune et a signé son contrat en juin.',
      schema: objet('cycliste', 'Coureur en soufflerie', ['vitesse de l’air réglable', 'force mesurée par un capteur']),
      etapes: [
        { id: 'principe', titre: 'Pourquoi la soufflerie ?', q: 'Que reproduit la soufflerie, avec un vélo immobile et de l’air à 12 m/s ?',
          aide: 'Seule compte la vitesse de l’air par rapport au cycliste.',
          o: [
            V('Un coureur roulant à 12 m/s dans un air calme', 'La vitesse de l’air par rapport au coureur est la même.'),
            F('Un coureur arrêté un jour sans le moindre vent', 'La résistance de l’air serait alors nulle.'),
            F('Un coureur en chute libre à 12 m/s', 'La soufflerie étudie un déplacement horizontal.'),
          ] },
        { id: 'mesures', titre: 'Que mesurer ?', q: 'Quelles mesures faut-il relever ?',
          aide: 'On cherche comment une force dépend d’une vitesse.',
          o: [
            F('La couleur du maillot et la masse du vélo', 'Elles ne décrivent pas l’action de l’air ici.'),
            V('La force de l’air pour plusieurs vitesses', 'Il faut plusieurs couples (vitesse, force).'),
            F('La force de l’air pour une seule vitesse', 'Un seul point ne permet pas de choisir un modèle.'),
          ] },
        { id: 'modele', titre: 'Comment choisir le modèle ?', q: 'Comment tester le modèle f = k × v² au tableur ? (on ne calcule pas)',
          aide: 'Que doit faire un coefficient k ?',
          o: [
            F('Vérifier que la force augmente avec la vitesse', 'Beaucoup de modèles augmentent : cela ne suffit pas.'),
            F('Vérifier que le rapport f / v reste constant', 'Cela testerait un modèle proportionnel à v.'),
            V('Vérifier que le rapport f / v² reste constant', 'Ce rapport est alors le coefficient k.'),
          ] },
        { id: 'limite', titre: 'Jusqu’où ?', q: 'Les essais vont de 5 à 15 m/s. Que vaut le modèle à 25 m/s ?',
          aide: 'Aucun essai n’a été fait à cette vitesse.',
          o: [
            F('Il est sûr, car une formule vaut à toute vitesse', 'Un modèle n’est vérifié que là où l’on a mesuré.'),
            V('C’est une prévision, à confirmer par un essai', 'On sort du domaine des mesures.'),
            F('Il ne permet aucune prévision, même approchée', 'Il donne une estimation, qu’il faut vérifier.'),
          ] },
      ],
      retenir: ['À vitesse constante, seule compte la vitesse de l’air par rapport à l’objet.', 'On teste un modèle avec un rapport qui doit rester constant.', 'Hors du domaine mesuré, le modèle donne une prévision.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI2DYN_ANA = [
  // [ACC→F]
  { id: 'sti2dyn-ana-ascenseur', domaine: DOM, titre: 'L’ascenseur qui freine en descendant',
    enonce: 'Une cabine d’ascenseur descend, puis ralentit pour s’arrêter au rez-de-chaussée. Seuls le câble et la Terre agissent sur elle.',
    schema: objet('ascenseur', 'Cabine suspendue à un câble', ['elle descend', 'et elle ralentit']),
    q: 'Pendant le freinage, comment la force du câble se compare-t-elle au poids ?', options: [
      F('Elle est plus petite que le poids, puisque la cabine descend', 'Le sens du mouvement ne donne pas le sens de la résultante.'),
      V('Elle est plus grande que le poids de la cabine', 'L’accélération est vers le haut, la résultante aussi.'),
      F('Elle est égale au poids, comme à vitesse constante', 'La vitesse change : la résultante n’est pas nulle.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la cabine est en train de se rapprocher de la Terre', 'La proximité du sol n’intervient pas.'),
      F('le câble reste tendu pendant toute la durée du trajet', 'Un câble tendu peut exercer une force plus ou moins grande.'),
      V('la vitesse diminue : l’accélération est vers le haut', 'Au freinage, a est opposée au mouvement.'),
    ] } },
  // [F→ACC]
  { id: 'sti2dyn-ana-luge', domaine: DOM, titre: 'La luge tirée plus chargée',
    enonce: 'Sur un lac gelé horizontal, on tire une luge avec une force donnée, les frottements étant négligés. On recommence avec la même force, mais la luge est deux fois plus lourde.',
    schema: objet('luge', 'Luge sur la glace', ['même force de traction', 'masse doublée']),
    q: 'Que devient l’accélération de la luge ?', options: [
      F('Elle double, puisque la masse tirée a doublé aussi', 'À force égale, une masse plus grande accélère moins.'),
      F('Elle reste la même, puisque la force est la même', 'La masse intervient aussi.'),
      V('Elle est divisée par deux', 'a = ΣF / m, avec une masse doublée.'),
    ],
    justification: { q: 'Qu’est-ce qui le montre ?', options: [
      V('à résultante égale, a varie à l’inverse de la masse', 'C’est ΣF = m × a.'),
      F('le poids de la luge tire davantage vers l’avant', 'Le poids est vertical.'),
      F('tous les objets ont la même accélération de chute', 'Il n’est pas question de chute ici.'),
    ] } },
  // [AIR]
  { id: 'sti2dyn-ana-tgv', domaine: DOM, titre: 'Deux fois plus vite, et l’air ?',
    enonce: 'La résistance de l’air sur un train est modélisée par f = k × v². Le train passe de 150 km/h à 300 km/h.',
    schema: objet('tgv', 'Train à grande vitesse', ['modèle : f = k × v²', 'vitesse doublée']),
    q: 'Que devient la résistance de l’air ?', options: [
      F('Elle est multipliée par deux, comme la vitesse', 'La vitesse est au carré dans le modèle.'),
      V('Elle est multipliée par quatre', '(2v)² = 4 v².'),
      F('Elle reste la même, car le train est le même', 'Le coefficient k est le même, mais la vitesse change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le coefficient k double quand la vitesse double', 'k dépend de la forme du train, pas de sa vitesse.'),
      F('le train met deux fois moins de temps pour passer', 'La durée n’intervient pas dans la force.'),
      V('la force est proportionnelle au carré de la vitesse', 'Doubler v multiplie v² par 4.'),
    ] } },
  // [CHUTE]
  { id: 'sti2dyn-ana-billes', domaine: DOM, titre: 'Deux billes dans le vide',
    enonce: 'Dans un tube où l’on a fait le vide, on lâche au même instant, de la même hauteur, une petite bille et une grosse bille dix fois plus lourde.',
    schema: objet('billes', 'Tube à vide', ['lâchers simultanés', 'masses différentes']),
    q: 'Laquelle arrive en bas la première ?', options: [
      F('La grosse, car son poids est dix fois plus grand', 'Sa masse, à mettre en mouvement, est aussi dix fois plus grande.'),
      F('La petite, car elle est plus facile à mettre en mouvement', 'Son poids est aussi dix fois plus petit.'),
      V('Aucune des deux : elles arrivent en bas ensemble', 'Elles ont la même accélération g.'),
    ],
    justification: { q: 'Qu’est-ce qui le justifie ?', options: [
      F('le vide supprime le poids des deux billes', 'Sans poids, elles ne tomberaient pas.'),
      V('dans m × a = m × g, la masse se simplifie', 'L’accélération vaut g pour les deux.'),
      F('les deux billes ont la même forme sphérique', 'La forme compte dans l’air, pas dans le vide.'),
    ] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI2DYN_VAL = [
  // [ACC→F]
  P({ id: 'sti2dyn-val-scooter', domaine: DOM, niveau: 2, titre: 'Un scooter qui démarre fort', plausible: false,
    enonce: 'Une annonce affirme : « départ arrêté, ce scooter électrique atteint 45 km/h en 5 s avec une force motrice de 300 N ». La masse avec le conducteur est de 150 kg. L’accélération est supposée constante.',
    schema: objet('scooter', 'Scooter électrique', ['45 km/h, soit 12,5 m/s, en 5 s', 'masse totale : 150 kg']),
    reperes: [['Masse totale', '150 kg'], ['Accélération annoncée', '12,5 m/s en 5 s, soit 2,5 m/s²'], ['Force motrice annoncée', '300 N']],
    estimation: { q: 'Quelle résultante faut-il pour cette accélération ?', aide: 'Principe fondamental de la dynamique.', conclusion: 'ΣF = m × a = 150 × 2,5 = 375 N.', options: [
      V('environ 375 N', '150 × 2,5.'),
      F('environ 60 N', 'La masse a été divisée par l’accélération.'),
      F('environ 1 900 N', 'La vitesse a été prise à la place de l’accélération.'),
    ] },
    ver: 'Il faudrait 375 N de résultante, plus que la force motrice annoncée, avant même de compter les frottements : l’annonce n’est pas plausible.',
    q2: 'Avec les frottements, quelle force motrice faudrait-il ?',
    options: [
      F('moins de 375 N', 'Les frottements s’opposent au mouvement.'),
      F('exactement 375 N', 'Ce serait le cas sans aucun frottement.'),
      V('plus de 375 N', 'Il faut la résultante et de quoi vaincre les frottements.'),
    ] }),
  // [AIR]
  P({ id: 'sti2dyn-val-voiture', domaine: DOM, niveau: 2, titre: 'L’air à 130 km/h', plausible: true,
    enonce: 'Un magazine écrit : « à 130 km/h, la résistance de l’air sur votre voiture est environ le double de celle à 90 km/h ». On admet le modèle f = k × v².',
    schema: objet('voiture', 'Voiture sur autoroute', ['90 km/h = 25 m/s', '130 km/h ≈ 36 m/s']),
    reperes: [['Première vitesse', '25 m/s'], ['Seconde vitesse', 'environ 36 m/s'], ['Modèle', 'f = k × v²']],
    estimation: { q: 'Par combien la résistance de l’air est-elle multipliée ?', aide: 'Le coefficient k est le même aux deux vitesses.', conclusion: '(36 / 25)² ≈ 2,1.', options: [
      F('environ 1,4', 'La vitesse n’a pas été élevée au carré.'),
      V('environ 2,1', 'C’est le rapport des carrés des vitesses.'),
      F('environ 120', 'C’est le carré de la différence des vitesses, (36 − 25)² = 121, qui n’est pas un rapport.'),
    ] },
    ver: 'La résistance de l’air est multipliée par environ 2,1 : l’affirmation est plausible.',
    q2: 'Qu’est-ce que cela change pour la consommation sur autoroute ?',
    options: [
      F('elle baisse, car le trajet dure moins', 'La force à vaincre sur chaque mètre est plus grande.'),
      F('elle ne change pas sur la même distance', 'Le travail de la force motrice augmente.'),
      V('elle augmente sur la même distance', 'Le moteur doit fournir une force plus grande sur chaque mètre.'),
    ] }),
  // [CHUTE]
  P({ id: 'sti2dyn-val-volant', domaine: DOM, niveau: 2, titre: 'Cinq mètres en une seconde ?', plausible: false,
    enonce: 'Un élève affirme : « un volant de badminton lâché de 5 m arrive au sol en 1,0 s, car je le calcule avec la chute libre, h = g t² / 2 ». Une vidéo montre que la vitesse d’un volant ne dépasse pas environ 7 m/s.',
    schema: objet('volant', 'Volant lâché sans vitesse', ['hauteur : 5 m', 'vitesse maximale observée : 7 m/s']),
    reperes: [['Hauteur', '5 m'], ['Durée annoncée', '1,0 s'], ['Vitesse maximale observée', 'environ 7 m/s']],
    estimation: { q: 'Quelle vitesse la chute libre prévoit-elle au bout de 1,0 s ?', aide: 'En chute libre, l’accélération vaut g.', conclusion: 'v = g × t ≈ 9,8 m/s.', options: [
      F('environ 4,9 m/s', 'C’est la valeur en mètres de la distance g t² / 2.'),
      F('environ 7 m/s', 'C’est la vitesse observée, pas celle du modèle.'),
      V('environ 9,8 m/s', 'g × 1,0 s.'),
    ] },
    ver: 'La chute libre prévoit une vitesse de 9,8 m/s, jamais atteinte par le volant : le modèle ne convient pas et la durée de 1,0 s n’est pas plausible.',
    q2: 'La durée réelle de la chute est donc :',
    options: [
      V('plus longue que 1,0 s', 'La résistance de l’air freine le volant.'),
      F('plus courte que 1,0 s', 'L’air ne fait pas tomber plus vite.'),
      F('égale à 1,0 s', 'Ce serait vrai sans air.'),
    ] }),
];
