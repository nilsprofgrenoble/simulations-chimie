// Exercices de la simulation 469 « Forces, travail et énergie d'un véhicule » (première STI2D, chapitre « Énergie mécanique »). Préfixe : sti1f-.
// Calibrage sur les annales (claude/sti2d_calibrage_annales.md) : un objet réel ; formule littérale avant l'application numérique ; un seul calcul
// (REA : AtelierRealiserBanque.jsx, famille sti1f-calcul) ; les S'APP ne calculent jamais.
// Capacités visées (BO, annexe 2, première STI2D, « Énergie mécanique » ; jamais affichées à l'élève) :
//   [FORCES] « Identifier, inventorier, caractériser et modéliser par des forces, les actions mécaniques s'exerçant sur un solide. »
//   [BILAN]  « Effectuer un bilan quantitatif de forces pour un solide à l'équilibre ou en translation rectiligne uniforme. »
//   [W]      « Écrire et exploiter l'expression du travail d'une force constante. »
//   [EC]     « Associer une variation d'énergie cinétique d'un solide en translation au travail des forces appliquées. »
//   [EM]     « Analyser le mouvement d'un solide en translation en termes de conservation et de non-conservation de l'énergie mécanique. »
//   [PUIS]   « Estimer la puissance moyenne nécessaire pour maintenir constante la vitesse d'un solide en translation, en présence de frottements. »
export const STI1F_DOM = 'Forces, travail et énergie d’un véhicule (1re STI2D)';
const DOM = STI1F_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const objet = (o, titre, lignes) => ({ type: 'sti1For', objet: o, titre, lignes });

// ───────────── S'APP (situations à étapes, sans calcul) ─────────────
export const STI1F_SIT = [
  // [FORCES] [W] [PUIS]
  { id: 'sti1f-sapp-teleski', domaine: DOM, niveau: 1, titre: 'Quelle puissance pour un téléski ?',
    construire: () => ({
      enonce: 'Dans une station, un téléski tire un skieur sur une piste rectiligne inclinée, à vitesse constante, à l’aide d’une perche. Le service technique veut estimer la puissance moyenne fournie au skieur par la perche. La station est à 1 850 m d’altitude et le téléski a été repeint en 2023.',
      schema: objet('teleski', 'Skieur tiré par une perche', ['piste rectiligne inclinée', 'vitesse constante']),
      etapes: [
        { id: 'systeme', titre: 'Quel système ?', q: 'Quel système faut-il étudier pour répondre ?',
          aide: 'La puissance demandée est reçue par quelqu’un.',
          o: [
            V('Le skieur avec ses skis, assimilé à un point', 'C’est sur lui que la perche agit.'),
            F('La station entière avec toutes ses pistes', 'La question porte sur l’action d’une perche sur un skieur.'),
            F('La neige située sous les skis du skieur', 'La neige agit sur le système : elle n’est pas le système.'),
          ] },
        { id: 'forces', titre: 'Quelles actions ?', q: 'Quelles forces s’exercent sur ce système ?',
          aide: 'Cherchez la Terre, la perche, la neige et l’air.',
          o: [
            F('La traction de la perche et la vitesse du skieur', 'La vitesse n’est pas une force, et il manque des actions.'),
            V('Poids, soutien de la neige, frottements, traction', 'Ce sont les quatre actions exercées sur le skieur.'),
            F('Le poids et la traction, car la neige glisse sans agir', 'La neige soutient le skieur et le freine un peu.'),
          ] },
        { id: 'donnees', titre: 'Quelles données ?', q: 'Que faut-il mesurer pour obtenir la puissance moyenne fournie par la perche ?',
          aide: 'Il faut un travail et une durée.',
          o: [
            F('L’altitude de la station et la date de la peinture', 'Ces informations ne servent pas ici.'),
            F('La masse du skieur et la couleur de la perche', 'La couleur est sans rapport avec le travail.'),
            V('La force de la perche, son angle, la distance, la durée', 'Le travail demande F, d et l’angle ; la puissance demande aussi la durée.'),
          ] },
        { id: 'relation', titre: 'Quelles relations ?', q: 'Dans quel ordre raisonner ? (on ne calcule pas)',
          aide: 'La puissance est un travail par seconde.',
          o: [
            V('Le travail de la traction, puis ce travail divisé par la durée', 'W = F × d × cos α, puis la puissance moyenne.'),
            F('Le poids du skieur, puis ce poids multiplié par la durée', 'Le poids n’est pas la force fournie par la perche.'),
            F('La distance parcourue, puis cette distance divisée par la force', 'Le résultat ne serait pas une puissance.'),
          ] },
      ],
      retenir: ['On choisit d’abord le système, puis on fait l’inventaire des forces.', 'La vitesse n’est pas une force.', 'La puissance moyenne est un travail divisé par une durée.'],
    }) },
  // [BILAN] [PUIS]
  { id: 'sti1f-sapp-velo', domaine: DOM, niveau: 1, titre: 'Quel moteur pour un vélo électrique ?',
    construire: () => ({
      enonce: 'Un atelier veut estimer la puissance moyenne nécessaire pour maintenir un vélo et son cycliste à 25 km/h sur une piste droite et horizontale, malgré les frottements. Le vélo est rouge, pèse 24 kg et sa batterie se recharge en 5 h.',
      schema: objet('velo', 'Essai sur piste horizontale', ['25 km/h, vitesse constante', 'frottements de l’air et du sol']),
      etapes: [
        { id: 'mouvement', titre: 'Quel mouvement ?', q: 'Quel est le mouvement du vélo pendant l’essai ?',
          aide: 'La vitesse et la direction ne changent pas.',
          o: [
            F('Accéléré, puisqu’un moteur le pousse vers l’avant', 'La vitesse reste constante : il n’accélère pas.'),
            V('Rectiligne uniforme : les forces se compensent', 'La résultante des forces est nulle.'),
            F('Immobile dans le référentiel de la piste', 'Il avance à 25 km/h par rapport à la piste.'),
          ] },
        { id: 'force', titre: 'Quelle force ?', q: 'Que doit valoir la force qui propulse le vélo ?',
          aide: 'Comparez les forces horizontales.',
          o: [
            V('Autant que les frottements, en sens opposé', 'Les deux forces horizontales se compensent.'),
            F('Autant que le poids de l’ensemble, vers l’avant', 'Le poids est vertical : il est compensé par le soutien du sol.'),
            F('Bien plus que les frottements, pour avancer', 'Le vélo accélérerait alors.'),
          ] },
        { id: 'donnees', titre: 'Quelles données ?', q: 'Quelles informations faut-il réunir ?',
          aide: 'La puissance vient d’une force et d’une vitesse.',
          o: [
            F('La couleur du vélo et la durée de recharge', 'Aucune des deux n’intervient ici.'),
            F('La masse du vélo seul et la durée de recharge', 'La recharge ne renseigne pas sur les frottements.'),
            V('La valeur des frottements à 25 km/h et la vitesse', 'Elles suffisent pour la puissance.'),
          ] },
        { id: 'unites', titre: 'Quelle unité ?', q: 'Avant tout calcul, comment écrire la vitesse ? (on ne calcule pas)',
          aide: 'La force est en newtons et la puissance en watts.',
          o: [
            F('La garder en km/h, l’unité du compteur', 'On n’obtiendrait pas des watts.'),
            V('La convertir en m/s en divisant par 3,6', 'N × m/s donne bien des watts.'),
            F('La convertir en m/s en multipliant par 3,6', 'La conversion se fait en divisant.'),
          ] },
      ],
      retenir: ['Vitesse constante en ligne droite : résultante nulle.', 'La force de propulsion compense les frottements.', 'Puissance en watts : force en N et vitesse en m/s.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI1F_ANA = [
  // [W]
  { id: 'sti1f-ana-valise', domaine: DOM, titre: 'Porter une valise en marchant',
    enonce: 'Un voyageur porte sa valise à la main et avance en ligne droite sur un quai horizontal, à vitesse constante. La valise reste à la même hauteur.',
    schema: objet('valise', 'Valise portée sur un quai', ['trajet horizontal', 'vitesse constante']),
    q: 'Que vaut le travail du poids de la valise pendant ce trajet ?', options: [
      F('Il est positif et grandit avec la longueur du quai parcouru', 'La distance seule ne suffit pas : la direction de la force compte.'),
      F('Il est négatif, parce que le voyageur doit fournir un effort', 'La fatigue du voyageur n’est pas le travail du poids.'),
      V('Il est nul, quelle que soit la longueur du quai parcouru', 'Le poids est perpendiculaire au déplacement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le poids est perpendiculaire au déplacement horizontal', 'L’angle vaut 90° et son cosinus est nul.'),
      F('le poids de la valise est compensé par la main', 'Une force compensée peut travailler : c’est l’angle qui décide.'),
      F('le voyageur avance toujours à la même vitesse', 'Une force peut travailler à vitesse constante.'),
    ] } },
  // [BILAN]
  { id: 'sti1f-ana-ascenseur', domaine: DOM, titre: 'Un ascenseur qui monte régulièrement',
    enonce: 'Une cabine d’ascenseur monte tout droit à vitesse constante, tirée par un câble. On néglige les frottements.',
    schema: objet('ascenseur', 'Cabine tirée par un câble', ['montée à vitesse constante']),
    q: 'Comment la force du câble se compare-t-elle au poids de la cabine ?', options: [
      F('Elle est plus grande que le poids, puisque la cabine monte', 'Il faudrait une force plus grande pour accélérer, pas pour garder sa vitesse.'),
      V('Elle a la même norme que le poids et le sens opposé', 'La résultante est nulle en translation rectiligne uniforme.'),
      F('Elle est plus petite que le poids, car la vitesse est faible', 'La valeur de la vitesse ne change pas le bilan.'),
    ],
    justification: { q: 'Qu’est-ce qui le montre ?', options: [
      F('la cabine se déplace vers le haut, sens de la plus grande force', 'Le mouvement n’indique pas le sens de la résultante.'),
      F('le câble est plus long quand la cabine est en bas', 'La longueur du câble n’intervient pas.'),
      V('la vitesse et la direction de la cabine ne changent pas', 'C’est une translation rectiligne uniforme.'),
    ] } },
  // [EC]
  { id: 'sti1f-ana-camions', domaine: DOM, titre: 'Camion vide, camion chargé',
    enonce: 'Deux camions roulent à la même vitesse. Le second a une masse deux fois plus grande. On admet que leurs freins exercent la même force.',
    schema: objet('camions', 'Vide à gauche, chargé à droite', ['même vitesse', 'même force de freinage']),
    q: 'Lequel s’arrête sur la plus courte distance ?', options: [
      F('Le camion chargé, car il appuie davantage sur la route', 'La force de freinage est supposée la même.'),
      V('Le camion vide, qui s’arrête en deux fois moins de mètres', 'Il a deux fois moins d’énergie cinétique à perdre.'),
      F('Aucun : à vitesse égale, les distances sont identiques', 'L’énergie cinétique dépend aussi de la masse.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le travail des freins doit retirer toute l’énergie cinétique', 'Ec double avec la masse, donc F × d double aussi.'),
      F('la vitesse seule fixe la distance, comme au radar', 'La masse intervient dans l’énergie cinétique.'),
      F('le poids travaille davantage sur une route horizontale', 'Sur une route horizontale, le poids ne travaille pas.'),
    ] } },
  // [EM]
  { id: 'sti1f-ana-rampe', domaine: DOM, titre: 'Jusqu’où remonte le skate ?',
    enonce: 'Une skateuse part arrêtée du haut d’une rampe courbe, descend, puis remonte de l’autre côté sans se pousser. On suppose les frottements négligeables.',
    schema: objet('rampe', 'Rampe symétrique', ['départ arrêté', 'frottements négligés']),
    q: 'Jusqu’à quelle hauteur remonte-t-elle de l’autre côté ?', options: [
      F('Moins haut, car elle a perdu de la vitesse en remontant', 'La vitesse perdue est redevenue de l’énergie potentielle.'),
      F('Plus haut, car elle a pris de la vitesse dans le creux', 'Elle n’a pas plus d’énergie qu’au départ.'),
      V('À la hauteur de départ, où sa vitesse redevient nulle', 'L’énergie mécanique se conserve.'),
    ],
    justification: { q: 'Qu’est-ce qui le justifie ?', options: [
      F('la vitesse reste la même tout au long du parcours', 'Elle augmente en descendant et diminue en montant.'),
      V('sans frottements, l’énergie mécanique se conserve', 'Au départ comme à l’arrivée, toute l’énergie est potentielle.'),
      F('la rampe courbe allonge le chemin de chaque côté', 'La longueur du chemin ne fixe pas la hauteur atteinte.'),
    ] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI1F_VAL = [
  // [EC] [W]
  P({ id: 'sti1f-val-autoroute', domaine: DOM, niveau: 2, titre: 'S’arrêter en 40 m sur autoroute', plausible: false,
    enonce: 'Un conducteur affirme : « à 130 km/h, mes freins m’arrêtent en 40 m ». Sa voiture a une masse de 1 200 kg et la force de freinage est d’environ 6 000 N.',
    schema: objet('voiture', 'Freinage sur autoroute', ['130 km/h, soit environ 36 m/s', 'force de freinage : 6 000 N']),
    reperes: [['Masse', '1 200 kg'], ['Vitesse', '130 km/h, soit environ 36 m/s'], ['Force de freinage', '6 000 N']],
    estimation: { q: 'Quelle distance de freinage trouve-t-on ?', aide: 'Le travail du freinage retire toute l’énergie cinétique.', conclusion: 'Ec = 0,5 × 1 200 × 36² ≈ 780 kJ, puis d = 780 000 J divisés par 6 000 N ≈ 130 m.', options: [
      F('environ 4 m', 'La vitesse n’a pas été élevée au carré.'),
      V('environ 130 m', 'L’énergie cinétique vaut environ 780 kJ.'),
      F('environ 260 m', 'Le facteur un demi de l’énergie cinétique a été oublié.'),
    ] },
    ver: 'Il faut environ 130 m de freinage, sans compter le temps de réaction : l’affirmation n’est pas plausible.',
    q2: 'Et si la route est mouillée, avec une force de freinage plus faible ?',
    options: [
      F('la distance devient plus courte', 'Une force plus faible retire moins d’énergie à chaque mètre.'),
      F('la distance reste la même', 'La distance est inversement proportionnelle à la force.'),
      V('la distance devient plus longue', 'Il faut plus de mètres pour retirer la même énergie.'),
    ] }),
  // [PUIS]
  P({ id: 'sti1f-val-cycliste', domaine: DOM, niveau: 2, titre: 'La puissance d’un cycliste', plausible: true,
    enonce: 'Un cycliste roule à vitesse constante à 25 km/h, soit environ 7 m/s, sur une route plate. Les frottements valent environ 20 N. Il affirme : « je fournis à peu près 140 W ».',
    schema: objet('cycliste', 'Cycliste sur route plate', ['environ 7 m/s', 'frottements : environ 20 N']),
    reperes: [['Vitesse', 'environ 7 m/s'], ['Frottements', 'environ 20 N']],
    estimation: { q: 'Quelle puissance moyenne compense les frottements ?', aide: 'La force de propulsion compense les frottements.', conclusion: 'Force 20 N, vitesse 7 m/s : puissance 20 × 7 = 140 W.', options: [
      V('environ 140 W', 'Force multipliée par vitesse : 20 × 7.'),
      F('environ 3 W', 'C’est la force divisée par la vitesse.'),
      F('environ 500 W', 'La vitesse a été prise en km/h.'),
    ] },
    ver: '140 W sont nécessaires, une valeur à la portée d’un cycliste amateur : l’affirmation est plausible.',
    q2: 'S’il roule plus vite, que devient la puissance nécessaire ?',
    options: [
      F('elle reste la même', 'La vitesse augmente, et les frottements aussi.'),
      F('elle diminue un peu', 'Chaque seconde, il faut vaincre les frottements sur plus de mètres.'),
      V('elle augmente vite', 'La vitesse et les frottements augmentent tous les deux.'),
    ] }),
  // [EM]
  P({ id: 'sti1f-val-manege', domaine: DOM, niveau: 2, titre: 'Un wagonnet à 150 km/h', plausible: false,
    enonce: 'Une affiche annonce : « notre wagonnet part arrêté à 30 m de haut et atteint 150 km/h en bas, sans aucun moteur ». On prend g = 9,81 N/kg.',
    schema: objet('manege', 'Montagnes russes', ['départ arrêté à 30 m', 'sans moteur']),
    reperes: [['Hauteur de départ', '30 m'], ['Vitesse annoncée', '150 km/h, soit environ 42 m/s']],
    estimation: { q: 'Quelle vitesse maximale peut-on atteindre en bas ?', aide: 'Sans frottements, toute l’énergie potentielle devient cinétique.', conclusion: 'm g h = 0,5 m v², donc v² ≈ 590 et v ≈ 24 m/s, soit environ 87 km/h.', options: [
      F('environ 17 m/s', 'Le facteur 2 a été oublié dans v².'),
      V('environ 24 m/s', 'Soit environ 87 km/h, et un peu moins avec les frottements.'),
      F('environ 590 m/s', 'C’est v² : il faut prendre la racine carrée.'),
    ] },
    ver: 'Même sans frottements, la vitesse ne dépasserait pas environ 87 km/h : l’annonce n’est pas plausible.',
    q2: 'Avec les frottements réels, comment est la vitesse en bas ?',
    options: [
      V('plus petite que sans frottements', 'Une partie de l’énergie mécanique est dissipée.'),
      F('plus grande que sans frottements', 'Les frottements ne fournissent pas d’énergie.'),
      F('la même que sans frottements', 'L’énergie mécanique ne se conserve plus.'),
    ] }),
];
