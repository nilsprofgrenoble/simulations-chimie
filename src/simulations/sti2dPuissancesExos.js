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
      enonce: 'Une pompe de piscine porte la plaque signalétique ci-dessous. Elle doit être branchée sur le secteur, et le propriétaire veut choisir le disjoncteur de protection.',
      schema: plaque('Pompe de piscine', ['230 V ~  50 Hz', 'I = 4,5 A', 'P = 750 W', 'IP X5   12 kg']),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on pour choisir le disjoncteur ?', aide: 'Il coupe quand le courant est trop fort.',
          o: [F('La puissance active, en watts', 'Elle ne donne pas à elle seule le courant.'), V('L’intensité appelée, en ampères', 'C’est elle qui chauffe les fils.'), F('La fréquence du secteur, en hertz', 'Elle n’intervient pas dans le choix.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée de la plaque est un piège : elle ne concerne pas le courant ?', aide: 'Deux indications décrivent le boîtier.',
          o: [F('La tension de 230 V', 'Elle sert à la puissance apparente.'), F('L’intensité de 4,5 A', 'C’est le courant appelé.'), V('La masse de 12 kg', 'Elle ne dit rien de l’électricité.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter l’indication « 750 W » ?', aide: 'Des watts, pour une pompe.',
          o: [V('P = 750 W, puissance active', 'Les watts sont la puissance active.'), F('S = 750 W, puissance apparente', 'S s’exprime en voltampères.'), F('E = 750 W, énergie consommée', 'Une énergie s’exprime en joules ou en kWh.')] },
      ],
      retenir: ['Une plaque donne des valeurs efficaces.', 'P en watts, S en voltampères (V·A).'],
    }) },
  // [MES] [K]
  { id: 'sti2puis-sapp-mesures', domaine: DOM, niveau: 1, titre: 'Mesurer le facteur de puissance d’une perceuse',
    construire: () => ({
      enonce: 'Un technicien veut le facteur de puissance d’une perceuse à colonne. Il dispose d’un multimètre et d’un wattmètre. La perceuse est rouge, pèse 40 kg et tourne à 1 400 tr/min.',
      schema: { type: 'sti2Puis', vue: 'releve', titre: 'Intensité affichée', valeurs: [3.2] },
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la première phrase.',
          o: [F('Une puissance active, en watts', 'Elle est une étape.'), F('Une intensité efficace, en ampères', 'Elle est une étape.'), V('Un facteur de puissance, sans unité', 'Il compare deux puissances.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle semble technique mais ne sert pas ?', aide: 'Le facteur de puissance vient des mesures électriques.',
          o: [V('La vitesse de 1 400 tr/min', 'Elle décrit la mécanique, pas le facteur de puissance.'), F('La puissance lue au wattmètre', 'C’est la puissance active.'), F('Les valeurs efficaces mesurées', 'Elles donnent la puissance apparente.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter les deux puissances ?', aide: 'Des watts et des voltampères.',
          o: [F('P en V·A et S en W', 'Les deux unités sont échangées.'), V('P en W et S en V·A', 'Puissance active et puissance apparente.'), F('P en J et S en kWh', 'Ce sont des unités d’énergie.')] },
      ],
      retenir: ['P se mesure au wattmètre.', 'S vient des valeurs efficaces de la tension et du courant.'],
    }) },
];

export const STI2PUIS_ANA = [
  // [K] [LIGNE]
  { id: 'sti2puis-ana-moteurs', domaine: DOM, titre: 'Deux moteurs de même puissance',
    enonce: 'Dans un atelier sous 230 V, on remplace un moteur A de facteur de puissance 0,90 par un moteur B de facteur 0,60, de même puissance active.',
    schema: plaque('Plaques des moteurs', ['A : P = 1,5 kW   k = 0,90', 'B : P = 1,5 kW   k = 0,60']),
    q: 'Que devient l’intensité du courant appelé ?', options: [
      F('Elle reste la même', 'Le facteur de puissance a changé.'), F('Elle diminue', 'C’est le contraire.'), V('Elle augmente', 'Un facteur plus petit demande plus de courant.')],
    justification: { q: 'Pourquoi ?', options: [
      V('à puissance active égale, il faut plus de puissance apparente', 'La puissance apparente augmente, à même tension.'), F('la tension aux bornes du moteur B est nettement plus basse', 'La tension reste 230 V.'), F('le moteur B transforme beaucoup plus d’énergie chaque seconde', 'La puissance active est la même.')] } },
  // [P] [K]
  { id: 'sti2puis-ana-bouilloire', domaine: DOM, titre: 'La bouilloire et le ventilateur',
    enonce: 'Sous 230 V, on remplace une bouilloire, de facteur de puissance 1,0, par un ventilateur de facteur 0,60. L’intensité efficace mesurée reste la même.',
    schema: courbes('Ventilateur : u(t) en jaune, i(t) en bleu', 4, 0.6),
    q: 'Que devient l’énergie comptée sur une heure ?', options: [
      F('Elle reste la même', 'Le facteur de puissance compte.'), V('Elle diminue', 'La puissance active est plus petite.'), F('Elle augmente', 'C’est le contraire.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la puissance apparente du ventilateur est plus grande', 'Tension et courant sont inchangés.'), F('le compteur d’énergie ne mesure que l’intensité', 'Il tient compte de la puissance active.'), V('à courant égal, la puissance active est plus petite', 'La puissance apparente est la même.')] } },
  // [S]
  { id: 'sti2puis-ana-compteur', domaine: DOM, titre: 'Un compteur qui disjoncte',
    enonce: 'Un atelier a un abonnement de 6 kV·A. Ses machines demandent 5,0 kW avec un facteur de puissance de 0,70 : le disjoncteur coupe. Le facteur passe de 0,70 à 0,95.',
    schema: plaque('Atelier', ['abonnement : 6 kV·A', 'machines : P = 5,0 kW', 'k = 0,70']),
    q: 'Que devient la puissance apparente demandée ?', options: [
      F('Elle reste vers 7 kV·A', 'Le facteur de puissance a changé.'), F('Elle augmente encore', 'Un meilleur facteur la réduit.'), V('Elle passe sous 6 kV·A', 'Le disjoncteur ne coupe plus.')],
    justification: { q: 'Pourquoi ?', options: [
      F('les machines fournissent alors une puissance active moindre', 'Elle reste de 5,0 kW.'), V('la même puissance active demande moins d’apparente', 'Le courant appelé diminue.'), F('le disjoncteur devient moins sensible aux fortes valeurs', 'Le disjoncteur ne change pas.')] } },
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
      V('environ 460 V·A', '230 V multiplié par 2,0 A.'),
      F('environ 600 V·A', '600 est la puissance active annoncée.'),
    ] },
    ver: 'La puissance active (600 W) dépasserait la puissance apparente (460 V·A) : impossible. k est toujours compris entre 0 et 1.',
    q2: 'Quelle erreur le vendeur fait-il ?',
    options: [F('Il confond la tension avec l’intensité', 'Il parle seulement du facteur de puissance.'), F('Il donne la puissance dans la mauvaise unité', 'L’erreur n’est pas une unité.'), V('Il annonce un facteur supérieur à 1', 'La puissance active dépasserait l’apparente.')] }),
  // [S] [LIGNE]
  Pl({ id: 'sti2puis-val-cable', domaine: DOM, niveau: 2, titre: 'Le câble d’un poste à souder', plausible: false,
    enonce: 'Pour un poste à souder de puissance active 3,0 kW et de facteur de puissance 0,60, sous 230 V, un élève choisit un câble prévu pour 16 A : « 3000 W sous 230 V font environ 13 A, ça passe ».',
    schema: plaque('Poste à souder', ['230 V ~  50 Hz', 'P = 3,0 kW', 'k = 0,60']),
    reperes: [['Câble courant', 'prévu pour 16 A ou 32 A'], ['Moteurs et postes à souder', 'facteur de puissance inférieur à 1']],
    estimation: { q: 'Quelle intensité efficace le poste appelle-t-il ?', aide: 'S = frac(P|k), puis I_eff = frac(S|U_eff).', conclusion: 'S = frac(3000|0,60) = 5000 V·A ; I_eff = frac(5000|230) ≈ 22 A.', options: [
      F('environ 13 A', 'C’est P divisée par U, sans tenir compte de k.'),
      F('environ 8 A', 'k a été multiplié au lieu de diviser.'),
      V('environ 22 A', '5000 V·A sous 230 V.'),
    ] },
    ver: 'Le poste appelle environ 22 A : le câble de 16 A est insuffisant. Le choix se fait avec la puissance apparente, pas avec la puissance active.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [V('Il oublie le facteur de puissance', 'L’intensité réelle est bien plus grande.'), F('Il convertit mal les kilowatts en watts', '3,0 kW font bien 3000 W.'), F('Il prend une tension beaucoup trop faible', '230 V est la tension du secteur.')] }),
  // [MES] [K]
  Pl({ id: 'sti2puis-val-compresseur', domaine: DOM, niveau: 2, titre: 'L’intensité d’un compresseur', plausible: true,
    enonce: 'Un compresseur a une puissance active de 1,8 kW et un facteur de puissance de 0,80, sous 230 V. Un technicien a relevé à la pince une intensité de 9,8 A et la juge normale.',
    schema: { type: 'sti2Puis', vue: 'releve', titre: 'Intensité relevée', valeurs: [9.8] },
    reperes: [['Prise domestique', '16 A au maximum'], ['Moteurs', 'facteur de puissance d’environ 0,8']],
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
