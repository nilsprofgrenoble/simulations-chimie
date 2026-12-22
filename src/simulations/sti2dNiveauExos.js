// Exercices de la simulation 475 « Niveau sonore : décibels, oreille et protection auditive » (Tle STI2D). Préfixe : sti2niv-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : des objets réels différents du concert ; les S'APP ne calculent jamais.
export const STI2NIV_DOM = 'Niveau sonore et audition (Tle STI2D)';
const DOM = STI2NIV_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const sch = (vue, titre, points) => ({ type: 'sti2Niv', vue, titre, points });

export const STI2NIV_SIT = [
  { id: 'sti2niv-sapp-casque', domaine: DOM, niveau: 1, titre: 'La fiche d’un casque antibruit',
    construire: () => ({
      enonce: 'Un paysagiste choisit un casque pour utiliser un taille-haie. Il lit la fiche technique avant de l’acheter. Le casque est rouge et vendu avec un sac.',
      schema: sch('casque', 'Fiche technique du casque'),
      etapes: [
        { id: 'snr', titre: 'La donnée utile', q: 'Quelle indication résume à elle seule l’atténuation du casque ?', aide: 'C’est un nombre unique, en décibels, sans précision « aigus » ou « graves ».',
          o: [F('La masse : 210 g', 'La masse renseigne sur le confort, pas sur la protection.'), V('Le SNR : 27 dB', 'Le SNR est l’indice global d’atténuation.'), F('La norme : EN 352-1', 'C’est la référence du texte que respecte le casque.')] },
        { id: 'unite', titre: 'L’unité', q: 'Dans quelle unité l’atténuation est-elle donnée ?', aide: 'C’est l’unité d’un niveau sonore.',
          o: [F('En watts par mètre carré', 'C’est l’unité de l’intensité acoustique.'), F('En hertz', 'C’est l’unité d’une fréquence.'), V('En décibels', 'Une atténuation est une différence de niveaux sonores, en dB.')] },
        { id: 'graves', titre: 'Les graves', q: 'Quels sons ce casque atténue-t-il le moins ?', aide: 'Comparez H, M et L.',
          o: [V('Les sons graves', 'L = 16 dB est la plus petite des trois valeurs.'), F('Les sons médiums', 'M = 24 dB dépasse L.'), F('Les sons aigus', 'H = 32 dB est la plus grande atténuation.')] },
        { id: 'appareil', titre: 'Avant de choisir', q: 'Avec quel appareil faut-il mesurer le bruit du taille-haie ?', aide: 'Il mesure un niveau sonore.',
          o: [F('Un oscilloscope seul', 'Il affiche une tension, pas un niveau sonore.'), V('Un sonomètre', 'Il mesure le niveau sonore, en dB.'), F('Un luxmètre', 'Il mesure un éclairement lumineux.')] },
      ],
      retenir: ['L’atténuation d’un protecteur s’exprime en décibels.', 'Le SNR est un indice global d’atténuation.', 'Un niveau sonore se mesure avec un sonomètre.'],
    }) },
  { id: 'sti2niv-sapp-affiche', domaine: DOM, niveau: 1, titre: 'L’affichage d’une salle de concert',
    construire: () => ({
      enonce: 'Un technicien doit vérifier que la sonorisation respecte la réglementation. Il mesure avec un sonomètre qui tient compte de la sensibilité de l’oreille, puis il lit l’affichage à l’entrée de la salle.',
      schema: sch('affiche', 'Affichage à l’entrée'),
      etapes: [
        { id: 'valeur', titre: 'La bonne valeur', q: 'À quelle valeur doit-il comparer sa mesure en dB(A) ?', aide: 'Deux valeurs sont affichées : regardez la lettre entre parenthèses.',
          o: [V('102 dB(A)', 'La mesure et la limite doivent être du même type.'), F('118 dB(C)', 'C’est une limite mesurée avec une autre pondération.'), F('450', 'C’est la capacité de la salle, en personnes.')] },
        { id: 'grandeur', titre: 'La grandeur', q: 'Quelle grandeur la valeur en dB(A) désigne-t-elle ?', aide: 'L’unité est le décibel.',
          o: [F('Une intensité acoustique', 'Elle s’exprime en W·m⁻².'), F('Une puissance électrique des enceintes', 'Elle s’exprime en watts.'), V('Un niveau sonore', 'Le décibel est l’unité du niveau sonore.')] },
        { id: 'duree', titre: 'La durée', q: 'Comment la mesure doit-elle être faite ?', aide: 'Relisez la ligne des limites.',
          o: [F('En notant la plus grande valeur affichée', 'La limite ne porte pas sur une valeur instantanée.'), V('En moyenne sur 15 minutes', 'La limite porte sur une durée de 15 minutes.'), F('À l’ouverture des portes seulement', 'La musique doit respecter la limite pendant tout le concert.')] },
        { id: 'sensibilite', titre: 'Le sens du A', q: 'Que signifie le (A) de dB(A) ?', aide: 'Relisez la description du sonomètre.',
          o: [F('La mesure est une atténuation due à un bouchon', 'Une atténuation est une différence de niveaux.'), F('La mesure est arrondie au décibel le plus proche', 'Le A n’est pas un arrondi.'), V('La mesure tient compte de la sensibilité de l’ouïe', 'Les fréquences mal entendues comptent moins.')] },
      ],
      retenir: ['Le niveau sonore s’exprime en décibels.', 'dB(A) : la sensibilité de l’oreille est prise en compte.', 'Concert : 102 dB(A) au plus, en moyenne sur 15 minutes.'],
    }) },
];

export const STI2NIV_ANA = [
  { id: 'sti2niv-ana-tondeuse', domaine: DOM, titre: 'La tondeuse et la route',
    enonce: 'Dans un jardin, la circulation seule donne un niveau sonore de 60 dB. Une tondeuse seule, au même endroit, donne 80 dB.',
    q: 'Les deux fonctionnent en même temps. Quel niveau mesure-t-on à peu près ?', options: [
      F('140 dB, la somme des deux niveaux', 'Les niveaux ne s’ajoutent pas.'),
      F('70 dB, la moyenne des deux niveaux', 'Ajouter un bruit ne peut pas faire baisser le niveau sous 80 dB.'),
      V('80 dB, comme la tondeuse seule', 'La circulation apporte 100 fois moins d’intensité.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la tondeuse a une intensité 100 fois plus grande', '20 dB d’écart : deux fois 10 dB, donc 10 × 10.'),
      F('l’oreille n’entend jamais deux sons en même temps', 'On entend bien plusieurs sons.'),
      F('les sons graves de la route sont tous inaudibles', 'La circulation s’entend bien quand la tondeuse s’arrête.'),
    ] } },
  { id: 'sti2niv-ana-perceuses', domaine: DOM, titre: 'Deux perceuses dans un atelier',
    enonce: 'Au poste d’un menuisier, une perceuse donne 87 dB(A). Un collègue en démarre une deuxième, identique, à la même distance du poste.',
    q: 'Que devient le niveau sonore au poste ?', options: [
      F('Il passe à 174 dB(A)', 'Ce sont les intensités qui s’ajoutent, pas les niveaux.'),
      V('Il passe à environ 90 dB(A)', 'Deux sources identiques : + 3 dB.'),
      F('Il passe à environ 97 dB(A)', '+ 10 dB correspondrait à dix perceuses.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le niveau double quand la puissance du bruit double', 'Le niveau suit un logarithme.'),
      F('le niveau augmente de 10 dB à chaque nouvelle source', '10 dB correspondent à une intensité multipliée par 10.'),
      V('l’intensité acoustique double, ce qui ajoute 3 dB', '10 log 2 vaut environ 3.'),
    ] } },
  { id: 'sti2niv-ana-repulsif', domaine: DOM, titre: 'Le répulsif à ultrasons',
    enonce: 'Un appareil pour éloigner les rongeurs d’un grenier émet un son de fréquence 30 000 Hz avec un niveau de 90 dB.',
    q: 'Un adulte entre dans le grenier. Que perçoit-il ?', options: [
      F('Un son très fort, car 90 dB est un niveau élevé', 'Le niveau ne suffit pas : la fréquence doit être audible.'),
      F('Une douleur, car la fréquence est très grande', 'La douleur dépend du niveau, vers 120 dB.'),
      V('Aucun son', 'La fréquence dépasse la limite de l’audition humaine.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’oreille humaine n’entend pas au-delà d’environ 20 000 Hz', 'Au-delà : ultrasons.'),
      F('un son de 90 dB est sous le seuil d’audibilité', 'À une fréquence audible, 90 dB s’entend très bien.'),
      F('un son ne se propage pas dans l’air au-delà de 20 000 Hz', 'Il se propage : certains animaux l’entendent.'),
    ] } },
  { id: 'sti2niv-ana-batteur', domaine: DOM, titre: 'Les sifflements d’un batteur',
    enonce: 'Après chaque répétition, un batteur entend des sifflements pendant quelques heures. Il répète à environ 105 dB(A), sans protection, et n’a jamais ressenti de douleur.',
    q: 'Que peut-on lui dire ?', options: [
      F('Sans douleur, il n’y a aucun risque', 'Le risque commence bien avant le seuil de douleur.'),
      V('Ses oreilles sont en danger : il doit se protéger', '105 dB(A) dépasse largement les 80 dB(A).'),
      F('Il ne risque rien, car les sifflements disparaissent', 'Une perte d’audition peut s’installer et elle est définitive.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les oreilles s’habituent au bruit et se renforcent', 'Les cellules abîmées ne se réparent pas.'),
      F('le seuil de douleur est d’environ 80 dB(A)', 'Il est d’environ 120 dB(A).'),
      V('le risque existe dès 80 dB(A) avec la durée', 'La douleur, vers 120 dB(A), arrive bien après.'),
    ] } },
];

export const STI2NIV_VAL = [
  P({ id: 'sti2niv-val-machines', domaine: DOM, niveau: 2, titre: 'Deux machines, 160 dB ?', plausible: false,
    enonce: 'Dans une usine, une machine seule donne 80 dB au poste de travail. Un apprenti écrit : « avec une deuxième machine identique, on aura 160 dB ».',
    reperes: [['Une machine', '80 dB'], ['Seuil de douleur', 'environ 120 dB']],
    estimation: { q: 'Quel niveau attendre avec les deux machines ?', aide: 'L’intensité double : le niveau augmente de 10 log 2.', conclusion: '80 + 3 = 83 dB.', options: [
      F('environ 160 dB', 'Les niveaux ne s’ajoutent pas.'),
      V('environ 83 dB', '10 log 2 vaut environ 3.'),
      F('environ 90 dB', 'Il faudrait dix machines.'),
    ] },
    ver: 'On ajoute les intensités, pas les niveaux : deux machines donnent environ 83 dB. 160 dB serait bien au-delà du seuil de douleur.',
    q2: 'Combien de machines identiques faudrait-il pour atteindre 90 dB ?',
    options: [
      V('10 machines', '+ 10 dB : intensité multipliée par 10.'),
      F('2 machines identiques', 'Elles donnent 83 dB.'),
      F('4 machines identiques', 'Elles donnent 86 dB.'),
    ] }),
  P({ id: 'sti2niv-val-negatif', domaine: DOM, niveau: 2, titre: 'Un niveau sonore négatif ?', plausible: true,
    enonce: 'Dans une chambre très silencieuse d’un laboratoire, un technicien relève un niveau de −3 dB. Son collègue affirme : « un niveau négatif, c’est impossible ».',
    reperes: [['Intensité de référence', 'I₀ = 1,0 × 10⁻¹² W·m⁻²'], ['Intensité mesurée', 'I = 5,0 × 10⁻¹³ W·m⁻²']],
    estimation: { q: 'Comment l’intensité mesurée se compare-t-elle à I₀ ?', aide: 'Comparez 5,0 × 10⁻¹³ et 10 × 10⁻¹³.', conclusion: 'I est deux fois plus petite que I₀.', options: [
      F('elle est 5 fois plus grande', 'Attention aux puissances de 10.'),
      V('elle est 2 fois plus petite', '10⁻¹² = 10 × 10⁻¹³.'),
      F('elle est égale à I₀', 'Les deux valeurs sont différentes.'),
    ] },
    ver: 'Quand I est plus petite que I₀, log(I / I₀) est négatif. 0 dB n’est pas l’absence de son, c’est le niveau d’intensité I₀.',
    q2: 'Que vaut le niveau d’un son d’intensité I₀ ?',
    options: [
      F('−12 dB', 'On calcule le logarithme de I / I₀, qui vaut 1.'),
      F('12 dB', 'Le logarithme de 1 vaut 0.'),
      V('0 dB', 'log 1 = 0.'),
    ] }),
  P({ id: 'sti2niv-val-atelier', domaine: DOM, niveau: 2, titre: 'Des bouchons suffisants ?', plausible: false,
    enonce: 'Dans un atelier de chaudronnerie, le niveau sonore est de 103 dB(A). Un ouvrier porte des bouchons de SNR 19 dB et affirme : « je suis maintenant sous 80 dB(A) ».',
    reperes: [['Niveau dans l’atelier', '103 dB(A)'], ['SNR des bouchons', '19 dB'], ['Début du risque', '80 dB(A) sur 8 h']],
    estimation: { q: 'Quel niveau estime-t-on à l’oreille ?', aide: 'On retranche le SNR au niveau.', conclusion: '103 − 19 = 84 dB(A) : c’est au-dessus de 80 dB(A).', options: [
      F('environ 122 dB(A)', 'Un bouchon diminue le niveau.'),
      F('environ 74 dB(A)', 'Il faudrait un SNR de 29 dB.'),
      V('environ 84 dB(A)', '103 moins 19.'),
    ] },
    ver: 'Avec ces bouchons, l’oreille reçoit environ 84 dB(A), au-dessus de 80 dB(A). Il faut une protection plus forte, et cette estimation suppose déjà un bouchon bien posé.',
    q2: 'Quel SNR conviendrait ?',
    options: [
      V('29 dB', '103 − 29 = 74 dB(A).'),
      F('10 dB', 'On resterait à 93 dB(A).'),
      F('19 dB, en les enfonçant mal', 'Mal posé, un bouchon protège moins.'),
    ] }),
];
