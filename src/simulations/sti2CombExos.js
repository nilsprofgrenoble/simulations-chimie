// Exercices de terminale STI2D, chapitre « Combustions » : bilan énergétique d'une combustion complète. Préfixe : sti2comb-.
// Ils réinvestissent la simulation 483 (première STI2D), sans en reprendre les objets ; les S'APP ne calculent jamais.
// Capacité (BO, annexe 2, terminale STI2D ; jamais affichée à l'élève) : utiliser le modèle de la réaction chimique pour déterminer
// l'énergie échangée entre le système chimique et le milieu extérieur lors d'une combustion complète.
// Repères : alcanes, alcènes et alcools ; bilan de matière de première ; CO₂ formé et climat ; chaudière avec ou sans condensation.
// Énergies molaires (pouvoir calorifique inférieur, valeurs usuelles arrondies, en kJ/mol) : CH₄ 802 ; C₃H₈ 2040 ; C₄H₁₀ 2660 ; éthanol 1240 ; octane 5070.
export const STI2COMB_DOM = 'Bilan énergétique d’une combustion (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2COMB_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Comb', vue, titre, ...plus });

export const STI2COMB_SIT = [
  { id: 'sti2comb-sapp-chaudiere', domaine: STI2COMB_DOM, niveau: 1, titre: 'La fiche d’une chaudière à gaz',
    construire: () => ({
      enonce: 'La fiche d’une chaudière indique : « Méthane, CH₄. Une mole brûlée cède 802 kJ si la vapeur d’eau part dans les fumées. La version à condensation récupère 40 kJ de plus par mole. Capot blanc, pression d’eau 1,5 bar. » On veut l’énergie cédée par mole avec condensation.',
      schema: dessin('flamme', 'Le brûleur de la chaudière', { lignes: ['méthane et air'], formule: 'CH₄', sansProduits: true }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'La question porte sur une mole brûlée.',
          o: [V('Une énergie, en kilojoules par mole', 'Énergie cédée avec condensation.'), F('Une pression, en bars', 'La pression est donnée.'), F('Une masse, en grammes', 'Elle n’est pas demandée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut l’énergie de base et le supplément.',
          o: [F('802 kJ et 1,5 bar', 'La pression ne change pas l’énergie.'), V('802 kJ et 40 kJ', 'L’énergie de base et ce que la condensation ajoute.'), F('40 kJ et la couleur du capot', 'La couleur ne joue aucun rôle.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter le supplément ?', aide: 'Il concerne une mole.',
          o: [F('40 g par mole', 'Une masse molaire n’est pas une énergie.'), F('40 bar', 'Le bar est une pression.'), V('40 kJ par mole', 'Unité d’une énergie par quantité de matière.')] },
      ],
      retenir: ['L’énergie se compte par mole brûlée.', 'La condensation ajoute de l’énergie récupérée.'],
    }) },
  { id: 'sti2comb-sapp-bus', domaine: STI2COMB_DOM, niveau: 1, titre: 'Un bus au bioéthanol',
    construire: () => ({
      enonce: 'Une fiche indique : « Bus à l’éthanol, C₂H₆O, masse molaire 46 g/mol. Énergie cédée par mole brûlée : 1240 kJ. Plein : 150 kg. 80 places, longueur 12 m. » On veut l’énergie d’un plein.',
      schema: dessin('flamme', 'Le moteur du bus', { lignes: ['éthanol et air'], formule: 'C₂H₆O', sansProduits: true }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Elle porte sur un plein entier.',
          o: [F('Une masse molaire, en g/mol', 'Elle est donnée.'), V('Une énergie, en kilojoules', 'Tout le carburant brûlé.'), F('Une longueur, en mètres', 'La longueur est donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut la quantité d’éthanol, puis son énergie.',
          o: [F('150 kg, 80 places et 12 m', 'Ces données décrivent le bus.'), F('46 g/mol et 12 m', 'La longueur ne sert pas.'), V('150 kg, 46 g/mol et 1240 kJ', 'Quantité puis énergie par mole.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la masse pour utiliser la masse molaire ?', aide: 'La masse molaire est en grammes par mole.',
          o: [V('m = 150 000 g', '1 kg vaut 1000 g.'), F('m = 150 g', 'Ce serait un verre de carburant.'), F('m = 1240 g', '1240 est une énergie.')] },
      ],
      retenir: ['La masse molaire demande une masse en grammes.', 'L’énergie dépend de la quantité brûlée.'],
    }) },
];

export const STI2COMB_ANA = [
  { id: 'sti2comb-ana-double', domaine: STI2COMB_DOM, titre: 'Deux fois plus de gaz',
    enonce: 'Un réchaud brûle complètement du butane. On compare deux essais : le second brûle deux fois plus de butane que le premier, avec assez d’air.',
    schema: dessin('flamme', 'Le réchaud', { lignes: ['butane et air'], formule: 'C₄H₁₀' }),
    q: 'Que devient l’énergie cédée au milieu extérieur ?', options: [
      F('Elle reste la même', 'Il y a deux fois plus de molécules qui réagissent.'),
      F('Elle est multipliée par quatre', 'L’énergie est proportionnelle à la quantité brûlée.'),
      V('Elle est multipliée par deux', 'Deux fois plus de moles cèdent deux fois plus d’énergie.'),
    ],
    justification: { q: 'Et la masse de CO₂ formée ?', options: [
      V('elle double aussi, comme le butane brûlé', 'L’équation garde les mêmes proportions.'),
      F('elle reste la même, la flamme est identique', 'Le CO₂ vient du carbone du butane brûlé.'),
      F('elle diminue, car il reste moins d’oxygène', 'On a supposé qu’il y a assez d’air.'),
    ] } },
  { id: 'sti2comb-ana-incomplete', domaine: STI2COMB_DOM, titre: 'Une flamme jaune',
    enonce: 'La grille d’aération d’une salle de bains est bouchée : le chauffe-eau manque d’air, sa flamme devient jaune et un peu de monoxyde de carbone se forme.',
    schema: dessin('chauffe-eau', 'Le chauffe-eau mal aéré'),
    q: 'Pour la même masse de gaz brûlé, l’énergie cédée est :', options: [
      F('plus grande qu’en combustion complète', 'La combustion est moins poussée.'),
      V('plus petite qu’en combustion complète', 'Le monoxyde de carbone aurait encore pu brûler.'),
      F('la même qu’en combustion complète', 'Les produits ne sont pas les mêmes.'),
    ],
    justification: { q: 'Quel est l’autre problème ?', options: [
      F('le gaz brûlé ne produit plus du tout d’eau', 'De l’eau continue de se former.'),
      F('la flamme jaune refroidit l’air de la pièce', 'Elle chauffe moins, mais ne refroidit pas.'),
      V('le monoxyde de carbone est un gaz toxique', 'Il est inodore et dangereux.'),
    ] } },
  { id: 'sti2comb-ana-carbone', domaine: STI2COMB_DOM, titre: 'Comparer deux combustibles',
    enonce: 'Pour obtenir la même énergie, la combustion du méthane rejette moins de CO₂ que celle de l’octane.',
    schema: dessin('flamme', 'Le même chauffage', { lignes: ['méthane ou octane'], formule: 'CH₄ ou C₈H₁₈' }),
    q: 'Quelle explication convient ?', options: [
      V('Le méthane a plus d’hydrogène par carbone', 'Une grande part de son énergie vient de la formation d’eau.'),
      F('Le méthane brûle sans consommer d’oxygène', 'Toute combustion consomme du dioxygène.'),
      F('Le méthane ne contient pas de carbone', 'Sa formule est CH₄.'),
    ],
    justification: { q: 'Quel intérêt pour le climat ?', options: [
      F('il n’ajoute plus aucun gaz à effet de serre', 'Il rejette encore du CO₂.'),
      V('il en rejette moins pour un même chauffage', 'Mais il reste un combustible fossile.'),
      F('il refroidit l’atmosphère en brûlant', 'Le CO₂ renforce l’effet de serre.'),
    ] } },
  { id: 'sti2comb-ana-systeme', domaine: STI2COMB_DOM, titre: 'Le système et la maison',
    enonce: 'Un poêle brûle un combustible et chauffe une pièce.',
    schema: dessin('flamme', 'La flamme du poêle', { lignes: ['combustible et air'], formule: 'fioul' }),
    q: 'Que vaut l’énergie du système chimique après la combustion ?', options: [
      F('Elle a augmenté, puisqu’il fait chaud', 'C’est la pièce qui a reçu de l’énergie.'),
      F('Elle n’a pas changé pendant la réaction', 'La pièce n’aurait rien reçu.'),
      V('Elle a diminué en chauffant la pièce', 'Ce que reçoit la pièce, le système l’a cédé.'),
    ],
    justification: { q: 'Comment nomme-t-on une telle réaction ?', options: [
      V('une réaction exothermique', 'Elle cède de l’énergie à l’extérieur.'),
      F('une réaction endothermique', 'Ce serait une réaction qui reçoit de l’énergie.'),
      F('une réaction nucléaire', 'Les noyaux ne changent pas.'),
    ] } },
];

export const STI2COMB_VAL = [
  P({ id: 'sti2comb-val-propane', titre: 'L’énergie d’une bouteille de propane', plausible: false,
    enonce: 'Une bouteille contient 13 kg de propane, de masse molaire 44 g/mol. Un élève annonce que sa combustion complète cède environ 600 kJ.',
    schema: dessin('flamme', 'La flamme du gaz en bouteille', { lignes: ['13 kg de propane'], formule: 'C₃H₈' }),
    reperes: [['Énergie par mole de propane', '2040 kJ'], ['Radiateur électrique', 'environ 7000 kJ par heure']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Cherchez d’abord le nombre de moles dans 13 000 g.', conclusion: '13 000 divisé par 44 donne environ 300 mol, soit 300 × 2040 = 600 000 kJ.', options: [
      F('Environ 600 kJ', 'C’est mille fois trop petit.'),
      V('Environ 600 000 kJ', 'Il y a environ 300 mol à 2040 kJ chacune.'),
      F('Environ 600 000 000 kJ', 'C’est mille fois trop grand.'),
    ] },
    ver: 'L’énergie vaut environ 600 000 kJ.',
    q2: 'D’où vient probablement l’erreur ?',
    options: [
      F('Il a pris l’énergie d’une seule mole', 'Ce serait 2040 kJ.'),
      F('Il a oublié le dioxygène de l’air', 'Il n’intervient pas dans ce calcul.'),
      V('Il a gardé la masse en kilogrammes', '13 divisé par 44 donne 0,30 mol au lieu de 300 mol.'),
    ] }),
  P({ id: 'sti2comb-val-co2', titre: 'Plus de CO₂ que de carburant', plausible: true,
    enonce: 'Une affiche annonce : « brûler 1 kg d’octane, constituant de l’essence, rejette environ 3 kg de dioxyde de carbone ».',
    schema: dessin('pompe', 'La pompe à essence'),
    reperes: [['Octane', 'C₈H₁₈, M = 114 g/mol'], ['CO₂', 'M = 44 g/mol'], ['Équation', '1 mol d’octane donne 8 mol de CO₂']],
    estimation: { q: 'Quelle masse de CO₂ attendre pour 1000 g d’octane ?', aide: 'Cherchez les moles d’octane, puis celles de CO₂.', conclusion: '8,8 mol d’octane donnent 70 mol de CO₂, soit environ 3100 g.', options: [
      V('Environ 3 kg', '70 mol de CO₂ à 44 g chacune.'),
      F('Environ 0,4 kg', 'C’est la masse pour une mole de CO₂ par mole d’octane, sans le facteur 8.'),
      F('Environ 30 kg', 'C’est dix fois trop.'),
    ] },
    ver: 'L’affiche est plausible : environ 3,1 kg.',
    q2: 'Comment la masse peut-elle augmenter ?',
    options: [
      F('La masse se crée pendant la combustion', 'La masse se conserve dans une réaction chimique.'),
      V('L’oxygène de l’air s’ajoute au carbone', 'La masse totale se conserve.'),
      F('Le CO₂ contient l’azote de l’air ambiant', 'Il ne contient que du carbone et de l’oxygène.'),
    ] }),
  P({ id: 'sti2comb-val-condensation', titre: 'Un rendement de chaudière', plausible: false,
    enonce: 'Par mole de méthane, une combustion cède au plus 890 kJ, vapeur d’eau condensée comprise. Une publicité promet une chaudière qui fournit 1100 kJ par mole de méthane.',
    schema: dessin('flamme', 'La chaudière annoncée', { lignes: ['méthane et air'], formule: 'CH₄' }),
    reperes: [['Sans condensation', '802 kJ par mole'], ['Avec condensation totale', '890 kJ par mole']],
    estimation: { q: 'Quelle énergie maximale une chaudière peut-elle fournir par mole ?', aide: 'Elle ne peut pas fournir plus que ce que cède la réaction.', conclusion: 'Au maximum 890 kJ par mole de méthane.', options: [
      F('1100 kJ', 'C’est plus que ce que cède la réaction.'),
      F('1700 kJ', 'On n’additionne pas les deux valeurs.'),
      V('890 kJ', 'C’est tout ce que la réaction peut céder.'),
    ] },
    ver: 'La promesse est impossible.',
    q2: 'Quelle erreur la publicité fait-elle ?',
    options: [V('Elle annonce plus d’énergie que le gaz', 'Aucune chaudière ne crée d’énergie.'), F('Elle prétend brûler du méthane', 'Le méthane brûle très bien.'), F('Elle compte sur la condensation', 'La condensation existe mais ne suffit pas.')] }),
];
