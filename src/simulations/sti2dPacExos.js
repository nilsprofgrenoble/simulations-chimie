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
      enonce: 'Un fabricant de bus à hydrogène joint ce schéma à sa notice : « Le dihydrogène entre à gauche. À l’anode, il cède des électrons. La membrane laisse passer les ions H⁺. À la cathode, le dioxygène de l’air capte les électrons. » Le bus transporte 90 passagers.',
      schema: dessin('coupe', 'Une cellule en coupe', { lignes: ['repères A, B, C et D'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on retrouver sur le schéma ?', aide: 'Les noms des parties sont effacés.',
          o: [F('La puissance du moteur du bus, en kW', 'Elle n’est pas dans la notice.'), V('Le nom des parties A, B, C et D', 'On associe chaque repère à la notice.'), F('La masse de dihydrogène, en kg', 'Elle n’est pas demandée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Cherchez ce qui décrit le véhicule et non la pile.',
          o: [F('La place du dihydrogène, à gauche', 'Elle repère l’anode.'), F('Le rôle de la membrane', 'Il repère la partie centrale.'), V('Les 90 passagers du bus', 'Cela ne décrit aucune partie de la pile.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter l’oxydant de la pile ?', aide: 'L’oxydant capte des électrons.',
          o: [V('O₂, qui capte des électrons', 'Le dioxygène les capte à la cathode.'), F('H₂, qui cède des électrons', 'H₂ est le réducteur.'), F('H⁺, qui traverse la membrane', 'Il circule, sans être l’oxydant de départ.')] },
      ],
      retenir: ['Anode : oxydation, pôle −. Cathode : réduction, pôle +.', 'Les électrons passent par le fil, les ions par la membrane.'],
    }) },
  // [BILAN]
  { id: 'sti2pac-sapp-fiche', domaine: DOM, niveau: 1, titre: 'La plaque d’un groupe électrogène',
    construire: () => ({
      enonce: 'Sur un tournage, un groupe électrogène à dihydrogène remplace le groupe diesel. La plaque donne des valeurs dont les noms sont effacés. On veut calculer la charge Q fournie pendant toute l’autonomie.',
      schema: dessin('plaque', 'La plaque du groupe', { lignes: ['Groupe électrogène à H₂'], donnees: [['5,0 kW', '48 V'], ['104 A', '0,30 kg/h'], ['12 h', '']] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la dernière phrase.',
          o: [F('Une puissance, en kilowatts', 'La puissance est sur la plaque.'), F('Une masse de dihydrogène, en kilogrammes', 'La consommation est donnée.'), V('Une charge électrique, en coulombs', 'La charge se note Q et se mesure en coulombs.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle valeur de la plaque est un piège : elle n’aide pas à trouver Q ?', aide: 'Q vient d’un courant et d’une durée.',
          o: [V('La consommation en kg/h', 'Elle concerne le gaz, pas la charge.'), F('L’intensité en ampères', 'Elle entre dans la charge.'), F('La valeur de l’autonomie en heures', 'C’est la durée.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la durée pour la charge ?', aide: 'L’ampère-seconde donne des coulombs.',
          o: [F('Δt = 12 h, à garder sans conversion', 'Des ampères-heures ne sont pas des coulombs.'), V('Δt = 12 h, à convertir en secondes', 'Des coulombs demandent des secondes.'), F('Δt = 12 s, les secondes du schéma', 'La plaque indique des heures.')] },
      ],
      retenir: ['L’unité dit de quelle grandeur il s’agit.', 'Une charge vient d’une intensité et d’une durée en secondes.'],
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
    enonce: 'En montagne, la pile à combustible d’une antenne relais fonctionne pendant une coupure. Un technicien remplace la bouteille de dihydrogène presque vide par une pleine, sans arrêter la pile.',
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
    enonce: 'Un chariot à pile à combustible s’arrête, son réservoir de dihydrogène presque plein. Un sac bouchait l’entrée d’air : le mécanicien le retire.',
    schema: dessin('nue', 'La cellule, entrée d’air bouchée', { bouchee: true }),
    q: 'Que devient la pile ?', options: [
      F('Elle reste à l’arrêt', 'Ses réactifs sont de nouveau là.'), F('Elle doit être rechargée', 'Une pile à combustible ne se recharge pas.'), V('Elle redonne du courant', 'Le dioxygène arrive de nouveau.')],
    justification: { q: 'Pourquoi ?', options: [
      F('l’air frais refroidit la membrane', 'Ce n’est pas son rôle.'), V('le dioxygène revient capter les électrons', 'C’est l’oxydant de la pile.'), F('le dioxygène pousse le dihydrogène dans la pile', 'Le dioxygène réagit à l’autre électrode.')] } },
];

export const STI2PAC_VAL = [
  // [BILAN]
  P({ id: 'sti2pac-val-co2', domaine: DOM, niveau: 2, titre: 'La navette « sans CO₂ »', plausible: false,
    enonce: 'Une ville teste une navette fluviale à pile à combustible de 100 kW. Un panneau annonce : « En navigation, la pile rejette moins de CO₂ qu’un moteur diesel, mais elle en rejette encore un peu. »',
    schema: dessin('bateau', 'La navette fluviale'),
    reperes: [['Comburant', 'le dioxygène de l’air'], ['Dihydrogène', 'le plus souvent produit à partir de gaz naturel']],
    estimation: { q: 'Quels éléments chimiques entrent dans la pile ?', aide: 'Lisez les réactifs de l’équation.', conclusion: 'Il n’entre que de l’hydrogène et de l’oxygène.', options: [
      F('H, O et C', 'Aucun réactif ne contient de carbone.'),
      V('H et O', 'H vient du dihydrogène, O du dioxygène de l’air.'),
      F('H et C', 'Le dioxygène est aussi un réactif, et il n’y a pas de carbone.'),
    ] },
    ver: 'Sans élément carbone dans les réactifs, la pile ne peut pas former de CO₂. En navigation, elle ne rejette que de l’eau.',
    q2: 'Quelle erreur contient le panneau ?',
    options: [F('La navette consomme beaucoup trop de gaz', 'Le panneau ne parle pas de la quantité.'), V('La pile elle-même ne forme aucun CO₂', 'Ses réactifs ne contiennent pas de carbone.'), F('L’eau rejetée par la pile contient du carbone', 'L’eau n’a que H et O.')] }),
  // [BILAN]
  P({ id: 'sti2pac-val-double', domaine: DOM, niveau: 2, titre: 'Le facteur 2 du drone', plausible: false,
    enonce: 'Un drone de surveillance est alimenté par une pile à combustible. Pour un vol, un élève a trouvé n(e⁻) = 3,0 mol. Il écrit : « il y a un 2 dans la demi-équation, donc n(H₂) = 2 × n(e⁻) = 6,0 mol ».',
    schema: dessin('drone', 'Le drone et sa pile'),
    reperes: [['Anode', 'le dihydrogène y cède des électrons'], ['Une molécule de H₂', 'deux atomes d’hydrogène']],
    estimation: { q: 'Y a-t-il plus d’électrons ou plus de molécules H₂ ?', aide: 'Une molécule H₂ cède deux électrons.', conclusion: 'Il y a deux fois plus d’électrons que de molécules H₂.', options: [
      V('Plus d’électrons', 'Chaque molécule en cède deux.'),
      F('Plus de molécules H₂', 'Il faudrait que deux molécules cèdent ensemble un seul électron.'),
      F('Autant des deux', 'Chaque molécule cède deux électrons, pas un.'),
    ] },
    ver: 'Il trouve plus de molécules H₂ que d’électrons : c’est impossible, puisque chaque molécule en cède deux.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [F('Il confond les moles avec les grammes', 'Il travaille bien en moles.'), F('Il oublie le dioxygène de l’autre électrode', 'La question porte sur le dihydrogène.'), V('Il multiplie au lieu de diviser par 2', 'Chaque molécule cède deux électrons.')] }),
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
