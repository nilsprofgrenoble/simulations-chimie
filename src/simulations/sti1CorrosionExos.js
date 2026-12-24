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
      enonce: 'La cuve d’un chauffe-eau est en acier. Sa notice : « L’intérieur est émaillé, ce qui isole l’acier de l’eau. L’émail peut se fissurer. Une tige de magnésium, qui cède ses électrons plus facilement que le fer, plonge donc dans l’eau. La contrôler tous les deux ans. » La cuve contient 200 L.',
      schema: dessin('chauffe', 'La cuve en coupe', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on comprendre ?', aide: 'La notice parle de protection.',
          o: [V('Comment l’acier est protégé', 'Deux protections sont décrites.'), F('Comment l’eau est chauffée la nuit', 'La notice ne décrit pas le chauffage.'), F('Le prix de la cuve', 'Aucun prix n’est donné.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Cherchez ce qui ne protège rien.',
          o: [F('L’émail de la cuve', 'C’est une barrière.'), V('Le volume de 200 L', 'Il ne change pas la protection.'), F('La tige de magnésium', 'Elle protège l’acier.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter le rôle de la tige ?', aide: 'Elle s’use à la place du fer.',
          o: [F('Une barrière d’émail', 'L’émail est la barrière, pas la tige.'), F('Une cathode en magnésium', 'Le magnésium cède des électrons : c’est l’anode.'), V('Une anode sacrificielle', 'Elle s’oxyde à la place de l’acier.')] },
      ],
      retenir: ['L’émail est une barrière.', 'La tige s’oxyde à la place du fer : on la contrôle.'],
    }) },
  // [ANALYSER]
  { id: 'sti1corr-sapp-pieu', domaine: DOM, niveau: 1, titre: 'Un pieu en acier dans la mer',
    construire: () => ({
      enonce: 'Des pieux en acier sans protection soutiennent un quai. Une norme donne l’acier perdu en 25 ans : 1,9 mm dans les éclaboussures, 0,90 mm sous l’eau, 0,30 mm dans le sol. Les pieux mesurent 20 m. Le fer a besoin d’eau et de dioxygène pour s’oxyder.',
      schema: dessin('pieu', 'Le pieu planté dans le sol', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que représente la valeur 0,90 mm ?', aide: 'Lisez la phrase de la norme.',
          o: [F('L’épaisseur du pieu sous l’eau', 'La norme donne une perte.'), V('L’épaisseur perdue sous l’eau en 25 ans', 'C’est une perte, avec sa zone et sa durée.'), F('La perte d’acier de chaque année sous l’eau', 'Elle est donnée pour 25 ans.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à comparer les zones ?', aide: 'On compare les pertes de chaque zone.',
          o: [F('La perte dans le sol, 0,30 mm', 'C’est une des valeurs à comparer.'), F('La durée de 25 ans', 'Elle rend les pertes comparables.'), V('La longueur des pieux, 20 m', 'Elle est la même pour toutes les zones.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment traduire « zone la plus attaquée » ?', aide: 'La plus grande perte.',
          o: [V('La zone des éclaboussures', '1,9 mm est la plus grande perte.'), F('La zone toujours sous l’eau', '0,90 mm est une perte intermédiaire.'), F('La zone dans le sol', '0,30 mm est la plus petite perte.')] },
      ],
      retenir: ['Une valeur se lit avec son unité et ses conditions.', 'La corrosion demande eau et dioxygène.'],
    }) },
];

export const STI1CORR_ANA = [
  // [ANALYSER] [PROTEGER]
  { id: 'sti1corr-ana-rivet', domaine: DOM, titre: 'Des rivets en cuivre sur une tôle',
    enonce: 'Au bord de la mer, des rivets en cuivre sur un portail en acier font rouiller l’acier autour d’eux. On les remplace par des rivets en magnésium, qui cède ses électrons plus facilement que le fer.',
    schema: dessin('rivet', 'Un rivet et les deux tôles, en coupe'),
    q: 'Que devient l’acier autour des rivets ?', options: [
      F('Il rouille encore plus vite', 'Le magnésium cède avant le fer.'), F('Il rouille comme avant', 'Le métal des rivets compte.'), V('Il est protégé de la rouille', 'Le magnésium s’oxyde à sa place.')],
    justification: { q: 'Pourquoi ?', options: [
      V('le magnésium cède ses électrons avant le fer', 'C’est lui qui s’use.'), F('le magnésium est plus dur que l’acier', 'La dureté ne protège pas de la corrosion.'), F('le magnésium empêche l’eau salée de toucher le portail', 'Il ne couvre pas le portail.')] } },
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
    enonce: 'Une canalisation de gaz en acier, dans un sol humide, est reliée par un fil à un bloc de magnésium, qui cède ses électrons plus facilement que le fer. Des travaux retirent ce fil.',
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
    enonce: 'Au fond d’un lac profond, sans dioxygène, une coque en fer est presque intacte. On la remonte : elle change de milieu et reste humide à l’air libre.',
    schema: dessin('epave', 'La coque au fond du lac'),
    q: 'Que devient la corrosion de la coque ?', options: [
      F('Elle reste très lente', 'Le milieu a changé.'), V('Elle s’accélère nettement', 'Le dioxygène de l’air arrive.'), F('Elle s’arrête tout à fait', 'L’eau et l’air sont là.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la pression plus faible arrache des ions au métal', 'La pression n’est pas le facteur ici.'), F('la chaleur de l’air suffit à oxyder le fer sec', 'La coque est humide et il faut un oxydant.'), V('le dioxygène peut maintenant capter les électrons du fer', 'Fer, eau et dioxygène sont réunis.')] } },
];

export const STI1CORR_VAL = [
  // [PROTEGER]
  P({ id: 'sti1corr-val-tige-intacte', domaine: DOM, niveau: 2, titre: 'Une tige comme neuve', plausible: false,
    enonce: '5 ans après la pose d’un chauffe-eau à cuve en acier, une technicienne sort la tige de magnésium qui doit protéger la cuve. Elle est comme neuve. Le propriétaire se réjouit : « la tige ne s’est pas usée, donc la cuve est bien protégée ».',
    schema: dessin('chauffe', 'Le chauffe-eau et sa tige de magnésium'),
    reperes: [['Oxydation du magnésium', 'Mg → Mg²⁺ + 2 e⁻'], ['Tige qui protège', 'elle cède ses électrons à la cuve']],
    estimation: { q: 'Que devient une tige de magnésium qui protège la cuve ?', aide: 'Lisez la demi-équation : que devient le métal Mg ?', conclusion: 'Une tige qui protège est oxydée : elle perd de la matière.', options: [
      V('Elle s’use peu à peu', 'Le métal Mg devient des ions Mg²⁺, qui passent dans l’eau.'),
      F('Elle garde la même masse', 'Elle ne céderait alors aucun électron.'),
      F('Elle se couvre de rouille', 'La rouille contient du fer, pas du magnésium.'),
    ] },
    ver: 'Une tige intacte n’a pas cédé d’électrons : elle n’a protégé la cuve à aucun moment.',
    q2: 'Quelle erreur le propriétaire fait-il ?',
    options: [V('Une tige intacte n’a rien protégé', 'Pour protéger, elle doit s’user.'), F('Une tige neuve protège encore mieux', 'Elle n’a cédé aucun électron.'), F('La cuve se protège toute seule', 'L’acier rouille sans protection.')] }),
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
    enonce: 'Un client hésite entre deux fenêtres, l’une en aluminium, l’autre en acier non peint. Il a lu que l’aluminium cède ses électrons plus facilement que le fer. Il conclut : « en 10 ans, l’aluminium sera percé bien avant l’acier ».',
    schema: dessin('fenetre', 'Une fenêtre en aluminium, une grille en acier'),
    reperes: [['Rouille', 'poreuse'], ['Oxyde d’aluminium', 'film mince et étanche']],
    estimation: { q: 'Que forme l’aluminium en s’oxydant à l’air ?', aide: 'Lisez les repères.', conclusion: 'L’aluminium s’oxyde bien, mais son oxyde forme un film étanche qui arrête la réaction.', options: [
      F('Une couche de rouille', 'La rouille contient du fer.'),
      V('Un film d’oxyde étanche', 'Il empêche l’eau et le dioxygène d’atteindre le métal.'),
      F('Rien : il ne s’oxyde pas', 'Seuls les métaux nobles, comme l’or, ne s’oxydent pas à l’air.'),
    ] },
    ver: 'L’aluminium se protège lui-même. L’acier non peint, lui, continue de rouiller sous sa rouille poreuse.',
    q2: 'Quelle erreur le client fait-il ?',
    options: [F('Il croit que le fer ne rouille jamais', 'Il sait que l’acier peut rouiller.'), F('Il confond l’aluminium avec l’acier inoxydable', 'Il parle bien d’aluminium.'), V('Il oublie le film d’oxyde protecteur', 'Ce film étanche arrête la corrosion.')] }),
];
