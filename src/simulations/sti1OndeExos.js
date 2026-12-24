// Exercices de première STI2D, chapitre « Notion d'onde ». Préfixe : sti1onde-.
// Ils accompagnent la simulation 491 sans en reprendre les objets ; les S'APP ne calculent jamais.
// Capacités (BO, 1re STI2D ; jamais affichées à l'élève) : ondes mécaniques et milieux ; onde électromagnétique sans milieu ; transfert d'énergie
// sans matière ; longitudinale ou transversale ; guide d'onde ; période, longueur d'onde, célérité, λ = c/f ; transport de l'information ;
// transmission, absorption et réflexion.
export const STI1ONDE_DOM = 'Notion d’onde (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1ONDE_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Onde', vue, titre, ...plus });

export const STI1ONDE_SIT = [
  { id: 'sti1onde-sapp-recul', domaine: STI1ONDE_DOM, niveau: 1, titre: 'La notice d’une aide au stationnement',
    construire: () => ({
      enonce: 'La notice d’une aide au stationnement indique : « Le capteur émet des ultrasons de 40 kHz et reçoit leur écho. Célérité dans l’air : 340 m/s. Portée : 2,5 m. Boîtier noir de 80 g. » On veut la longueur d’onde de ces ultrasons.',
      schema: dessin('ultrason', 'Le capteur et un mur'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Une longueur d’onde est une longueur.',
          o: [F('Une fréquence, en hertz', 'Elle est donnée.'), F('Une portée, en mètres', 'La portée est donnée, pas la longueur d’onde.'), V('Une longueur d’onde, en mètres', 'Distance d’un motif à l’autre.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'λ dépend de la célérité et de la fréquence.',
          o: [V('340 m/s et 40 kHz', 'Célérité et fréquence.'), F('340 m/s et 2,5 m', 'La portée n’est pas une fréquence.'), F('40 kHz et 80 g', 'La masse ne joue aucun rôle.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la fréquence en hertz ?', aide: '1 kHz vaut 1000 Hz.',
          o: [F('f = 40 Hz', 'Il manque le facteur mille.'), V('f = 40 000 Hz', '40 fois 1000.'), F('f = 40 000 m', 'Une fréquence s’exprime en hertz.')] },
      ],
      retenir: ['La longueur d’onde vient de la célérité et de la fréquence.', 'Les kilohertz se convertissent en hertz.'],
    }) },
  { id: 'sti1onde-sapp-fibre', domaine: STI1ONDE_DOM, niveau: 1, titre: 'Le boîtier internet',
    construire: () => ({
      enonce: 'Le guide d’un boîtier indique : « Les données arrivent par une fibre optique, en impulsions de lumière : une impulsion pour 1, aucune pour 0. La fibre mesure 2 km. Débit : 1 Gbit/s. Boîtier à quatre voyants. » On veut comprendre comment les données sont transportées.',
      schema: dessin('guide', 'Une lumière guidée'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on à identifier ?', aide: 'La question porte sur le transport.',
          o: [V('L’onde porteuse et le code', 'Ce qui transporte et comment.'), F('La longueur du câble, en km', 'Elle est donnée.'), F('Le nombre de voyants', 'Il ne concerne pas le transport.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle information faut-il garder ?', aide: 'Elle dit ce qui voyage et comment.',
          o: [F('La longueur de 2 km', 'Elle ne dit pas comment les données voyagent.'), V('Des impulsions de lumière pour 1', 'L’onde est la lumière, le code est 1 ou rien.'), F('Les quatre voyants', 'Ils informent l’utilisateur, pas la fibre.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment est codé un 0 ?', aide: 'Regardez la règle de codage.',
          o: [F('Par une impulsion de plus', 'Cela coderait un 1.'), F('Par une impulsion rouge', 'La couleur n’est pas utilisée.'), V('Par une absence d’impulsion', 'Rien n’est envoyé à cet instant.')] },
      ],
      retenir: ['La fibre guide la lumière.', 'Le code associe une impulsion au 1.'],
    }) },
];

export const STI1ONDE_ANA = [
  { id: 'sti1onde-ana-bouchon', domaine: STI1ONDE_DOM, titre: 'Un bouchon sur l’eau',
    enonce: 'Une goutte tombe dans un bassin. Des ronds s’éloignent et passent sous un bouchon qui flotte.',
    schema: dessin('corde', 'Une perturbation qui avance', { repere: 'bouchon' }),
    q: 'Que fait le bouchon au passage de l’onde ?', options: [
      F('Il est emporté peu à peu au bord du bassin', 'L’onde ne transporte pas de matière.'),
      V('Il monte et descend, presque sur place', 'La matière oscille autour de sa place.'),
      F('Il reste parfaitement immobile', 'L’eau bouge quand l’onde passe.'),
    ],
    justification: { q: 'Qu’est-ce que l’onde a transporté ?', options: [
      V('de l’énergie, sans transport d’eau', 'C’est le propre d’une onde.'),
      F('de l’eau qui vient du centre du grand bassin', 'L’eau reste en place.'),
      F('de l’air pris au-dessus de l’eau', 'Ce n’est pas une onde dans l’air.'),
    ] } },
  { id: 'sti1onde-ana-ressort', domaine: STI1ONDE_DOM, titre: 'Un ressort qu’on secoue',
    enonce: 'Un élève pousse puis retire brusquement l’extrémité d’un long ressort tendu, dans la direction du ressort.',
    schema: dessin('ressort', 'Le ressort'),
    q: 'Comment qualifier l’onde qui parcourt le ressort ?', options: [
      F('Transversale', 'La matière ne bouge pas en travers.'),
      F('Électromagnétique', 'Il faut le ressort : c’est une onde mécanique.'),
      V('Longitudinale', 'Le mouvement est dans la direction de l’onde.'),
    ],
    justification: { q: 'Pourquoi ce choix ?', options: [
      F('parce que le ressort est métallique', 'La matière du ressort n’indique pas le sens.'),
      V('les spires bougent dans le sens de l’onde', 'Mouvement et propagation sont alignés.'),
      F('parce que l’onde peut aussi traverser le vide', 'Sans ressort, pas d’onde.'),
    ] } },
  { id: 'sti1onde-ana-cloche', domaine: STI1ONDE_DOM, titre: 'Un réveil dans le vide',
    enonce: 'Un réveil sonne sous une cloche dont on pompe l’air. Son écran reste allumé.',
    schema: dessin('cloche', 'La cloche à vide'),
    q: 'Qu’observe-t-on une fois l’air pompé ?', options: [
      F('On entend mieux et on ne voit plus', 'La lumière traverse le vide.'),
      F('Ni le son ni la lumière ne sortent plus', 'La lumière passe encore.'),
      V('Le son disparaît, pas la lumière', 'Le son a besoin d’un milieu.'),
    ],
    justification: { q: 'Quelle différence entre les deux ondes ?', options: [
      V('le son est mécanique, pas la lumière', 'La lumière est électromagnétique.'),
      F('le son est plus rapide que la lumière', 'C’est l’inverse, et là n’est pas la question.'),
      F('la lumière a besoin d’air pour briller', 'Elle traverse le vide.'),
    ] } },
  { id: 'sti1onde-ana-frequence', domaine: STI1ONDE_DOM, titre: 'Un son plus aigu',
    enonce: 'Un haut-parleur émet un son dans l’air, puis un son de fréquence deux fois plus grande. La célérité ne change pas.',
    schema: dessin('corde', 'Une onde périodique'),
    q: 'Que devient la longueur d’onde ?', options: [
      F('Elle est multipliée par deux', 'λ = c divisée par f : elle diminue.'),
      V('Elle est divisée par deux', 'f double, donc λ est deux fois plus petite.'),
      F('Elle ne change pas', 'Elle dépend de la fréquence.'),
    ],
    justification: { q: 'Et la période ?', options: [
      F('elle double aussi avec la fréquence', 'T = 1 divisé par f : elle diminue.'),
      F('elle reste la même, comme la célérité', 'La période est liée à la fréquence.'),
      V('elle est divisée par deux', 'T = 1 divisé par f.'),
    ] } },
  { id: 'sti1onde-ana-wifi', domaine: STI1ONDE_DOM, titre: 'Le Wi-Fi à travers une paroi',
    enonce: 'On ajoute un mur en béton entre une box Wi-Fi et un ordinateur.',
    schema: dessin('radio', 'Une box et un téléphone'),
    q: 'Que devient le signal reçu par l’ordinateur ?', options: [
      F('Il augmente', 'Un mur ne crée pas de signal.'), V('Il diminue', 'Une partie est réfléchie, une partie absorbée.'), F('Il ne change pas', 'Le mur retire de l’énergie à l’onde.')],
    justification: { q: 'Que devient l’énergie absorbée ?', options: [
      F('elle disparaît dans le mur', 'L’énergie se conserve.'), F('elle est rendue en entier à l’ordinateur', 'Alors le signal ne diminuerait pas.'), V('elle reste dans le mur qui chauffe un peu', 'Elle est convertie en énergie thermique.')] } },
];

export const STI1ONDE_VAL = [
  P({ id: 'sti1onde-val-wifi', titre: 'La longueur d’onde du Wi-Fi', plausible: false,
    enonce: 'Un élève annonce que les ondes Wi-Fi de fréquence 2,4 GHz ont une longueur d’onde d’environ 125 m.',
    schema: dessin('radio', 'Une box Wi-Fi'),
    reperes: [['Célérité des ondes radio', '3,0 × 10⁸ m/s'], ['Antennes d’une box', 'quelques centimètres']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Divisez 3 × 10⁸ par 2,4 × 10⁹.', conclusion: 'λ vaut environ 0,125 m, soit 12,5 cm.', options: [
      F('Environ 125 km', 'C’est beaucoup trop grand.'),
      F('125 m', 'C’est mille fois trop grand.'),
      V('Environ 12,5 cm', '3 × 10⁸ divisé par 2,4 × 10⁹ donne 0,125 m.'),
    ] },
    ver: 'La valeur annoncée est mille fois trop grande.',
    q2: 'Quelle erreur explique sans doute ce résultat ?',
    options: [
      F('Il a ajouté les deux grandeurs', 'On n’additionne pas ces grandeurs.'),
      V('Il a mal converti les gigahertz en hertz', '1 GHz vaut un milliard de hertz.'),
      F('Il a pris la célérité du son dans l’air', 'Le résultat serait bien plus petit.'),
    ] }),
  P({ id: 'sti1onde-val-echo', titre: 'Un écho dans un tunnel', plausible: true,
    enonce: 'Un son émis à l’entrée d’un tunnel revient après 0,50 s. Un élève annonce que le fond du tunnel est à environ 85 m.',
    schema: dessin('ultrason', 'Un son et son écho'),
    reperes: [['Célérité du son dans l’air', '340 m/s'], ['Un écho', 'le son revient après la paroi']],
    estimation: { q: 'Quelle distance parcourt le son en 0,50 s ?', aide: 'Multipliez la célérité par la durée, puis pensez à l’aller et au retour.', conclusion: '340 × 0,50 = 170 m, donc 85 m aller.', options: [
      F('Environ 17 m', 'C’est dix fois trop petit.'),
      V('Environ 170 m', 'Aller et retour, soit 85 m pour l’aller.'),
      F('Environ 1700 m', 'C’est dix fois trop grand.'),
    ] },
    ver: 'La distance annoncée est plausible.',
    q2: 'Pourquoi divise-t-on par deux ?',
    options: [
      F('parce que le son ralentit en revenant', 'La célérité est la même dans les deux sens.'),
      F('parce que l’écho est deux fois plus faible', 'L’intensité ne change pas la distance.'),
      V('parce que le son fait l’aller et le retour', 'La durée couvre deux fois la distance.'),
    ] }),
  P({ id: 'sti1onde-val-vide', titre: 'Un appel dans l’espace', plausible: false,
    enonce: 'Un film montre deux astronautes dans le vide, sans radio, qui s’entendent parler à 1 m l’un de l’autre.',
    schema: dessin('cloche', 'Le vide', { vide: true, muet: true }),
    reperes: [['Dans l’espace', 'presque aucune matière'], ['Casque d’astronaute', 'muni d’un émetteur radio']],
    estimation: { q: 'Que peut transporter le vide ?', aide: 'Pensez à la cloche à vide.', conclusion: 'Le son ne se propage pas dans le vide.', options: [
      F('Le son, mais moins fort', 'Sans milieu, il n’y a pas de son.'),
      F('Le son, seulement de près', 'La distance n’y change rien.'),
      V('La radio, pas le son', 'La radio est électromagnétique.'),
    ] },
    ver: 'La scène n’est pas plausible.',
    q2: 'Quelle erreur le film fait-il ?',
    options: [V('Le son traverserait le vide sans matière', 'Une onde sonore a besoin d’un milieu.'), F('Le son serait trop rapide pour être vu', 'La vitesse ne pose pas de problème ici.'), F('La radio ne marcherait pas non plus', 'Une onde radio traverse le vide.')] }),
];
