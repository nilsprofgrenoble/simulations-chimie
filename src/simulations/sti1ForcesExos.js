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
      enonce: 'Un téléski tire un skieur, à vitesse constante, sur une piste inclinée. Le service technique veut la puissance moyenne fournie par la perche. La station est à 1 850 m d’altitude, le téléski a été repeint en 2023 et la perche mesure 2 m.',
      schema: objet('teleski', 'Skieur tiré par une perche', ['piste rectiligne inclinée', 'vitesse constante']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la deuxième phrase.',
          o: [F('Une force, en newtons', 'La force n’est qu’une étape.'), F('Une énergie, en joules', 'On demande une puissance moyenne.'), V('Une puissance, en watts', 'Elle est le travail fourni par seconde.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle ne sert pas au travail de la perche ?', aide: 'Le travail demande une force et un déplacement.',
          o: [V('La longueur de la perche, 2 m', 'Ce n’est pas la distance parcourue par le skieur.'), F('La distance parcourue par le skieur', 'Elle entre dans le travail de la traction.'), F('La durée de la montée', 'Elle donne la puissance à partir du travail.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la grandeur fournie par la perche à chaque instant ?', aide: 'Un symbole par grandeur.',
          o: [F('P : force de la perche, en W', 'P désigne ici la puissance.'), V('F : force de la perche, en N', 'La force se note F et s’exprime en newtons.'), F('W : force de la perche, en J', 'W désigne le travail, en joules.')] },
      ],
      retenir: ['Le travail de la traction, divisé par la durée, donne la puissance.', 'On choisit d’abord le système : le skieur.'],
    }) },
  // [BILAN] [PUIS]
  { id: 'sti1f-sapp-velo', domaine: DOM, niveau: 1, titre: 'Quel moteur pour un vélo électrique ?',
    construire: () => ({
      enonce: 'Un atelier veut la puissance moyenne nécessaire pour maintenir un vélo et son cycliste à 25 km/h sur une piste horizontale, malgré des frottements de 18 N. Le vélo est rouge, pèse 24 kg et sa batterie se recharge en 5 h.',
      schema: objet('velo', 'Essai sur piste horizontale', ['25 km/h, vitesse constante', 'frottements de l’air et du sol']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la première phrase.',
          o: [V('Une puissance, en watts', 'C’est l’énergie fournie chaque seconde.'), F('Une vitesse, en km/h', 'La vitesse est déjà donnée.'), F('Une force, en newtons', 'Les frottements sont déjà donnés.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle semble utile mais ne l’est pas ?', aide: 'Le mouvement est à vitesse constante, sur le plat.',
          o: [F('Les frottements, 18 N', 'La propulsion les compense.'), V('La masse de 24 kg du vélo', 'Sur le plat, le poids ne s’oppose pas au mouvement.'), F('La vitesse de 25 km/h', 'Elle entre dans la puissance.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment préparer la vitesse pour le calcul ?', aide: 'Des newtons et des watts vont avec des m/s.',
          o: [F('La garder en km/h', 'La puissance en watts demande des m/s.'), F('La multiplier par 3,6', 'La conversion se fait dans l’autre sens.'), V('La convertir en m·s⁻¹', 'Il faut diviser des km/h par 3,6.')] },
      ],
      retenir: ['Vitesse constante : la propulsion compense les frottements.', 'Puissance en watts : force en N, vitesse en m·s⁻¹.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI1F_ANA = [
  // [W]
  { id: 'sti1f-ana-valise', domaine: DOM, titre: 'Porter une valise en marchant',
    enonce: 'Un voyageur porte sa valise à vitesse constante sur un quai horizontal. Il recommence avec une valise deux fois plus lourde, sur le même trajet.',
    schema: objet('valise', 'Valise portée sur un quai', ['trajet horizontal', 'vitesse constante']),
    q: 'Que devient le travail du poids de la valise ?', options: [
      V('Il reste nul', 'Le déplacement est horizontal.'), F('Il double avec le poids', 'Le poids ne travaille pas ici.'), F('Il devient négatif', 'La valise ne monte pas.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la main compense le poids, quelle que soit sa masse', 'Ce n’est pas ce qui annule le travail.'), F('le voyageur avance toujours à la même vitesse', 'La vitesse ne décide pas de ce travail.'), V('le poids reste perpendiculaire au déplacement', 'Vertical d’un côté, horizontal de l’autre.')] } },
  // [BILAN]
  { id: 'sti1f-ana-ascenseur', domaine: DOM, titre: 'Un ascenseur qui monte régulièrement',
    enonce: 'Une cabine d’ascenseur monte à vitesse constante, tirée par un câble, sans frottements. On la fait monter deux fois plus vite, toujours à vitesse constante.',
    schema: objet('ascenseur', 'Cabine tirée par un câble', ['montée à vitesse constante']),
    q: 'Que devient la force exercée par le câble ?', options: [
      F('Elle double avec la vitesse', 'La vitesse reste constante.'), F('Elle devient inférieure au poids', 'La cabine ne ralentit pas.'), V('Elle reste égale au poids', 'Les forces se compensent encore.')],
    justification: { q: 'Pourquoi ?', options: [
      V('à vitesse constante, les deux forces se compensent', 'La grandeur de la vitesse ne compte pas.'), F('il faut plus de force pour maintenir plus de vitesse', 'La force change la vitesse, sans la maintenir.'), F('le poids de la cabine diminue quand elle monte vite', 'Le poids ne dépend pas de la vitesse.')] } },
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
    enonce: 'Une skateuse part arrêtée d’une rampe courbe et remonte de l’autre côté, sans frottements. Elle recommence en partant d’une hauteur deux fois plus grande.',
    schema: objet('rampe', 'Rampe symétrique', ['départ arrêté', 'frottements négligés']),
    q: 'Jusqu’où remonte-t-elle de l’autre côté, comparé au premier essai ?', options: [
      V('Deux fois plus haut', 'Elle retrouve sa hauteur de départ.'), F('À la même hauteur', 'Elle part avec plus d’énergie.'), F('Quatre fois plus haut', 'La hauteur suit celle du départ.')],
    justification: { q: 'Pourquoi ?', options: [
      V('sans frottements, l’énergie mécanique se conserve', 'Elle remonte à la hauteur de départ.'), F('la vitesse reste la même tout au long du parcours', 'Elle est maximale en bas.'), F('la rampe courbe freine plus quand on vient de haut', 'Les frottements sont négligés.')] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI1F_VAL = [
  // [EC] [W]
  P({ id: 'sti1f-val-autoroute', domaine: DOM, niveau: 2, titre: 'S’arrêter en 40 m sur autoroute', plausible: false,
    enonce: 'Un conducteur affirme : « à 130 km/h, mes freins m’arrêtent en 40 m ». Sa voiture a une masse de 1 200 kg et la force de freinage est d’environ 6 000 N.',
    schema: objet('voiture', 'Freinage sur autoroute', ['130 km/h, soit environ 36 m/s', 'force de freinage : 6 000 N']),
    reperes: [['Voiture courante', 'environ 1 à 2 tonnes'], ['À cette allure', '36 mètres à chaque seconde']],
    estimation: { q: 'Quelle distance de freinage trouve-t-on ?', aide: 'Le travail du freinage retire toute l’énergie cinétique.', conclusion: 'Ec = 0,5 × 1 200 × 36² ≈ 780 kJ, puis d = 780 000 J divisés par 6 000 N ≈ 130 m.', options: [
      F('environ 4 m', 'La vitesse n’a pas été élevée au carré.'),
      V('environ 130 m', 'L’énergie cinétique vaut environ 780 kJ.'),
      F('environ 260 m', 'Le facteur un demi de l’énergie cinétique a été oublié.'),
    ] },
    ver: 'Il faut environ 130 m de freinage, sans compter le temps de réaction : l’affirmation n’est pas plausible.',
    q2: 'Quelle erreur le conducteur fait-il ?',
    options: [F('Il suppose que la voiture est très lourde', 'La masse annoncée est ordinaire.'), V('Il croit s’arrêter bien trop court', 'Il faut environ trois fois plus de distance.'), F('Il prend une force de freinage trop petite', '6 000 N est la valeur donnée.')] }),
  // [PUIS]
  P({ id: 'sti1f-val-cycliste', domaine: DOM, niveau: 2, titre: 'La puissance d’un cycliste', plausible: true,
    enonce: 'Un cycliste roule à vitesse constante à 25 km/h, soit environ 7 m/s, sur une route plate. Les frottements valent environ 20 N. Il affirme : « je fournis à peu près 140 W ».',
    schema: objet('cycliste', 'Cycliste sur route plate', ['environ 7 m/s', 'frottements : environ 20 N']),
    reperes: [['Cycliste amateur', 'de 100 à 200 W'], ['Champion', 'plus de 300 W']],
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
    reperes: [['Toboggan de 30 m', 'immeuble d’une dizaine d’étages'], ['Chute sans frottement', 'l’énergie de position devient cinétique']],
    estimation: { q: 'Quelle vitesse maximale peut-on atteindre en bas ?', aide: 'Sans frottements, toute l’énergie potentielle devient cinétique.', conclusion: 'm g h = 0,5 m v², donc v² ≈ 590 et v ≈ 24 m/s, soit environ 87 km/h.', options: [
      F('environ 17 m/s', 'Le facteur 2 a été oublié dans v².'),
      V('environ 24 m/s', 'Soit environ 87 km/h, et un peu moins avec les frottements.'),
      F('environ 590 m/s', 'C’est v² : il faut prendre la racine carrée.'),
    ] },
    ver: 'Même sans frottements, la vitesse ne dépasserait pas environ 87 km/h : l’annonce n’est pas plausible.',
    q2: 'Quelle erreur l’affiche fait-elle ?',
    options: [F('Elle compte les frottements deux fois', 'Elle ne les compte pas du tout.'), F('Elle prend une masse trop petite au wagonnet', 'La masse ne change pas la vitesse ici.'), V('Elle annonce plus d’énergie que la chute', 'La hauteur ne fournit pas assez d’énergie.')] }),
];
