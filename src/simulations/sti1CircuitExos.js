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
      enonce: 'Sur un vélo électrique, le moteur peut recharger la batterie au freinage. Un technicien veut savoir si, pendant un freinage, la batterie de 36 V reçoit de l’énergie. Il l’étudie en convention récepteur. Le vélo pèse 24 kg, son cadre est noir, la batterie date de mars.',
      schema: objet('velo', 'Batterie et moteur d’un vélo', ['étude pendant un freinage']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche le technicien ?', aide: 'Relisez la deuxième phrase.',
          o: [V('Le sens du transfert d’énergie, en W', 'Le signe de la puissance donne le sens.'), F('La durée totale du freinage, en s', 'La durée n’est pas demandée.'), F('La charge de la batterie, en Ah', 'La charge n’est pas cherchée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Il étudie la batterie et ses grandeurs électriques.',
          o: [F('La tension de la batterie', 'Elle entre dans la puissance.'), V('La masse du vélo, 24 kg', 'Elle ne dit rien du courant.'), F('La convention choisie', 'Elle fixe le sens des flèches.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter les grandeurs à mesurer ?', aide: 'Deux grandeurs donnent la puissance.',
          o: [F('P en volts et U en watts, sans leur signe', 'Les unités sont échangées.'), F('I en V et U en A, sans le signe', 'L’intensité ne se mesure pas en volts.'), V('U en V et I en A, avec leur signe', 'U et I signés donnent le signe de P.')] },
      ],
      retenir: ['On choisit d’abord le dipôle et la convention.', 'En récepteur, une puissance positive veut dire qu’il reçoit.'],
    }) },
  // [APP]
  { id: 'sti1circ-sapp-mesures', domaine: DOM, niveau: 1, titre: 'Mesurer sur une lampe à pile',
    construire: () => ({
      enonce: 'Un atelier veut la puissance reçue par la lampe d’une balise à pile. Il dispose d’un ampèremètre et d’un voltmètre. La balise est jaune, la pile neuve affiche 4,5 V et la notice tient sur une page.',
      schema: objet('lampe', 'Une pile et une lampe', ['une seule boucle']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Relisez la première phrase.',
          o: [F('Une tension, en volts', 'La tension est une mesure intermédiaire.'), V('Une puissance, en watts', 'C’est l’énergie reçue chaque seconde.'), F('Une intensité, en ampères', 'L’intensité est une mesure intermédiaire.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle ne remplace pas la mesure ?', aide: 'La lampe reçoit la tension à ses propres bornes.',
          o: [F('La tension lue sur le voltmètre', 'C’est la mesure à garder.'), F('L’intensité lue sur l’ampèremètre', 'C’est la mesure à garder.'), V('Les 4,5 V inscrits sur la pile', 'En fonctionnement, la tension réelle se mesure.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment brancher les deux appareils ?', aide: 'L’un se met dans la boucle, l’autre à côté.',
          o: [V('A en série, V en dérivation', 'L’ampèremètre mesure le courant qui passe, le voltmètre la tension.'), F('A en dérivation, V en série', 'Les deux places sont échangées.'), F('Les deux en série dans la boucle', 'Le voltmètre coupe presque le courant en série.')] },
      ],
      retenir: ['Ampèremètre en série, voltmètre en dérivation.', 'La puissance vient de la tension et de l’intensité.'],
    }) },
];

export const STI1CIRC_ANA = [
  // [LOIS]
  { id: 'sti1circ-ana-usb', domaine: DOM, titre: 'La clé USB branchée',
    enonce: 'Sur un ordinateur portable, on remplace une clé USB par un disque dur externe qui demande une puissance plus grande. La tension du port reste la même.',
    schema: objet('usb', 'Clé USB sur un port', ['la clé fonctionne']),
    q: 'Que devient l’intensité fournie par le port ?', options: [
      F('Elle reste la même', 'La puissance demandée a changé.'), V('Elle augmente', 'Plus de puissance à la même tension.'), F('Elle diminue pour protéger le port', 'Le port fournit ce que l’appareil demande.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la tension du port monte toute seule avec l’appareil', 'L’énoncé dit que la tension ne change pas.'), F('un port envoie toujours le même courant à tout appareil', 'Le courant dépend de l’appareil branché.'), V('à tension égale, plus de puissance demande plus de courant', 'La puissance est le produit de la tension et de l’intensité.')] } },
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
    enonce: 'Une guirlande compte trois lampes identiques, chacune dans sa branche, sur une batterie de tension constante. On retire l’une des lampes.',
    schema: objet('guirlande', 'Trois lampes en dérivation', ['tension constante']),
    q: 'Que devient l’intensité fournie par la batterie ?', options: [
      F('Elle reste la même', 'Les lampes restantes ne prennent pas plus.'), F('Elle devient nulle', 'Les deux autres branches restent fermées.'), V('Elle diminue', 'Il ne reste que deux branches à alimenter.')],
    justification: { q: 'Pourquoi ?', options: [
      F('les deux lampes restantes reçoivent une tension plus faible', 'Chaque branche garde la tension de la batterie.'), V('la batterie alimente la somme des deux branches restantes', 'C’est la loi des nœuds.'), F('le courant de la branche retirée passe dans les autres', 'Chaque branche appelle son propre courant.')] } },
  // [CONV]
  { id: 'sti1circ-ana-chargeur', domaine: DOM, titre: 'Deux élèves, un même chargeur',
    enonce: 'Une élève étudie un chargeur qui alimente un téléphone. En convention générateur, elle trouve une puissance positive. Sans toucher au montage, elle change de convention et passe en récepteur.',
    schema: objet('chargeur', 'Chargeur et téléphone', ['le téléphone se charge']),
    q: 'Que devient la puissance calculée pour le chargeur ?', options: [
      V('Elle devient négative', 'Seul le signe écrit change.'), F('Elle reste positive', 'La convention change le signe.'), F('Elle devient nulle', 'Le chargeur fournit toujours de l’énergie.')],
    justification: { q: 'Pourquoi ?', options: [
      F('le chargeur se met alors à recevoir de l’énergie', 'Rien n’a changé dans le montage.'), F('le courant change de sens avec la convention choisie', 'La convention n’agit pas sur le courant.'), V('la convention change le signe, pas le transfert réel', 'Le chargeur fournit toujours au téléphone.')] } },
];

export const STI1CIRC_VAL = [
  // [ENER]
  P({ id: 'sti1circ-val-externe', domaine: DOM, niveau: 2, titre: 'Une batterie externe de 100 W ?', plausible: false,
    enonce: 'Une publicité annonce : « notre batterie externe délivre 100 W ». Sa prise indique 5 V et 2 A au maximum.',
    schema: objet('externe', 'Batterie externe', ['5 V ; 2 A au maximum']),
    reperes: [['Tension de la prise', '5 V'], ['Intensité maximale', '2 A']],
    estimation: { q: 'Quelle puissance la prise peut-elle fournir au maximum ?', aide: 'La puissance électrique est un produit.', conclusion: 'P = U × I = 5 × 2 = 10 W.', options: [
      F('environ 2,5 W', 'La puissance est un produit, pas un quotient.'),
      V('environ 10 W', '5 V multiplié par 2 A.'),
      F('environ 100 W', 'Il faudrait 20 A sous 5 V.'),
    ] },
    ver: 'La prise fournit 10 W au maximum, dix fois moins qu’annoncé : ce n’est pas plausible.',
    q2: 'Quelle erreur la publicité fait-elle ?',
    options: [F('Elle confond la tension avec l’intensité', 'Les deux sont bien distinguées sur la prise.'), V('Elle annonce plus que la prise ne fournit', 'La prise plafonne à dix watts.'), F('Elle oublie la longueur du câble utilisé', 'Le câble ne fixe pas la puissance.')] }),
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
    q2: 'Quelle erreur révèle ce bilan ?',
    options: [F('La source fournit toujours trop peu', 'Une source fournit ce que le circuit reçoit.'), F('Deux récepteurs ne s’additionnent pas', 'Leurs puissances reçues s’ajoutent bien.'), V('Au moins une des mesures est fausse', 'Les récepteurs ne créent pas de puissance.')] }),
  // [MODELE]
  P({ id: 'sti1circ-val-resistor', domaine: DOM, niveau: 2, titre: 'Le résistor et ses mesures', plausible: false,
    enonce: 'Pour un résistor, les mesures jusqu’à 0,4 A suivent U = R × I avec R = 10 Ω. À 2,0 A, le résistor est brûlant et on mesure 26 V. Un élève affirme : « la loi U = 10 × I reste valable à 2,0 A ».',
    schema: objet('mesures', 'Mesures sur un résistor', ['points alignés jusqu’à 0,4 A']),
    reperes: [['Résistor chauffé', 'sa résistance peut changer'], ['Modèle', 'établi à faible intensité']],
    estimation: { q: 'Quelle tension le modèle prévoit-il à 2,0 A ?', aide: 'Appliquez la loi au courant de 2,0 A.', conclusion: 'U = 10 × 2,0 = 20 V, alors qu’on mesure 26 V.', options: [
      V('environ 20 V', '10 Ω multiplié par 2,0 A.'),
      F('environ 5 V', 'La résistance multiplie l’intensité.'),
      F('environ 26 V', 'C’est la mesure, pas la prévision du modèle.'),
    ] },
    ver: 'L’écart de 6 V montre que le modèle ne convient plus à cette intensité : on est hors de son domaine de validité.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [V('Il sort du domaine de validité du modèle', 'La loi n’est établie que jusqu’à 0,4 A.'), F('Il a inversé la tension et l’intensité du modèle', 'La relation est écrite dans le bon sens.'), F('Il a mal lu la valeur de la résistance', '10 Ω est bien la valeur du modèle.')] }),
];
