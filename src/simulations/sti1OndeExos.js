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
      enonce: 'La notice d’une aide au stationnement indique : « Le capteur émet des ultrasons de fréquence 40 kHz dans l’air et reçoit leur écho sur les obstacles. Célérité dans l’air : 340 m/s. Coloris du boîtier : noir. »',
      schema: dessin('ultrason', 'Le capteur et un mur'),
      etapes: [
        { id: 'famille', titre: 'La sorte d’onde', q: 'Quelle sorte d’onde est un ultrason ?', aide: 'Un ultrason est un son trop aigu pour l’oreille.',
          o: [F('Une onde électromagnétique', 'Les ultrasons ne traversent pas le vide.'), V('Une onde mécanique', 'Il lui faut un milieu matériel, ici l’air.'), F('Un courant électrique', 'Ce n’est pas une onde qui se propage dans l’air.')] },
        { id: 'echo', titre: 'Le principe', q: 'Comment l’appareil repère-t-il un obstacle ?', aide: 'La notice parle d’un écho.',
          o: [F('Il filme l’obstacle avec une caméra', 'La notice ne parle pas de caméra.'), F('Il chauffe l’obstacle avec l’onde', 'L’onde ne sert pas à chauffer.'), V('Il reçoit l’onde renvoyée par l’obstacle', 'C’est la réflexion de l’onde.')] },
        { id: 'donnee', titre: 'La grandeur à trouver', q: 'Quelle donnée utiliser avec la célérité pour trouver la longueur d’onde ?', aide: 'λ = c divisée par f.',
          o: [V('La fréquence, 40 kHz', 'λ = c divisée par f.'), F('La couleur du boîtier', 'Elle ne sert à rien ici.'), F('La distance au mur', 'Elle n’intervient pas dans la longueur d’onde.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à décrire l’onde ?', aide: 'Elle concerne l’aspect de l’appareil.',
          o: [F('La célérité dans l’air', 'Elle décrit la propagation.'), F('La fréquence', 'Elle caractérise l’onde.'), V('Le coloris du boîtier', 'Il ne concerne pas l’onde.')] },
      ],
      retenir: ['Un ultrason est une onde mécanique.', 'On détecte un obstacle par réflexion de l’onde.'],
    }) },
  { id: 'sti1onde-sapp-fibre', domaine: STI1ONDE_DOM, niveau: 1, titre: 'Le boîtier internet',
    construire: () => ({
      enonce: 'Le guide d’installation d’un boîtier indique : « Les données arrivent par une fibre optique, sous forme d’impulsions de lumière : une impulsion pour 1, aucune pour 0. La fibre mesure 2 km. Le boîtier a quatre voyants. »',
      schema: dessin('guide', 'Une lumière guidée'),
      etapes: [
        { id: 'porteur', titre: 'Le porteur', q: 'Qu’est-ce qui transporte les données dans la fibre ?', aide: 'Le guide le dit dans la première phrase.',
          o: [V('De la lumière', 'Elle est envoyée par impulsions.'), F('De l’air comprimé', 'La fibre ne transporte pas d’air.'), F('Des électrons seulement', 'La fibre optique conduit la lumière.')] },
        { id: 'role', titre: 'Le rôle de la fibre', q: 'Quel est le rôle de la fibre ?', aide: 'La lumière ne doit pas se disperser.',
          o: [F('Créer de la lumière toute seule', 'La lumière vient de l’émetteur.'), V('Guider l’onde jusqu’au boîtier', 'C’est un guide d’onde.'), F('Ralentir les données sans raison', 'Ce n’est pas son rôle.')] },
        { id: 'code', titre: 'Le code', q: 'Comment est codé un 0 ?', aide: 'Lisez la phrase sur les impulsions.',
          o: [F('Par une impulsion rouge', 'La couleur ne code rien ici.'), F('Par deux impulsions', 'Le guide parle d’une ou d’aucune.'), V('Par une absence d’impulsion', 'Pas de lumière pendant cette durée.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à comprendre le transport des données ?', aide: 'Elle concerne la façade du boîtier.',
          o: [F('La longueur de la fibre', 'Elle décrit le trajet.'), V('Le nombre de voyants', 'Il ne concerne pas le transport.'), F('Le code 1 ou 0', 'C’est le cœur du transport.')] },
      ],
      retenir: ['Une fibre optique guide la lumière.', 'Une onde modulée transporte une information.'],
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
    enonce: 'Un signal Wi-Fi arrive sur un mur en béton : une partie repart, une partie est arrêtée dans le mur, le reste passe.',
    schema: dessin('radio', 'Une box et un téléphone'),
    q: 'Comment appelle-t-on la partie qui repart vers la box ?', options: [
      V('La réflexion', 'L’onde est renvoyée par la paroi.'),
      F('L’absorption', 'L’absorption garde l’énergie dans le mur.'),
      F('La transmission', 'La transmission traverse le mur.'),
    ],
    justification: { q: 'Que devient l’énergie absorbée ?', options: [
      F('elle disparaît dans le mur', 'L’énergie se conserve.'),
      V('elle reste dans le mur, qui chauffe à peine', 'Elle change de forme.'),
      F('elle est multipliée par le mur en béton', 'Un mur ne crée pas d’énergie.'),
    ] } },
];

export const STI1ONDE_VAL = [
  P({ id: 'sti1onde-val-wifi', titre: 'La longueur d’onde du Wi-Fi', plausible: false,
    enonce: 'Un élève annonce que les ondes Wi-Fi de fréquence 2,4 GHz ont une longueur d’onde d’environ 125 m.',
    schema: dessin('radio', 'Une box Wi-Fi'),
    reperes: [['Célérité', '3,0 × 10⁸ m/s'], ['Fréquence', '2,4 GHz = 2,4 × 10⁹ Hz'], ['Relation', 'λ = c divisée par f']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Divisez 3 × 10⁸ par 2,4 × 10⁹.', conclusion: 'λ vaut environ 0,125 m, soit 12,5 cm.', options: [
      F('Environ 125 km', 'C’est beaucoup trop grand.'),
      F('125 m', 'C’est mille fois trop grand.'),
      V('Environ 12,5 cm', '3 × 10⁸ divisé par 2,4 × 10⁹ donne 0,125 m.'),
    ] },
    ver: 'La valeur annoncée est mille fois trop grande.',
    q2: 'D’où vient probablement l’erreur ?',
    options: [
      F('Il a ajouté les deux grandeurs', 'On n’additionne pas ces grandeurs.'),
      V('Il a mal converti les gigahertz en hertz', '1 GHz vaut un milliard de hertz.'),
      F('Il a pris la célérité du son dans l’air', 'Le résultat serait bien plus petit.'),
    ] }),
  P({ id: 'sti1onde-val-echo', titre: 'Un écho dans un tunnel', plausible: true,
    enonce: 'Un son émis à l’entrée d’un tunnel revient après 0,50 s. Un élève annonce que le fond du tunnel est à environ 85 m.',
    schema: dessin('ultrason', 'Un son et son écho'),
    reperes: [['Célérité du son dans l’air', '340 m/s'], ['Durée aller et retour', '0,50 s']],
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
    enonce: 'Un film montre deux astronautes dans le vide, sans radio, qui s’entendent parler à un mètre l’un de l’autre.',
    schema: dessin('cloche', 'Le vide', { vide: true, muet: true }),
    reperes: [['Onde sonore', 'mécanique : milieu nécessaire'], ['Onde radio', 'électromagnétique : vide possible']],
    estimation: { q: 'Que peut transporter le vide ?', aide: 'Pensez à la cloche à vide.', conclusion: 'Le son ne se propage pas dans le vide.', options: [
      F('Le son, mais moins fort', 'Sans milieu, il n’y a pas de son.'),
      F('Le son, seulement de près', 'La distance n’y change rien.'),
      V('La radio, pas le son', 'La radio est électromagnétique.'),
    ] },
    ver: 'La scène n’est pas plausible.',
    q2: 'Comment pourraient-ils se parler ?',
    options: [
      V('avec des émetteurs radio dans les casques', 'La radio traverse le vide.'),
      F('en parlant vraiment beaucoup plus fort', 'Le son n’a aucun milieu pour voyager.'),
      F('avec un sifflet', 'Les ultrasons sont aussi des ondes mécaniques.'),
    ] }),
];
