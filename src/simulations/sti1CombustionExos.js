// Exercices de la simulation 483 « Combustions : équation, CO₂ émis et énergie libérée » (1re STI2D). Préfixe : sti1comb-.
// Un objet réel, différent du refuge du parcours ; les S'APP ne calculent jamais. Deux domaines, un par chapitre : « Énergie chimique » et « Combustions ».
// Capacités (BO, annexe 2, première STI2D ; jamais affichées à l'élève) :
//   [FEU] identifier le combustible et le comburant ; identifier l'apport d'énergie nécessaire pour initier une combustion et interpréter l'auto-entretien
//   [PC] comparer les pouvoirs calorifiques de différents combustibles   [DANGERS] citer les dangers liés aux combustions et les moyens de prévention et de protection
//   [EQUATION] identifier les produits d'une combustion complète, écrire l'équation et l'exploiter (réactif limitant, quantités de produits)
//   [CARBURANTS] citer des carburants fossiles et des agro-carburants, et l'impact de leur utilisation   [FAMILLES] reconnaître un alcane, un alcène, un alcool
export const STI1COMB_DOM_E = 'Énergie chimique et combustion (1re STI2D)';
export const STI1COMB_DOM_C = 'Équations de combustion et carburants (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Comb', vue, titre, ...plus });

export const STI1COMB_SIT = [
  // [PC] [DANGERS]
  { id: 'sti1comb-sapp-cartouche', domaine: STI1COMB_DOM_E, niveau: 1, titre: 'L’étiquette d’une cartouche de gaz',
    construire: () => ({
      enonce: 'On lit sur une cartouche de gaz pour le camping : « Butane. Contenu : 230 g. Pouvoir calorifique : 46 000 kJ/kg. Débit du réchaud : 150 g par heure. Gaz extrêmement inflammable. Récipient sous pression : ne pas exposer à plus de 50 °C. Utiliser à l’extérieur. »',
      schema: dessin('cartouche', 'La cartouche de gaz', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'inflammable', titre: 'Un premier danger', q: 'Quel repère montre que le gaz s’enflamme facilement ?', aide: 'Cherchez le losange qui contient une flamme.',
          o: [F('Le repère C', 'C’est la masse de gaz contenue dans la cartouche.'), V('Le repère A', 'Le pictogramme à la flamme signale un produit inflammable.'), F('Le repère B', 'Ce pictogramme représente une bouteille : le gaz est sous pression.')] },
        { id: 'pc', titre: 'La valeur 46 000 kJ/kg', q: 'Que représente la valeur 46 000 kJ/kg ?', aide: 'L’unité se lit « kilojoules par kilogramme ».',
          o: [F('L’énergie contenue dans la cartouche entière', 'La cartouche contient 230 g, pas 1 kg.'), F('L’énergie fournie par le réchaud en une heure', 'Le débit est indiqué à part : 150 g par heure.'), V('L’énergie libérée par 1 kg de butane brûlé', 'C’est la définition du pouvoir calorifique.')] },
        { id: 'masse', titre: 'La bonne unité', q: 'Pour utiliser ce pouvoir calorifique, comment écrire la masse de gaz ?', aide: '1 kg = 1000 g.',
          o: [V('0,230 kg', 'Le pouvoir calorifique est donné par kilogramme.'), F('230 kg', 'Une telle cartouche serait intransportable.'), F('2,30 kg', 'Ce serait dix cartouches.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à trouver l’énergie totale de la cartouche ?', aide: 'L’énergie totale dépend de la masse et du combustible.',
          o: [F('La masse de gaz, 230 g', 'Deux fois plus de gaz libère deux fois plus d’énergie.'), V('Le débit, 150 g par heure', 'Il sert à trouver la durée d’utilisation.'), F('Le pouvoir calorifique du butane', 'Il donne l’énergie libérée par chaque kilogramme.')] },
      ],
      retenir: ['Pouvoir calorifique : énergie libérée par 1 kg de combustible brûlé.', 'La masse s’écrit en kilogrammes si le pouvoir calorifique est en kJ/kg.', 'Un gaz combustible se garde loin des flammes et de la chaleur.'],
    }) },
  // [EQUATION] [CARBURANTS] [FAMILLES]
  { id: 'sti1comb-sapp-poele', domaine: STI1COMB_DOM_C, niveau: 1, titre: 'La notice d’un poêle au bioéthanol',
    construire: () => ({
      enonce: 'La notice d’un poêle sans conduit de cheminée indique : « Réservoir : 1,5 L de bioéthanol, CH₃–CH₂–OH, issu de betteraves. Allumer avec un allume-feu à long manche. Les gaz de combustion (dioxyde de carbone et vapeur d’eau) sont rejetés dans la pièce : entrouvrir une fenêtre. Masse du poêle : 18 kg. »',
      schema: dessin('poele', 'Le poêle au bioéthanol', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'combustible', titre: 'Le combustible', q: 'Quel repère montre l’endroit où se trouve le combustible ?', aide: 'Le combustible est le liquide qui brûle.',
          o: [F('Le repère A', 'C’est la flamme, là où a lieu la combustion.'), F('Le repère C', 'C’est l’air, qui apporte le dioxygène.'), V('Le repère B', 'Le réservoir contient le bioéthanol.')] },
        { id: 'famille', titre: 'La famille du bioéthanol', q: 'D’après sa formule, à quelle famille appartient le bioéthanol ?', aide: 'Regardez ce qui se trouve au bout de la chaîne de carbones.',
          o: [V('Aux alcools', 'Il porte un groupe –OH sur sa chaîne de carbones.'), F('Aux alcanes', 'Un alcane ne contient que du carbone et de l’hydrogène.'), F('Aux alcènes', 'Un alcène contient une double liaison C=C.')] },
        { id: 'produits', titre: 'Les produits', q: 'Quels sont les produits de cette combustion complète ?', aide: 'La notice les appelle « gaz de combustion ».',
          o: [F('L’éthanol et le dioxygène', 'Ce sont les réactifs : ils sont consommés.'), V('Le dioxyde de carbone et l’eau', 'Une combustion complète forme ces deux espèces.'), F('Le monoxyde de carbone et l’eau', 'Le monoxyde de carbone vient d’une combustion incomplète.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à étudier la combustion ?', aide: 'Cherchez une donnée utile seulement pour déplacer l’appareil.',
          o: [V('La masse du poêle', 'Elle ne change ni les réactifs ni les produits.'), F('La formule du bioéthanol', 'Elle est nécessaire pour écrire l’équation.'), F('La nature des gaz rejetés', 'Ce sont les produits de l’équation.')] },
      ],
      retenir: ['Un alcool porte un groupe –OH sur sa chaîne de carbones.', 'Combustion complète : dioxyde de carbone et eau.', 'Une pièce où quelque chose brûle doit être aérée.'],
    }) },
];

export const STI1COMB_ANA = [
  // [DANGERS]
  { id: 'sti1comb-ana-huile', domaine: STI1COMB_DOM_E, titre: 'Une poêle en feu',
    enonce: 'Dans une cuisine, l’huile d’une poêle a trop chauffé : elle s’est enflammée. Sur le plan de travail se trouvent un couvercle en métal et une carafe d’eau.',
    schema: dessin('huile', 'La poêle, le couvercle et la carafe'),
    q: 'Que faut-il faire ?', options: [
      F('Souffler très fort sur les flammes', 'On apporte de l’air et on risque de projeter de l’huile.'),
      V('Poser le couvercle, puis couper le feu', 'Le couvercle prive l’huile de dioxygène.'),
      F('Verser toute l’eau de la carafe dessus', 'L’eau se vaporise d’un coup et projette de l’huile enflammée. Très dangereux.'),
    ],
    justification: { q: 'Pourquoi faut-il attendre avant de retirer le couvercle ?', options: [
      F('le couvercle doit absorber toute la fumée', 'Le couvercle n’absorbe rien : il empêche l’air de passer.'),
      F('l’huile doit avoir brûlé en totalité', 'Sans dioxygène, elle ne brûle plus.'),
      V('l’huile encore très chaude pourrait se rallumer', 'Avec l’air qui revient, le triangle du feu serait complet.'),
    ] } },
  // [DANGERS]
  { id: 'sti1comb-ana-chauffe-eau', domaine: STI1COMB_DOM_E, titre: 'Un chiffon sur la grille',
    enonce: 'Dans une salle de bains, un locataire a bouché la grille d’aération avec un chiffon, pour ne plus avoir froid. Quelques jours plus tard, la flamme du chauffe-eau à gaz est devenue jaune, et il a mal à la tête.',
    schema: dessin('chauffe-eau', 'La salle de bains'),
    q: 'Que se passe-t-il ?', options: [
      V('La combustion est incomplète', 'Le dioxygène manque : il se forme du monoxyde de carbone, un gaz toxique.'),
      F('Le gaz de ville a été changé', 'Le gaz est le même, c’est l’air qui n’arrive plus.'),
      F('L’eau est maintenant trop chaude', 'La température de l’eau n’explique ni la flamme jaune ni le mal de tête.'),
    ],
    justification: { q: 'Que doit-il faire en premier ?', options: [
      F('prendre un médicament et aller se coucher', 'Il continuerait à respirer le gaz toxique pendant son sommeil.'),
      V('ouvrir, éteindre l’appareil et sortir', 'Il appelle ensuite les secours : 112, 18 ou 15.'),
      F('chercher d’où peut bien venir l’odeur', 'Le monoxyde de carbone n’a pas d’odeur.'),
    ] } },
  // [FEU]
  { id: 'sti1comb-ana-cloches', domaine: STI1COMB_DOM_E, titre: 'Deux bougies sous des bocaux',
    enonce: 'Deux bougies identiques sont allumées. On les recouvre au même moment, l’une d’un petit bocal, l’autre d’un grand bocal. Aucun air ne peut entrer.',
    schema: dessin('cloches', 'Les deux bougies au début'),
    q: 'Quelle bougie s’éteint la première ?', options: [
      F('Celle du grand bocal', 'Elle dispose de plus d’air, donc de plus de dioxygène.'),
      F('Aucune, elles durent autant', 'Les bougies sont identiques, mais pas les quantités d’air.'),
      V('Celle du petit bocal', 'Elle dispose de moins de dioxygène.'),
    ],
    justification: { q: 'Que manque-t-il quand une bougie s’éteint sous son bocal ?', options: [
      V('le comburant', 'Il ne reste plus assez de dioxygène pour entretenir la combustion.'),
      F('le combustible', 'Il reste encore beaucoup de cire.'),
      F('l’allumette', 'Une fois lancée, la combustion n’en a plus besoin.'),
    ] } },
  // [CARBURANTS] [PC]
  { id: 'sti1comb-ana-pompe', domaine: STI1COMB_DOM_C, titre: 'Deux pleins différents',
    enonce: 'À la pompe, le carburant E85 contient surtout du bioéthanol. Le SP98 est presque uniquement de l’essence, tirée du pétrole. Une même voiture, prévue pour les deux, fait deux fois le même trajet. Pouvoirs calorifiques : bioéthanol 27 000 kJ/kg ; essence, environ 43 000 kJ/kg.',
    schema: dessin('pompe', 'Les pistolets de la pompe'),
    q: 'Avec quel carburant la masse consommée est-elle la plus grande ?', options: [
      F('Avec le SP98, car l’essence brûle mieux', 'Chaque kilogramme d’essence libère plus d’énergie : il en faut moins.'),
      V('Avec l’E85, car chaque kilogramme libère moins d’énergie', 'Pour la même énergie, il faut une plus grande masse.'),
      F('La même avec les deux, car le trajet est identique', 'L’énergie nécessaire est voisine, mais pas la masse qui la fournit.'),
    ],
    justification: { q: 'Quel est pourtant l’intérêt du bioéthanol pour le climat ?', options: [
      F('il ne rejette pas de CO₂ en brûlant dans le moteur', 'Toute combustion d’une molécule carbonée en rejette.'),
      F('il rejette un CO₂ qui ne réchauffe pas l’atmosphère', 'Toutes les molécules de CO₂ ont le même effet.'),
      V('son CO₂ avait été pris dans l’air par les plantes', 'L’essence, elle, rejette du carbone enfoui depuis des millions d’années.'),
    ] } },
];

export const STI1COMB_VAL = [
  // [PC]
  P({ id: 'sti1comb-val-cartouche', domaine: STI1COMB_DOM_E, niveau: 2, titre: 'L’énergie d’une cartouche', plausible: false,
    enonce: 'Une cartouche de camping contient 230 g de butane. Un campeur calcule l’énergie qu’elle peut libérer et annonce : « environ 10 600 000 kJ ».',
    schema: dessin('flamme', 'Le brûleur au butane', { formule: 'butane' }),
    reperes: [['Pouvoir calorifique du butane', '46 000 kJ/kg'], ['Énergie libérée', 'E = m × PC']],
    estimation: { q: 'Que peut-on dire de l’énergie libérée par 230 g de butane, sans calculer ?', aide: '230 g, c’est environ un quart de kilogramme.', conclusion: 'C’est environ le quart de 46 000 kJ, soit un peu plus de 10 000 kJ.', options: [
      V('Elle est plus petite que 46 000 kJ', 'On brûle moins de 1 kg.'),
      F('Elle est égale à 46 000 kJ', 'Ce serait vrai pour 1 kg.'),
      F('Elle est bien plus grande que 46 000 kJ', 'Il faudrait brûler plus de 1 kg.'),
    ] },
    ver: 'L’énergie vaut environ 10 600 kJ. La valeur annoncée est 1000 fois trop grande.',
    q2: 'D’où vient l’erreur ?',
    options: [
      F('Il a divisé le pouvoir calorifique par la masse', 'La valeur annoncée est bien le résultat d’un produit.'),
      V('Il a laissé la masse en grammes', '230 × 46 000 donne 10 580 000. Il fallait écrire 0,230 kg.'),
      F('Il a pris le pouvoir calorifique d’un autre gaz', 'Les autres gaz ont des pouvoirs calorifiques voisins, jamais 1000 fois plus grands.'),
    ] }),
  // [EQUATION]
  P({ id: 'sti1comb-val-co2', domaine: STI1COMB_DOM_C, niveau: 2, titre: 'Plus lourd que le gaz brûlé', plausible: true,
    enonce: 'Une chaudière brûle 1,0 kg de méthane CH₄, le gaz de ville. La technicienne affirme : « elle rejette environ 2,8 kg de CO₂ ».',
    schema: dessin('flamme', 'Le brûleur de la chaudière', { formule: 'CH₄' }),
    reperes: [['Équation', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O'], ['1 mol de CH₄', '16 g'], ['1 mol de CO₂', '44 g']],
    estimation: { q: 'Chaque mole de CH₄ forme une mole de CO₂. Que dire des deux masses ?', aide: 'Comparez 16 g et 44 g.', conclusion: '44 est presque le triple de 16 : la masse de CO₂ est presque le triple de celle du méthane.', options: [
      F('La masse de CO₂ est presque trois fois plus petite', 'Une mole de CO₂ est plus lourde qu’une mole de CH₄.'),
      F('Les deux masses sont égales', 'Les quantités sont égales, pas les masses.'),
      V('La masse de CO₂ est presque trois fois plus grande', '3 × 16 = 48, un peu plus que 44.'),
    ] },
    ver: '1,0 kg de méthane forme 2,75 kg de CO₂.',
    q2: 'D’où vient la masse supplémentaire ?',
    options: [
      V('Du dioxygène pris dans l’air', 'Ses atomes se retrouvent dans le CO₂ et dans l’eau.'),
      F('De la chaleur de la flamme', 'L’énergie libérée n’ajoute pas de masse aux gaz.'),
      F('Du métal de la chaudière', 'Le brûleur ne participe pas à la réaction.'),
    ] }),
  // [EQUATION]
  P({ id: 'sti1comb-val-equation', domaine: STI1COMB_DOM_C, niveau: 2, titre: 'L’équation d’un camarade', plausible: false,
    enonce: 'Pour la combustion complète de l’éthanol C₂H₆O, un élève écrit : « C₂H₆O + 2 O₂ → 2 CO₂ + 3 H₂O ». Il ajoute : « elle est ajustée ».',
    schema: dessin('flamme', 'La combustion de l’éthanol', { formule: 'C₂H₆O' }),
    reperes: [['À gauche, C₂H₆O', '2 C, 6 H et 1 O'], ['À droite, 2 CO₂ + 3 H₂O', '2 C, 6 H et 7 O']],
    estimation: { q: 'Combien d’atomes d’oxygène y a-t-il à gauche de la flèche ?', aide: 'N’oubliez pas celui de l’éthanol.', conclusion: '1 + 4 = 5 atomes d’oxygène à gauche, contre 7 à droite.', options: [
      F('4 atomes', 'Ajoutez l’atome d’oxygène de la molécule d’éthanol.'),
      V('5 atomes', '1 dans l’éthanol et 4 dans les deux O₂.'),
      F('7 atomes', 'C’est le nombre d’atomes à droite.'),
    ] },
    ver: 'L’oxygène n’est pas conservé : 5 atomes à gauche, 7 à droite.',
    q2: 'Comment corriger l’équation ?',
    options: [
      F('Écrire 1 CO₂ au lieu de 2', 'Il manquerait alors un atome de carbone à droite.'),
      F('Écrire 3 C₂H₆O au lieu de 1', 'Le carbone et l’hydrogène ne seraient plus conservés.'),
      V('Écrire 3 O₂ au lieu de 2', '1 + 6 = 7 atomes d’oxygène de chaque côté.'),
    ] }),
];
