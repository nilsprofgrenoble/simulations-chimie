// Exercices de la simulation 467 « Chaleur, glaçon et changement d'état » (première STI2D, chapitre « Énergie interne »). Préfixe : sti1c-.
// Règles du calibrage sur les annales (claude/sti2d_calibrage_annales.md) : un objet réel dans chaque exercice ; formule littérale avant l'application
// numérique ; un seul calcul (REA, AtelierRealiserBanque.jsx, famille sti1c-calcul) ; vocabulaire du programme. Les S'APP ne calculent jamais.
// Capacités visées (BO, annexe 2, première STI2D, « Énergie interne » ; jamais affichées à l'élève) :
//   [AGIT]  « Associer qualitativement la température d’un corps à l’agitation interne de ses constituants microscopiques. »
//   [KELV]  « Convertir en kelvin, une température exprimée en degré Celsius et réciproquement. »
//   [UINT]  « Relier l’énergie interne d’un système à des contributions d’origine microscopique. »
//   [DU]    « Exprimer et calculer la variation d'énergie interne d'un solide ou d'un liquide lors d'une variation de température. »
//   [CAPA]  « Définir et exploiter la capacité thermique massique. »
//   [LAT]   « Définir et exploiter l’énergie massique de changement d’état d’une espèce chimique. »
//   [SENS]  « Prévoir le sens d'un transfert thermique entre deux systèmes pour déterminer leur état final. »
//   [MODES] « Décrire qualitativement les trois modes de transferts thermiques en citant des exemples. »
export const STI1C_DOM = 'Énergie interne et changement d’état (1re STI2D)';
const DOM = STI1C_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const recip = (titre, lignes, glacons = 0) => ({ type: 'sti1Chaleur', variante: 'recipient', titre, lignes, glacons });

// ───────────── S'APP (situations à étapes, sans calcul) ─────────────
export const STI1C_SIT = [
  // [DU] [CAPA]
  { id: 'sti1c-sapp-ballon', domaine: DOM, niveau: 1, titre: 'Le ballon d’eau chaude : que faut-il savoir ?',
    construire: () => ({
      enonce: 'Un ballon de 150 L contient de l’eau qu’une résistance chauffe la nuit, de 15 °C à 60 °C. La fiche indique aussi : puissance 2 200 W, hauteur 1,2 m, couleur blanche, prix 390 €. On veut la variation d’énergie interne de l’eau.',
      schema: recip('Ballon d’eau chaude', ['eau : 150 L', 'avant : 15 °C ; après : 60 °C']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la dernière phrase.',
          o: [F('Une puissance, en watts', 'La puissance de la résistance est déjà donnée.'), F('Une température, en degrés', 'Les températures sont données.'), V('Une énergie, en joules', 'Une variation d’énergie interne est une énergie.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas, même si elle paraît utile ?', aide: 'Cherchez ce qui décrit l’appareil et non l’eau.',
          o: [V('La puissance de 2 200 W', 'Elle donnerait une durée de chauffe, pas cette énergie.'), F('Le volume d’eau, 150 L', 'Il donne la masse d’eau.'), F('La température finale, 60 °C', 'Elle sert à l’écart de température.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la masse d’eau ?', aide: '1 L d’eau a une masse de 1 kg.',
          o: [F('m = 150 g', '150 g ne tiendraient que dans un verre.'), V('m = 150 kg', 'Un litre d’eau pèse un kilogramme.'), F('m = 1 500 kg', 'Il y a 150 litres, pas 1 500.')] },
      ],
      retenir: ['Commencer par nommer le système : l’eau.', 'La masse d’eau s’écrit en kilogrammes.'],
    }) },
  // [SENS] [MODES] [LAT]
  { id: 'sti1c-sapp-glaciere', domaine: DOM, niveau: 1, titre: 'Une glacière au soleil : d’où vient l’énergie ?',
    construire: () => ({
      enonce: 'Une glacière, avec des bouteilles et des blocs de glace à 0 °C, reste l’après-midi sur une plage. L’air est à 30 °C et le Soleil éclaire le couvercle. La paroi est en plastique rempli de mousse. Elle pèse 2 kg et elle est bleue.',
      schema: recip('Glacière : intérieur et extérieur', ['air extérieur : 30 °C', 'glace et bouteilles : près de 0 °C'], 4),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on à décrire ?', aide: 'La glacière reçoit ou perd-elle de l’énergie ?',
          o: [V('Les transferts d’énergie vers l’intérieur', 'On veut savoir comment la chaleur entre.'), F('La masse de la glacière chargée', 'La masse ne décrit aucun transfert.'), F('La couleur que prend la mousse de la paroi', 'La couleur ne change rien ici.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Cherchez ce qui ne joue sur aucun transfert.',
          o: [F('La température de l’air extérieur, 30 °C', 'Elle fixe le sens du transfert.'), V('La masse de 2 kg de la glacière', 'Elle ne change pas le sens ni le mode de transfert.'), F('Le Soleil sur le couvercle', 'Il apporte de l’énergie par rayonnement.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment traduire l’action du Soleil sur le couvercle ?', aide: 'L’énergie du Soleil traverse le vide.',
          o: [F('Un transfert par conduction', 'La conduction demande un contact de matière.'), F('Un transfert par convection de l’air', 'La convection demande un fluide en mouvement.'), V('Un transfert par rayonnement', 'Le rayonnement traverse aussi le vide.')] },
      ],
      retenir: ['Le transfert thermique va du chaud vers le froid.', 'Conduction, convection et rayonnement sont les trois modes.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI1C_ANA = [
  // [CAPA] [DU]
  { id: 'sti1c-ana-radiateur', domaine: DOM, titre: 'Eau ou huile dans un radiateur ?',
    enonce: 'Deux radiateurs portatifs contiennent la même masse de liquide : l’un de l’eau (c = 4 180 J·kg⁻¹·K⁻¹), l’autre de l’huile (c = 2 000 J·kg⁻¹·K⁻¹). Chaque résistance fournit à son liquide la même énergie.',
    schema: [recip('Radiateur à eau', ['c = 4 180 J·kg⁻¹·K⁻¹', 'même masse, même énergie reçue']), recip('Radiateur à huile', ['c = 2 000 J·kg⁻¹·K⁻¹', 'même masse, même énergie reçue'])],
    q: 'Quel liquide voit sa température augmenter le plus ?', options: [
      F('L’eau, car sa capacité thermique massique est la plus grande', 'C’est l’inverse : une grande capacité thermique freine l’échauffement.'),
      V('L’huile, car sa capacité thermique est la plus petite', 'À énergie et masse égales, l’écart de température est d’autant plus grand que c est petite.'),
      F('Les deux autant, car ils reçoivent la même énergie', 'La même énergie ne produit pas le même échauffement : tout dépend de c.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ΔT = frac(ΔU|m × c) : à ΔU et m égales, ΔT grandit quand c diminue', 'La capacité thermique est au dénominateur.'),
      F('ΔT = m × c × ΔU : la température suit la capacité thermique', 'Cette relation n’est pas homogène : c’est ΔU qui vaut m × c × ΔT.'),
      F('l’huile est plus légère, donc il y a moins de matière à chauffer', 'Les masses sont égales d’après l’énoncé.'),
    ] } },
  // [LAT] [UINT] : lecture d'un enregistrement (palier)
  { id: 'sti1c-ana-palier', domaine: DOM, titre: 'Lire l’enregistrement d’un pain de glace',
    enonce: 'Un pain de glace fond dans une pièce : sa température reste à 0 °C pendant la fusion. On recommence avec un pain identique, dans une pièce dont on augmente la température.',
    schema: { type: 'sti1Chaleur', variante: 'courbe', titre: 'Température au cœur du pain de glace', points: [[0, -18], [10, -8], [20, 0], [40, 0], [60, 0], [70, 8], [80, 14]] },
    q: 'Que devient le palier de température ?', options: [
      F('Il monte au-dessus de 0 °C', 'La fusion garde la même température.'), F('Il dure aussi longtemps', 'La pièce donne plus d’énergie chaque seconde.'), V('Il est plus court, à 0 °C', 'L’énergie de fusion arrive plus vite.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la glace a besoin de moins d’énergie quand il fait chaud', 'L’énergie de fusion ne change pas.'), V('la glace reçoit plus vite l’énergie nécessaire', 'La même énergie, en moins de temps.'), F('la température de fusion dépend de celle de la pièce', 'Elle reste 0 °C pour la glace.')] } },
  // [SENS]
  { id: 'sti1c-ana-biberon', domaine: DOM, titre: 'Un biberon dans un bain d’eau',
    enonce: 'Un biberon de lait à 8 °C est placé dans un bain d’eau tiède à 45 °C. Le bain contient beaucoup plus d’eau que le biberon ne contient de lait. On néglige les échanges avec l’air.',
    schema: recip('Biberon dans un bain d’eau', ['lait : 8 °C', 'bain : 45 °C, grande quantité']),
    q: 'Quel sera l’état final, après une longue attente ?', options: [
      F('Le lait atteint 45 °C et le bain reste exactement à 45 °C', 'Le bain cède de l’énergie au lait : sa température baisse un peu.'),
      V('Lait et bain sont à une même température, proche de 45 °C', 'Le transfert cesse à l’égalité des températures, près de celle du système le plus abondant.'),
      F('Le lait et le bain finissent à la moyenne, soit 26,5 °C', 'La moyenne ne vaudrait que pour deux masses égales du même liquide.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la température la plus haute l’emporte toujours sur l’autre', 'Le bain se refroidit lui aussi en cédant de l’énergie.'),
      F('le lait cède du froid au bain jusqu’à ce que celui-ci tiédisse', 'Il n’y a pas de transfert de froid : le bain cède de l’énergie au lait.'),
      V('le transfert va du bain vers le lait jusqu’à l’égalité des températures', 'La grande masse du bain fait que sa température varie peu.'),
    ] } },
  // [AGIT] [KELV]
  { id: 'sti1c-ana-kelvin', domaine: DOM, titre: 'La fiche d’un congélateur en kelvins',
    enonce: 'Dans un laboratoire, la température d’un réfrigérateur passe de 4 °C à −20 °C.',
    schema: recip('Deux appareils', ['congélateur : 193 K', 'réfrigérateur : 4 °C']),
    q: 'Que devient l’agitation des molécules d’un échantillon ?', options: [
      F('Elle disparaît complètement sous 0 °C', 'Il reste une agitation à −20 °C.'), V('Elle diminue sans s’annuler', '253 K reste loin du zéro absolu.'), F('Elle augmente', 'Les kelvins diminuent aussi.')],
    justification: { q: 'Pourquoi ?', options: [
      F('à 0 °C, l’agitation des molécules devient nulle', 'L’agitation n’est nulle qu’à 0 K.'), V('elle passe de 277 K à 253 K en kelvins', 'L’agitation suit la température en kelvins.'), F('les kelvins augmentent quand les degrés deviennent négatifs', 'On ajoute 273,15 aux degrés Celsius.')] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI1C_VAL = [
  // [DU] [CAPA]
  P({ id: 'sti1c-val-ballon', domaine: DOM, niveau: 2, titre: 'La facture du ballon d’eau chaude', plausible: true,
    enonce: 'Un ballon chauffe 200 L d’eau (200 kg) de 15 °C à 60 °C. Un vendeur annonce : « chaque chauffe consomme au moins 10 kWh ». Données : c = 4 180 J·kg⁻¹·K⁻¹ ; 1 kWh = 3 600 000 J.',
    reperes: [['Eau à chauffer', '200 kg, de 15 °C à 60 °C'], ['Annonce', 'au moins 10 kWh par chauffe']],
    estimation: { q: 'Quelle est la variation d’énergie interne de l’eau ?', aide: 'ΔU = m × c × (T_f − T_i), puis convertissez en kWh.', conclusion: 'ΔU ≈ 37 600 000 J, soit environ 10,4 kWh.', options: [
      F('environ 1 kWh', 'C’est dix fois trop peu.'),
      V('environ 10 kWh', '200 × 4 180 × 45 ≈ 3,8 × 10⁷ J, soit 10,4 kWh.'),
      F('environ 38 000 kWh', 'La conversion des joules en kWh est fausse.'),
    ] },
    ver: 'L’eau doit à elle seule recevoir environ 10,4 kWh. Avec les pertes du ballon, la consommation est encore un peu plus grande : « au moins 10 kWh » est plausible.',
    q2: 'Pourquoi la consommation réelle dépasse-t-elle ΔU ?',
    options: [
      V('le ballon perd de l’énergie vers la pièce', 'Une partie de l’énergie électrique ne reste pas dans l’eau.'),
      F('l’eau absorbe du froid venant de la pièce', 'Il n’existe pas de transfert de froid.'),
      F('le compteur ne mesure que des joules', 'L’unité de mesure ne change pas l’énergie consommée.'),
    ] }),
  // [LAT] [DU]
  P({ id: 'sti1c-val-pain', domaine: DOM, niveau: 2, titre: 'Pain de glace ou bouteille d’eau froide ?', plausible: true,
    enonce: 'Pour une glacière, un élève affirme : « 500 g de glace à 0 °C absorbent bien plus d’énergie que 500 g d’eau à 0 °C avant d’atteindre 10 °C ». Données : L = 334 kJ·kg⁻¹ ; c (eau) = 4,18 kJ·kg⁻¹·K⁻¹.',
    reperes: [['Glace', 'fondre, puis chauffer de 0 à 10 °C'], ['Eau liquide', 'chauffer seulement de 0 à 10 °C']],
    estimation: { q: 'Quelle énergie la fusion des 500 g demande-t-elle à elle seule ?', aide: 'Q = m × L, avec m en kg.', conclusion: 'La fusion seule demande 167 kJ, contre 21 kJ pour chauffer l’eau de 10 K.', options: [
      F('environ 21 kJ, comme pour chauffer l’eau', 'C’est l’énergie du chauffage de 10 K, pas celle de la fusion.'),
      V('environ 170 kJ', '0,500 × 334 = 167 kJ.'),
      F('environ 170 000 kJ', 'La masse doit être en kilogrammes.'),
    ] },
    ver: 'La glace demande 167 kJ pour fondre, puis encore 21 kJ pour atteindre 10 °C, contre 21 kJ pour l’eau : environ neuf fois plus. L’affirmation est plausible.',
    q2: 'D’où vient cette grande différence ?',
    options: [
      F('la glace est plus froide que l’eau à 0 °C', 'Les deux partent de 0 °C.'),
      F('la glace a une masse plus grande que l’eau', 'Les deux masses valent 500 g.'),
      V('le changement d’état demande de l’énergie', 'L’énergie massique de fusion s’ajoute au chauffage.'),
    ] }),
  // [SENS] [LAT]
  P({ id: 'sti1c-val-jus', domaine: DOM, niveau: 2, titre: 'Un seul glaçon pour un grand jus', plausible: false,
    enonce: 'Un élève annonce : « un glaçon de 20 g à 0 °C suffit pour amener 1 L de jus (1 kg) de 25 °C à 5 °C ». Le jus est assimilé à de l’eau. Données : L = 334 kJ·kg⁻¹ ; c = 4,18 kJ·kg⁻¹·K⁻¹.',
    reperes: [['Fusion de 20 g de glace', 'quelques kilojoules'], ['1 L d’eau', 'plusieurs dizaines de kJ pour 20 °C']],
    estimation: { q: 'Quelle énergie le jus doit-il céder pour passer de 25 °C à 5 °C ?', aide: 'ΔU = m × c × (T_f − T_i).', conclusion: 'Le jus doit céder environ 84 kJ ; la fusion de 20 g n’en absorbe que 6,7 kJ.', options: [
      V('environ 84 kJ', '1 × 4,18 × 20 = 83,6 kJ.'),
      F('environ 6,7 kJ', 'C’est l’énergie de fusion du glaçon, pas celle cédée par le jus.'),
      F('environ 105 kJ', 'L’écart vaut 20 K, de 25 °C à 5 °C.'),
    ] },
    ver: 'Le glaçon absorbe 6,7 kJ en fondant, plus une petite énergie pour l’eau de fonte : très loin des 84 kJ. Le jus ne perd que quelques degrés : l’annonce n’est pas plausible.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [F('Il suppose que le jus gèle en refroidissant', 'Le jus reste bien au-dessus de 0 °C.'), V('Il prend beaucoup trop peu de glace', 'Sa fusion absorbe bien moins que le jus ne doit céder.'), F('Il croit que la glace fond sans énergie', 'La fusion absorbe de l’énergie.')] }),
];
