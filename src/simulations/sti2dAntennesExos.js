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
      enonce: 'Le moteur d’un portail est commandé par radio. Notice : « Fréquence 868 MHz. Antenne filaire quart d’onde de 8,6 cm, soudée en haut ; ne pas la couper. Puce radio soudée au centre. Pile de secours 3 V. Portée 50 m sans obstacle. »',
      schema: dessin('portail', 'Le boîtier ouvert', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on comprendre de l’antenne ?', aide: 'Elle est liée à la longueur d’onde.',
          o: [V('Le lien entre sa longueur et l’onde', 'Une antenne quart d’onde suit la longueur d’onde.'), F('La charge de la petite pile de secours', 'La pile n’est pas l’antenne.'), F('Le prix du récepteur', 'Aucun prix n’est donné.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée n’a aucun lien avec la longueur de l’antenne ?', aide: 'L’antenne dépend de l’onde.',
          o: [F('La fréquence de l’onde, 868 MHz', 'Elle fixe la longueur d’onde.'), V('La tension de la pile, 3 V', 'Elle alimente le circuit sans fixer la longueur.'), F('Le type quart d’onde', 'Il relie l’antenne à la longueur d’onde.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la fréquence ?', aide: 'MHz veut dire un million de hertz.',
          o: [F('f = 868 × 10³ Hz', '10³ correspond au kilohertz.'), F('λ = 868 × 10⁶ m', 'λ est une longueur d’onde, en mètres.'), V('f = 868 × 10⁶ Hz', 'Le préfixe M vaut 10⁶.')] },
      ],
      retenir: ['Une fréquence se lit en hertz.', 'Antenne quart d’onde : un quart de la longueur d’onde.'],
    }) },
  // [DOMAINES]
  { id: 'sti2ant-sapp-echelle', domaine: DOM, niveau: 1, titre: 'Trois ondes pour un téléphone',
    construire: () => ({
      enonce: 'Un téléphone communique de trois façons : paiement sans contact, avec une onde de 22 m, à moins de 10 cm du terminal ; Wi-Fi, avec une onde de 12,5 cm ; diode infrarouge de la télécommande, avec une onde de 0,94 µm.',
      schema: dessin('echelle', 'Longueurs d’onde des trois communications', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on placer sur l’échelle ?', aide: 'L’axe porte des longueurs d’onde.',
          o: [F('La distance entre téléphone et terminal', 'Ce n’est pas une longueur d’onde.'), V('Les longueurs d’onde des trois ondes', 'Chaque repère est une longueur d’onde.'), F('La taille du téléphone', 'Elle n’est pas donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : ce n’est pas une longueur d’onde ?', aide: 'Une distance d’usage n’est pas une longueur d’onde.',
          o: [F('Les 22 m du paiement sans contact', 'C’est une longueur d’onde.'), F('Les 12,5 cm du Wi-Fi', 'C’est une longueur d’onde.'), V('Les 10 cm du terminal', 'C’est la distance maximale d’usage.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire 0,94 µm en mètres ?', aide: 'µ vaut 10⁻⁶.',
          o: [V('0,94 × 10⁻⁶ m', 'Le micromètre vaut 10⁻⁶ m.'), F('0,94 × 10⁻³ m', '10⁻³ est le millimètre.'), F('0,94 × 10⁻⁹ m', '10⁻⁹ est le nanomètre.')] },
      ],
      retenir: ['Repérer d’abord le sens et les unités de l’échelle.', 'Grande fréquence : petite longueur d’onde.'],
    }) },
];

export const STI2ANT_ANA = [
  // [ANTENNE]
  { id: 'sti2ant-ana-bateau', domaine: DOM, titre: 'Deux antennes sur un mât',
    enonce: 'Sur un voilier, on passe de la radio marine, à 156 MHz, au récepteur GPS, à 1575 MHz, environ dix fois plus grand en fréquence.',
    schema: dessin('bateau', 'Le voilier et ses deux antennes'),
    q: 'Que devient la longueur d’onde ?', options: [
      F('Environ dix fois plus grande', 'C’est le contraire.'), F('La même', 'La fréquence a changé.'), V('Environ dix fois plus petite', 'Même célérité, fréquence plus grande.')],
    justification: { q: 'Pourquoi ?', options: [
      V('à célérité égale, elle diminue quand la fréquence monte', 'La longueur d’onde est la distance d’une période.'), F('la célérité d’une onde radio augmente avec la fréquence', 'Dans l’air, elle reste la même.'), F('c’est la longueur de l’antenne qui fixe la longueur d’onde', 'L’antenne s’adapte à l’onde.')] } },
  // [SUPPORT]
  { id: 'sti2ant-ana-porte', domaine: DOM, titre: 'À travers la porte',
    enonce: 'Depuis le couloir, Lina commande le téléviseur à infrarouge et une enceinte Bluetooth, à ondes radio. Puis on ajoute un obstacle : la porte du salon est fermée.',
    schema: dessin('porte', 'Le couloir et le salon'),
    q: 'Que devient chaque commande ?', options: [
      F('Seul le téléviseur répond', 'L’infrarouge est arrêté.'), V('Seule l’enceinte répond encore', 'La radio traverse la porte.'), F('Les deux répondent encore', 'L’infrarouge ne passe pas.')],
    justification: { q: 'Pourquoi ?', options: [
      F('l’infrarouge va bien moins vite qu’une onde radio', 'Les deux vont à la même célérité.'), F('le téléviseur a une antenne beaucoup trop petite', 'Il reçoit par un capteur de lumière.'), V('les ondes radio traversent la porte, pas l’infrarouge', 'L’infrarouge se comporte comme de la lumière.')] } },
  // [TRANSPOSER]
  { id: 'sti2ant-ana-micros', domaine: DOM, titre: 'Deux micros sur scène',
    enonce: 'Deux micros sans fil utilisent la même porteuse, à 520 MHz : le son est brouillé. On change la porteuse du second micro pour 530 MHz.',
    schema: dessin('scene', 'Les deux micros et leurs récepteurs'),
    q: 'Que devient le son dans les haut-parleurs ?', options: [
      F('Le son reste tout aussi brouillé', 'Les porteuses sont séparées.'), F('Une seule voix passe', 'Chaque micro a son récepteur.'), V('Les deux voix sont claires', 'Chaque récepteur isole sa porteuse.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la porteuse la plus rapide porte la voix plus fort', 'La fréquence ne fixe pas le volume.'), V('chaque récepteur isole sa porteuse', 'Les signaux ne se mélangent plus.'), F('le récepteur coupe le micro dont le signal est le plus faible', 'Il n’y a pas de coupure.')] } },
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
    reperes: [['Antenne efficace', 'de l’ordre de la longueur d’onde'], ['Porteuse', 'onde rapide qui transporte l’information']],
    estimation: { q: 'Comparée à une longueur d’onde de 300 km, comment est une antenne de 75 cm ?', aide: 'Un quart d’onde ferait 75 km.', conclusion: 'L’antenne est 100 000 fois plus petite qu’un quart d’onde.', options: [
      V('Beaucoup trop courte', 'Un quart d’onde mesurerait 75 km.'),
      F('À la bonne taille', 'C’est vrai pour 100 MHz, pas pour 1 kHz.'),
      F('Beaucoup trop longue', 'Il faudrait une onde de fréquence bien plus grande que 100 MHz.'),
    ] },
    ver: 'Sans porteuse, l’antenne n’émettrait presque rien.',
    q2: 'Quelle erreur ce membre fait-il ?',
    options: [F('Il croit que la voix va plus vite que la lumière', 'Il ne parle pas de vitesse.'), F('Il choisit une porteuse de fréquence trop faible', 'Il propose de la supprimer.'), V('Il oublie la taille que l’antenne doit avoir', 'Elle doit suivre la longueur d’onde.')] }),
];
