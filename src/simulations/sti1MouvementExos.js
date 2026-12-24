// Exercices de la simulation 468 « Le mouvement d'un véhicule » (première STI2D, chapitre « Énergie mécanique »). Préfixe : sti1m-.
// Calibrage sur les annales (claude/sti2d_calibrage_annales.md) : un objet réel ; formule littérale avant l'application numérique ; un seul calcul
// (REA : AtelierRealiserBanque.jsx, famille sti1m-calcul) ; beaucoup de lecture de graphiques ; les S'APP ne calculent jamais.
// Capacités visées (BO, annexe 2, première STI2D, « Énergie mécanique » ; jamais affichées à l'élève) :
//   [REF]   « Choisir un référentiel et caractériser un mouvement par rapport à celui-ci. »
//   [TRANS] « Distinguer différents types de translation. » / « Assimiler le mouvement d'un solide en translation à celui d'un point matériel… »
//   [VMOY]  « Écrire et exploiter la relation entre distance parcourue, durée du parcours et vitesse moyenne… »
//   [DERIV] « …définir la vitesse comme la dérivée par rapport au temps de la position x(t) et l'accélération comme la dérivée… de la vitesse. »
//   [MES]   « Mesurer des vitesses et accélérations dans le cas d'un mouvement rectiligne. »
export const STI1M_DOM = 'Mouvement d’un véhicule (1re STI2D)';
const DOM = STI1M_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const objet = (o, titre, lignes) => ({ type: 'sti1Mvt', variante: 'objet', objet: o, titre, lignes });
const graphe = (titre, y, pts, tMax, yMax, tPas, yPas, tMin, yMin) => ({ type: 'sti1Mvt', variante: 'graphe', titre, y, pts, tMax, yMax, tPas, yPas, tMin, yMin });

// ───────────── S'APP (situations à étapes, sans calcul) ─────────────
export const STI1M_SIT = [
  // [VMOY] [REF]
  { id: 'sti1m-sapp-troncon', domaine: DOM, niveau: 1, titre: 'Le radar de tronçon : que mesure-t-il ?',
    construire: () => ({
      enonce: 'Un « radar tronçon » photographie chaque voiture à l’entrée et à la sortie d’une portion de 3,2 km, et note les heures. La vitesse autorisée est 80 km/h. Le panneau indique aussi : pente 4 %, altitude 620 m, mise en service en 2021.',
      schema: objet('voiture', 'Contrôle sur un tronçon', ['longueur du tronçon : 3,2 km', 'heure notée à l’entrée et à la sortie']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle vitesse ce dispositif permet-il de connaître ?', aide: 'Il ne voit la voiture qu’à deux endroits.',
          o: [F('La vitesse instantanée à la sortie, en km/h', 'Une photo seule ne donne pas de vitesse.'), V('La vitesse moyenne sur la portion, en km/h', 'Une distance et une durée donnent une moyenne.'), F('La plus grande vitesse atteinte, en km/h', 'Le radar ne voit pas ce qui se passe entre les deux.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle semble utile mais ne l’est pas ?', aide: 'La vitesse cherchée vient de la distance et des heures.',
          o: [F('La longueur de la portion, 3,2 km', 'C’est la distance parcourue.'), F('Les heures de passage', 'Elles donnent la durée.'), V('La vitesse autorisée de 80 km/h', 'Elle sert à comparer, pas à mesurer la vitesse.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la longueur de la portion ?', aide: 'Choisir le symbole d’une distance.',
          o: [V('d = 3,2 km', 'La distance se note d.'), F('Δt = 3,2 km', 'Δt désigne une durée.'), F('v = 3,2 km', 'v désigne une vitesse, en km/h ou en m/s.')] },
      ],
      retenir: ['Une distance et une durée donnent une vitesse moyenne.', 'Une vitesse se définit par rapport à un référentiel.'],
    }) },
  // [MES] [DERIV]
  { id: 'sti1m-sapp-trottinette', domaine: DOM, niveau: 1, titre: 'Tester le démarrage d’une trottinette',
    construire: () => ({
      enonce: 'Un atelier veut vérifier l’accélération d’une trottinette au démarrage, sur une piste plate. Il dispose d’un téléphone filmant à 30 images par seconde et d’un ruban gradué posé au sol. La trottinette pèse 14 kg et elle est noire.',
      schema: objet('trottinette', 'Essai sur une piste droite', ['caméra fixe, ruban gradué au sol', '30 images par seconde']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la première phrase.',
          o: [F('Une vitesse, en m·s⁻¹', 'La vitesse est une étape intermédiaire.'), F('Une distance parcourue, en m', 'La distance n’est pas demandée.'), V('Une accélération, en m·s⁻²', 'C’est la variation de vitesse par seconde.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à la mesure ?', aide: 'La mesure utilise des positions et des instants.',
          o: [V('La masse de 14 kg', 'L’accélération se lit sur les positions, pas sur la masse.'), F('Les 30 images par seconde', 'Elles donnent les instants.'), F('Le ruban gradué au sol', 'Il donne les positions.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la durée entre deux images ?', aide: '30 images en une seconde.',
          o: [F('Δt = 30 s entre deux images', 'Ce serait une image toutes les 30 secondes.'), V('Δt = 1 s divisé par 30', '30 images se partagent une seconde.'), F('Δt = 1 min divisé par 30', 'Les images sont comptées par seconde.')] },
      ],
      retenir: ['On suit le même point d’une image à l’autre.', 'L’accélération vient de la variation de la vitesse.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI1M_ANA = [
  // [TRANS]
  { id: 'sti1m-ana-roue', domaine: DOM, titre: 'Les nacelles d’une grande roue',
    enonce: 'Sur une grande roue, chaque nacelle reste toujours horizontale. La roue se met à tourner deux fois plus vite, et les nacelles restent horizontales.',
    schema: objet('roue', 'Grande roue', ['nacelles toujours horizontales']),
    q: 'Que devient le mouvement d’une nacelle ?', options: [
      V('Une translation circulaire plus rapide', 'Sa direction ne change pas.'), F('Une rotation autour du moyeu', 'La nacelle ne tourne pas sur elle-même.'), F('Une translation en ligne droite', 'Ses points décrivent des cercles.')],
    justification: { q: 'Pourquoi ?', options: [
      F('toute la roue tourne autour d’un axe, la nacelle aussi', 'La nacelle reste horizontale.'), V('un segment de la nacelle garde toujours la même direction', 'C’est la marque d’une translation.'), F('une grande vitesse transforme une translation en rotation', 'La vitesse ne change pas la nature.')] } },
  // [REF]
  { id: 'sti1m-ana-tapis', domaine: DOM, titre: 'Immobile sur un tapis roulant',
    enonce: 'Une voyageuse se tient sans marcher sur un tapis roulant, sa valise posée à côté d’elle. On double la vitesse du tapis.',
    schema: objet('tapis', 'Sur le tapis roulant', ['voyageuse et valise posées sur le tapis']),
    q: 'Que devient la vitesse de la valise par rapport à la voyageuse ?', options: [
      F('Elle double aussi', 'C’est vrai par rapport au sol.'), V('Elle reste nulle', 'Elles avancent ensemble.'), F('Elle devient égale à celle du tapis', 'La voyageuse avance aussi.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la valise pèse moins qu’elle', 'La masse ne joue pas ici.'), F('seul le sol permet de dire si un objet se déplace', 'Tout référentiel peut être choisi.'), V('leur distance ne change pas au cours du temps', 'Dans le référentiel de la voyageuse, rien ne bouge.')] } },
  // [DERIV]
  { id: 'sti1m-ana-bus', domaine: DOM, titre: 'Deux bus au démarrage',
    enonce: 'Deux bus partent à l’arrêt et atteignent la même vitesse. Le bus 1 met 10 s, le bus 2 met 20 s. La vitesse augmente régulièrement.',
    schema: [graphe('Bus 1', 'v (m/s)', [[0, 0], [10, 10], [20, 10]], 20, 12, 5, 2, 2.5, 1), graphe('Bus 2', 'v (m/s)', [[0, 0], [20, 10]], 20, 12, 5, 2, 2.5, 1)],
    q: 'Quel bus a la plus grande accélération au démarrage ?', options: [
      F('Le bus 2, car il accélère pendant plus longtemps', 'Une durée plus longue pour la même vitesse donne une accélération plus petite.'),
      V('Le bus 1, car sa courbe v(t) monte le plus vite', 'L’accélération est la pente de v(t) : elle est plus forte pour le bus 1.'),
      F('Les deux autant : ils atteignent la même vitesse', 'La vitesse finale est la même, mais pas la durée.'),
    ],
    justification: { q: 'Et pendant les 20 premières secondes, lequel va le plus loin ?', options: [
      V('le bus 1 : l’aire sous sa courbe v(t) est la plus grande', 'Il roule à sa vitesse finale pendant que l’autre accélère encore.'),
      F('le bus 2 : sa courbe en pente est la plus longue', 'La distance est l’aire sous la courbe, pas la longueur du trait.'),
      F('aucun : à vitesse finale égale, les distances sont égales', 'Les aires sous les deux courbes sont différentes.'),
    ] } },
  // [DERIV] : lecture d'une courbe de position
  { id: 'sti1m-ana-pente', domaine: DOM, titre: 'Lire la courbe d’un train',
    enonce: 'La position d’un petit train est enregistrée sur une voie droite. Lors d’un second trajet, il parcourt une distance deux fois plus grande entre 10 et 20 s.',
    schema: graphe('Position du train', 'x (m)', [[0, 0], [10, 50], [20, 200], [30, 250]], 30, 250, 10, 50, 5, 50),
    q: 'Que devient la pente de la courbe entre 10 et 20 s ?', options: [
      F('Elle reste la même', 'La distance a changé, pas la durée.'), F('Elle est deux fois plus faible', 'La courbe monte davantage.'), V('Elle est deux fois plus forte', 'Deux fois plus de mètres en 10 s.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la pente représente l’aire située sous la courbe', 'La pente est une variation par seconde.'), V('la pente représente la vitesse, qui a doublé', 'Même durée, distance doublée.'), F('la courbe commence seulement plus haut', 'Plus de distance en même temps la raidit.')] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI1M_VAL = [
  // [DERIV] [MES]
  P({ id: 'sti1m-val-train', domaine: DOM, niveau: 2, titre: 'Un train à grande vitesse très pressé', plausible: false,
    enonce: 'Une publicité annonce : « notre train passe de 0 à 288 km/h en 20 s ». Repère : au démarrage, un train de voyageurs a une accélération d’environ 0,5 m/s².',
    schema: objet('train', 'Train au départ', ['de 0 à 288 km/h', 'durée annoncée : 20 s']),
    reperes: [['Vitesse finale', '288 km/h, soit 80 m/s'], ['Durée annoncée', '20 s']],
    estimation: { q: 'Quelle serait l’accélération moyenne ?', aide: 'a = frac(Δv|Δt), avec v en m/s.', conclusion: 'a = frac(80|20) = 4 m/s², soit huit fois le repère.', options: [
      F('environ 0,25 m/s²', 'C’est la durée divisée par la vitesse.'),
      V('environ 4 m/s²', '80 m/s gagnés en 20 s.'),
      F('environ 14 m/s²', '288 km/h doit d’abord être converti en m/s.'),
    ] },
    ver: 'Il faudrait 4 m/s², environ huit fois l’accélération d’un train réel : les passagers debout tomberaient. L’annonce n’est pas plausible.',
    q2: 'Quelle erreur la publicité fait-elle ?',
    options: [F('Elle donne la vitesse en mauvaise unité', 'Les kilomètres par heure conviennent.'), F('Elle oublie la masse du train annoncé', 'La question porte sur l’accélération.'), V('Elle annonce une durée bien trop courte', 'L’accélération serait huit fois trop grande.')] }),
  // [DERIV] : aire sous v(t)
  P({ id: 'sti1m-val-ascenseur', domaine: DOM, niveau: 2, titre: 'Combien d’étages a monté l’ascenseur ?', plausible: true,
    enonce: 'La vitesse d’un ascenseur est enregistrée pendant un trajet. Le gardien affirme : « il est monté d’une dizaine d’étages ». Un étage mesure environ 3 m.',
    schema: graphe('Vitesse de l’ascenseur', 'v (m/s)', [[0, 0], [2, 2], [16, 2], [18, 0]], 20, 3, 2, 1, 2, 0.5),
    reperes: [['Immeuble courant', 'étages de 2,5 à 3 m'], ['Ascenseur d’immeuble', 'environ 2 m/s au plus']],
    estimation: { q: 'Quelle hauteur l’ascenseur a-t-il montée ?', aide: 'La distance est l’aire sous la courbe v(t).', conclusion: 'Deux triangles de 2 m et un rectangle de 28 m : 32 m.', options: [
      V('environ 30 m', 'L’aire vaut 2 + 28 + 2 = 32 m.'),
      F('environ 3 m', 'Ce serait un seul étage.'),
      F('environ 300 m', 'La vitesse de 2 m/s pendant 18 s ne peut pas donner autant.'),
    ] },
    ver: '32 m correspondent à un peu plus de dix étages de 3 m : l’affirmation est plausible.',
    q2: 'Sur le graphique, que représente la montée entre 0 et 2 s ?',
    options: [
      F('une cabine qui change d’étage', 'Le graphique donne la vitesse, pas la position.'),
      V('une phase d’accélération', 'La vitesse augmente : le mouvement est accéléré.'),
      F('une vitesse constante élevée', 'À vitesse constante, la courbe est horizontale.'),
    ] }),
  // [DERIV] : distance de freinage
  P({ id: 'sti1m-val-freinage', domaine: DOM, niveau: 2, titre: 'S’arrêter en 10 m à 90 km/h', plausible: false,
    enonce: 'Un conducteur affirme : « à 90 km/h, je peux m’arrêter en 10 m de freinage ». Sur route sèche, le freinage d’une voiture dure environ 4 s à cette vitesse et la vitesse diminue régulièrement.',
    schema: graphe('Vitesse pendant le freinage', 'v (m/s)', [[0, 25], [4, 0]], 5, 30, 1, 5, 0.5, 5),
    reperes: [['Vitesse sur route', '90 km/h font 25 mètres par seconde'], ['Freinage sur route sèche', 'plusieurs secondes']],
    estimation: { q: 'Quelle distance est parcourue pendant ce freinage ?', aide: 'Aire du triangle sous la courbe v(t).', conclusion: 'd = frac(25 × 4|2) = 50 m.', options: [
      F('environ 6 m', 'C’est 25 divisé par 4 : ce n’est pas une distance.'),
      F('environ 100 m', 'C’est l’aire du rectangle : le triangle en vaut la moitié.'),
      V('environ 50 m', 'La moitié de 25 × 4.'),
    ] },
    ver: 'La voiture parcourt environ 50 m pendant le freinage, cinq fois les 10 m annoncés : l’affirmation n’est pas plausible.',
    q2: 'Quelle erreur le conducteur fait-il ?',
    options: [V('Il sous-estime la distance de freinage', 'La voiture avance cinq fois plus loin.'), F('Il compte le temps de réaction deux fois', 'Il ne le compte pas ici.'), F('Il confond la vitesse et l’accélération', 'Il donne bien une vitesse en km/h.')] }),
];
