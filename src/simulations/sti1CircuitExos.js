// Exercices de la simulation 471 « Circuit électrique : qui fournit, qui reçoit l'énergie ? » (première STI2D, « Énergie électrique »). Préfixe : sti1circ-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, différent de l'abri du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, première STI2D, « Énergie électrique » ; jamais affichées à l'élève) :
//   [CONV] conventions d'orientation   [LOIS] loi des nœuds, loi des mailles   [TRANSF] signe de la puissance et convention
//   [ENER] puissance moyenne et énergie sur une durée   [APP] branchement des appareils   [MODELE] domaine de validité d'un modèle (résistor)
export const STI1CIRC_DOM = 'Circuit électrique et énergie (1re STI2D)';
const DOM = STI1CIRC_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const objet = (o, titre, lignes) => ({ type: 'sti1Circ', objet: o, titre, lignes });

export const STI1CIRC_SIT = [
  // [CONV] [TRANSF]
  { id: 'sti1circ-sapp-velo', domaine: DOM, niveau: 1, titre: 'Un vélo qui récupère de l’énergie',
    construire: () => ({
      enonce: 'Sur un vélo électrique, le moteur peut aussi recharger la batterie pendant le freinage. Un technicien veut savoir si, pendant un freinage donné, la batterie reçoit ou fournit de l’énergie. Il étudie la batterie en convention récepteur. Le vélo pèse 24 kg, son cadre est noir et la batterie a été achetée en mars.',
      schema: objet('velo', 'Batterie et moteur d’un vélo', ['étude pendant un freinage']),
      etapes: [
        { id: 'dipole', titre: 'Quel dipôle ?', q: 'Quel dipôle le technicien étudie-t-il ?', aide: 'La question porte sur ce qui reçoit ou fournit.',
          o: [V('La batterie du vélo, avec ses deux bornes', 'C’est elle dont on veut connaître le comportement.'), F('La roue arrière qui ralentit au freinage', 'La roue n’est pas un dipôle du circuit.'), F('Le cadre qui supporte le moteur et la batterie', 'Le cadre ne fait pas partie du circuit.')] },
        { id: 'convention', titre: 'Quelle convention ?', q: 'En convention récepteur, comment place-t-on les deux flèches de la batterie ?', aide: 'Comparez les sens des flèches de tension et d’intensité.',
          o: [F('Flèches de tension et d’intensité de même sens', 'C’est la convention générateur.'), V('Flèches de tension et d’intensité de sens opposés', 'C’est la définition de la convention récepteur.'), F('Une flèche de tension, aucune flèche d’intensité', 'Il faut orienter les deux grandeurs.')] },
        { id: 'donnees', titre: 'Quelles données ?', q: 'Que doit-il mesurer pendant le freinage ?', aide: 'La puissance se calcule à partir de deux grandeurs électriques.',
          o: [F('La masse du vélo et la date d’achat de la batterie', 'Ces informations ne donnent pas la puissance.'), F('La résistance du cadre et la couleur des câbles', 'Sans rapport avec la puissance de la batterie.'), V('La tension aux bornes et l’intensité, avec leurs signes', 'La puissance est leur produit, et le signe compte.')] },
        { id: 'relation', titre: 'Comment conclure ?', q: 'Comment saura-t-il que la batterie se recharge ? (on ne calcule pas)', aide: 'La convention choisie donne le sens du signe.',
          o: [V('Il calcule P = U × I : une valeur positive indique qu’elle reçoit', 'En convention récepteur, P positive veut dire « reçoit ».'), F('Il calcule P = U × I : une valeur négative indique qu’elle reçoit', 'En convention récepteur, P négative veut dire « fournit ».'), F('Il regarde seulement U : une tension positive indique qu’elle reçoit', 'La tension ne dit pas dans quel sens va le courant.')] },
      ],
      retenir: ['On choisit d’abord le dipôle et la convention.', 'En convention récepteur, P = U × I positive : le dipôle reçoit.', 'Le signe de l’intensité compte.'],
    }) },
  // [APP]
  { id: 'sti1circ-sapp-mesures', domaine: DOM, niveau: 1, titre: 'Mesurer sur une lampe à pile',
    construire: () => ({
      enonce: 'Un atelier veut connaître la puissance reçue par la lampe d’une balise à pile. Il dispose d’un ampèremètre et d’un voltmètre. La balise est jaune, la pile est neuve et la notice tient sur une page.',
      schema: objet('lampe', 'Une pile et une lampe', ['une seule boucle']),
      etapes: [
        { id: 'grandeurs', titre: 'Quelles grandeurs ?', q: 'Quelles grandeurs faut-il mesurer pour la lampe ?', aide: 'P = U × I.',
          o: [V('La tension aux bornes de la lampe et l’intensité qui la traverse', 'Ce sont les deux facteurs de la puissance.'), F('La tension qui traverse la lampe et l’intensité à ses bornes', 'Une tension est aux bornes, une intensité traverse.'), F('La masse de la lampe et la durée d’allumage', 'Ces grandeurs ne donnent pas la puissance.')] },
        { id: 'ampere', titre: 'Où placer A ?', q: 'Comment brancher l’ampèremètre ?', aide: 'Le courant mesuré doit le traverser.',
          o: [F('En dérivation aux bornes de la lampe', 'C’est le branchement d’un voltmètre.'), V('En série dans la boucle, avec la lampe', 'Le courant de la lampe le traverse.'), F('En dérivation aux bornes de la pile', 'L’ampèremètre ne se branche jamais en dérivation.')] },
        { id: 'volt', titre: 'Où placer V ?', q: 'Comment brancher le voltmètre ?', aide: 'Une tension se mesure entre deux points.',
          o: [F('En série dans la boucle, après la lampe', 'Un voltmètre se branche en dérivation.'), F('Entre la lampe et un point de l’air ambiant', 'Il faut deux points du circuit.'), V('En dérivation, aux deux bornes de la lampe', 'Il mesure la tension entre ces deux bornes.')] },
        { id: 'com', titre: 'La borne COM', q: 'La flèche de la tension pointe de la borne N vers la borne M. Où relier la borne COM du voltmètre ?', aide: 'COM correspond à la base de la flèche.',
          o: [V('Sur la borne N, à la base de la flèche', 'La valeur affichée est alors celle de la flèche choisie.'), F('Sur la borne M, à la pointe de la flèche', 'La valeur affichée changerait de signe.'), F('Sur la borne de la pile la plus proche, au hasard', 'Le signe lu n’aurait plus de sens.')] },
      ],
      retenir: ['Ampèremètre en série, voltmètre en dérivation.', 'La borne COM fixe le signe de la valeur lue.', 'P = U × I, avec U aux bornes et I qui traverse.'],
    }) },
];

export const STI1CIRC_ANA = [
  // [LOIS]
  { id: 'sti1circ-ana-usb', domaine: DOM, titre: 'La clé USB branchée',
    enonce: 'On branche une clé USB sur un ordinateur portable. La tension entre les bornes du port reste la même.',
    schema: objet('usb', 'Clé USB sur un port', ['la clé fonctionne']),
    q: 'Pour l’énergie, que sont l’ordinateur et la clé ?', options: [
      F('La clé fournit de l’énergie et l’ordinateur la reçoit', 'La clé n’a pas de réserve d’énergie à donner.'),
      F('Les deux fournissent de l’énergie au câble qui les relie', 'Si l’un fournit, un autre doit recevoir.'),
      V('L’ordinateur fournit de l’énergie et la clé la reçoit', 'La clé est alimentée par le port : elle se comporte en récepteur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la clé est plus petite que l’ordinateur qui l’alimente', 'La taille ne décide pas du rôle.'),
      V('la clé fonctionne grâce à l’énergie venue du port', 'Un dipôle qui consomme est un récepteur.'),
      F('la tension est la même aux bornes des deux appareils', 'La même tension ne dit pas qui fournit.'),
    ] } },
  // [TRANSF] [CONV]
  { id: 'sti1circ-ana-voiture', domaine: DOM, titre: 'La batterie d’une voiture, avant et après le démarrage',
    enonce: 'La batterie d’une voiture alimente le démarreur. Une fois le moteur lancé, l’alternateur la recharge. La batterie est étudiée en convention récepteur, sa tension reste positive.',
    schema: objet('voiture', 'Batterie et démarreur', ['convention récepteur']),
    q: 'Que fait le signe de l’intensité qui traverse la batterie ?', options: [
      V('Négatif au démarrage, puis positif moteur tournant', 'Elle fournit d’abord, elle reçoit ensuite.'),
      F('Positif au démarrage, puis négatif moteur tournant', 'En convention récepteur, positif veut dire « reçoit ».'),
      F('Positif tout le temps : la batterie ne change pas', 'Le courant change de sens quand elle se recharge.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la tension de la batterie s’inverse quand le moteur tourne', 'La tension reste positive : c’est le courant qui change de sens.'),
      F('le démarreur consomme plus que l’alternateur ne fournit', 'Cela ne dit rien du signe.'),
      V('elle fournit d’abord de l’énergie, puis en reçoit', 'Le signe de P, donc de I, change avec le rôle.'),
    ] } },
  // [LOIS]
  { id: 'sti1circ-ana-guirlande', domaine: DOM, titre: 'Une branche de guirlande est coupée',
    enonce: 'Une guirlande compte trois lampes identiques, chacune dans sa branche, alimentées par la même batterie dont la tension reste constante. Le fil d’une branche est coupé.',
    schema: objet('guirlande', 'Trois lampes en dérivation', ['tension constante']),
    q: 'Que devient l’intensité fournie par la batterie ?', options: [
      F('Elle reste la même : les autres lampes prennent tout le courant', 'La tension ne change pas : chaque lampe restante reçoit la même intensité qu’avant.'),
      V('Elle diminue : il ne reste que deux branches à alimenter', 'La somme des intensités de branche a un terme de moins.'),
      F('Elle devient nulle : un fil coupé arrête toute la guirlande', 'Les autres branches forment toujours des boucles fermées.'),
    ],
    justification: { q: 'Quelle loi le montre ?', options: [
      V('la loi des nœuds : la batterie alimente la somme des branches', 'Une branche en moins, un terme en moins.'),
      F('la loi des mailles : les tensions des trois lampes s’ajoutent', 'Des lampes en dérivation n’ajoutent pas leurs tensions.'),
      F('l’effet Joule : le fil coupé chauffe et garde le courant', 'Aucun courant ne traverse un fil coupé.'),
    ] } },
  // [CONV]
  { id: 'sti1circ-ana-chargeur', domaine: DOM, titre: 'Deux élèves, un même chargeur',
    enonce: 'Deux élèves étudient un chargeur qui alimente un téléphone. Alix choisit la convention générateur, Sacha la convention récepteur. Leurs mesures sont justes.',
    schema: objet('chargeur', 'Chargeur et téléphone', ['le téléphone se charge']),
    q: 'Quels signes trouvent-ils pour la puissance du chargeur ?', options: [
      F('Alix et Sacha trouvent tous deux une puissance positive', 'Deux conventions différentes donnent des signes opposés.'),
      F('Alix trouve une puissance négative, Sacha une positive', 'En convention générateur, positif veut dire « fournit ».'),
      V('Alix trouve une puissance positive, Sacha une négative', 'Le chargeur fournit : positif en convention générateur, négatif en convention récepteur.'),
    ],
    justification: { q: 'Qu’en conclure sur le chargeur ?', options: [
      V('pour les deux, il fournit de l’énergie au téléphone', 'La convention change l’écriture, pas la réalité.'),
      F('pour Sacha, il reçoit de l’énergie du téléphone', 'P négative en convention récepteur veut dire « fournit ».'),
      F('pour les deux, on ne peut pas savoir qui fournit', 'Le signe et la convention suffisent.'),
    ] } },
];

export const STI1CIRC_VAL = [
  // [ENER]
  P({ id: 'sti1circ-val-externe', domaine: DOM, niveau: 2, titre: 'Une batterie externe de 100 W ?', plausible: false,
    enonce: 'Une publicité annonce : « notre batterie externe délivre 100 W ». Sa prise indique 5 V et 2 A au maximum.',
    schema: objet('externe', 'Batterie externe', ['5 V ; 2 A au maximum']),
    reperes: [['Tension de la prise', '5 V'], ['Intensité maximale', '2 A']],
    estimation: { q: 'Quelle puissance la prise peut-elle fournir au maximum ?', aide: 'La puissance électrique est un produit.', conclusion: 'P = U × I = 5 × 2 = 10 W.', options: [
      F('environ 2,5 W', 'La puissance est un produit, pas un quotient.'),
      V('environ 10 W', 'P = 5 × 2.'),
      F('environ 100 W', 'Il faudrait 20 A sous 5 V.'),
    ] },
    ver: 'La prise fournit 10 W au maximum, dix fois moins qu’annoncé : ce n’est pas plausible.',
    q2: 'Comment obtenir une puissance plus grande avec une prise de ce type ?',
    options: [
      V('augmenter la tension ou l’intensité autorisées', 'P = U × I : il faut agir sur l’un des deux.'),
      F('utiliser la batterie pendant plus longtemps', 'La durée change l’énergie, pas la puissance.'),
      F('choisir un câble de raccordement plus long', 'La longueur du câble n’ajoute pas de puissance.'),
    ] }),
  // [LOIS] [TRANSF]
  P({ id: 'sti1circ-val-bilan', domaine: DOM, niveau: 2, titre: 'Un bilan de puissances qui interroge', plausible: false,
    enonce: 'Un élève mesure un montage : la source fournit 24 W, la lampe reçoit 18 W et le ventilateur reçoit 10 W. Il n’y a rien d’autre dans le circuit.',
    schema: objet('sources', 'Source, lampe et ventilateur', ['aucun autre dipôle']),
    reperes: [['Puissance fournie', '24 W'], ['Lampe', '18 W reçus'], ['Ventilateur', '10 W reçus']],
    estimation: { q: 'Quelle puissance les récepteurs reçoivent-ils en tout ?', aide: 'Les puissances reçues s’ajoutent.', conclusion: '18 + 10 = 28 W, plus que les 24 W fournis.', options: [
      F('environ 8 W', 'Les puissances reçues s’ajoutent, elles ne se retranchent pas.'),
      F('environ 24 W', 'C’est la puissance fournie, pas la somme des puissances reçues.'),
      V('environ 28 W', '18 W et 10 W.'),
    ] },
    ver: 'Les récepteurs ne peuvent pas recevoir 28 W quand la source n’en fournit que 24 : au moins une mesure est fausse.',
    q2: 'Si la source et la lampe sont bien mesurées, que reçoit le ventilateur ?',
    options: [
      F('une puissance de 42 W', 'On retranche la lampe de la puissance fournie.'),
      V('une puissance de 6 W', '24 − 18 = 6 W.'),
      F('une puissance de 10 W', 'C’est la valeur qui rend le bilan impossible.'),
    ] }),
  // [MODELE]
  P({ id: 'sti1circ-val-resistor', domaine: DOM, niveau: 2, titre: 'Le résistor et ses mesures', plausible: false,
    enonce: 'Pour un résistor, les mesures jusqu’à 0,4 A suivent U = R × I avec R = 10 Ω. À 2,0 A, le résistor est brûlant et on mesure 26 V. Un élève affirme : « la loi U = 10 × I reste valable à 2,0 A ».',
    schema: objet('mesures', 'Mesures sur un résistor', ['points alignés jusqu’à 0,4 A']),
    reperes: [['Modèle', 'U = 10 × I'], ['Mesure à 2,0 A', '26 V']],
    estimation: { q: 'Quelle tension le modèle prévoit-il à 2,0 A ?', aide: 'Appliquez la loi au courant de 2,0 A.', conclusion: 'U = 10 × 2,0 = 20 V, alors qu’on mesure 26 V.', options: [
      V('environ 20 V', '10 × 2,0.'),
      F('environ 5 V', 'La résistance multiplie l’intensité.'),
      F('environ 26 V', 'C’est la mesure, pas la prévision du modèle.'),
    ] },
    ver: 'L’écart de 6 V montre que le modèle ne convient plus à cette intensité : on est hors de son domaine de validité.',
    q2: 'Dans quel cas peut-on utiliser ce modèle en confiance ?',
    options: [
      F('pour toute intensité, c’est une loi d’Ohm', 'Un modèle n’est validé que sur les mesures faites.'),
      F('seulement quand le résistor est brûlant', 'C’est justement là qu’il s’écarte des mesures.'),
      V('pour des intensités allant jusqu’à 0,4 A', 'C’est l’intervalle où les mesures le confirment.'),
    ] }),
];
