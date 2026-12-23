// Exercices de la simulation 482 « Ondes électromagnétiques : longueur d'onde, domaines et taille d'une antenne » (Tle STI2D). Préfixe : sti2ant-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, différent de la station météo du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 3, terminale STI2D ; jamais affichées à l'élève) :
//   [DOMAINES] positionner les domaines fréquentiels des ondes utilisées en communication sur une échelle de fréquence ou de longueur d'onde, à partir de données fournies
//   [ANTENNE] relier le domaine de fréquence exploité à la dimension des antennes utilisées   [TRANSPOSER] associer la transmission d'informations différentes dans un même milieu à une transposition
//   [SUPPORT] mettre en œuvre une transmission d'informations par infrarouge ou onde radio
export const STI2ANT_DOM = 'Ondes électromagnétiques et antennes (Tle STI2D)';
const DOM = STI2ANT_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Ant', vue, titre, ...plus });

export const STI2ANT_SIT = [
  // [ANTENNE]
  { id: 'sti2ant-sapp-portail', domaine: DOM, niveau: 1, titre: 'La notice d’un récepteur de portail',
    construire: () => ({
      enonce: 'Le moteur d’un portail est commandé par radio. La notice de son récepteur indique : « Fréquence : 868 MHz. Antenne filaire quart d’onde : 8,6 cm, soudée en haut de la carte ; ne pas la couper. Puce radio soudée au centre. Pile de secours : 3 V. Portée : 50 m sans obstacle. »',
      schema: dessin('portail', 'Le boîtier ouvert', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'antenne', titre: 'L’antenne', q: 'Quel repère du schéma désigne l’antenne ?', aide: 'D’après la notice, c’est un fil fixé en haut de la carte.',
          o: [F('Le repère B', 'C’est la puce radio, au centre de la carte.'), F('Le repère C', 'C’est la pile de secours.'), V('Le repère A', 'C’est le fil qui dépasse en haut du boîtier.')] },
        { id: 'grandeur', titre: 'La valeur 868 MHz', q: 'Que représente la valeur 868 MHz ?', aide: 'Regardez l’unité : elle s’appelle le mégahertz.',
          o: [V('La fréquence de l’onde radio', 'Le hertz et ses multiples mesurent une fréquence.'), F('La longueur d’onde de l’onde radio', 'Une longueur d’onde se mesure en mètres.'), F('La vitesse de l’onde radio', 'Une vitesse se mesure en mètres par seconde.')] },
        { id: 'quart', titre: 'Quart d’onde', q: 'Que signifie « antenne quart d’onde » ?', aide: 'Le mot « onde » désigne ici la longueur d’onde.',
          o: [F('Elle capte un quart de l’énergie de l’onde', 'Le mot « quart » porte sur une longueur.'), V('Elle mesure un quart de la longueur d’onde', 'La longueur d’onde vaut donc quatre fois celle de l’antenne.'), F('Elle fonctionne à un quart de la fréquence', 'Elle est faite pour la fréquence de 868 MHz.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée n’a aucun lien avec la longueur de l’antenne ?', aide: 'La longueur d’une antenne dépend de la fréquence.',
          o: [F('La fréquence, 868 MHz', 'Elle fixe la longueur d’onde, donc la longueur de l’antenne.'), F('Le type d’antenne, quart d’onde', 'Une antenne demi-onde serait deux fois plus longue.'), V('La tension de la pile, 3 V', 'Elle alimente le montage en cas de panne de courant.')] },
      ],
      retenir: ['Une fréquence se lit en hertz, une longueur d’onde en mètres.', 'Antenne quart d’onde : sa longueur est le quart de la longueur d’onde.', 'Couper l’antenne la dérègle.'],
    }) },
  // [DOMAINES]
  { id: 'sti2ant-sapp-echelle', domaine: DOM, niveau: 1, titre: 'Trois ondes pour un téléphone',
    construire: () => ({
      enonce: 'Un téléphone communique de trois façons. Le paiement sans contact utilise une onde de longueur d’onde 22 m, à moins de 10 cm du terminal. Le Wi-Fi utilise une onde de 12,5 cm. Une diode placée au sommet du téléphone commande un téléviseur, avec une onde de 0,94 µm.',
      schema: dessin('echelle', 'Longueurs d’onde des trois communications', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'sans-contact', titre: 'Le paiement sans contact', q: 'Quel repère correspond au paiement sans contact ?', aide: 'Cherchez une longueur d’onde un peu plus grande que 10 m.',
          o: [V('Le repère C', 'Il est à gauche de la graduation 10 m, du côté des grandes longueurs d’onde.'), F('Le repère B', 'Il est proche de la graduation 10 cm.'), F('Le repère A', 'Il est du côté des très petites longueurs d’onde.')] },
        { id: 'diode', titre: 'La diode', q: 'À quel domaine appartient l’onde de la diode ?', aide: 'Placez 0,94 µm sur l’échelle : est-ce plus petit ou plus grand que 10 µm ?',
          o: [F('Aux ondes radio', 'Leur longueur d’onde dépasse 1 mm.'), V('À l’infrarouge', 'Le repère A est dans la zone rose.'), F('À l’ultraviolet', 'Sa longueur d’onde est encore plus petite.')] },
        { id: 'frequence', titre: 'La plus grande fréquence', q: 'Laquelle des trois ondes a la plus grande fréquence ?', aide: 'Fréquence et longueur d’onde varient en sens contraire.',
          o: [F('Celle du paiement sans contact', 'C’est la plus grande longueur d’onde, donc la plus petite fréquence.'), F('Celle du Wi-Fi', 'Sa longueur d’onde est entre les deux autres.'), V('Celle de la diode', 'C’est la plus petite longueur d’onde.')] },
        { id: 'distance', titre: 'Deux longueurs à ne pas confondre', q: 'Dans le texte, que représente « 10 cm » ?', aide: 'Relisez la fin de la phrase qui contient cette valeur.',
          o: [F('La longueur d’onde du paiement sans contact', 'Elle vaut 22 m.'), V('La distance maximale entre téléphone et terminal', 'C’est une distance d’utilisation, pas une longueur d’onde.'), F('La longueur d’onde du Wi-Fi', 'Elle vaut 12,5 cm.')] },
      ],
      retenir: ['Sur une échelle de longueurs d’onde, repérez d’abord le sens et les unités.', 'Grande fréquence : petite longueur d’onde.', 'Ondes radio et infrarouge sont deux domaines des ondes électromagnétiques.'],
    }) },
];

export const STI2ANT_ANA = [
  // [ANTENNE]
  { id: 'sti2ant-ana-bateau', domaine: DOM, titre: 'Deux antennes sur un mât',
    enonce: 'Un voilier porte deux antennes en haut de son mât. L’une sert à la radio marine, à 156 MHz. L’autre reçoit les signaux GPS, à 1575 MHz. L’antenne 1 est longue, l’antenne 2 est courte.',
    schema: dessin('bateau', 'Le voilier et ses deux antennes'),
    q: 'Quelle antenne sert à la radio marine ?', options: [
      F('L’antenne 2, car une petite fréquence se contente d’une petite antenne', 'La fréquence est bien plus petite, mais l’antenne doit alors être plus grande.'),
      V('L’antenne 1, car sa fréquence est plus petite', 'Petite fréquence, grande longueur d’onde, donc grande antenne.'),
      F('L’une ou l’autre, car les deux captent des ondes', 'Une antenne est faite pour un domaine de fréquence.'),
    ],
    justification: { q: 'La fréquence du GPS est environ dix fois plus grande. Que peut-on dire de sa longueur d’onde ?', options: [
      F('elle est environ dix fois plus grande', 'Fréquence et longueur d’onde varient en sens contraire.'),
      F('elle est la même, car la célérité est la même', 'À célérité égale, changer la fréquence change la longueur d’onde.'),
      V('elle est environ dix fois plus petite', 'λ = frac(c|f) : f est au dénominateur.'),
    ] } },
  // [SUPPORT]
  { id: 'sti2ant-ana-porte', domaine: DOM, titre: 'À travers la porte',
    enonce: 'Depuis le couloir, la porte du salon étant fermée, Lina essaie deux choses. Elle appuie sur la télécommande infrarouge du téléviseur. Elle lance aussi de la musique sur une enceinte Bluetooth, qui utilise des ondes radio à 2,4 GHz.',
    schema: dessin('porte', 'Le couloir et le salon'),
    q: 'Que se passe-t-il ?', options: [
      V('Seule l’enceinte répond', 'Les ondes radio traversent une porte en bois, l’infrarouge non.'),
      F('Seul le téléviseur répond', 'L’infrarouge de la télécommande est arrêté par la porte.'),
      F('Aucun des deux ne répond', 'Les ondes radio s’affaiblissent dans la porte, mais passent.'),
    ],
    justification: { q: 'Pourquoi l’infrarouge reste-t-il un bon choix pour une télécommande ?', options: [
      F('il se propage plus vite qu’une onde radio', 'Dans l’air, ces ondes ont la même célérité.'),
      V('il reste dans la pièce où l’on est', 'Les murs l’arrêtent : pas de risque d’agir chez le voisin.'),
      F('il demande une très grande antenne', 'Une petite diode suffit pour l’émettre.'),
    ] } },
  // [TRANSPOSER]
  { id: 'sti2ant-ana-micros', domaine: DOM, titre: 'Deux micros sur scène',
    enonce: 'Pour un spectacle, une chanteuse et un présentateur ont chacun un micro sans fil. Au premier essai, les deux micros utilisent la même porteuse, à 520 MHz. Dans les haut-parleurs, le son est inaudible dès que les deux parlent.',
    schema: dessin('scene', 'Les deux micros et leurs récepteurs'),
    q: 'Quel réglage permet d’entendre les deux voix correctement ?', options: [
      F('Placer les deux micros plus près des récepteurs', 'Les deux signaux seraient plus forts, mais toujours mélangés.'),
      F('Demander à la chanteuse de chanter plus aigu', 'Sa voix resterait transposée autour de la même porteuse.'),
      V('Régler le second micro sur une autre porteuse', 'Chaque voix occupe alors ses propres fréquences.'),
    ],
    justification: { q: 'Que fait alors le récepteur de la chanteuse ?', options: [
      V('il ne garde que les fréquences proches de sa porteuse', 'L’autre micro occupe d’autres fréquences : il est écarté.'),
      F('il ne garde que les sons les plus forts de toute la salle', 'Il trie selon la fréquence, pas selon la force du son.'),
      F('il coupe l’autre micro pendant qu’elle chante', 'Les deux micros émettent en même temps, sans se gêner.'),
    ] } },
  // [ANTENNE]
  { id: 'sti2ant-ana-tige', domaine: DOM, titre: 'Une tige à moitié rentrée',
    enonce: 'Un poste de radio a une antenne télescopique. Entièrement sortie, elle mesure un quart d’onde pour une station à 100 MHz. On la rentre à moitié : elle est deux fois plus courte.',
    schema: dessin('poste', 'Le poste et sa tige télescopique'),
    q: 'Pour quelle fréquence la tige rentrée à moitié est-elle un quart d’onde ?', options: [
      F('Pour 50 MHz', 'Une fréquence plus petite demande une antenne plus longue.'),
      F('Pour 100 MHz', 'La tige est maintenant trop courte pour cette station.'),
      V('Pour 200 MHz', 'Longueur d’onde deux fois plus petite, fréquence deux fois plus grande.'),
    ],
    justification: { q: 'Que devient le signal de la station à 100 MHz ?', options: [
      F('il est plus fort, car la tige rentrée est plus légère', 'La masse de la tige n’intervient pas.'),
      V('il est plus faible, car la tige est trop courte', 'Elle ne mesure plus qu’un huitième de la longueur d’onde.'),
      F('il est le même, car la station n’a pas changé', 'Le signal reçu dépend aussi de l’antenne.'),
    ] } },
];

export const STI2ANT_VAL = [
  // [DOMAINES]
  P({ id: 'sti2ant-val-drone', domaine: DOM, niveau: 2, titre: 'L’onde d’un drone', plausible: false,
    enonce: 'La radiocommande d’un drone émet à 2,4 GHz. Un élève calcule la longueur d’onde et annonce : « λ = 125 m ».',
    schema: dessin('onde', 'L’onde et l’antenne de la radiocommande', { onde: 'f = 2,4 GHz', antenne: 'tige' }),
    reperes: [['Célérité', 'c = 3,00 × 10⁸ m/s'], ['Radio FM, 100 MHz', 'λ = 3 m']],
    estimation: { q: 'La fréquence du drone est 24 fois plus grande que celle de la radio FM. Que dire de sa longueur d’onde ?', aide: 'Fréquence et longueur d’onde varient en sens contraire.', conclusion: 'Elle est 24 fois plus petite que 3 m : un peu plus de 10 cm.', options: [
      F('Elle est bien plus grande que 3 m', 'Ce serait le cas pour une fréquence plus petite.'),
      V('Elle est bien plus petite que 3 m', 'Grande fréquence, petite longueur d’onde.'),
      F('Elle est proche de 3 m', 'Les deux fréquences sont très différentes.'),
    ] },
    ver: 'La longueur d’onde vaut 0,125 m, soit 12,5 cm. La valeur annoncée est 1000 fois trop grande.',
    q2: 'D’où vient probablement l’erreur ?',
    options: [
      V('De la conversion : il a pris 2,4 × 10⁶ Hz', 'Un gigahertz vaut 10⁹ Hz. Avec 10⁶, on trouve 125 m.'),
      F('De la célérité : il fallait prendre celle du son, 340 m/s', 'La radiocommande émet une onde électromagnétique.'),
      F('De la formule : il fallait multiplier c par f', 'On divise bien la célérité par la fréquence.'),
    ] }),
  // [ANTENNE]
  P({ id: 'sti2ant-val-talkie', domaine: DOM, niveau: 2, titre: 'L’antenne d’un talkie-walkie', plausible: true,
    enonce: 'Un talkie-walkie de chantier émet à 446 MHz, avec une longueur d’onde de 67 cm. Une technicienne affirme : « son antenne est une tige quart d’onde d’environ 17 cm ».',
    schema: dessin('onde', 'L’onde et la tige du talkie-walkie', { onde: 'f = 446 MHz', antenne: 'tige' }),
    reperes: [['Tige quart d’onde', 'ℓ = frac(λ|4)'], ['Antenne demi-onde', 'ℓ = frac(λ|2)']],
    estimation: { q: 'Quel est l’ordre de grandeur du quart de 67 cm ?', aide: 'Pensez au quart de 68, plus facile à calculer.', conclusion: 'Le quart de 68 cm est 17 cm.', options: [
      F('Environ 34 cm', 'C’est la moitié de 68 cm.'),
      F('Environ 7 cm', 'C’est environ le dixième de 67 cm.'),
      V('Environ 17 cm', 'Quatre tiges de 17 cm font 68 cm.'),
    ] },
    ver: 'Quatre fois 17 cm font 68 cm, très proche de la longueur d’onde.',
    q2: 'Certains talkies-walkies ont une antenne bien plus courte. Que peut-on prévoir ?',
    options: [
      F('Ils émettent plus loin avec la même puissance', 'Une antenne trop courte est moins efficace.'),
      V('Leur antenne est moins efficace', 'On échange de la portée contre un appareil moins encombrant.'),
      F('Leur onde se propage moins vite dans l’air', 'La célérité ne dépend pas de l’antenne.'),
    ] }),
  // [TRANSPOSER] [ANTENNE]
  P({ id: 'sti2ant-val-porteuse', domaine: DOM, niveau: 2, titre: 'Se passer de porteuse', plausible: false,
    enonce: 'Un club radio veut simplifier son émetteur. Un membre propose : « supprimons la porteuse de 100 MHz et envoyons directement la voix, vers 1 kHz, avec la même antenne de 75 cm. Ce sera aussi efficace ».',
    schema: dessin('onde', 'L’onde de 100 MHz et l’antenne du club', { onde: 'f = 100 MHz', antenne: '75 cm' }),
    reperes: [['À 100 MHz', 'λ = 3 m'], ['À 1 kHz', 'λ = 300 km']],
    estimation: { q: 'Comparée à une longueur d’onde de 300 km, comment est une antenne de 75 cm ?', aide: 'Un quart d’onde ferait 75 km.', conclusion: 'L’antenne est 100 000 fois plus petite qu’un quart d’onde.', options: [
      V('Beaucoup trop courte', 'Un quart d’onde mesurerait 75 km.'),
      F('À la bonne taille', 'C’est vrai pour 100 MHz, pas pour 1 kHz.'),
      F('Beaucoup trop longue', 'Il faudrait une onde de fréquence bien plus grande que 100 MHz.'),
    ] },
    ver: 'Sans porteuse, l’antenne n’émettrait presque rien.',
    q2: 'Quel autre problème se poserait si toutes les radios faisaient ainsi ?',
    options: [
      F('Les ondes n’avanceraient plus dans l’air', 'Une onde électromagnétique se propage à toute fréquence.'),
      F('Les voix deviendraient toutes plus aiguës', 'Leur fréquence ne serait pas modifiée.'),
      V('Leurs programmes se mélangeraient', 'Ils occuperaient tous les mêmes basses fréquences.'),
    ] }),
];
