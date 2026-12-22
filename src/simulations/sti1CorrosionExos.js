// Exercices de la simulation 481 « Corrosion : comprendre et protéger un métal » (première STI2D). Préfixe : sti1corr-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, différent du bateau du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, première STI2D ; jamais affichées à l'élève) :
//   [ANALYSER] exploiter l'équation d'une réaction d'oxydo-réduction pour analyser une situation de corrosion   [RESISTER] citer des métaux ou des alliages résistants
//   [PROTEGER] citer et interpréter des méthodes de protection contre la corrosion
export const STI1CORR_DOM = 'Corrosion et protection des métaux (1re STI2D)';
const DOM = STI1CORR_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Corr', vue, titre, ...plus });

export const STI1CORR_SIT = [
  // [PROTEGER]
  { id: 'sti1corr-sapp-chauffe-eau', domaine: DOM, niveau: 1, titre: 'La notice d’un chauffe-eau',
    construire: () => ({
      enonce: 'La cuve d’un chauffe-eau est en acier. Sa notice indique : « L’intérieur de la cuve est couvert d’émail, une sorte de verre, qui isole l’acier de l’eau. L’émail peut se fissurer. Une tige de magnésium, vissée sur la cuve, plonge donc dans l’eau. Le magnésium cède ses électrons plus facilement que le fer. Contrôler la tige tous les deux ans et la remplacer si elle est très usée. » La cuve contient 200 L d’eau.',
      schema: dessin('chauffe', 'La cuve en coupe', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'tige', titre: 'La tige', q: 'Quel repère du schéma désigne la tige de magnésium ?', aide: 'D’après la notice, elle est vissée sur la cuve et plonge dans l’eau.',
          o: [F('Le repère A', 'C’est la paroi de la cuve, en acier émaillé.'), V('Le repère B', 'Elle est fixée en haut de la cuve et descend dans l’eau.'), F('Le repère C', 'C’est l’eau contenue dans la cuve.')] },
        { id: 'email', titre: 'L’émail', q: 'Quel est le rôle de l’émail ?', aide: 'La notice emploie le verbe « isoler ».',
          o: [F('Il cède des électrons à la place de l’acier', 'C’est le rôle du magnésium.'), F('Il chauffe l’eau au contact de la cuve', 'Le chauffage est assuré par la résistance.'), V('Il empêche l’eau de toucher l’acier', 'L’émail est une barrière.')] },
        { id: 'oxyde', titre: 'Le métal oxydé', q: 'Quel métal est oxydé dans une cuve bien entretenue ?', aide: 'Un métal oxydé cède des électrons.',
          o: [V('Le magnésium', 'Il cède ses électrons plus facilement que le fer.'), F('Le fer de la cuve', 'Il est protégé tant que la tige joue son rôle.'), F('Aucun des deux', 'La tige s’use : elle est bien oxydée.')] },
        { id: 'controle', titre: 'L’entretien', q: 'Pourquoi faut-il contrôler la tige ?', aide: 'Que devient un métal qui s’oxyde pendant des années ?',
          o: [F('Elle rouille et salit l’eau de la cuve', 'La rouille vient du fer, pas du magnésium.'), V('Elle s’use en protégeant l’acier de la cuve', 'Quand il n’en reste plus, l’acier n’est plus protégé aux fissures.'), F('Elle finit par boucher les fissures', 'Le magnésium passe en solution sous forme d’ions.')] },
      ],
      retenir: ['L’émail est une barrière entre l’eau et l’acier.', 'La tige de magnésium est une anode sacrificielle : elle s’oxyde à la place du fer.', 'Une anode sacrificielle s’use : on la contrôle et on la remplace.'],
    }) },
  // [ANALYSER]
  { id: 'sti1corr-sapp-pieu', domaine: DOM, niveau: 1, titre: 'Un pieu en acier dans la mer',
    construire: () => ({
      enonce: 'Un quai repose sur des pieux en acier sans protection, plantés dans le fond de la mer. Une norme de construction donne l’épaisseur d’acier perdue en 25 ans : 1,9 mm dans la zone des éclaboussures, juste au-dessus de l’eau ; 0,90 mm dans la zone toujours sous l’eau ; 0,30 mm dans un sol naturel. Les pieux mesurent 20 m de long. Rappel : pour s’oxyder, le fer a besoin d’eau et de dioxygène.',
      schema: dessin('pieu', 'Le pieu planté dans le sol', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur', q: 'Que représente la valeur 0,90 mm ?', aide: 'Relisez le début de la phrase qui contient cette valeur.',
          o: [V('L’épaisseur d’acier perdue sous l’eau en 25 ans', 'C’est une épaisseur, pour une zone et une durée données.'), F('L’épaisseur du pieu neuf dans la zone sous l’eau', 'L’épaisseur du pieu neuf n’est pas donnée.'), F('L’épaisseur d’acier perdue chaque année sous l’eau', 'La valeur est donnée pour 25 ans.')] },
        { id: 'zone', titre: 'La zone la plus attaquée', q: 'Quel repère du schéma désigne la zone la plus attaquée ?', aide: 'Cherchez la plus grande des trois épaisseurs perdues.',
          o: [F('Le repère B', 'Sous l’eau, la perte est de 0,90 mm.'), F('Le repère C', 'Dans le sol, la perte est la plus faible.'), V('Le repère A', 'La zone des éclaboussures perd 1,9 mm.')] },
        { id: 'cause', titre: 'La cause', q: 'Pourquoi cette zone est-elle la plus attaquée ?', aide: 'Quels sont les deux réactifs dont le fer a besoin pour s’oxyder ?',
          o: [F('Elle reçoit de l’air, mais jamais d’eau', 'Les vagues la mouillent sans cesse.'), V('Elle est mouillée et bien alimentée en dioxygène', 'Les deux réactifs sont là en même temps : l’eau salée et le dioxygène de l’air.'), F('Elle supporte tout le poids du quai', 'Le poids n’intervient pas dans la réaction.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à comparer les zones ?', aide: 'On compare des épaisseurs perdues pendant la même durée.',
          o: [V('La longueur des pieux, 20 m', 'Elle ne dit rien de la corrosion.'), F('La perte dans le sol, 0,30 mm', 'Elle permet de voir que le sol est la zone la moins sévère.'), F('La durée, 25 ans', 'Les trois pertes doivent correspondre à la même durée.')] },
      ],
      retenir: ['Une valeur se lit avec sa grandeur, son unité et ses conditions : ici, une zone et une durée.', 'La corrosion du fer demande de l’eau et du dioxygène.', 'Une zone mouillée et aérée est la plus attaquée.'],
    }) },
];

export const STI1CORR_ANA = [
  // [ANALYSER] [PROTEGER]
  { id: 'sti1corr-ana-rivet', domaine: DOM, titre: 'Des rivets en cuivre sur une tôle',
    enonce: 'Au bord de la mer, un bricoleur répare un portail en acier avec des rivets en cuivre. Il se dit : « le cuivre ne rouille pas, ma réparation tiendra ». Le fer cède ses électrons plus facilement que le cuivre. Le portail est souvent mouillé par l’eau salée.',
    schema: dessin('rivet', 'Un rivet et les deux tôles, en coupe'),
    q: 'Que va-t-il se passer autour des rivets ?', options: [
      F('Les rivets en cuivre s’oxydent et protègent l’acier', 'Il faudrait un métal qui cède ses électrons plus facilement que le fer.'),
      F('Rien : aucun des deux métaux ne peut s’oxyder', 'L’eau et le dioxygène sont là : le fer peut s’oxyder.'),
      V('L’acier s’oxyde plus vite autour des rivets', 'Le fer cède ses électrons, qui passent par le cuivre jusqu’au dioxygène.'),
    ],
    justification: { q: 'Quel rivet aurait évité ce problème ?', options: [
      V('un rivet en acier, le même métal', 'Aucun métal différent n’accélère alors la corrosion. On peut ensuite peindre l’ensemble.'),
      F('un rivet en or, un métal noble', 'L’or cède ses électrons encore moins facilement que le cuivre.'),
      F('un rivet en cuivre plus gros', 'Plus de cuivre au contact de l’acier ne le protège pas.'),
    ] } },
  // [PROTEGER]
  { id: 'sti1corr-ana-rayures', domaine: DOM, titre: 'La boîte et le seau',
    enonce: 'Une boîte de conserve est en acier couvert d’étain. Un seau est en acier couvert de zinc. Tous deux sont rayés jusqu’à l’acier et oubliés sous la pluie. Du métal qui cède le plus facilement ses électrons à celui qui les cède le moins : zinc, fer, étain.',
    schema: dessin('rayures', 'Les deux tôles rayées, en coupe'),
    q: 'Où la rouille apparaît-elle d’abord ?', options: [
      F('Sur le seau, à la rayure', 'Le zinc voisin s’oxyde à la place du fer.'),
      V('Sur la boîte, à la rayure', 'Le fer cède ses électrons plus facilement que l’étain : il s’oxyde.'),
      F('Sur les deux, en même temps', 'Le métal qui couvre l’acier n’est pas le même.'),
    ],
    justification: { q: 'Quel est le rôle du zinc sur le seau rayé ?', options: [
      F('il bouche la rayure en fondant', 'Le zinc ne fond pas à la température de l’air.'),
      V('il est oxydé à la place du fer', 'Il est au contact de l’acier et de l’eau : il cède ses électrons.'),
      F('il capte les électrons du fer', 'Le fer serait alors oxydé, comme avec l’étain.'),
    ] } },
  // [PROTEGER]
  { id: 'sti1corr-ana-fil-coupe', domaine: DOM, titre: 'Une canalisation enterrée',
    enonce: 'Une canalisation de gaz en acier est enterrée dans un sol humide. Un fil la relie à un bloc de magnésium enterré à côté. Le magnésium cède ses électrons plus facilement que le fer. Pendant des travaux, une pelleteuse coupe le fil.',
    schema: dessin('tuyau', 'La canalisation et le bloc, en coupe'),
    q: 'Que devient la canalisation si le fil n’est pas réparé ?', options: [
      V('Elle n’est plus protégée et commence à s’oxyder', 'Les électrons du magnésium ne peuvent plus la rejoindre.'),
      F('Elle reste protégée, car le bloc est encore dans le sol', 'Être proche ne suffit pas : il faut un contact électrique.'),
      F('Elle reste protégée, car le magnésium passe dans le sol', 'Des ions magnésium dans le sol ne donnent pas d’électrons à l’acier.'),
    ],
    justification: { q: 'À quoi servait le fil ?', options: [
      F('à amener les ions du sol vers l’acier', 'Dans un fil, ce sont des électrons qui circulent.'),
      F('à amener le dioxygène jusqu’au bloc', 'Le dioxygène arrive par le sol, pas par le fil.'),
      V('à amener les électrons du bloc à l’acier', 'Le magnésium les cède, le dioxygène les capte à la surface de l’acier.'),
    ] } },
  // [ANALYSER]
  { id: 'sti1corr-ana-epave', domaine: DOM, titre: 'Une coque bien conservée',
    enonce: 'Des plongeurs trouvent une ancienne coque en fer au fond d’un lac très profond. Elle est presque intacte. À cette profondeur, l’eau ne se mélange pas avec celle de la surface et ne contient presque pas de dioxygène. Équation de la corrosion : 2 Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 HO⁻.',
    schema: dessin('epave', 'La coque au fond du lac'),
    q: 'Pourquoi la coque est-elle si bien conservée ?', options: [
      F('Il manque de l’eau pour que le fer s’oxyde', 'La coque est entourée d’eau.'),
      V('Il manque du dioxygène pour capter les électrons du fer', 'Sans oxydant, le fer ne peut pas céder ses électrons.'),
      F('La pression de l’eau empêche les ions Fe²⁺ de se former', 'Ce qui compte ici, ce sont les réactifs présents.'),
    ],
    justification: { q: 'Que risque-t-on en remontant la coque à l’air libre ?', options: [
      F('elle sera protégée par le dioxygène de l’air', 'Le dioxygène est l’oxydant : il attaque le fer.'),
      F('elle redeviendra du fer neuf en séchant', 'Une corrosion ne revient pas en arrière toute seule.'),
      V('elle rouillera, car elle est humide et à l’air', 'Les deux réactifs, eau et dioxygène, sont alors réunis.'),
    ] } },
];

export const STI1CORR_VAL = [
  // [PROTEGER]
  P({ id: 'sti1corr-val-tige-intacte', domaine: DOM, niveau: 2, titre: 'Une tige comme neuve', plausible: false,
    enonce: 'Cinq ans après l’installation d’un chauffe-eau à cuve en acier, une technicienne sort la tige de magnésium qui doit protéger la cuve. Elle est comme neuve. Le propriétaire se réjouit : « parfait, la tige ne s’est pas usée, donc la cuve est bien protégée ».',
    schema: dessin('chauffe', 'Le chauffe-eau et sa tige de magnésium'),
    reperes: [['Oxydation du magnésium', 'Mg → Mg²⁺ + 2 e⁻'], ['Tige qui protège', 'elle cède ses électrons à la cuve']],
    estimation: { q: 'Que devient une tige de magnésium qui protège la cuve ?', aide: 'Lisez la demi-équation : que devient le métal Mg ?', conclusion: 'Une tige qui protège est oxydée : elle perd de la matière.', options: [
      V('Elle s’use peu à peu', 'Le métal Mg devient des ions Mg²⁺, qui passent dans l’eau.'),
      F('Elle garde la même masse', 'Elle ne céderait alors aucun électron.'),
      F('Elle se couvre de rouille', 'La rouille contient du fer, pas du magnésium.'),
    ] },
    ver: 'Une tige intacte n’a pas cédé d’électrons : elle n’a protégé la cuve à aucun moment.',
    q2: 'Que doit vérifier la technicienne ?',
    options: [
      F('que la tige est bien couverte de peinture', 'Peinte, la tige ne toucherait plus l’eau.'),
      V('que la tige est bien reliée à l’acier', 'Sans contact électrique, les électrons ne passent pas.'),
      F('que l’eau ne contient pas de magnésium', 'Cela n’indique pas si la cuve est protégée.'),
    ] }),
  // [ANALYSER]
  P({ id: 'sti1corr-val-equation-zinc', domaine: DOM, niveau: 2, titre: 'L’équation d’une gouttière', plausible: true,
    enonce: 'Une gouttière en zinc s’oxyde lentement sous la pluie, au contact du dioxygène. Une élève écrit l’équation : « 2 Zn + O₂ + 2 H₂O → 2 Zn²⁺ + 4 HO⁻ ». Elle affirme : « les éléments et les charges sont équilibrés ».',
    schema: dessin('plaque', 'Le zinc sous une goutte de pluie', { metal: 'zn' }),
    reperes: [['Oxydation', 'Zn → Zn²⁺ + 2 e⁻'], ['Réduction', 'O₂ + 2 H₂O + 4 e⁻ → 4 HO⁻']],
    estimation: { q: 'Quelle est la charge totale à droite de la flèche ?', aide: 'Un ion Zn²⁺ porte une charge +2, un ion HO⁻ une charge −1.', conclusion: 'À droite : 2 × 2 − 4 × 1 = 0. À gauche, toutes les espèces sont neutres.', options: [
      F('−2, car il y a plus d’ions HO⁻', 'Chaque ion Zn²⁺ compte pour deux charges positives.'),
      F('+2, un ion Zn²⁺', 'Il faut compter tous les ions, avec leurs coefficients.'),
      V('0, comme à gauche', 'Quatre charges positives et quatre charges négatives.'),
    ] },
    ver: 'Il y a de chaque côté 2 Zn, 4 O et 4 H, et une charge totale nulle : l’équation est équilibrée.',
    q2: 'Pourquoi y a-t-il deux atomes de zinc pour une molécule O₂ ?',
    options: [
      V('O₂ capte quatre électrons, un atome Zn en cède deux', 'Il faut autant d’électrons cédés que captés.'),
      F('O₂ contient deux atomes, il faut un atome Zn pour chacun', 'Ce sont les électrons que l’on compte, pas les atomes d’oxygène.'),
      F('H₂O apporte un atome Zn, la gouttière apporte l’autre', 'L’eau ne contient pas de zinc.'),
    ] }),
  // [RESISTER]
  P({ id: 'sti1corr-val-aluminium', domaine: DOM, niveau: 2, titre: 'La fenêtre en aluminium', plausible: false,
    enonce: 'Un client hésite entre une fenêtre en aluminium et une fenêtre en acier. Il a lu que l’aluminium cède ses électrons plus facilement que le fer. Il conclut : « une fenêtre en aluminium sera donc percée par la corrosion bien avant une fenêtre en acier non peinte ».',
    schema: dessin('fenetre', 'Une fenêtre en aluminium, une grille en acier'),
    reperes: [['Rouille', 'poreuse'], ['Oxyde d’aluminium', 'film mince et étanche']],
    estimation: { q: 'Que forme l’aluminium en s’oxydant à l’air ?', aide: 'Lisez les repères.', conclusion: 'L’aluminium s’oxyde bien, mais son oxyde forme un film étanche qui arrête la réaction.', options: [
      F('Une couche de rouille', 'La rouille contient du fer.'),
      V('Un film d’oxyde étanche', 'Il empêche l’eau et le dioxygène d’atteindre le métal.'),
      F('Rien : il ne s’oxyde pas', 'Seuls les métaux nobles, comme l’or, ne s’oxydent pas à l’air.'),
    ] },
    ver: 'L’aluminium se protège lui-même. L’acier non peint, lui, continue de rouiller sous sa rouille poreuse.',
    q2: 'Quel autre matériau résiste pour la même raison ?',
    options: [
      F('l’or, un métal noble', 'Il résiste parce qu’il ne s’oxyde pas, sans film d’oxyde.'),
      F('l’acier ordinaire', 'Sa rouille est poreuse : elle ne le protège pas.'),
      V('l’acier inoxydable', 'Le chrome forme en surface un film d’oxyde mince et étanche.'),
    ] }),
];
