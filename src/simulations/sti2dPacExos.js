// Exercices de la simulation 478 « Pile à combustible : du dihydrogène à l'électricité » (terminale STI2D). Préfixe : sti2pac-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, ni le vélo du parcours ni la voiture des sujets de 2026 ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 3, « Oxydo-réduction : piles, accumulateurs et piles à combustible » ; jamais affichées à l'élève) :
//   [OXRED] identifier l'oxydant et le réducteur mis en jeu d'après la polarité ou les couples   [BILAN] bilan de matière dans une pile à combustible
export const STI2PAC_DOM = 'Pile à combustible (Tle STI2D)';
const DOM = STI2PAC_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Pac', vue, titre, ...plus });

export const STI2PAC_SIT = [
  // [OXRED]
  { id: 'sti2pac-sapp-coupe', domaine: DOM, niveau: 1, titre: 'La coupe d’une cellule à légender',
    construire: () => ({
      enonce: 'Un fabricant de bus à hydrogène joint ce schéma à sa notice. « Le dihydrogène entre à gauche. À l’anode, il cède des électrons. La membrane laisse passer les ions H⁺, mais pas les électrons. À la cathode, le dioxygène de l’air capte les électrons. » Les noms des parties A, B, C et D ont été effacés.',
      schema: dessin('coupe', 'Une cellule en coupe', { lignes: ['repères A, B, C et D'] }),
      etapes: [
        { id: 'anode', titre: 'L’anode', q: 'Quel repère désigne l’anode ?', aide: 'La notice dit de quel côté entre le dihydrogène.',
          o: [F('Le repère B', 'C’est la partie centrale, entre les deux électrodes.'), V('Le repère A', 'C’est l’électrode du côté où entre le dihydrogène.'), F('Le repère C', 'Cette électrode est du côté de l’air : c’est la cathode.')] },
        { id: 'membrane', titre: 'La membrane', q: 'Qu’est-ce qui traverse la partie B ?', aide: 'B est la membrane.',
          o: [F('Des électrons', 'La notice dit que la membrane ne les laisse pas passer.'), F('Du dioxygène', 'Il reste du côté de la cathode.'), V('Des ions H⁺', 'Ils vont de l’anode à la cathode.')] },
        { id: 'fil', titre: 'Le fil D', q: 'Dans quel sens les électrons parcourent-ils le fil D ?', aide: 'Ils partent de l’électrode où ils sont cédés.',
          o: [V('De A vers C', 'De l’anode, pôle −, vers la cathode, pôle +.'), F('De C vers A', 'C’est le sens du courant I.'), F('Dans les deux sens', 'Les pôles de la pile ne changent pas : le sens non plus.')] },
        { id: 'oxydant', titre: 'L’oxydant', q: 'Quelle espèce est l’oxydant ?', aide: 'Un oxydant capte des électrons.',
          o: [F('Le dihydrogène', 'Il cède des électrons : c’est le réducteur.'), V('Le dioxygène', 'Il capte des électrons à la cathode.'), F('L’ion H⁺', 'Il se forme à l’anode, puis traverse la membrane.')] },
      ],
      retenir: ['Anode : oxydation, pôle −. Cathode : réduction, pôle +.', 'Les ions H⁺ passent par la membrane, les électrons par le fil.', 'Le courant I va en sens inverse des électrons.'],
    }) },
  // [BILAN]
  { id: 'sti2pac-sapp-fiche', domaine: DOM, niveau: 1, titre: 'La plaque d’un groupe électrogène',
    construire: () => ({
      enonce: 'Sur un tournage de film, un groupe électrogène silencieux à dihydrogène remplace le groupe diesel. Sa plaque donne cinq valeurs : la puissance électrique, la tension de sortie, l’intensité du courant, la consommation de dihydrogène et l’autonomie. Les noms des grandeurs sont effacés : il ne reste que les valeurs et leurs unités.',
      schema: dessin('plaque', 'La plaque du groupe', { lignes: ['Groupe électrogène à H₂'], donnees: [['5,0 kW', '48 V'], ['104 A', '0,30 kg/h'], ['12 h', '']] }),
      etapes: [
        { id: 'intensite', titre: 'L’intensité', q: 'Quelle valeur est l’intensité I du courant ?', aide: 'Pensez à l’unité de l’intensité.',
          o: [F('48 V', 'Le volt est l’unité de la tension.'), F('5,0 kW', 'Le kilowatt est une unité de puissance.'), V('104 A', 'L’ampère est l’unité de l’intensité.')] },
        { id: 'conso', titre: 'La consommation', q: 'Que signifie « 0,30 kg/h » ?', aide: 'Lisez l’unité à voix haute.',
          o: [V('La masse de dihydrogène consommée en une heure', 'Des kilogrammes par heure : une masse pour chaque heure.'), F('La masse totale de dihydrogène contenue dans le réservoir', 'Elle s’exprimerait en kg, pas en kg/h.'), F('La durée nécessaire pour consommer un kilogramme', 'Elle s’exprimerait en heures par kilogramme.')] },
        { id: 'duree', titre: 'La durée', q: 'On veut calculer la charge Q fournie pendant toute l’autonomie. Quelle durée faut-il repérer ?', aide: 'La relation Q = I × Δt utilise une durée.',
          o: [F('0,30 kg/h', 'C’est une masse par heure, pas une durée.'), V('12 h', 'C’est l’autonomie ; il faudra la convertir en secondes.'), F('48 V', 'C’est la tension de sortie.')] },
        { id: 'rejet', titre: 'Les rejets', q: 'La pile de ce groupe consomme du dihydrogène et du dioxygène. Que rejette-t-elle ?', aide: 'Aucun des deux réactifs ne contient de carbone.',
          o: [V('De l’eau', 'C’est le seul produit de la réaction.'), F('Du CO₂', 'Le groupe diesel en rejette, pas la pile à combustible.'), F('Du dihydrogène', 'Il est consommé par la réaction.')] },
      ],
      retenir: ['L’unité dit de quelle grandeur il s’agit : A, V, kW, kg/h, h.', 'Dans Q = I × Δt, la durée se met en secondes.', 'Une pile à combustible à dihydrogène rejette de l’eau.'],
    }) },
];

export const STI2PAC_ANA = [
  // [BILAN]
  { id: 'sti2pac-ana-chariot', domaine: DOM, titre: 'Le chariot de l’entrepôt',
    enonce: 'Dans un entrepôt, un chariot élévateur fonctionne avec une pile à combustible. Le matin, la pile débite un courant d’intensité I. L’après-midi, les charges sont plus lourdes : pendant la même durée, l’intensité est deux fois plus grande.',
    schema: dessin('chariot', 'Le chariot et sa pile'),
    q: 'Comment évolue la quantité de dihydrogène consommée ?', options: [
      V('Elle est deux fois plus grande', 'Deux fois plus d’électrons circulent pendant la même durée.'),
      F('Elle est quatre fois plus grande', 'On ne multiplie par 2 qu’une fois : n(H₂) est proportionnelle à I.'),
      F('Elle ne change pas, car la durée est la même', 'La charge dépend de la durée, mais aussi de l’intensité.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('chaque molécule H₂ cède deux fois plus d’électrons', 'Une molécule H₂ cède toujours deux électrons.'),
      V('la charge Q = I × Δt est deux fois plus grande', 'n(e⁻), puis n(H₂), sont proportionnelles à Q.'),
      F('le dihydrogène traverse la membrane plus vite', 'Ce sont les ions H⁺ qui traversent la membrane.'),
    ] } },
  // [BILAN]
  { id: 'sti2pac-ana-relais', domaine: DOM, titre: 'Le relais de téléphonie de secours',
    enonce: 'En montagne, une antenne relais possède une pile à combustible de secours. Pendant une longue coupure de courant, un technicien constate que la pression de dihydrogène baisse dans les bouteilles. Il raccorde une bouteille pleine sans arrêter la pile.',
    schema: dessin('relais', 'L’antenne et sa pile de secours'),
    q: 'Que se passe-t-il ensuite ?', options: [
      F('La pile s’arrête : une fois commencée, la réaction ne peut pas être alimentée', 'Les réactifs arrivent de l’extérieur, en continu.'),
      F('La pile doit d’abord être rechargée sur le secteur', 'Elle ne stocke pas d’énergie : elle convertit celle du dihydrogène.'),
      V('La pile continue de fonctionner tant qu’elle reçoit du dihydrogène et de l’air', 'C’est la différence avec une pile ordinaire.'),
    ],
    justification: { q: 'Quelle est la différence avec une pile ordinaire ?', options: [
      V('ses réactifs arrivent en continu', 'Dans une pile ordinaire, ils sont enfermés dès la fabrication.'),
      F('elle fonctionne sans réaction chimique', 'Le dihydrogène est oxydé et le dioxygène réduit.'),
      F('elle garde les électrons en réserve', 'Aucune pile ne stocke des électrons.'),
    ] } },
  // [OXRED]
  { id: 'sti2pac-ana-membrane', domaine: DOM, titre: 'Une membrane percée',
    enonce: 'Au contrôle d’une pile à combustible, un technicien trouve une membrane percée. Du dihydrogène passe directement du côté de l’air. La cellule chauffe beaucoup et sa tension est très faible.',
    schema: dessin('nue', 'La cellule défectueuse', { percee: true }),
    q: 'Que fait le dihydrogène qui passe par le trou ?', options: [
      F('Il cède ses électrons au fil, comme les autres molécules', 'Il n’est plus à l’anode : ses électrons ne passent pas par le fil.'),
      V('Il réagit au contact du dioxygène, sans fournir de courant', 'Le transfert d’électrons est direct, comme dans une combustion.'),
      F('Il se transforme en ions H⁺ dans la membrane, puis disparaît', 'Un élément chimique ne disparaît pas.'),
    ],
    justification: { q: 'Où va l’énergie de ce dihydrogène ?', options: [
      F('elle est convertie en énergie électrique', 'Il faudrait que les électrons passent par le fil.'),
      F('elle reste stockée dans l’eau formée', 'La réaction libère de l’énergie.'),
      V('elle est libérée en énergie thermique', 'C’est pourquoi la cellule chauffe.'),
    ] } },
  // [OXRED] [BILAN]
  { id: 'sti2pac-ana-air', domaine: DOM, titre: 'Une grille d’aération bouchée',
    enonce: 'Dans un atelier, un chariot à pile à combustible s’arrête. Son réservoir de dihydrogène est presque plein. Le mécanicien découvre un sac en plastique collé sur la grille d’entrée d’air.',
    schema: dessin('nue', 'La cellule, entrée d’air bouchée', { bouchee: true }),
    q: 'Pourquoi le courant s’est-il arrêté ?', options: [
      V('Sans dioxygène, plus aucune espèce ne capte les électrons', 'La réduction s’arrête à la cathode, donc l’oxydation s’arrête aussi à l’anode.'),
      F('Sans air, le dihydrogène ne peut plus brûler dans la pile', 'Il ne brûle jamais dans la pile : il n’y a pas de flamme.'),
      F('Sans air, la membrane laisse passer les électrons', 'La membrane ne laisse passer que les ions H⁺.'),
    ],
    justification: { q: 'Quel est le rôle du dioxygène ?', options: [
      F('c’est le réducteur', 'Le réducteur est H₂, qui cède des électrons.'),
      V('c’est l’oxydant', 'Il est écrit en premier dans le couple O₂/H₂O.'),
      F('c’est un produit', 'Le produit est l’eau. Le dioxygène est consommé.'),
    ] } },
];

export const STI2PAC_VAL = [
  // [BILAN]
  P({ id: 'sti2pac-val-co2', domaine: DOM, niveau: 2, titre: 'La navette « sans CO₂ »', plausible: false,
    enonce: 'Une ville teste une navette fluviale à pile à combustible. Sur un panneau, on lit : « En navigation, la pile rejette moins de CO₂ qu’un moteur diesel, mais elle en rejette encore un peu. »',
    schema: dessin('bateau', 'La navette fluviale'),
    reperes: [['Équation de la réaction', '2 H₂ + O₂ → 2 H₂O'], ['Fabrication du dihydrogène', 'surtout à partir de gaz naturel (CH₄)']],
    estimation: { q: 'Quels éléments chimiques entrent dans la pile ?', aide: 'Lisez les réactifs de l’équation.', conclusion: 'Il n’entre que de l’hydrogène et de l’oxygène.', options: [
      F('H, O et C', 'Aucun réactif ne contient de carbone.'),
      V('H et O', 'H vient du dihydrogène, O du dioxygène de l’air.'),
      F('H et C', 'Le dioxygène est aussi un réactif, et il n’y a pas de carbone.'),
    ] },
    ver: 'Sans élément carbone dans les réactifs, la pile ne peut pas former de CO₂. En navigation, elle ne rejette que de l’eau.',
    q2: 'Peut-on alors dire que la navette n’est responsable d’aucun rejet de CO₂ ?',
    options: [
      F('oui, car la pile ne rejette que de l’eau', 'C’est vrai pour la pile, mais il faut aussi compter la fabrication du dihydrogène.'),
      F('non, car l’eau rejetée contient du CO₂', 'L’eau formée n’en contient pas.'),
      V('non, si le dihydrogène vient du gaz naturel', 'Cette fabrication rejette du CO₂, loin du bateau.'),
    ] }),
  // [BILAN]
  P({ id: 'sti2pac-val-double', domaine: DOM, niveau: 2, titre: 'Le facteur 2 du drone', plausible: false,
    enonce: 'Un drone de surveillance est alimenté par une pile à combustible. Pour un vol, un élève a trouvé n(e⁻) = 3,0 mol. Il écrit : « il y a un 2 dans la demi-équation, donc n(H₂) = 2 × n(e⁻) = 6,0 mol ».',
    schema: dessin('drone', 'Le drone et sa pile'),
    reperes: [['À l’anode', 'H₂ → 2 H⁺ + 2 e⁻'], ['Son résultat', 'n(H₂) = 6,0 mol']],
    estimation: { q: 'Y a-t-il plus d’électrons ou plus de molécules H₂ ?', aide: 'Une molécule H₂ cède deux électrons.', conclusion: 'Il y a deux fois plus d’électrons que de molécules H₂.', options: [
      V('Plus d’électrons', 'Chaque molécule en cède deux.'),
      F('Plus de molécules H₂', 'Il faudrait que deux molécules cèdent ensemble un seul électron.'),
      F('Autant des deux', 'Chaque molécule cède deux électrons, pas un.'),
    ] },
    ver: 'Il trouve plus de molécules H₂ que d’électrons : c’est impossible, puisque chaque molécule en cède deux.',
    q2: 'Quelle est la bonne valeur ?',
    options: [
      F('n(H₂) = 3,0 mol', 'Ce serait le cas si une molécule cédait un seul électron.'),
      V('n(H₂) = 1,5 mol', 'La moitié de la quantité d’électrons.'),
      F('n(H₂) = 12 mol', 'On divise par 2, on ne multiplie pas.'),
    ] }),
  // [BILAN]
  P({ id: 'sti2pac-val-eau', domaine: DOM, niveau: 2, titre: 'Plus d’eau que de dihydrogène', plausible: true,
    enonce: 'Un randonneur recharge son téléphone avec un petit chargeur à dihydrogène. Pendant la recharge, la pile consomme 1,0 g de dihydrogène. Il récupère l’eau formée et annonce : « j’en ai recueilli 9 g, bien plus que la masse de dihydrogène ! »',
    schema: dessin('camping', 'Le chargeur du randonneur'),
    reperes: [['Équation de la réaction', '2 H₂ + O₂ → 2 H₂O'], ['Pour 1,0 g de H₂', '8,0 g de O₂ consommés']],
    estimation: { q: 'D’où vient la masse d’eau en plus ?', aide: 'Cherchez tous les réactifs dans l’équation.', conclusion: 'La masse d’eau est la somme des masses de dihydrogène et de dioxygène consommées.', options: [
      F('De l’humidité de l’air', 'La réaction forme elle-même toute cette eau.'),
      F('Des électrons du circuit', 'Leur masse est négligeable, et ils ne s’ajoutent pas à l’eau.'),
      V('Du dioxygène de l’air', 'Il est consommé avec le dihydrogène.'),
    ] },
    ver: 'La masse se conserve : 1,0 g de H₂ et 8,0 g de O₂ donnent 9,0 g d’eau.',
    q2: 'Pourquoi le dioxygène représente-t-il presque toute la masse de l’eau ?',
    options: [
      V('l’atome O est bien plus lourd que l’atome H', 'M(O) = 16 g/mol, contre 1,0 g/mol pour H.'),
      F('il y a plus d’atomes O que d’atomes H dans l’eau', 'Dans H₂O, il y a deux H pour un O.'),
      F('le dioxygène de l’air est en excès dans la pile', 'Seul le dioxygène qui réagit se retrouve dans l’eau.'),
    ] }),
];
