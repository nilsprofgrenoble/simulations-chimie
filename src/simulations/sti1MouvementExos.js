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
      enonce: 'Sur une route de montagne, un « radar tronçon » photographie chaque voiture à l’entrée puis à la sortie d’une portion de 3,2 km et note l’heure de chaque passage. La vitesse autorisée est 80 km/h. Le panneau indique aussi : pente 4 %, altitude 620 m, mise en service en 2021.',
      schema: objet('voiture', 'Contrôle sur un tronçon', ['longueur du tronçon : 3,2 km', 'heure notée à l’entrée et à la sortie']),
      etapes: [
        { id: 'grandeur', titre: 'Quelle grandeur ?', q: 'Quelle vitesse ce dispositif permet-il de connaître ?',
          aide: 'Il ne dispose que de deux instants et d’une longueur.',
          o: [
            F('La vitesse à l’instant précis de la sortie du tronçon', 'Il faudrait deux instants très proches l’un de l’autre.'),
            V('La vitesse moyenne sur toute la portion contrôlée', 'Une distance et la durée pour la parcourir donnent une vitesse moyenne.'),
            F('La plus grande vitesse atteinte à l’intérieur du tronçon', 'Rien n’est mesuré entre l’entrée et la sortie.'),
          ] },
        { id: 'donnees', titre: 'Quelles données ?', q: 'Quelles informations faut-il réunir pour ce calcul ?',
          aide: 'Il faut une longueur et une durée.',
          o: [
            V('La longueur du tronçon et les deux heures de passage', 'La différence des deux heures donne la durée.'),
            F('La pente de la route, l’altitude et la longueur', 'La pente et l’altitude n’entrent pas dans la relation.'),
            F('La vitesse autorisée et l’heure de la sortie seule', 'Sans l’heure d’entrée, on ne connaît pas la durée.'),
          ] },
        { id: 'referentiel', titre: 'Quel référentiel ?', q: 'Par rapport à quoi cette vitesse est-elle définie ?',
          aide: 'Les appareils sont fixés au bord de la route.',
          o: [
            F('Par rapport à la voiture elle-même', 'Dans ce référentiel, la voiture est immobile.'),
            F('Par rapport au véhicule qui la précède', 'Ce véhicule se déplace : ce n’est pas la référence du contrôle.'),
            V('Par rapport à la route, donc au sol', 'On utilise le référentiel terrestre.'),
          ] },
        { id: 'relation', titre: 'Quelle relation ?', q: 'Quelle expression donne cette vitesse ? (on ne calcule pas)',
          aide: 'Regardez l’unité km/h.',
          o: [
            F('d × Δt, la distance multipliée par la durée', 'Le résultat serait en km·h, pas en km/h.'),
            V('frac(d|Δt), la distance divisée par la durée', 'C’est la relation de la vitesse moyenne.'),
            F('frac(Δt|d), la durée divisée par la distance', 'Le résultat serait en h/km.'),
          ] },
      ],
      retenir: ['Une distance et une durée donnent une vitesse moyenne.', 'Une vitesse se définit toujours par rapport à un référentiel.', 'Vitesse moyenne et vitesse à un instant peuvent être différentes.'],
    }) },
  // [MES] [DERIV]
  { id: 'sti1m-sapp-trottinette', domaine: DOM, niveau: 1, titre: 'Tester le démarrage d’une trottinette',
    construire: () => ({
      enonce: 'Un atelier veut vérifier l’accélération d’une trottinette électrique au démarrage, sur une piste droite et plate. Il dispose d’un téléphone qui filme à 30 images par seconde et d’un ruban gradué posé au sol.',
      schema: objet('trottinette', 'Essai sur une piste droite', ['caméra fixe, ruban gradué au sol', '30 images par seconde']),
      etapes: [
        { id: 'camera', titre: 'La caméra', q: 'Où placer le téléphone pour mesurer des positions par rapport au sol ?',
          aide: 'Le référentiel choisi doit être celui de la piste.',
          o: [
            V('Fixe au bord de la piste, immobile', 'La caméra est alors liée au référentiel terrestre, comme le ruban.'),
            F('Fixé sur le guidon de la trottinette', 'La trottinette serait immobile sur les images.'),
            F('Tenu par une personne qui court à côté', 'La caméra bougerait par rapport au sol.'),
          ] },
        { id: 'releve', titre: 'Le relevé', q: 'Que faut-il relever sur les images successives ?',
          aide: 'La vitesse vient de la position et du temps.',
          o: [
            F('La couleur et la taille de la trottinette', 'Ces informations ne décrivent pas le mouvement.'),
            F('La seule position d’arrivée au bout de la piste', 'Une seule position ne permet pas de suivre l’évolution de la vitesse.'),
            V('La position d’un même point, image après image', 'On obtient x en fonction de t.'),
          ] },
        { id: 'vitesse', titre: 'La vitesse', q: 'Comment obtenir ensuite la vitesse à un instant ?',
          aide: 'La vitesse est la dérivée de la position.',
          o: [
            F('Par la valeur de x lue à cet instant', 'x est une position, en mètres.'),
            V('Par la pente de la courbe x(t) à cet instant', 'La vitesse est la dérivée de x(t).'),
            F('Par l’aire située sous la courbe x(t)', 'L’aire sous une courbe de position ne donne pas la vitesse.'),
          ] },
        { id: 'acceleration', titre: 'L’accélération', q: 'Et pour l’accélération au démarrage ?',
          aide: 'Elle indique comment la vitesse change.',
          o: [
            V('La pente de la courbe v(t) au début', 'L’accélération est la dérivée de la vitesse.'),
            F('La plus grande valeur de la courbe v(t)', 'C’est la vitesse maximale, en m/s.'),
            F('La durée totale indiquée sur la vidéo', 'Une durée seule n’est pas une accélération.'),
          ] },
      ],
      retenir: ['Le référentiel se choisit avant la mesure.', 'v est la pente de x(t) ; a est la pente de v(t).', 'Un même point est suivi d’une image à l’autre.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI1M_ANA = [
  // [TRANS]
  { id: 'sti1m-ana-roue', domaine: DOM, titre: 'Les nacelles d’une grande roue',
    enonce: 'Sur une grande roue, chaque nacelle reste toujours horizontale, plancher en bas, pendant que la roue tourne.',
    schema: objet('roue', 'Grande roue', ['nacelles toujours horizontales']),
    q: 'Quel est le mouvement d’une nacelle par rapport au sol ?', options: [
      V('Une translation circulaire : ses points décrivent des cercles identiques', 'La nacelle ne tourne pas sur elle-même : tous ses points ont la même trajectoire, décalée.'),
      F('Une rotation autour de l’axe de la roue, comme les rayons de celle-ci', 'La nacelle tournerait alors la tête en bas en haut de la roue.'),
      F('Une translation rectiligne, car son plancher reste toujours horizontal', 'Ses points décrivent des cercles, pas des droites.'),
    ],
    justification: { q: 'Qu’est-ce qui le montre ?', options: [
      F('tous les points de la nacelle sont à la même distance de l’axe', 'Ils sont à des distances différentes de l’axe de la roue.'),
      V('un segment tracé dans la nacelle garde toujours la même direction', 'C’est la propriété d’un solide en translation.'),
      F('la nacelle avance à la même vitesse que le centre de la roue', 'Le centre de la roue est immobile par rapport au sol.'),
    ] } },
  // [REF]
  { id: 'sti1m-ana-tapis', domaine: DOM, titre: 'Immobile sur un tapis roulant',
    enonce: 'Dans un aéroport, une voyageuse se tient sans marcher sur un tapis roulant qui avance. Sa valise est posée à côté d’elle.',
    schema: objet('tapis', 'Sur le tapis roulant', ['voyageuse et valise posées sur le tapis']),
    q: 'Comment décrire le mouvement de la valise ?', options: [
      F('Elle est immobile dans tous les référentiels, puisque personne ne la porte', 'Un mouvement dépend du référentiel choisi.'),
      F('Elle avance par rapport à la voyageuse, car le tapis l’entraîne avec lui', 'La voyageuse est entraînée de la même façon.'),
      V('Immobile par rapport à la voyageuse, en mouvement par rapport au sol', 'La distance valise-voyageuse ne change pas, mais les deux avancent par rapport au sol.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un mouvement se décrit toujours par rapport à un référentiel', 'La même valise est immobile ou mobile selon le référentiel.'),
      F('un objet sans moteur ne peut jamais être en mouvement', 'La valise est transportée par le tapis.'),
      F('seul le sol, qui est fixe, permet de dire si un objet se déplace', 'Tout référentiel convient, à condition de le préciser.'),
    ] } },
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
    enonce: 'La position d’un petit train touristique sur une voie droite est enregistrée pendant 30 s.',
    schema: graphe('Position du train', 'x (m)', [[0, 0], [10, 50], [20, 200], [30, 250]], 30, 250, 10, 50, 5, 50),
    q: 'Entre quels instants le train va-t-il le plus vite ?', options: [
      F('Entre 0 et 10 s, au moment du départ', 'La courbe y monte trois fois moins que sur la portion du milieu.'),
      F('Entre 20 et 30 s, quand x est la plus grande', 'Une grande position ne signifie pas une grande vitesse.'),
      V('Entre 10 et 20 s, portion la plus inclinée', 'La vitesse est la pente de x(t).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la vitesse est la hauteur de la courbe au-dessus de l’axe', 'La hauteur donne la position.'),
      V('la vitesse est la pente de la courbe de position', 'Plus la courbe est inclinée, plus la position change vite.'),
      F('la vitesse est l’aire située sous la courbe de position', 'C’est sous la courbe de vitesse que l’aire a un sens : elle donne une distance.'),
    ] } },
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
    q2: 'Quelle durée serait réaliste pour atteindre cette vitesse ?',
    options: [
      F('seulement dix secondes', 'Ce serait une accélération encore plus grande.'),
      F('environ 20 s, comme annoncé', 'C’est la durée qui vient d’être écartée.'),
      V('plusieurs minutes au moins', 'À 0,5 m/s², il faut 160 s, et davantage à grande vitesse.'),
    ] }),
  // [DERIV] : aire sous v(t)
  P({ id: 'sti1m-val-ascenseur', domaine: DOM, niveau: 2, titre: 'Combien d’étages a monté l’ascenseur ?', plausible: true,
    enonce: 'La vitesse d’un ascenseur est enregistrée pendant un trajet. Le gardien affirme : « il est monté d’une dizaine d’étages ». Un étage mesure environ 3 m.',
    schema: graphe('Vitesse de l’ascenseur', 'v (m/s)', [[0, 0], [2, 2], [16, 2], [18, 0]], 20, 3, 2, 1, 2, 0.5),
    reperes: [['Hauteur d’un étage', 'environ 3 m'], ['Affirmation', 'une dizaine d’étages']],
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
    reperes: [['Vitesse initiale', '90 km/h, soit 25 m/s'], ['Durée du freinage', 'environ 4 s']],
    estimation: { q: 'Quelle distance est parcourue pendant ce freinage ?', aide: 'Aire du triangle sous la courbe v(t).', conclusion: 'd = frac(25 × 4|2) = 50 m.', options: [
      F('environ 6 m', 'C’est 25 divisé par 4 : ce n’est pas une distance.'),
      F('environ 100 m', 'C’est l’aire du rectangle : le triangle en vaut la moitié.'),
      V('environ 50 m', 'La moitié de 25 × 4.'),
    ] },
    ver: 'La voiture parcourt environ 50 m pendant le freinage, cinq fois les 10 m annoncés : l’affirmation n’est pas plausible.',
    q2: 'Quelle distance faut-il encore ajouter pour la distance d’arrêt ?',
    options: [
      V('celle parcourue pendant le temps de réaction', 'La voiture roule à 25 m/s avant que le pied n’appuie.'),
      F('aucune : le freinage commence dès le danger', 'Le conducteur met environ une seconde à réagir.'),
      F('la longueur de la voiture, environ 4 m', 'Ce n’est pas ce qu’on appelle la distance d’arrêt.'),
    ] }),
];
