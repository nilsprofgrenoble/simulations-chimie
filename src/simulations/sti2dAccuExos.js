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
      enonce: 'La notice d’une perceuse montre un élément de sa batterie lithium-ion : « En marche, les électrons sortent par le pôle −. Des ions lithium traversent l’élément. Sur le socle, tout se passe en sens inverse, mais les pôles ne changent pas. » La perceuse pèse 1,8 kg.',
      schema: dessin('reperes', 'Un élément de la batterie', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on retrouver sur le schéma ?', aide: 'Les légendes sont effacées.',
          o: [V('Le nom des parties A, B et C', 'On associe chaque repère à la notice.'), F('La masse de la perceuse, en kg', 'La masse est déjà donnée.'), F('La durée de la recharge complète, en h', 'La notice n’en parle pas.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'La batterie est décrite par ses pôles et ses ions.',
          o: [F('La sortie des électrons', 'Elle repère le pôle −.'), V('La masse de 1,8 kg', 'Elle ne change pas le fonctionnement.'), F('Le passage des ions', 'Il repère l’électrolyte.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter ce qui se passe au pôle − en marche ?', aide: 'Des électrons y sont libérés.',
          o: [F('Une réduction', 'La réduction capte des électrons.'), F('Une dissolution du fil', 'Le fil ne se dissout pas.'), V('Une oxydation', 'Des électrons sont cédés.')] },
      ],
      retenir: ['En décharge, les électrons sortent par le pôle −.', 'À la charge, la réaction s’inverse, pas les pôles.'],
    }) },
  // [BILAN]
  { id: 'sti2accu-sapp-etiquette', domaine: DOM, niveau: 1, titre: 'L’étiquette d’une batterie d’outillage',
    construire: () => ({
      enonce: 'Une menuisière achète une batterie pour sa scie sauteuse. L’étiquette donne des valeurs dont les noms sont effacés. Elle veut trouver la durée d’une recharge complète.',
      schema: dessin('etiquette', 'L’étiquette de la batterie', { lignes: ['Batterie Li-ion'], donnees: [['18 V', '4,0 Ah'], ['0,65 kg', '2,0 A'], ['21 V max', '']] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-elle, et en quelle unité ?', aide: 'Relisez la dernière phrase.',
          o: [F('Une charge, en ampères-heures', 'La charge est sur l’étiquette.'), V('Une durée, en heures', 'La recharge dure un certain temps.'), F('Une tension, en volts', 'La tension n’est pas cherchée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle valeur est un piège : elle ne sert pas à la durée ?', aide: 'La durée dépend de la charge et du courant du chargeur.',
          o: [F('La capacité, en Ah', 'C’est la charge à fournir.'), F('L’intensité du chargeur, en A', 'C’est le courant qui charge.'), V('La masse, en kg', 'Elle ne change pas la durée de charge.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la capacité de la batterie ?', aide: 'Des ampères-heures, c’est une charge.',
          o: [V('Q = 4,0 Ah', 'La capacité est une charge.'), F('I = 4,0 Ah', 'I est une intensité, en ampères.'), F('U = 4,0 Ah', 'U est une tension, en volts.')] },
      ],
      retenir: ['La capacité, en Ah, est une charge.', 'La durée vient de la capacité et du courant.'],
    }) },
];

export const STI2ACCU_ANA = [
  // [OXRED]
  { id: 'sti2accu-ana-voiture', domaine: DOM, titre: 'La batterie de la voiture',
    enonce: 'La batterie au plomb d’une voiture alimente le démarreur : au pôle +, PbO₂ devient PbSO₄. Une fois le moteur lancé, l’alternateur la recharge : le courant change de sens.',
    schema: dessin('voiture', 'La batterie de démarrage'),
    q: 'Que devient le sulfate de plomb au pôle + ?', options: [
      V('Il redevient du PbO₂', 'La charge inverse la réaction.'), F('Il se change en plomb Pb', 'Le plomb se forme au pôle −.'), F('Il reste sans réagir', 'La recharge le consomme.')],
    justification: { q: 'Pourquoi ?', options: [
      F('les deux pôles s’échangent à la charge', 'Les pôles ne changent pas.'), F('l’alternateur apporte de nouveaux atomes de plomb', 'Il ne fait circuler que des électrons.'), V('la charge inverse la réaction de la décharge', 'Au pôle + a lieu une oxydation.')] } },
  // [OXRED]
  { id: 'sti2accu-ana-telephone', domaine: DOM, titre: 'Le téléphone branché la nuit',
    enonce: 'Un téléphone contient un accumulateur lithium-ion, de pôle − en graphite. Il fonctionne sur sa batterie, puis on le branche au chargeur : le courant change de sens.',
    schema: dessin('telephone', 'Le téléphone et son chargeur'),
    q: 'Le soir, où vont les ions lithium ?', options: [
      F('Vers le pôle +, comme dans la journée', 'Dans la journée, oui. Le chargeur inverse le sens.'),
      V('Vers le graphite, au pôle −', 'Ils retournent se loger entre les feuillets.'),
      F('Vers le chargeur', 'Les ions restent toujours dans l’accumulateur.'),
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
    enonce: 'Dans un chargeur prévu pour quatre accumulateurs, un élève remplace par erreur l’un d’eux par une pile alcaline, puis le branche.',
    schema: dessin('pilechargeur', 'Le chargeur à quatre places'),
    q: 'Que risque-t-il de se passer pour la pile ?', options: [
      F('Elle charge vite', 'Sa réaction n’est pas prévue pour être inversée.'), F('Elle bloque simplement la charge', 'Du courant la traverse quand même.'), V('Elle peut fuir ou éclater', 'Elle n’est pas conçue pour la charge.')],
    justification: { q: 'Pourquoi ?', options: [
      V('seul l’accumulateur est conçu pour inverser sa réaction', 'La pile ne l’est pas.'), F('dans une pile alcaline il n’y a pas de réaction chimique', 'Une pile fonctionne par réaction chimique.'), F('une pile alcaline n’a ni pôle + ni pôle − bien définis', 'Elle a bien deux pôles.')] } },
];

export const STI2ACCU_VAL = [
  // [OXRED]
  P({ id: 'sti2accu-val-poles', domaine: DOM, niveau: 2, titre: 'Les pôles d’une trottinette', plausible: false,
    enonce: 'Sur un forum consacré aux trottinettes de 36 V, un utilisateur écrit : « Pendant la charge, tout s’inverse dans l’accumulateur. Le pôle − devient donc le pôle +. »',
    schema: dessin('trottinette', 'La trottinette et son accumulateur'),
    reperes: [['Graphite', 'électrode qui accueille le lithium'], ['Charge', 'réaction inverse de la décharge']],
    estimation: { q: 'Qu’est-ce qui change au pôle − quand on branche le chargeur ?', aide: 'Comparez les deux demi-équations.', conclusion: 'La réaction s’inverse : l’oxydation devient une réduction.', options: [
      F('Le matériau de l’électrode', 'C’est du graphite dans les deux cas.'),
      V('Le sens de la réaction', 'La même demi-équation se lit dans l’autre sens.'),
      F('La place de l’électrode', 'Rien ne se déplace, sauf les ions et les électrons.'),
    ] },
    ver: 'La réaction s’inverse, mais les pôles restent les mêmes : le graphite est toujours le pôle −. C’est pourquoi les bornes sont marquées − et + une fois pour toutes.',
    q2: 'Quelle erreur l’internaute fait-il ?',
    options: [V('Les pôles ne changent pas à la charge', 'Seul le sens de la réaction change.'), F('La batterie ne peut pas être rechargée', 'Un accumulateur se recharge.'), F('Le chargeur fournit une tension alternative', 'La charge se fait en courant continu.')] }),
  // [BILAN]
  P({ id: 'sti2accu-val-masse', domaine: DOM, niveau: 2, titre: 'Une batterie plus lourde une fois chargée ?', plausible: false,
    enonce: 'Un jardinier pèse la batterie lithium-ion de sa tondeuse, d’abord vide, puis pleine, sur deux balances différentes. Il trouve 2,40 kg, puis 2,45 kg. Il conclut : « Les 50 g en plus, c’est le lithium apporté par le chargeur. »',
    schema: dessin('tondeuse', 'La tondeuse et sa batterie'),
    reperes: [['Entre chargeur et batterie', 'deux fils métalliques'], ['Balance de ménage', 'précise à quelques grammes près']],
    estimation: { q: 'D’où vient le lithium qui se loge dans le graphite ?', aide: 'Cherchez le lithium parmi les réactifs de la charge.', conclusion: 'Le lithium était déjà dans la batterie, dans l’autre électrode.', options: [
      V('De l’autre électrode', 'Il quitte LiFePO₄ et traverse l’électrolyte.'),
      F('Du chargeur, par les fils', 'Seuls des électrons circulent dans les fils.'),
      F('De l’air qui entoure la batterie', 'La batterie est fermée.'),
    ] },
    ver: 'Le lithium passe d’une électrode à l’autre sans quitter la batterie. La masse totale ne change pas.',
    q2: 'Quelle erreur le jardinier fait-il ?',
    options: [F('Il oublie la masse des fils de charge', 'Les fils ne sont pas pesés.'), V('Il croit que le chargeur apporte du lithium', 'Le chargeur ne fait circuler que des électrons.'), F('Il confond la masse avec la capacité', 'Il mesure bien une masse.')] }),
  // [BILAN]
  P({ id: 'sti2accu-val-duree', domaine: DOM, niveau: 2, titre: 'La pause du vélo cargo', plausible: true,
    enonce: 'Un livreur utilise un vélo cargo. À midi, sa batterie de 20 Ah est presque vide. Le vendeur du chargeur annonce : « Avec 10 A, elle est pleine en deux heures environ. »',
    schema: dessin('cargo', 'Le vélo cargo et son chargeur'),
    reperes: [['Vélo cargo', 'batterie de 10 à 30 Ah'], ['Fin de charge', 'l’intensité diminue']],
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
