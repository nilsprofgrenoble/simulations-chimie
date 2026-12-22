// Exercices de la simulation 480 « Pile ou accumulateur ? » (terminale STI2D). Préfixe : sti2choix-.
// Calibrage bac : un objet réel, jamais le vélo de location du parcours ; les S'APP ne calculent jamais. Valeurs inventées sauf la limite des 100 Wh en avion (IATA).
// Capacités (BO, annexe 3, « Énergie chimique » ; jamais affichées à l'élève) : [DIST] distinguer pile et accumulateur ; [CALC] énergie stockée ; [CHOIX] exploiter les caractéristiques.
export const STI2CHOIX_DOM = 'Énergie stockée, piles et accumulateurs (Tle STI2D)';
const DOM = STI2CHOIX_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Choix', vue, titre, ...plus });

export const STI2CHOIX_SIT = [
  // [CHOIX]
  { id: 'sti2choix-sapp-etiquette', domaine: DOM, niveau: 1, titre: 'L’étiquette d’une batterie externe',
    construire: () => ({
      enonce: 'Une étudiante lit l’étiquette de sa batterie externe. On y trouve la tension, la capacité (la quantité d’électricité stockée), l’énergie stockée, la masse et le nombre de cycles de charge et de décharge. Les noms sont effacés : il reste les valeurs.',
      schema: dessin('etiquette', 'L’étiquette', { lignes: ['Batterie externe Li-ion'], donnees: [['3,7 V', '10 000 mAh'], ['37 Wh', '190 g'], ['500 cycles', '']] }),
      etapes: [
        { id: 'capacite', titre: 'La capacité', q: 'Quelle valeur est la capacité ?', aide: 'C’est une intensité multipliée par une durée.',
          o: [F('37 Wh', 'Le wattheure est une unité d’énergie.'), V('10 000 mAh', 'Des milliampères multipliés par des heures : une quantité d’électricité.'), F('3,7 V', 'Le volt est l’unité de la tension.')] },
        { id: 'energie', titre: 'L’énergie', q: 'Quelle valeur est l’énergie stockée ?', aide: 'Cherchez une unité d’énergie.',
          o: [F('10 000 mAh', 'C’est une quantité d’électricité, pas une énergie.'), F('190 g', 'C’est la masse.'), V('37 Wh', 'Le wattheure est une unité d’énergie.')] },
        { id: 'cycles', titre: 'La durée de vie', q: 'Que renseigne « 500 cycles » ?', aide: 'Un cycle : une charge et une décharge.',
          o: [V('Le nombre de recharges qu’elle supporte', 'Au-delà, sa capacité a nettement baissé.'), F('Le nombre d’heures de fonctionnement', 'Un cycle n’est pas une durée.'), F('La fréquence du courant fourni', 'La batterie fournit un courant continu.')] },
        { id: 'massique', titre: 'Préparer un calcul', q: 'Pour trouver l’énergie massique, quelles valeurs faut-il relever ?', aide: 'L’énergie massique est une énergie par kilogramme.',
          o: [F('3,7 V et 190 g', 'Il manque l’énergie.'), V('37 Wh et 190 g', 'L’énergie et la masse.'), F('37 Wh et 500 cycles', 'Les cycles ne servent pas ici.')] },
      ],
      retenir: ['La capacité, en Ah ou mAh, est une quantité d’électricité.', 'L’énergie s’exprime en Wh ou en J.', 'Un cycle : une charge puis une décharge.'],
    }) },
  // [CHOIX]
  { id: 'sti2choix-sapp-tableau', domaine: DOM, niveau: 1, titre: 'Trois batteries de véhicules',
    construire: () => ({
      enonce: 'Un garagiste compare trois batteries dans un tableau : celle d’une trottinette, celle d’un scooter et celle d’une petite voiture électrique. Il lit les valeurs sans rien calculer.',
      schema: dessin('tableau', 'Le tableau du garagiste', { lignes: ['batterie', 'tension', 'énergie', 'masse'], donnees: [['trottinette', '36 V', '280 Wh', '2,0 kg'], ['scooter', '72 V', '2 200 Wh', '14 kg'], ['voiture', '400 V', '40 000 Wh', '270 kg']] }),
      etapes: [
        { id: 'energie', titre: 'La réserve', q: 'Laquelle stocke le plus d’énergie ?', aide: 'Regardez la colonne en Wh.',
          o: [F('La trottinette', 'C’est celle qui en stocke le moins.'), F('Le scooter', 'Il en stocke moins que la voiture.'), V('La voiture', '40 000 Wh.')] },
        { id: 'tension', titre: 'La tension', q: 'Quelle est la tension de la batterie du scooter ?', aide: 'La tension s’exprime en volts.',
          o: [V('72 V', 'C’est la valeur de la ligne « scooter », colonne « tension ».'), F('36 V', 'C’est la trottinette.'), F('14 V', '14 est sa masse, en kilogrammes.')] },
        { id: 'grandeur', titre: 'L’unité', q: 'Quelle grandeur manque au tableau pour connaître la quantité d’électricité stockée, sans la calculer ?', aide: 'Son unité est l’ampère-heure.',
          o: [F('La puissance du moteur', 'Elle s’exprime en watts et concerne le moteur.'), V('La capacité', 'Elle s’exprime en ampères-heures.'), F('Le nombre de cycles', 'Il renseigne sur la durée de vie.')] },
        { id: 'massique', titre: 'Préparer une comparaison', q: 'Pour comparer les énergies massiques, quelles colonnes faut-il utiliser ?', aide: 'Énergie par kilogramme.',
          o: [F('La tension et la masse', 'La tension n’est pas une énergie.'), F('La tension et l’énergie', 'Il faut la masse.'), V('L’énergie et la masse', 'Em est l’énergie divisée par la masse.')] },
      ],
      retenir: ['Chaque grandeur a son unité : V, Wh, kg.', 'La capacité se lit en Ah.', 'L’énergie massique utilise l’énergie et la masse.'],
    }) },
];

export const STI2CHOIX_ANA = [
  // [DIST]
  { id: 'sti2choix-ana-stimulateur', domaine: DOM, titre: 'Le stimulateur cardiaque',
    enonce: 'Un stimulateur cardiaque est implanté sous la peau. Il demande un courant extrêmement faible et doit fonctionner sans panne pendant des années. La plupart sont alimentés par une pile au lithium.',
    schema: dessin('coeur', 'Le stimulateur'),
    q: 'Pourquoi une pile peut-elle convenir ici ?', options: [
      V('Sa réserve suffit, car le courant est très faible', 'Une pile bien choisie tient plusieurs années, sans aucune recharge à organiser.'),
      F('Une pile se recharge toute seule, grâce à la chaleur du corps', 'Une pile ne se recharge pas.'),
      F('Un accumulateur ne fournit pas de courant continu', 'Un accumulateur fournit bien un courant continu.'),
    ],
    justification: { q: 'Que faut-il faire quand la pile est usée ?', options: [
      F('brancher le patient sur un chargeur', 'Une pile ne se recharge pas.'),
      V('remplacer le boîtier par un neuf', 'C’est une petite intervention, prévue à l’avance.'),
      F('attendre qu’elle retrouve sa tension', 'La réaction chimique ne revient pas en arrière.'),
    ] } },
  // [CHOIX]
  { id: 'sti2choix-ana-avion', domaine: DOM, titre: 'La batterie externe en avion',
    enonce: 'Les compagnies aériennes acceptent en cabine, sans autorisation, une batterie externe qui stocke au plus 100 Wh. Celle d’un voyageur indique seulement : 10 000 mAh et 3,7 V.',
    schema: dessin('avion', 'En avion'),
    q: 'Que doit-il faire pour savoir si elle est acceptée ?', options: [
      F('Comparer 10 000 à 100', 'Ce sont deux grandeurs différentes : des mAh et des Wh.'),
      V('Calculer l’énergie en Wh', 'E = U × Q, avec Q en Ah : on obtient des Wh, comparables à la limite.'),
      F('Peser la batterie', 'La limite porte sur l’énergie, pas sur la masse.'),
    ],
    justification: { q: 'Pourquoi la limite est-elle en Wh et non en mAh ?', options: [
      F('les mAh mesurent la masse de lithium enfermée', 'Ils mesurent une quantité d’électricité.'),
      F('les mAh n’existent que pour les piles', 'Ils servent aussi pour les accumulateurs.'),
      V('l’énergie dépend aussi de la tension', 'Seule l’énergie dit ce qui peut être libéré en cas d’accident.'),
    ] } },
  // [DIST]
  { id: 'sti2choix-ana-detecteur', domaine: DOM, titre: 'Le détecteur de fumée',
    enonce: 'Un détecteur de fumée, fixé au plafond, consomme très peu. La notice annonce une pile scellée qui dure 10 ans. Un voisin propose d’y mettre un accumulateur à recharger de temps en temps.',
    schema: dessin('detecteur', 'Le détecteur'),
    q: 'Quel est le principal inconvénient de sa proposition ?', options: [
      V('Si on oublie de le recharger, plus d’alarme', 'Un appareil de sécurité doit rester alimenté sans qu’on s’en occupe.'),
      F('Un accumulateur ne peut pas faire sonner une alarme assez fort', 'Il fournit un courant comme une pile.'),
      F('Un accumulateur consommerait la fumée', 'La batterie n’agit pas sur la fumée.'),
    ],
    justification: { q: 'Quel est l’avantage d’une pile de longue durée ?', options: [
      F('elle se recharge avec la chaleur de la pièce', 'Une pile ne se recharge pas.'),
      F('sa tension augmente avec les années', 'Sa tension ne fait que baisser à la longue.'),
      V('aucun entretien à prévoir', 'Une seule pose pour 10 ans.'),
    ] } },
  // [CHOIX]
  { id: 'sti2choix-ana-solaire', domaine: DOM, titre: 'Stocker l’électricité du toit',
    enonce: 'Une famille veut stocker le soir l’électricité de ses panneaux solaires. La batterie sera posée au sol dans le garage, chargée et déchargée presque chaque jour pendant au moins 10 ans.',
    schema: dessin('solaire', 'La maison et son stockage'),
    q: 'Quel critère est ici le plus important ?', options: [
      F('La masse la plus faible possible', 'La batterie ne bouge pas : sa masse compte peu.'),
      V('Le nombre de cycles supportés', 'Dix ans à un cycle par jour font plus de 3 000 cycles.'),
      F('Une tension égale à celle d’une simple pile AA', 'La tension s’obtient en assemblant des éléments.'),
    ],
    justification: { q: 'Pourquoi la masse compte-t-elle davantage sur un drone ?', options: [
      F('parce qu’un drone est rechargé moins souvent', 'La fréquence de recharge ne change pas l’effet de la masse.'),
      F('parce qu’une batterie lourde a moins de tension', 'La tension ne dépend pas de la masse.'),
      V('parce que le drone doit soulever sa batterie', 'Chaque gramme coûte de l’énergie pour voler.'),
    ] } },
];

export const STI2CHOIX_VAL = [
  // [CALC]
  P({ id: 'sti2choix-val-mah', domaine: DOM, niveau: 2, titre: 'Plus de mAh, plus d’énergie ?', plausible: false,
    enonce: 'La batterie A indique 5 000 mAh et 3,7 V. La batterie B indique 3 000 mAh et 11,1 V. Un vendeur affirme : « La A stocke plus d’énergie, puisqu’elle a plus de mAh. »',
    schema: dessin('telephones', 'Les deux batteries'),
    reperes: [['Batterie A', '5,0 Ah ; 3,7 V'], ['Batterie B', '3,0 Ah ; 11,1 V']],
    estimation: { q: 'Quelle est, à peu près, l’énergie de la batterie B ?', aide: 'E = U × Q, avec Q en Ah.', conclusion: 'Environ 33 Wh, contre 18,5 Wh pour la A.', options: [
      F('Environ 3 Wh', 'Il faut multiplier la capacité par la tension.'),
      V('Environ 33 Wh', '11,1 × 3,0 = 33 Wh.'),
      F('Environ 3 000 Wh', 'La capacité doit être en Ah, pas en mAh.'),
    ] },
    ver: 'La B stocke environ 33 Wh et la A environ 18,5 Wh. Les mAh seuls ne disent pas l’énergie.',
    q2: 'Quand peut-on comparer deux batteries par leurs seuls mAh ?',
    options: [
      F('toujours, c’est la même grandeur que l’énergie', 'La capacité est une quantité d’électricité.'),
      F('quand elles ont la même masse', 'La masse ne donne pas l’énergie.'),
      V('quand elles ont la même tension', 'Alors l’énergie est proportionnelle à la capacité.'),
    ] }),
  // [CALC]
  P({ id: 'sti2choix-val-division', domaine: DOM, niveau: 2, titre: 'L’énergie d’une visseuse', plausible: false,
    enonce: 'Sur l’étiquette d’une batterie de visseuse : 18 V et 4,0 Ah. Un apprenti écrit : « L’énergie vaut 18 divisé par 4, soit 4,5 Wh. »',
    schema: dessin('etiquette', 'L’étiquette', { lignes: ['Batterie de visseuse'], donnees: [['18 V', '4,0 Ah']] }),
    reperes: [['Tension', '18 V'], ['Capacité', '4,0 Ah']],
    estimation: { q: 'Quelle relation donne l’énergie ?', aide: 'Pensez aux unités : des volts et des ampères-heures donnent des wattheures.', conclusion: 'E = U × Q = 72 Wh.', options: [
      V('E = U × Q', '18 × 4,0 = 72 Wh.'),
      F('E = U + Q', 'On n’ajoute pas deux grandeurs différentes.'),
      F('E = Q − U', 'On ne soustrait pas deux grandeurs différentes.'),
    ] },
    ver: 'L’énergie est un produit : 72 Wh, seize fois plus que l’annonce.',
    q2: 'Comment vérifier rapidement un tel résultat ?',
    options: [
      F('la batterie devrait peser 4,5 kg', 'La masse ne se déduit pas ainsi.'),
      V('à 1 A sous 18 V, elle tient 4 h à 18 W', '18 W pendant 4 h font 72 Wh.'),
      F('une batterie stocke toujours plus de 1 000 Wh', 'Une batterie d’outil stocke de l’ordre de 100 Wh.'),
    ] }),
  // [CHOIX]
  P({ id: 'sti2choix-val-autonomie', domaine: DOM, niveau: 2, titre: 'L’autonomie d’une trottinette', plausible: true,
    enonce: 'Une trottinette a une batterie de 360 Wh. Son moteur a besoin d’environ 10 Wh par kilomètre sur le plat. La publicité annonce « environ 35 km d’autonomie ».',
    schema: dessin('trottinette', 'La trottinette'),
    reperes: [['Énergie stockée', '360 Wh'], ['Besoin par kilomètre', '10 Wh']],
    estimation: { q: 'Combien de kilomètres permettent 360 Wh ?', aide: 'Chaque kilomètre demande 10 Wh.', conclusion: '36 km : l’annonce est cohérente.', options: [
      F('3 600 km', 'On divise l’énergie par le besoin d’un kilomètre.'),
      V('36 km', '360 divisés par 10.'),
      F('3,6 km', 'Il y a un facteur 10 d’erreur.'),
    ] },
    ver: '36 km en théorie : l’annonce d’environ 35 km est plausible, sur le plat et avec une batterie neuve.',
    q2: 'Qu’est-ce qui réduirait cette autonomie ?',
    options: [
      V('des côtes, ou une batterie vieillie', 'Le moteur demande plus, ou la batterie stocke moins.'),
      F('une recharge complète avant de partir', 'C’est la condition pour avoir 360 Wh.'),
      F('un trajet plus court que prévu', 'Cela ne change pas l’énergie stockée.'),
    ] }),
];
