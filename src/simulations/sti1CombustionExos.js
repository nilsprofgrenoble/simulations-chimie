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
      enonce: 'On lit sur une cartouche de camping : « Butane. Contenu : 230 g. Masse de la cartouche vide : 110 g. Pouvoir calorifique : 46 000 kJ/kg. Débit du réchaud : 150 g par heure. Ne pas exposer à plus de 50 °C. » Un campeur veut connaître l’énergie que le gaz peut libérer.',
      schema: dessin('cartouche', 'La cartouche de gaz'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche le campeur, et en quelle unité ?', aide: 'Relisez la dernière phrase.',
          o: [F('Une masse, en grammes', 'La masse est déjà connue.'), V('Une énergie, en kilojoules', 'Le gaz brûlé libère de l’énergie.'), F('Une durée, en heures', 'La durée n’est pas demandée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'L’énergie dépend du combustible et de sa masse.',
          o: [F('Le débit et le pouvoir calorifique', 'Le débit sert à une durée, pas à l’énergie totale.'), F('La masse vide et le pouvoir calorifique', 'La cartouche vide ne brûle pas.'), V('Le contenu et le pouvoir calorifique', 'L’un donne la masse, l’autre l’énergie par kilogramme.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la masse de gaz pour le calcul ?', aide: 'Le pouvoir calorifique est par kilogramme.',
          o: [V('m = 0,230 kg', '1000 g font 1 kg.'), F('m = 230 kg', 'Une telle cartouche serait intransportable.'), F('m = 0,110 kg', 'C’est la cartouche vide.')] },
      ],
      retenir: ['Le pouvoir calorifique est l’énergie libérée par 1 kg brûlé.', 'La masse s’écrit en kilogrammes.'],
    }) },
  // [EQUATION] [CARBURANTS] [FAMILLES]
  { id: 'sti1comb-sapp-poele', domaine: STI1COMB_DOM_C, niveau: 1, titre: 'La notice d’un poêle au bioéthanol',
    construire: () => ({
      enonce: 'La notice d’un poêle indique : « Réservoir de 1,5 L de bioéthanol, CH₃–CH₂–OH, issu de betteraves. Capacité de l’allume-feu : 20 mL. Les gaz de combustion sont rejetés dans la pièce : entrouvrir une fenêtre. Masse du poêle : 18 kg. » On veut écrire l’équation de la combustion.',
      schema: dessin('poele', 'Le poêle au bioéthanol'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il d’abord identifier ?', aide: 'L’équation part de ce qui brûle et avec quoi.',
          o: [F('Le volume de la pièce, en mètres cubes', 'Il n’intervient pas dans l’équation.'), F('La puissance du poêle, en watts', 'Elle n’est ni donnée ni demandée.'), V('Le combustible et le comburant', 'Ce sont les réactifs de l’équation.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée de la notice sert à l’équation ?', aide: 'Il faut connaître la molécule qui brûle.',
          o: [V('La formule du bioéthanol', 'Elle donne les atomes du combustible.'), F('Le volume du réservoir, 1,5 L', 'Le volume ne change pas l’équation.'), F('La masse du poêle, 18 kg', 'Elle ne concerne pas la réaction.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire les réactifs et les produits ?', aide: 'Le comburant est le dioxygène de l’air.',
          o: [F('C₂H₆O et N₂, puis CO et H₂', 'L’azote ne brûle pas ici.'), V('C₂H₆O et O₂, puis CO₂ et H₂O', 'Combustion complète d’un alcool.'), F('CO₂ et H₂O, puis C₂H₆O et O₂', 'Les réactifs sont à gauche.')] },
      ],
      retenir: ['Réactifs : combustible et dioxygène.', 'Combustion complète : dioxyde de carbone et eau.'],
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
    enonce: 'Une bougie brûle sous un petit bocal fermé. On recommence avec une bougie identique sous un bocal quatre fois plus grand, sans aucune entrée d’air.',
    schema: dessin('cloches', 'Les deux bougies au début'),
    q: 'Que devient la durée pendant laquelle la bougie brûle ?', options: [
      F('Elle reste la même', 'La quantité d’air enfermée a changé.'), V('Elle augmente', 'Plus d’air contient plus de dioxygène.'), F('Elle diminue', 'Un grand bocal contient plus d’air, pas moins.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la flamme a plus de cire à brûler', 'La bougie est identique : la cire n’a pas changé.'), F('le verre du grand bocal refroidit la flamme', 'La durée dépend ici de l’air enfermé.'), V('il y a plus de dioxygène à consommer', 'Le comburant s’épuise plus tard.')] } },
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
      F('Du métal de la chaudière en chauffant', 'Le brûleur ne participe pas à la réaction.'),
    ] }),
  // [EQUATION]
  P({ id: 'sti1comb-val-equation', domaine: STI1COMB_DOM_C, niveau: 2, titre: 'L’équation d’un camarade', plausible: true,
    enonce: 'Pour la combustion complète de l’éthanol C₂H₆O, un élève écrit : « C₂H₆O + 3 O₂ → 2 CO₂ + 3 H₂O ». Il affirme qu’elle est ajustée.',
    schema: dessin('flamme', 'La combustion de l’éthanol', { formule: 'C₂H₆O' }),
    reperes: [['Une molécule de dioxygène', 'deux atomes d’oxygène'], ['L’air', 'fournit le dioxygène']],
    estimation: { q: 'Combien d’atomes d’oxygène y a-t-il à gauche de la flèche ?', aide: 'N’oubliez pas l’atome d’oxygène de l’éthanol.', conclusion: '1 + 6 = 7 atomes à gauche, comme à droite.', options: [F('4 atomes', 'Cela oublie une partie du dioxygène.'), F('6 atomes', 'L’oxygène de l’éthanol a été oublié.'), V('7 atomes', '1 dans l’éthanol et 6 dans les trois O₂.')] },
    ver: 'L’équation est ajustée : les atomes se retrouvent en même nombre de chaque côté.',
    q2: 'Que vérifier en dernier avant de valider ?',
    options: [V('Le nombre de C et de H de chaque côté', 'L’oxygène ne suffit pas à lui seul.'), F('La couleur de la flamme qu’on obtient alors', 'Elle ne dit rien sur les atomes.'), F('La masse de l’éthanol utilisé', 'L’ajustement ne dépend pas de la masse.')] }),
];
