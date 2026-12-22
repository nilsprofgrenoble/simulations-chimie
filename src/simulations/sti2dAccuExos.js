// Exercices de la simulation 479 « Accumulateur : décharge, charge et bilan de matière » (terminale STI2D). Préfixe : sti2accu-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, jamais le vélo du parcours ; équations toujours données ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 3, « Oxydo-réduction : piles, accumulateurs et piles à combustible » ; jamais affichées à l'élève) :
//   [OXRED] identifier l'oxydant et le réducteur mis en jeu d'après la polarité ou les couples   [BILAN] bilan de matière, charge puis décharge d'un accumulateur
export const STI2ACCU_DOM = 'Accumulateur, charge et décharge (Tle STI2D)';
const DOM = STI2ACCU_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Accu', vue, titre, ...plus });

export const STI2ACCU_SIT = [
  // [OXRED]
  { id: 'sti2accu-sapp-schema', domaine: DOM, niveau: 1, titre: 'Le schéma d’une perceuse, à compléter',
    construire: () => ({
      enonce: 'La notice d’une perceuse sans fil montre un élément de sa batterie lithium-ion. « Perceuse en marche : les électrons sortent par le pôle −. Des ions lithium traversent l’élément pour rejoindre l’autre électrode. Batterie sur son socle : tout se passe en sens inverse, mais les pôles − et + ne changent pas. » Les légendes A, B et C ont été effacées.',
      schema: dessin('reperes', 'Un élément de la batterie', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'fil', titre: 'Le fil A', q: 'Perceuse en marche, dans quel sens les électrons parcourent-ils le fil A ?', aide: 'La notice dit par quel pôle ils sortent.',
          o: [F('Du pôle + vers le pôle −', 'C’est le sens du courant I.'), V('Du pôle − vers le pôle +', 'Ils sortent par le pôle − et arrivent au pôle +.'), F('Tantôt l’un, tantôt l’autre', 'Le sens ne change que si l’on branche le chargeur.')] },
        { id: 'electrolyte', titre: 'La partie B', q: 'Qu’est-ce qui traverse la partie B ?', aide: 'B est l’électrolyte, entre les deux électrodes.',
          o: [F('Des électrons', 'Ils passent par le fil, jamais par l’électrolyte.'), F('Du courant, sans aucune particule', 'Le courant est toujours un déplacement de particules chargées.'), V('Des ions Li⁺', 'La notice dit qu’ils traversent l’élément.')] },
        { id: 'marche', titre: 'L’électrode C, en marche', q: 'Perceuse en marche, quelle transformation a lieu à l’électrode C ?', aide: 'C est le pôle −. Des électrons en sortent.',
          o: [V('Une oxydation', 'Une espèce y cède des électrons.'), F('Une réduction', 'Elle a lieu au pôle +, où les électrons sont captés.'), F('Aucune des deux', 'Les électrons qui sortent viennent d’une réaction.')] },
        { id: 'socle', titre: 'Sur le socle', q: 'Batterie sur son socle, que devient l’électrode C ?', aide: 'Relisez la dernière phrase de la notice.',
          o: [F('Elle devient le pôle +', 'La notice le dit : les pôles ne changent pas.'), V('Elle reste le pôle −', 'Seul le sens de la réaction change : une réduction y a lieu.'), F('Elle n’a plus de pôle', 'La batterie garde ses deux pôles.')] },
      ],
      retenir: ['En décharge, les électrons sortent par le pôle −.', 'Les électrons passent par le fil, les ions par l’électrolyte.', 'À la charge, la réaction s’inverse, pas les pôles.'],
    }) },
  // [BILAN]
  { id: 'sti2accu-sapp-etiquette', domaine: DOM, niveau: 1, titre: 'L’étiquette d’une batterie d’outillage',
    construire: () => ({
      enonce: 'Une menuisière achète une batterie pour sa scie sauteuse. L’étiquette donne la tension, la capacité (la charge que la batterie peut fournir), la masse, la tension maximale de charge et l’intensité du courant fourni par le chargeur. Les noms des grandeurs sont effacés : il ne reste que les valeurs et leurs unités.',
      schema: dessin('etiquette', 'L’étiquette de la batterie', { lignes: ['Batterie Li-ion'], donnees: [['18 V', '4,0 Ah'], ['0,65 kg', '2,0 A'], ['21 V max', '']] }),
      etapes: [
        { id: 'capacite', titre: 'La capacité', q: 'Quelle valeur est la capacité de la batterie ?', aide: 'C’est une charge électrique : une intensité multipliée par une durée.',
          o: [V('4,0 Ah', 'Des ampères multipliés par des heures : c’est une charge.'), F('2,0 A', 'C’est une intensité.'), F('0,65 kg', 'C’est la masse de la batterie.')] },
        { id: 'intensite', titre: 'Le chargeur', q: 'Quelle valeur est l’intensité fournie par le chargeur ?', aide: 'Pensez à l’unité de l’intensité.',
          o: [F('18 V', 'Le volt est l’unité de la tension.'), F('4,0 Ah', 'L’ampère-heure est une unité de charge.'), V('2,0 A', 'L’ampère est l’unité de l’intensité.')] },
        { id: 'max', titre: 'Les deux tensions', q: 'À quoi correspond la valeur « 21 V max » ?', aide: 'L’une des deux tensions est celle de la batterie, l’autre concerne le chargeur.',
          o: [F('À la tension fournie à la scie', 'C’est 18 V, la tension de la batterie.'), V('À la tension maximale de charge', 'Pour charger, il faut plus de 18 V, sans dépasser 21 V.'), F('À la tension de la prise murale', 'Elle vaut 230 V.')] },
        { id: 'duree', titre: 'Préparer un calcul', q: 'Pour trouver la durée d’une recharge complète, quelles valeurs faut-il relever ?', aide: 'Pensez à la relation Q = I × Δt.',
          o: [F('18 V et 0,65 kg', 'Ni la tension ni la masse ne figurent dans la relation.'), F('21 V et 4,0 Ah', 'La charge convient, mais il manque l’intensité.'), V('4,0 Ah et 2,0 A', 'La charge Q et l’intensité I.')] },
      ],
      retenir: ['La capacité, en Ah, est une charge électrique.', 'Pour charger, la tension du chargeur dépasse celle de la batterie.', 'L’unité dit de quelle grandeur il s’agit.'],
    }) },
];

export const STI2ACCU_ANA = [
  // [OXRED]
  { id: 'sti2accu-ana-voiture', domaine: DOM, titre: 'La batterie de la voiture',
    enonce: 'Au démarrage, la batterie au plomb d’une voiture alimente le démarreur. L’électrode du pôle − est en plomb Pb, celle du pôle + en dioxyde de plomb PbO₂. Les deux couples oxydant/réducteur sont PbSO₄/Pb et PbO₂/PbSO₄.',
    schema: dessin('voiture', 'La batterie de démarrage'),
    q: 'Quel est l’oxydant pendant le démarrage ?', options: [
      F('Le plomb Pb', 'Il est au pôle −, où des électrons sont cédés : c’est le réducteur.'),
      F('Le sulfate de plomb PbSO₄', 'Il se forme aux deux électrodes : c’est un produit.'),
      V('Le dioxyde de plomb PbO₂', 'Il capte les électrons qui arrivent au pôle +.'),
    ],
    justification: { q: 'Comment la polarité permet-elle de le savoir ?', options: [
      V('les électrons arrivent au pôle +, où l’oxydant les capte', 'En décharge, l’oxydant est toujours au pôle +.'),
      F('les électrons sortent du pôle +, où l’oxydant les cède', 'Un oxydant capte des électrons, et ils sortent par le pôle −.'),
      F('l’oxydant est toujours l’électrode la plus lourde des deux', 'La masse ne renseigne pas sur le transfert d’électrons.'),
    ] } },
  // [OXRED]
  { id: 'sti2accu-ana-telephone', domaine: DOM, titre: 'Le téléphone branché la nuit',
    enonce: 'Un téléphone contient un accumulateur lithium-ion. Son pôle − est en graphite. Dans la journée, le téléphone fonctionne sur sa batterie. Le soir, on le branche à son chargeur.',
    schema: dessin('telephone', 'Le téléphone et son chargeur'),
    q: 'Le soir, où vont les ions lithium ?', options: [
      F('Vers le pôle +, comme dans la journée', 'Dans la journée, oui. Le chargeur inverse le sens.'),
      V('Vers le graphite, au pôle −', 'Ils retournent se loger entre les feuillets.'),
      F('Vers le chargeur, par le câble', 'Les ions restent toujours dans l’accumulateur.'),
    ],
    justification: { q: 'Que se passe-t-il alors au pôle − ?', options: [
      F('une oxydation : des électrons y sont cédés', 'C’est ce qui se passe dans la journée.'),
      F('il devient le pôle +, le temps de la charge', 'Les pôles d’un accumulateur ne changent jamais.'),
      V('une réduction : des électrons y sont captés', 'Le chargeur force les électrons à y arriver.'),
    ] } },
  // [BILAN]
  { id: 'sti2accu-ana-casque', domaine: DOM, titre: 'Le casque audio sans fil',
    enonce: 'Un casque sans fil est alimenté par un petit accumulateur lithium-ion. Avec la réduction de bruit, l’intensité du courant est deux fois plus grande que sans elle. On compare une heure d’écoute avec et une heure d’écoute sans.',
    schema: dessin('casque', 'Le casque et son accumulateur'),
    q: 'Avec la réduction de bruit, quelle masse de lithium change d’électrode ?', options: [
      V('Deux fois plus grande', 'Deux fois plus d’électrons circulent, donc deux fois plus d’ions Li⁺.'),
      F('La même, car la durée est la même', 'Elle dépend de la durée, mais aussi de l’intensité.'),
      F('Deux fois plus petite', 'La batterie se vide plus vite : davantage de lithium se déplace.'),
    ],
    justification: { q: 'Et la masse totale de l’accumulateur ?', options: [
      F('elle diminue deux fois plus vite', 'Rien ne sort de l’accumulateur.'),
      V('elle ne change dans aucun des cas', 'Ce qu’une électrode perd, l’autre le gagne.'),
      F('elle augmente avec l’intensité du courant', 'Rien n’entre dans l’accumulateur.'),
    ] } },
  // [BILAN]
  { id: 'sti2accu-ana-pile', domaine: DOM, titre: 'Une pile dans le chargeur',
    enonce: 'Dans un atelier, un élève range quatre éléments de même taille dans un chargeur : trois accumulateurs, et une pile alcaline par erreur. Le professeur l’arrête avant qu’il ne le branche.',
    schema: dessin('pilechargeur', 'Le chargeur à quatre places'),
    q: 'Pourquoi ne faut-il pas recharger la pile alcaline ?', options: [
      F('Elle se rechargerait trop vite et prendrait la place des autres', 'Elle ne se recharge pas correctement : c’est là le danger.'),
      V('Elle n’est pas conçue pour cela : elle peut fuir ou éclater', 'Le courant forcé peut former des gaz dans une enveloppe fermée.'),
      F('Elle garderait ses électrons et bloquerait tout le chargeur', 'Une pile ne garde pas d’électrons en réserve.'),
    ],
    justification: { q: 'Quelle est la différence avec un accumulateur ?', options: [
      F('dans une pile, il n’y a pas de réaction chimique', 'Il y en a une dans les deux cas.'),
      F('une pile n’a pas de pôle − ni de pôle +', 'Elle en a, comme tout générateur continu.'),
      V('l’accumulateur est conçu pour inverser sa réaction', 'Le chargeur y reforme les réactifs de départ.'),
    ] } },
];

export const STI2ACCU_VAL = [
  // [OXRED]
  P({ id: 'sti2accu-val-poles', domaine: DOM, niveau: 2, titre: 'Les pôles d’une trottinette', plausible: false,
    enonce: 'Sur un forum consacré aux trottinettes électriques, un utilisateur écrit : « Pendant la charge, tout s’inverse dans l’accumulateur. Le pôle − devient donc le pôle +. »',
    schema: dessin('trottinette', 'La trottinette et son accumulateur'),
    reperes: [['En roulant, au pôle −', 'LiC₆ → C₆ + Li⁺ + e⁻'], ['En charge, au pôle −', 'C₆ + Li⁺ + e⁻ → LiC₆']],
    estimation: { q: 'Qu’est-ce qui change au pôle − quand on branche le chargeur ?', aide: 'Comparez les deux demi-équations.', conclusion: 'La réaction s’inverse : l’oxydation devient une réduction.', options: [
      F('Le matériau de l’électrode', 'C’est du graphite dans les deux cas.'),
      V('Le sens de la réaction', 'La même demi-équation se lit dans l’autre sens.'),
      F('La place de l’électrode', 'Rien ne se déplace, sauf les ions et les électrons.'),
    ] },
    ver: 'La réaction s’inverse, mais les pôles restent les mêmes : le graphite est toujours le pôle −. C’est pourquoi les bornes sont marquées − et + une fois pour toutes.',
    q2: 'Comment relie-t-on le chargeur ?',
    options: [
      F('sa borne + au pôle − de l’accumulateur', 'Ce serait une inversion de polarité, dangereuse.'),
      F('dans un sens ou dans l’autre', 'Le courant de charge doit entrer par le pôle +.'),
      V('sa borne + au pôle + de l’accumulateur', 'Il y fait entrer le courant : la réaction s’inverse.'),
    ] }),
  // [BILAN]
  P({ id: 'sti2accu-val-masse', domaine: DOM, niveau: 2, titre: 'Une batterie plus lourde une fois chargée ?', plausible: false,
    enonce: 'Un jardinier pèse la batterie lithium-ion de sa tondeuse, d’abord vide, puis pleine, sur deux balances différentes. Il trouve 2,40 kg, puis 2,45 kg. Il conclut : « Les 50 g en plus, c’est le lithium apporté par le chargeur. »',
    schema: dessin('tondeuse', 'La tondeuse et sa batterie'),
    reperes: [['Équation de la charge', 'C₆ + LiFePO₄ → LiC₆ + FePO₄'], ['Entre le chargeur et la batterie', 'deux fils métalliques']],
    estimation: { q: 'D’où vient le lithium qui se loge dans le graphite ?', aide: 'Cherchez le lithium parmi les réactifs de la charge.', conclusion: 'Le lithium était déjà dans la batterie, dans l’autre électrode.', options: [
      V('De l’autre électrode', 'Il quitte LiFePO₄ et traverse l’électrolyte.'),
      F('Du chargeur, par les fils', 'Seuls des électrons circulent dans les fils.'),
      F('De l’air qui entoure la batterie', 'La batterie est fermée.'),
    ] },
    ver: 'Le lithium passe d’une électrode à l’autre sans quitter la batterie. La masse totale ne change pas.',
    q2: 'Comment expliquer l’écart de 50 g ?',
    options: [
      F('les électrons ajoutés par le chargeur pèsent 50 g', 'Il en sort autant qu’il en entre, et leur masse est négligeable.'),
      V('les deux balances ne donnent pas la même valeur', 'Il faut refaire les deux pesées sur la même balance.'),
      F('le lithium devient plus lourd une fois dans le graphite', 'La masse d’un atome ne change pas.'),
    ] }),
  // [BILAN]
  P({ id: 'sti2accu-val-duree', domaine: DOM, niveau: 2, titre: 'La pause du vélo cargo', plausible: true,
    enonce: 'Un livreur utilise un vélo cargo. À midi, sa batterie de 20 Ah est presque vide. Le vendeur du chargeur annonce : « Avec 10 A, elle est pleine en deux heures environ. »',
    schema: dessin('cargo', 'Le vélo cargo et son chargeur'),
    reperes: [['Capacité de la batterie', '20 Ah'], ['Intensité fournie par le chargeur', '10 A']],
    estimation: { q: 'Quelle charge le chargeur fait-il circuler en une heure ?', aide: 'Un ampère pendant une heure : 1 Ah.', conclusion: 'En une heure, la moitié de la capacité.', options: [
      F('2 Ah', 'Ce serait avec une intensité de 2 A.'),
      F('200 Ah', 'On multiplie l’intensité par la durée, pas par la capacité.'),
      V('10 Ah', '10 A pendant 1 h.'),
    ] },
    ver: '10 Ah par heure : il faut environ deux heures pour 20 Ah. En pratique, un peu plus, car l’intensité baisse à la fin.',
    q2: 'Le livreur ne dispose que d’une heure. Que peut-il attendre ?',
    options: [
      V('une batterie remplie à moitié environ', 'La charge reçue est proportionnelle à la durée.'),
      F('une batterie pleine, mais à moitié de sa tension', 'La tension varie peu ; c’est la charge qui est partielle.'),
      F('aucune charge utilisable avant deux heures', 'La réaction s’inverse dès que le courant passe.'),
    ] }),
];
