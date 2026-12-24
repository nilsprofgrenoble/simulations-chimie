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
      enonce: 'Un bureau d’études veut la force motrice d’un tramway au démarrage, sur une voie horizontale. La rame de 40 t a 6 portes, elle est peinte en blanc, mesure 33 m et un capteur enregistre sa vitesse au cours du temps.',
      schema: objet('tram', 'Tramway au démarrage', ['voie droite et horizontale', 'vitesse enregistrée par un capteur']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la première phrase.',
          o: [F('Une accélération, en m·s⁻²', 'Elle est une étape pour trouver la force.'), F('Une masse, en kilogrammes', 'La masse est déjà donnée.'), V('Une force, en newtons', 'C’est la force qui fait avancer la rame.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle décrit la rame sans servir ?', aide: 'La force dépend de la masse, de l’accélération et des frottements.',
          o: [V('La longueur de 33 m', 'Elle ne joue pas sur la force nécessaire.'), F('La courbe de vitesse', 'Elle donne l’accélération.'), F('La masse de 40 t', 'Elle entre dans la relation de Newton.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la masse de la rame ?', aide: 'Newton demande des kilogrammes.',
          o: [F('m = 40 kg', '40 kg serait la masse d’un enfant.'), V('m = 40 000 kg', 'Une tonne vaut 1 000 kg.'), F('m = 4 000 kg', '1 t vaut 1 000 kg, pas 100.')] },
      ],
      retenir: ['L’accélération est la pente de la courbe v(t).', 'La résultante des forces vaut m × a.'],
    }) },
  // [AIR]
  { id: 'sti2dyn-sapp-cycliste', domaine: DOM, niveau: 1, titre: 'Mesurer la résistance de l’air sur un cycliste',
    construire: () => ({
      enonce: 'Une équipe veut modéliser la force de l’air sur un coureur à vélo. Elle dispose d’une soufflerie dont la vitesse se règle de 5 à 15 m·s⁻¹ et d’un capteur de force. Le coureur porte un maillot jaune, pèse 68 kg et a signé son contrat en juin.',
      schema: objet('cycliste', 'Coureur en soufflerie', ['vitesse de l’air réglable', 'force mesurée par un capteur']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la première phrase.',
          o: [V('Un modèle de la force de l’air, en N', 'La force de résistance dépend de la vitesse.'), F('Un modèle de la vitesse de l’air, en m·s⁻¹', 'La vitesse est la grandeur réglée.'), F('La masse du coureur, en kg', 'La masse est donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas au modèle ?', aide: 'On étudie la force de l’air pour plusieurs vitesses.',
          o: [F('La vitesse de la soufflerie', 'C’est la variable du modèle.'), V('La masse de 68 kg', 'Le vélo est immobile : le poids ne joue pas.'), F('La force mesurée', 'C’est la grandeur à modéliser.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter le modèle testé avec ce capteur ?', aide: 'La force dépend du carré de la vitesse.',
          o: [F('v = k × f², avec v en N', 'La vitesse n’est pas en newtons.'), F('k = f × v², avec k en N', 'La constante k se trouve en divisant.'), V('f = k × v², avec f en N', 'La force se note f, en newtons.')] },
      ],
      retenir: ['On mesure la force pour plusieurs vitesses.', 'Hors des vitesses mesurées, le modèle est une prévision.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI2DYN_ANA = [
  // [ACC→F]
  { id: 'sti2dyn-ana-ascenseur', domaine: DOM, titre: 'L’ascenseur qui freine en descendant',
    enonce: 'Un ascenseur descend à vitesse constante, puis change de régime : il ralentit pour s’arrêter. Seuls le câble et la Terre agissent sur la cabine.',
    schema: objet('ascenseur', 'Cabine suspendue à un câble', ['elle descend', 'et elle ralentit']),
    q: 'Que devient la force exercée par le câble ?', options: [
      F('Elle reste égale au poids', 'La vitesse change pendant le freinage.'), V('Elle dépasse le poids', 'L’accélération est vers le haut.'), F('Elle devient plus petite', 'Il faut retenir la cabine.')],
    justification: { q: 'Pourquoi ?', options: [
      V('la vitesse diminue : l’accélération est vers le haut', 'La résultante est vers le haut.'), F('la cabine est en train de se rapprocher de la Terre', 'Le poids ne change presque pas.'), F('le câble reste tendu pendant toute la durée du trajet', 'Il était déjà tendu avant.')] } },
  // [F→ACC]
  { id: 'sti2dyn-ana-luge', domaine: DOM, titre: 'La luge tirée plus chargée',
    enonce: 'Sur un lac gelé, on tire une luge avec une force donnée, sans frottements. On recommence avec la même force, mais la luge est deux fois plus lourde.',
    schema: objet('luge', 'Luge sur la glace', ['même force de traction', 'masse doublée']),
    q: 'Que devient l’accélération de la luge ?', options: [
      V('Elle est divisée par deux', 'Même force pour deux fois plus de masse.'), F('Elle double avec la masse', 'Plus lourd, plus difficile à lancer.'), F('Elle reste la même', 'La masse a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('le poids de la luge la tire davantage vers l’avant', 'Le poids est vertical.'), F('tous les objets ont la même accélération en chute', 'Ce n’est pas une chute ici.'), V('la même force doit lancer deux fois plus de masse', 'L’accélération varie à l’inverse de la masse.')] } },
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
    reperes: [['Scooter avec conducteur', 'environ 150 kg'], ['Frottements en ville', 'quelques dizaines de newtons']],
    estimation: { q: 'Quelle résultante faut-il pour cette accélération ?', aide: 'Principe fondamental de la dynamique.', conclusion: 'ΣF = m × a = 150 × 2,5 = 375 N.', options: [
      V('environ 375 N', '150 kg fois 2,5 m/s².'),
      F('environ 60 N', 'La masse a été divisée par l’accélération.'),
      F('environ 1 900 N', 'La vitesse a été prise à la place de l’accélération.'),
    ] },
    ver: 'Il faudrait 375 N de résultante, plus que la force motrice annoncée, avant même de compter les frottements : l’annonce n’est pas plausible.',
    q2: 'Quelle erreur l’annonce fait-elle ?',
    options: [V('La force annoncée ne suffit pas', 'Il faut déjà plus sans les frottements.'), F('La masse annoncée est bien trop faible', '150 kg avec le conducteur est courant.'), F('La durée annoncée est beaucoup trop longue', 'Une durée plus longue aiderait.')] }),
  // [AIR]
  P({ id: 'sti2dyn-val-voiture', domaine: DOM, niveau: 2, titre: 'L’air à 130 km/h', plausible: true,
    enonce: 'Un magazine écrit : « à 130 km/h, la résistance de l’air sur votre voiture est environ le double de celle à 90 km/h ». On admet le modèle f = k × v².',
    schema: objet('voiture', 'Voiture sur autoroute', ['90 km/h = 25 m/s', '130 km/h ≈ 36 m/s']),
    reperes: [['Autoroute', '130 km/h font environ 36 mètres par seconde'], ['Route', '90 km/h font environ 25 mètres par seconde']],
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
    enonce: 'Un élève affirme : « un volant de badminton lâché de 5 m arrive au sol en 1,0 s, car je le calcule avec la chute libre ». Une vidéo montre que la vitesse d’un volant ne dépasse pas environ 7 m/s.',
    schema: objet('volant', 'Volant lâché sans vitesse', ['hauteur : 5 m', 'vitesse maximale observée : 7 m/s']),
    reperes: [['Volant de badminton', 'très léger, avec des plumes'], ['Objet lourd et compact', 'chute proche de la chute libre']],
    estimation: { q: 'Quelle vitesse la chute libre prévoit-elle au bout de 1,0 s ?', aide: 'En chute libre, l’accélération vaut g.', conclusion: 'v = g × t ≈ 9,8 m/s.', options: [
      F('environ 4,9 m/s', 'C’est la valeur en mètres de la distance g t² / 2.'),
      F('environ 7 m/s', 'C’est la vitesse observée, pas celle du modèle.'),
      V('environ 9,8 m/s', '9,8 m/s² pendant 1,0 s.'),
    ] },
    ver: 'La chute libre prévoit une vitesse de 9,8 m/s, jamais atteinte par le volant : le modèle ne convient pas et la durée de 1,0 s n’est pas plausible.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [F('Il confond la hauteur avec la durée de chute', 'Les deux sont bien distinguées.'), V('Il néglige les frottements de l’air', 'Sur un volant léger, ils dominent vite.'), F('Il prend une hauteur beaucoup trop grande', '5 m est la hauteur donnée.')] }),
];
