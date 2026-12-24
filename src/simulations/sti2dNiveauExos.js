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
      enonce: 'Un paysagiste choisit un casque pour utiliser un taille-haie. Il lit la fiche technique ci-dessous avant de l’acheter. Le casque est rouge et vendu avec un sac.',
      schema: sch('casque', 'Fiche technique du casque'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-il sur la fiche ?', aide: 'Il veut protéger ses oreilles.',
          o: [F('Le poids du casque, en grammes', 'Le poids joue sur le confort, pas sur le bruit.'), F('Le niveau du taille-haie, en dB(A)', 'La fiche du casque ne le donne pas.'), V('L’atténuation du casque, en dB', 'Elle dit de combien le bruit est réduit.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle n’atténue rien ?', aide: 'Cherchez ce qui n’est pas une atténuation.',
          o: [V('La norme EN 352-1', 'Elle certifie le casque, sans valeur d’atténuation.'), F('Le SNR en dB', 'C’est l’indice global d’atténuation.'), F('Les atténuations par fréquence', 'Elles décrivent la protection.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter l’indice global de la fiche ?', aide: 'Un nombre suivi de dB.',
          o: [F('SNR = 27 W·m⁻²', 'Des W·m⁻² mesurent une intensité.'), V('SNR = 27 dB', 'L’atténuation s’écrit en décibels.'), F('SNR = 27 Hz', 'Des hertz mesurent une fréquence.')] },
      ],
      retenir: ['L’atténuation d’un protecteur s’exprime en décibels.', 'Un niveau sonore se mesure avec un sonomètre.'],
    }) },
  { id: 'sti2niv-sapp-affiche', domaine: DOM, niveau: 1, titre: 'L’affichage d’une salle de concert',
    construire: () => ({
      enonce: 'Un technicien vérifie que la sonorisation respecte la réglementation. Il mesure au sonomètre, puis lit l’affichage à l’entrée de la salle, ci-dessous.',
      schema: sch('affiche', 'Affichage à l’entrée'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-il à comparer ?', aide: 'Une mesure et une limite.',
          o: [V('Un niveau sonore, en dB(A)', 'La limite affichée est un niveau sonore.'), F('Une intensité, en watts par m²', 'Le sonomètre affiche des décibels.'), F('Une durée, en minutes', 'La durée n’est que la condition de mesure.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle indication est un piège : elle ne sert pas pour une mesure en dB(A) ?', aide: 'L’affiche donne deux niveaux différents.',
          o: [F('La limite en dB(A)', 'C’est la limite à comparer.'), V('La limite en dB(C)', 'Elle concerne une autre pondération.'), F('La durée de 15 minutes', 'Elle dit comment faire la moyenne.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la limite à comparer ?', aide: 'La même pondération que la mesure.',
          o: [F('118 dB(C) au plus', 'C’est la limite d’une autre pondération.'), F('15 dB(A) au plus', '15 est une durée en minutes.'), V('102 dB(A) au plus', 'La limite en dB(A) de l’affichage.')] },
      ],
      retenir: ['dB(A) : la sensibilité de l’oreille est prise en compte.', 'La limite est une moyenne sur 15 minutes.'],
    }) },
];

export const STI2NIV_ANA = [
  { id: 'sti2niv-ana-tondeuse', domaine: DOM, titre: 'La tondeuse et la route',
    enonce: 'Dans un jardin, la circulation seule donne 60 dB. On ajoute une tondeuse qui, seule, donne 80 dB au même endroit.',
    q: 'Que devient à peu près le niveau mesuré ?', options: [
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
    enonce: 'Au poste d’un menuisier, une perceuse donne 87 dB(A). Un collègue en ajoute une deuxième, identique, à la même distance du poste.',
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
    enonce: 'Un batteur répète à environ 105 dB(A) et entend ensuite des sifflements. Il porte désormais des bouchons : le niveau à ses oreilles est réduit de 20 dB.',
    
    q: 'Que devient l’intensité sonore qui atteint ses oreilles ?', options: [
      V('Elle est divisée par 100', 'Chaque 10 dB divise par 10.'), F('Elle est divisée par 20', 'Les décibels ne sont pas une proportion simple.'), F('Elle diminue d’un cinquième', 'L’échelle des dB n’est pas linéaire.')],
    justification: { q: 'Pourquoi ?', options: [
      F('les décibels et les intensités diminuent dans le même rapport', 'L’échelle est logarithmique.'), V('chaque baisse de 10 dB divise l’intensité par 10', 'Deux fois 10 dB : un facteur 100.'), F('le bouchon ne supprime que les sons les plus aigus', 'Le niveau global est réduit.')] } },
];

export const STI2NIV_VAL = [
  P({ id: 'sti2niv-val-machines', domaine: DOM, niveau: 2, titre: 'Deux machines, 160 dB ?', plausible: false,
    enonce: 'Dans une usine, une machine seule donne 80 dB au poste de travail. Un apprenti écrit : « avec une deuxième machine identique, on aura 160 dB ».',
    reperes: [['Conversation', 'environ 60 dB'], ['Seuil de douleur', 'environ 120 dB']],
    estimation: { q: 'Quel niveau attendre avec les deux machines ?', aide: 'L’intensité double : le niveau augmente de 10 log 2.', conclusion: '80 + 3 = 83 dB.', options: [
      F('environ 160 dB', 'Les niveaux ne s’ajoutent pas.'),
      V('environ 83 dB', '10 log 2 vaut environ 3.'),
      F('environ 90 dB', 'Il faudrait dix machines.'),
    ] },
    ver: 'On ajoute les intensités, pas les niveaux : deux machines donnent environ 83 dB. 160 dB serait bien au-delà du seuil de douleur.',
    q2: 'Quelle erreur l’apprenti fait-il ?',
    options: [F('Il confond le décibel avec le watt', 'Il parle bien de niveaux sonores.'), V('Il a additionné les niveaux sonores', 'Ce sont les intensités qui s’ajoutent.'), F('Il oublie la distance de la seconde machine', 'Les deux sont identiques, au même poste.')] }),
  P({ id: 'sti2niv-val-negatif', domaine: DOM, niveau: 2, titre: 'Un niveau sonore négatif ?', plausible: true,
    enonce: 'Dans une chambre très silencieuse d’un laboratoire, un technicien relève un niveau de −3 dB. Son collègue affirme : « un niveau négatif, c’est impossible ».',
    reperes: [['Intensité de référence', '1,0 × 10⁻¹² W·m⁻²'], ['Intensité mesurée', '5,0 × 10⁻¹³ W·m⁻²']],
    estimation: { q: 'Comment l’intensité mesurée se compare-t-elle à I₀ ?', aide: 'Comparez 5,0 × 10⁻¹³ et 10 × 10⁻¹³.', conclusion: 'I est deux fois plus petite que I₀.', options: [
      F('elle est 5 fois plus grande', 'Attention aux puissances de 10.'),
      V('elle est 2 fois plus petite', '10⁻¹² = 10 × 10⁻¹³.'),
      F('elle est égale à I₀', 'Les deux valeurs sont différentes.'),
    ] },
    ver: 'Quand l’intensité est plus petite que la référence, le niveau est négatif. 0 dB n’est pas l’absence de son.',
    q2: 'Que vaut le niveau d’un son d’intensité I₀ ?',
    options: [
      F('−12 dB', 'Le logarithme de 1 vaut zéro.'),
      F('12 dB', 'Le logarithme de 1 vaut 0.'),
      V('0 dB', 'Les deux intensités sont alors égales.'),
    ] }),
  P({ id: 'sti2niv-val-atelier', domaine: DOM, niveau: 2, titre: 'Des bouchons suffisants ?', plausible: false,
    enonce: 'Dans un atelier de chaudronnerie, le niveau sonore est de 103 dB(A). Un ouvrier porte des bouchons de SNR 19 dB et affirme : « je suis maintenant sous 80 dB(A) ».',
    reperes: [['SNR', 'atténuation mesurée en laboratoire'], ['Exposition', 'le risque commence à 80 dB(A) sur 8 h']],
    estimation: { q: 'Quel niveau estime-t-on à l’oreille ?', aide: 'On retranche le SNR au niveau.', conclusion: '103 − 19 = 84 dB(A) : c’est au-dessus de 80 dB(A).', options: [
      F('environ 122 dB(A)', 'Un bouchon diminue le niveau.'),
      F('environ 74 dB(A)', 'Il faudrait un SNR de 29 dB.'),
      V('environ 84 dB(A)', '103 moins 19.'),
    ] },
    ver: 'Avec ces bouchons, l’oreille reçoit environ 84 dB(A), au-dessus de 80 dB(A). Il faut une protection plus forte, et cette estimation suppose déjà un bouchon bien posé.',
    q2: 'Quelle erreur l’ouvrier fait-il ?',
    options: [F('Il confond le bruit avec la vibration', 'Il parle bien d’un niveau sonore.'), F('Il additionne le SNR au niveau', 'Il annonce une baisse, pas une hausse.'), V('Il surestime ce que retire le bouchon', 'On reste au-dessus de 80 dB(A).')] }),
];
