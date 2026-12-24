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
      enonce: 'Une étudiante lit l’étiquette de sa batterie externe. Les noms des grandeurs sont effacés, il reste les valeurs. Elle veut connaître l’énergie massique.',
      schema: dessin('etiquette', 'L’étiquette', { lignes: ['Batterie externe Li-ion'], donnees: [['3,7 V', '10 000 mAh'], ['37 Wh', '190 g'], ['500 cycles', '']] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-elle, et en quelle unité ?', aide: 'Massique veut dire par kilogramme.',
          o: [F('Une énergie stockée, en Wh', 'Il manque la masse.'), V('Une énergie par kg, en Wh·kg⁻¹', 'L’énergie rapportée à la masse.'), F('Une capacité, en mAh', 'La capacité est sur l’étiquette.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle valeur est un piège : elle n’est pas l’énergie ?', aide: 'Une charge n’est pas une énergie.',
          o: [F('L’énergie en Wh', 'C’est le numérateur.'), F('La masse en grammes', 'C’est le dénominateur.'), V('La capacité en mAh', 'Ce n’est pas une énergie.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment préparer la masse ?', aide: 'L’énergie massique est par kilogramme.',
          o: [V('m = 0,190 kg', '190 g convertis en kg.'), F('m = 190 kg, sans convertir', '190 kg est la masse d’une moto.'), F('m = 500 kg', '500 est le nombre de cycles.')] },
      ],
      retenir: ['La capacité, en mAh, n’est pas une énergie.', 'L’énergie massique est par kilogramme.'],
    }) },
  // [CHOIX]
  { id: 'sti2choix-sapp-tableau', domaine: DOM, niveau: 1, titre: 'Trois batteries de véhicules',
    construire: () => ({
      enonce: 'Un garagiste compare trois batteries dans un tableau : une trottinette, un scooter et une petite voiture électrique. Il veut savoir laquelle a la meilleure énergie massique.',
      schema: dessin('tableau', 'Le tableau du garagiste', { lignes: ['batterie', 'tension', 'énergie', 'masse'], donnees: [['trottinette', '36 V', '280 Wh', '2,0 kg'], ['scooter', '72 V', '2 200 Wh', '14 kg'], ['voiture', '400 V', '40 000 Wh', '270 kg']] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que compare-t-il, et en quelle unité ?', aide: 'Massique veut dire par kilogramme.',
          o: [F('Une énergie totale stockée, en Wh', 'Une grosse batterie en a plus sans être meilleure.'), F('Une tension, en volts', 'La tension ne dit pas l’énergie par kg.'), V('Une énergie par kg, en Wh·kg⁻¹', 'L’énergie rapportée à la masse de chaque batterie.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle colonne est un piège : elle ne sert pas à ce classement ?', aide: 'Le classement utilise énergie et masse.',
          o: [V('La colonne de la tension', 'Elle n’entre pas dans l’énergie massique.'), F('La colonne de l’énergie stockée', 'C’est le numérateur.'), F('La colonne de la masse', 'C’est le dénominateur.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter les deux valeurs du scooter ?', aide: 'Deux colonnes du tableau.',
          o: [F('E = 72 Wh et m = 14 kg', '72 est une tension en volts.'), V('E = 2 200 Wh et m = 14 kg', 'Énergie et masse du scooter.'), F('E = 2 200 Wh et m = 72 kg', '72 est la tension, pas la masse.')] },
      ],
      retenir: ['L’énergie massique utilise l’énergie et la masse.', 'La tension ne sert pas à ce classement.'],
    }) },
];

export const STI2CHOIX_ANA = [
  // [DIST]
  { id: 'sti2choix-ana-stimulateur', domaine: DOM, titre: 'Le stimulateur cardiaque',
    enonce: 'Un stimulateur cardiaque est alimenté par une pile au lithium. On imagine un modèle qui demande un courant deux fois plus grand, avec la même pile.',
    schema: dessin('coeur', 'Le stimulateur'),
    q: 'Que devient la durée de vie de la pile ?', options: [
      V('Elle est environ divisée par deux', 'La réserve se vide deux fois plus vite.'), F('Elle reste à peu près la même', 'Le courant demandé a changé.'), F('Elle est environ doublée', 'C’est le contraire.')],
    justification: { q: 'Pourquoi ?', options: [
      V('la charge part deux fois plus vite', 'La réserve ne change pas.'), F('la pile se recharge alors bien moins vite au chaud', 'Une pile ne se recharge pas.'), F('la tension de la pile baisse', 'La tension ne dépend pas de la durée.')] } },
  // [CHOIX]
  { id: 'sti2choix-ana-avion', domaine: DOM, titre: 'La batterie externe en avion',
    enonce: 'En cabine, une batterie externe est acceptée jusqu’à 100 Wh. Celle d’un voyageur, de 3,7 V, passe de 10 000 mAh à un modèle de 30 000 mAh.',
    schema: dessin('avion', 'En avion'),
    q: 'Que devient son droit d’être emportée sans autorisation ?', options: [
      F('Elle reste acceptée', 'Son énergie est triplée.'), V('Elle n’est plus acceptée', 'Son énergie dépasse 100 Wh.'), F('Elle dépend de son poids', 'La limite porte sur l’énergie.')],
    justification: { q: 'Pourquoi ?', options: [
      V('son énergie est triplée et dépasse 100 Wh', 'Environ 111 Wh au lieu de 37.'), F('les mAh ne comptent pas dans la limite imposée', 'L’énergie dépend des mAh et de la tension.'), F('sa tension est elle aussi multipliée par trois', 'Elle reste à 3,7 V.')] } },
  // [DIST]
  { id: 'sti2choix-ana-detecteur', domaine: DOM, titre: 'Le détecteur de fumée',
    enonce: 'Un détecteur de fumée a une pile scellée qui dure 10 ans. Un voisin la remplace par un accumulateur à recharger de temps en temps.',
    schema: dessin('detecteur', 'Le détecteur'),
    q: 'Que devient la sécurité du logement ?', options: [
      V('Elle dépend d’une recharge', 'Un oubli coupe l’alarme.'), F('Elle augmente d’année en année', 'Il faut penser à recharger.'), F('Elle reste la même', 'L’alimentation a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('un accumulateur ne fournit pas de courant continu', 'Il en fournit bien.'), F('il consomme la fumée détectée', 'Il n’y a aucun lien.'), V('il se vide et doit être rechargé', 'La pile scellée ne demandait rien.')] } },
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
    reperes: [['mAh', 'mesure une charge, pas une énergie'], ['Wattheure', 'unité d’énergie']],
    estimation: { q: 'Quelle est, à peu près, l’énergie de la batterie B ?', aide: 'E = U × Q, avec Q en Ah.', conclusion: 'Environ 33 Wh, contre 18,5 Wh pour la A.', options: [
      F('Environ 3 Wh', 'Il faut multiplier la capacité par la tension.'),
      V('Environ 33 Wh', '11,1 × 3,0 = 33 Wh.'),
      F('Environ 3 000 Wh', 'La capacité doit être en Ah, pas en mAh.'),
    ] },
    ver: 'La B stocke environ 33 Wh et la A environ 18,5 Wh. Les mAh seuls ne disent pas l’énergie.',
    q2: 'Quelle erreur le vendeur fait-il ?',
    options: [F('Il confond la tension avec la masse', 'Il ne parle pas de la masse.'), F('Il lit mal l’unité des milliampères-heures', 'L’unité est bien lue.'), V('Il oublie la tension de chaque batterie', 'L’énergie dépend aussi de la tension.')] }),
  // [CALC]
  P({ id: 'sti2choix-val-division', domaine: DOM, niveau: 2, titre: 'L’énergie d’une visseuse', plausible: false,
    enonce: 'Sur l’étiquette d’une batterie de visseuse : 18 V et 4,0 Ah. Un apprenti écrit : « L’énergie vaut 18 divisé par 4, soit 4,5 Wh. »',
    schema: dessin('etiquette', 'L’étiquette', { lignes: ['Batterie de visseuse'], donnees: [['18 V', '4,0 Ah']] }),
    reperes: [['Visseuse', 'batterie de quelques dizaines de Wh'], ['Wattheure', 'unité d’énergie']],
    estimation: { q: 'Quelle relation donne l’énergie ?', aide: 'Pensez aux unités : des volts et des ampères-heures donnent des wattheures.', conclusion: 'E = U × Q = 72 Wh.', options: [
      V('E = U × Q', '18 × 4,0 = 72 Wh.'),
      F('E = U + Q', 'On n’ajoute pas deux grandeurs différentes.'),
      F('E = Q − U', 'On ne soustrait pas deux grandeurs différentes.'),
    ] },
    ver: 'L’énergie est un produit : 72 Wh, seize fois plus que l’annonce.',
    q2: 'Quelle erreur l’apprenti fait-il ?',
    options: [V('Il divise au lieu de multiplier', 'L’énergie est un produit.'), F('Il confond les volts avec les ampères', 'Les deux valeurs sont bien lues.'), F('Il oublie de convertir les heures', 'La capacité est déjà en ampères-heures.')] }),
  // [CHOIX]
  P({ id: 'sti2choix-val-autonomie', domaine: DOM, niveau: 2, titre: 'L’autonomie d’une trottinette', plausible: true,
    enonce: 'Une trottinette a une batterie de 360 Wh. Son moteur a besoin d’environ 10 Wh par kilomètre sur le plat. La publicité annonce « environ 35 km d’autonomie ».',
    schema: dessin('trottinette', 'La trottinette'),
    reperes: [['Trottinette en ville', 'de 5 à 20 Wh par kilomètre'], ['Batterie usée', 'stocke moins d’énergie']],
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
