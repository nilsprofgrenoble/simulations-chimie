// Exercices de la simulation 473 « Régime sinusoïdal : puissance active, puissance apparente, facteur de puissance » (Tle STI2D). Préfixe : sti2puis-.
// Calibrage bac : un objet réel différent du radiateur et du lave-linge ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 3, « Énergie électrique » ; jamais affichées à l'élève) : [S] puissance apparente, grandeur de dimensionnement ;
//   [P] puissance active = puissance moyenne ; [MES] mesurer P et S ; [K] calculer k ; [LIGNE] facteur de puissance et pertes en ligne.

export const STI2PUIS_DOM = 'Puissances en régime sinusoïdal (Tle STI2D)';
const DOM = STI2PUIS_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const Pl = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const plaque = (titre, lignes) => ({ type: 'sti2Puis', vue: 'plaque', titre, lignes });
const courbes = (titre, I, k, lignes = []) => ({ type: 'sti2Puis', vue: 'courbes', titre, lignes, appareil: { I, retard: Math.acos(k) * 0.02 / (2 * Math.PI) } });

export const STI2PUIS_SIT = [
  // [S] [P]
  { id: 'sti2puis-sapp-plaque', domaine: DOM, niveau: 1, titre: 'La plaque d’une pompe de piscine',
    construire: () => ({
      enonce: 'Une pompe de piscine porte la plaque signalétique ci-dessous. Elle doit être branchée sur le secteur. Le propriétaire veut savoir ce que représente chaque ligne.',
      schema: plaque('Pompe de piscine', ['230 V ~  50 Hz', 'I = 4,5 A', 'P = 750 W', 'IP X5   12 kg']),
      etapes: [
        { id: 'tension', titre: 'La tension', q: 'Que représente l’indication 230 V ?', aide: 'Les plaques donnent les valeurs que mesure un multimètre.',
          o: [F('La valeur maximale de la tension du secteur', 'La valeur maximale est plus grande, environ 325 V.'), V('La valeur efficace de la tension du secteur', 'C’est la valeur inscrite sur les appareils.'), F('La valeur moyenne de la tension du secteur', 'La moyenne d’une sinusoïde sans composante continue est nulle.')] },
        { id: 'puissance', titre: 'La puissance', q: 'Quelle grandeur correspond à l’indication 750 W ?', aide: 'L’unité est le watt.',
          o: [V('La puissance active P de la pompe', 'Une puissance en watts est une puissance active.'), F('La puissance apparente S de la pompe', 'Elle s’exprimerait en voltampères.'), F('L’énergie consommée par la pompe', 'Une énergie s’exprime en joules ou en kWh.')] },
        { id: 'apparente', titre: 'La puissance apparente', q: 'Quelles indications permettent de trouver la puissance apparente ? (on ne calcule pas)', aide: 'S est le produit de deux valeurs efficaces.',
          o: [F('La puissance 750 W et la fréquence 50 Hz', 'Ni l’une ni l’autre n’entre dans S = U_eff × I_eff.'), F('La masse et l’indice de protection', 'Ce sont des informations mécaniques.'), V('La tension 230 V et l’intensité 4,5 A', 'S = U_eff × I_eff.')] },
        { id: 'cable', titre: 'Le câble', q: 'Pour choisir le câble et le disjoncteur de la pompe, que faut-il regarder ?', aide: 'Le câble chauffe à cause du courant qui le traverse.',
          o: [V('L’intensité appelée, liée à la puissance apparente', 'C’est le courant qui chauffe les fils.'), F('La puissance active seule, en watts', 'Elle peut sous-estimer le courant.'), F('La fréquence de la tension du secteur', 'Elle n’intervient pas dans ce choix.')] },
      ],
      retenir: ['Une plaque donne des valeurs efficaces.', 'P en watts, S en voltampères (V·A).', 'Le courant, donc S, sert à dimensionner.'],
    }) },
  // [MES] [K]
  { id: 'sti2puis-sapp-mesures', domaine: DOM, niveau: 1, titre: 'Mesurer le facteur de puissance d’une perceuse',
    construire: () => ({
      enonce: 'Un technicien veut connaître le facteur de puissance d’une perceuse à colonne. Il dispose d’un multimètre et d’un wattmètre adaptés. La perceuse est peinte en rouge et pèse 40 kg.',
      schema: { type: 'sti2Puis', vue: 'releve', titre: 'Intensité affichée', valeurs: [3.2] },
      etapes: [
        { id: 'active', titre: 'La puissance active', q: 'Quel appareil donne directement la puissance active P ?', aide: 'Il mesure la moyenne de u × i.',
          o: [V('Le wattmètre', 'Il affiche la moyenne du produit u × i.'), F('Le multimètre réglé en ampèremètre', 'Il ne donne qu’une intensité.'), F('Le multimètre réglé en voltmètre', 'Il ne donne qu’une tension.')] },
        { id: 'apparente', titre: 'La puissance apparente', q: 'Quelles mesures permettent d’obtenir la puissance apparente S ?', aide: 'S = U_eff × I_eff.',
          o: [F('Les valeurs maximales de u(t) et de i(t)', 'S se calcule avec les valeurs efficaces.'), V('Les valeurs efficaces de la tension et de l’intensité', 'S = U_eff × I_eff.'), F('La masse et la tension maximale de la perceuse', 'La masse n’intervient pas.')] },
        { id: 'branchement', titre: 'Le branchement', q: 'Comment brancher l’ampèremètre ?', aide: 'Il doit être traversé par le courant de la perceuse.',
          o: [F('En dérivation, aux bornes de la prise', 'Ce serait un court-circuit.'), F('Aux deux bornes du moteur de la perceuse', 'C’est le branchement d’un voltmètre.'), V('En série avec la perceuse', 'Il mesure le courant qui la traverse.')] },
        { id: 'relation', titre: 'La relation', q: 'Quelle relation utilisera-t-il ensuite ?', aide: 'k compare P à S.',
          o: [F('k = frac(S|P)', 'Ce quotient est supérieur à 1.'), F('La différence S − P', 'Ce serait une puissance, alors que k n’a pas d’unité.'), V('k = frac(P|S)', 'C’est la définition du facteur de puissance.')] },
      ],
      retenir: ['P se mesure au wattmètre.', 'S se calcule avec les valeurs efficaces : S = U_eff × I_eff.', 'k = frac(P|S).'],
    }) },
];

export const STI2PUIS_ANA = [
  // [K] [LIGNE]
  { id: 'sti2puis-ana-moteurs', domaine: DOM, titre: 'Deux moteurs de même puissance',
    enonce: 'Deux moteurs d’atelier, alimentés sous 230 V, ont la même puissance active. Le moteur A a un facteur de puissance de 0,90, le moteur B de 0,60.',
    schema: plaque('Plaques des moteurs', ['A : P = 1,5 kW   k = 0,90', 'B : P = 1,5 kW   k = 0,60']),
    q: 'Quel moteur est traversé par le courant le plus intense ?', options: [
      F('Le moteur A, car son facteur de puissance est le plus élevé', 'Un k élevé demande moins de courant à puissance égale.'),
      V('Le moteur B, qui a le plus petit facteur de puissance', 'Sa puissance apparente est plus grande.'),
      F('Aucun : à puissance égale, les courants sont égaux', 'La puissance active ne fixe pas seule le courant.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la puissance apparente S vaut le produit P × k', 'S = P divisée par k.'),
      F('la tension aux bornes du moteur B est plus basse', 'Les deux sont sous 230 V.'),
      V('à P égale, un k plus petit donne une puissance apparente plus grande', 'S = frac(P|k) et I_eff = frac(S|U_eff).'),
    ] } },
  // [P] [K]
  { id: 'sti2puis-ana-bouilloire', domaine: DOM, titre: 'La bouilloire et le ventilateur',
    enonce: 'Une bouilloire et un ventilateur sont alimentés sous 230 V. Un multimètre indique la même intensité efficace pour les deux. Pour la bouilloire, k = 1,0 ; pour le ventilateur, k = 0,60.',
    schema: courbes('Ventilateur : u(t) en jaune, i(t) en bleu', 4, 0.6),
    q: 'Comment comparer les deux compteurs d’énergie, sur la même durée ?', options: [
      F('Ils comptent la même énergie, puisque le courant est le même', 'Le courant ne suffit pas : il faut la puissance active.'),
      F('Le ventilateur consomme plus, car i(t) est décalée', 'Le décalage réduit la puissance active.'),
      V('La bouilloire consomme plus d’énergie que le ventilateur', 'Elle a la plus grande puissance active.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('P = k × S, et les deux appareils ont la même puissance apparente', 'Même U_eff et même I_eff donnent la même S.'),
      F('la puissance apparente de la bouilloire est plus grande', 'Elle est la même.'),
      F('le compteur ne mesure que l’intensité efficace du courant', 'Il mesure une énergie, liée à P.'),
    ] } },
  // [S]
  { id: 'sti2puis-ana-compteur', domaine: DOM, titre: 'Un compteur qui disjoncte',
    enonce: 'Un atelier a un abonnement de 6 kV·A : le disjoncteur coupe quand la puissance apparente dépasse cette valeur. Les machines en marche ont une puissance active totale de 5,0 kW et un facteur de puissance de 0,70. Le disjoncteur coupe.',
    schema: plaque('Atelier', ['abonnement : 6 kV·A', 'machines : P = 5,0 kW', 'k = 0,70']),
    q: 'Pourquoi le disjoncteur coupe-t-il alors que 5,0 kW est inférieur à 6 ?', options: [
      F('Le disjoncteur réagit à l’énergie consommée pendant la journée', 'Il réagit à la puissance apparente à chaque instant.'),
      V('Il réagit à la puissance apparente, qui dépasse 6 kV·A ici', 'S = P divisée par k, soit environ 7 kV·A.'),
      F('La puissance active dépasse en réalité 6 kW au démarrage', 'L’énoncé donne 5,0 kW en fonctionnement.'),
    ],
    justification: { q: 'Que faut-il faire sans changer d’abonnement ?', options: [
      F('remplacer le compteur par un modèle plus récent', 'La puissance apparente resterait la même.'),
      F('diminuer la tension d’alimentation des machines', 'La tension est imposée par le réseau.'),
      V('améliorer le facteur de puissance de l’installation', 'S diminue à P inchangée.'),
    ] } },
  // [LIGNE]
  { id: 'sti2puis-ana-atelier', domaine: DOM, titre: 'Améliorer le facteur de puissance',
    enonce: 'Une usine passe son facteur de puissance de 0,65 à 0,93 en ajoutant un équipement près de ses moteurs. La puissance active des machines ne change pas.',
    schema: plaque('Relevé de l’usine', ['avant : k = 0,65', 'après : k = 0,93', 'P : inchangée']),
    q: 'Que deviennent les pertes dans la ligne qui alimente l’usine ?', options: [
      V('Elles diminuent', 'Le courant de la ligne est plus faible.'),
      F('Elles restent identiques', 'Elles dépendent du courant, qui change.'),
      F('Elles augmentent, car l’équipement ajouté consomme', 'Le courant de la ligne diminue, les pertes aussi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la résistance de la ligne diminue avec le facteur de puissance', 'La résistance des fils ne change pas.'),
      F('la puissance active des machines devient plus petite', 'Elle est inchangée.'),
      V('la même puissance active demande moins de courant dans la ligne', 'Les pertes valent R × I².'),
    ] } },
];

export const STI2PUIS_VAL = [
  // [K]
  Pl({ id: 'sti2puis-val-k', domaine: DOM, niveau: 2, titre: 'Un facteur de puissance de 1,3 ?', plausible: false,
    enonce: 'Un vendeur affirme que son nouveau moteur a un facteur de puissance de 1,3, ce qui le rend « plus efficace que la moyenne ».',
    schema: plaque('Affichette du vendeur', ['U = 230 V', 'I = 2,0 A', 'P = 600 W', 'k = 1,3']),
    reperes: [['U_eff', '230 V'], ['I_eff', '2,0 A'], ['P', '600 W']],
    estimation: { q: 'Que vaut la puissance apparente ?', aide: 'S = U_eff × I_eff.', conclusion: 'S = 230 × 2,0 = 460 V·A : P ne peut pas dépasser S.', options: [
      F('environ 115 V·A', 'S est le produit, pas le quotient.'),
      V('environ 460 V·A', '230 × 2,0.'),
      F('environ 600 V·A', '600 est la puissance active annoncée.'),
    ] },
    ver: 'La puissance active (600 W) dépasserait la puissance apparente (460 V·A) : impossible. k est toujours compris entre 0 et 1.',
    q2: 'Que peut valoir le facteur de puissance d’un récepteur ?',
    options: [
      F('n’importe quelle valeur positive', 'P ne dépasse jamais S.'),
      V('une valeur comprise entre 0 et 1', 'Car P est au plus égale à S.'),
      F('une valeur supérieure ou égale à 1', 'C’est l’inverse.'),
    ] }),
  // [S] [LIGNE]
  Pl({ id: 'sti2puis-val-cable', domaine: DOM, niveau: 2, titre: 'Le câble d’un poste à souder', plausible: false,
    enonce: 'Pour un poste à souder de puissance active 3,0 kW et de facteur de puissance 0,60, sous 230 V, un élève choisit un câble prévu pour 16 A : « 3000 W sous 230 V font environ 13 A, ça passe ».',
    schema: plaque('Poste à souder', ['230 V ~  50 Hz', 'P = 3,0 kW', 'k = 0,60']),
    reperes: [['P', '3,0 kW'], ['k', '0,60'], ['U_eff', '230 V']],
    estimation: { q: 'Quelle intensité efficace le poste appelle-t-il ?', aide: 'S = frac(P|k), puis I_eff = frac(S|U_eff).', conclusion: 'S = frac(3000|0,60) = 5000 V·A ; I_eff = frac(5000|230) ≈ 22 A.', options: [
      F('environ 13 A', 'C’est P divisée par U, sans tenir compte de k.'),
      F('environ 8 A', 'k a été multiplié au lieu de diviser.'),
      V('environ 22 A', '5000 V·A sous 230 V.'),
    ] },
    ver: 'Le poste appelle environ 22 A : le câble de 16 A est insuffisant. Le choix se fait avec la puissance apparente, pas avec la puissance active.',
    q2: 'Quelle grandeur doit-on utiliser pour choisir le câble ?',
    options: [
      F('la puissance active P', 'Elle ignore le décalage, donc une partie du courant.'),
      V('la puissance apparente S', 'Elle donne le courant réellement appelé.'),
      F('l’énergie consommée par jour', 'Elle ne dit rien du courant instantané.'),
    ] }),
  // [MES] [K]
  Pl({ id: 'sti2puis-val-compresseur', domaine: DOM, niveau: 2, titre: 'L’intensité d’un compresseur', plausible: true,
    enonce: 'Un compresseur a une puissance active de 1,8 kW et un facteur de puissance de 0,80, sous 230 V. Un technicien a relevé à la pince une intensité de 9,8 A et la juge normale.',
    schema: { type: 'sti2Puis', vue: 'releve', titre: 'Intensité relevée', valeurs: [9.8] },
    reperes: [['P', '1,8 kW'], ['k', '0,80'], ['U_eff', '230 V']],
    estimation: { q: 'Quelle intensité attend-on ?', aide: 'S = frac(P|k), puis I_eff = frac(S|U_eff).', conclusion: 'S = frac(1800|0,80) = 2250 V·A ; I_eff = frac(2250|230) ≈ 9,8 A.', options: [
      F('environ 6 A', 'La puissance apparente est plus grande que P.'),
      F('environ 7,8 A', 'C’est P divisée par U, sans k.'),
      V('environ 10 A', '2250 V·A sous 230 V.'),
    ] },
    ver: 'On attend environ 9,8 A : la mesure est normale.',
    q2: 'Que se passerait-il si k était plus faible, à puissance active égale ?',
    options: [
      F('l’intensité serait plus petite', 'S augmenterait, donc le courant aussi.'),
      V('l’intensité serait plus grande', 'La même P demande plus de courant.'),
      F('l’intensité resterait la même', 'Elle dépend de k.'),
    ] }),
];
