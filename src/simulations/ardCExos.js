// Exercices ANA et VAL de la simulation 465 « Apprendre Arduino (3) : lire et modifier le programme » (première STL, SPCL, chaîne de mesure). Préfixe : ard3-.
// Simulation qualitative (pas de calcul) : pas de S'APP ni de REA, comme pour la 462 et la 463.
// Capacités visées (BO 1STL SPCL, « Chaîne de mesure », jamais affichées) :
//   « Utiliser un microcontrôleur pour afficher la valeur de la mesure. »
//   « Différencier un signal analogique d'un signal numérique. »
export const ARD3_DOM = 'Lire et modifier le programme d’une carte Arduino';
const DOM = ARD3_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ARD3_ANA = [
  // Erreur visée : « toutes les lignes du programme se répètent ».
  { id: 'ard3-ana-setup', domaine: DOM, titre: 'Ce que montre le moniteur série',
    enonce: 'Le programme d’une carte contient, dans setup(), les lignes Serial.begin(9600); puis Serial.println("Début");. Dans loop(), il contient Serial.println(analogRead(A0)); puis delay(1000);. Le moniteur série est réglé à 9600 bauds.',
    q: 'Que montre le moniteur série au bout de 5 secondes ?', options: [
      F('« Début » cinq fois, chaque fois suivi d’une valeur', 'La ligne « Début » est dans setup(), qui n’est lu qu’une fois.'),
      F('cinq valeurs de A0, sans le mot « Début »', 'setup() est bien lu, une fois, au démarrage : « Début » s’affiche.'),
      V('« Début » une fois, puis environ cinq valeurs de A0', 'setup() une fois au démarrage, puis une valeur par tour de loop(), qui dure 1 s.'),
      F('« Début » une fois, puis une seule valeur de A0', 'loop() se répète sans fin : une nouvelle valeur arrive à chaque tour.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la carte relit tout le programme depuis le début à chaque seconde écoulée', 'Seul loop() se répète ; setup() n’est lu qu’au démarrage.'),
      F('le moniteur efface les lignes déjà affichées et garde la dernière', 'Le moniteur garde les lignes reçues les unes sous les autres.'),
      V('setup() est lu une seule fois ; loop() se répète, un tour par seconde', 'Un tour de loop() dure environ delay(1000), soit 1 s.'),
    ] } },
  // Erreur visée : « delay compte en secondes ».
  { id: 'ard3-ana-delay', domaine: DOM, titre: 'Changer la durée d’un delay',
    enonce: 'Dans loop(), une LED est allumée par digitalWrite(8, HIGH);, puis on attend delay(500);, on l’éteint par digitalWrite(8, LOW); et on attend delay(500);. Un élève remplace les deux delay(500); par delay(2000);.',
    q: 'Que fait maintenant la LED ?', options: [
      V('allumée 2 s, puis éteinte 2 s : un clignotement plus lent', 'delay(2000) attend 2 000 ms, soit 2 s, au lieu de 0,5 s.'),
      F('elle clignote plus vite, car le nombre écrit dans delay est plus grand', 'Le nombre est une durée d’attente : plus il est grand, plus on attend.'),
      F('elle reste allumée 2 000 secondes', 'delay compte en millisecondes, pas en secondes.'),
      F('elle ne change pas : delay n’agit pas sur la LED', 'La LED garde son état pendant l’attente : plus d’attente, clignotement plus lent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('delay(n) fait clignoter la LED n fois par seconde', 'delay n’allume rien : il fait seulement attendre.'),
      V('delay(n) attend n millisecondes ; la LED garde son état', '2 000 ms = 2 s : chaque état dure 2 s.'),
      F('delay(n) fait attendre n secondes avant la ligne suivante', 'L’unité de delay est la milliseconde.'),
    ] } },
  // Erreur visée : « la faute est toujours sur la ligne signalée ».
  { id: 'ard3-ana-pv', domaine: DOM, titre: 'Un message du compilateur',
    enonce: 'Un élève vérifie son programme pour une carte Uno. Le logiciel affiche : « error: expected \';\' before \'digitalWrite\' » et signale la ligne 12, qui contient digitalWrite(8, LOW);. La ligne 11 contient delay(500) et la ligne 12 est écrite sans faute.',
    q: 'Où faut-il corriger ?', options: [
      F('à la ligne 12 : il faut un point-virgule avant digitalWrite', 'La ligne 12 est juste ; un point-virgule en début de ligne ne corrige rien.'),
      F('nulle part : le message disparaîtra au prochain essai', 'Le compilateur refusera le programme tant que la faute reste.'),
      F('à la ligne 1 : le compilateur numérote mal les lignes', 'Le numéro est celui où le compilateur s’est aperçu du problème.'),
      V('fin de la ligne 11 : point-virgule oublié après delay(500)', 'Le compilateur s’en aperçoit en lisant le mot suivant, sur la ligne 12.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il voit l’oubli en lisant le mot suivant, ligne 12', 'D’où le message « expected \';\' before \'digitalWrite\' » sur la ligne 12.'),
      F('chaque ligne doit commencer par un point-virgule', 'Le point-virgule termine une instruction ; il ne la commence pas.'),
      F('le message désigne toujours la ligne qui suit la ligne vide la plus proche', 'Il désigne l’endroit où le compilateur a vu le problème.'),
    ] } },
  // Erreur visée : confondre le rôle de digitalWrite (deux états) et d'analogRead (nombre de 0 à 1 023).
  { id: 'ard3-ana-numerique', domaine: DOM, titre: 'Deux états ou un nombre ?',
    enonce: 'Dans un programme, on trouve digitalWrite(8, HIGH); et Serial.println(analogRead(A0));. Le moniteur série affiche une valeur N = 700.',
    q: 'D’où vient cette valeur N = 700 ?', options: [
      F('de digitalWrite(8, HIGH), qui envoie la valeur 700 vers la LED', 'digitalWrite impose seulement deux états, 5 V ou 0 V.'),
      V('d’analogRead(A0) : tension de A0 convertie en nombre', 'La tension du capteur, analogique, devient un nombre entier : un signal numérique.'),
      F('de Serial.println seul, qui compte les lignes envoyées', 'println envoie la valeur qu’on lui donne ; il ne compte rien.'),
      F('de delay, qui mesure le temps écoulé en millisecondes', 'Il n’y a pas de delay dans ces lignes, et delay ne mesure rien.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('digitalWrite et analogRead donnent tous deux un nombre de 0 à 1 023', 'digitalWrite ne donne aucun nombre : il impose HIGH ou LOW.'),
      F('une broche numérique peut prendre toutes les valeurs de tension', 'Une sortie numérique n’a que deux états.'),
      V('sortie numérique : deux états ; analogRead : 1 024 nombres', 'La tension de A0 varie continûment ; la carte la représente par un entier N.'),
    ] } },
];

export const ARD3_VAL = [
  P({ id: 'ard3-val-delay1', domaine: DOM, niveau: 1, titre: 'delay(1) pour une seconde', plausible: false,
    enonce: 'Un élève veut une LED allumée 1 seconde, puis éteinte 1 seconde. Il écrit delay(1); après digitalWrite(8, HIGH); et après digitalWrite(8, LOW);. Il annonce : « Ma LED clignote bien, une fois par seconde ».',
    reperes: [['delay(n)', 'attend n millisecondes'], ['Œil humain', 'ne voit plus le clignotement au-delà d’environ 25 changements par seconde']],
    estimation: { q: 'Que s’attend-on à voir avec delay(1) ?', aide: 'Combien de temps dure delay(1) ? Combien de changements par seconde cela donne-t-il ?', conclusion: 'La LED change d’état 1 000 fois par seconde : elle paraît allumée en continu. L’annonce n’est pas plausible.', options: [
      V('une LED qui paraît allumée en continu', 'delay(1) n’attend qu’une milliseconde : bien trop rapide pour l’œil.'),
      F('une LED qui clignote une fois par seconde', 'Ce serait le cas avec delay(1000).'),
      F('une LED éteinte : delay(1) n’est pas une durée possible', 'delay(1) est accepté : il attend 1 ms.'),
    ] },
    ver: 'delay compte en millisecondes : delay(1) attend 1 ms. La LED change d’état 1 000 fois par seconde et paraît allumée en continu. Pour 1 seconde, il fallait delay(1000).',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il a compté delay en secondes au lieu de millisecondes', 'delay(1) = 1 ms ; une seconde, c’est delay(1000).'),
      F('il a oublié le point-virgule à la fin de chaque delay(1)', 'Le programme compile : l’erreur n’est pas une faute d’écriture.'),
      F('il a branché la LED sur une broche analogique de la carte', 'Le câblage n’est pas en cause : c’est la durée qui est fausse.'),
    ] }),
  P({ id: 'ard3-val-titre', domaine: DOM, niveau: 1, titre: 'Un titre au-dessus des mesures', plausible: true,
    enonce: 'Un élève ajoute la ligne Serial.println("Mesure de A0"); dans setup(), juste après Serial.begin(9600);. Dans loop(), le programme envoie une valeur de A0 par seconde. Il annonce : « Le titre s’affiche une seule fois, tout en haut, puis les valeurs défilent dessous ».',
    reperes: [['setup()', 'lu une seule fois, au démarrage'], ['loop()', 'répété sans fin']],
    estimation: { q: 'Combien de fois s’attend-on à voir le titre ?', aide: 'Dans quel bloc la ligne du titre est-elle écrite ?', options: [
      V('une seule fois, au démarrage, au-dessus des valeurs', 'setup() n’est lu qu’une fois, et la liaison est déjà ouverte.'),
      F('une fois par seconde, avant chaque valeur', 'Ce serait le cas si la ligne était dans loop().'),
      F('jamais : un texte entre guillemets n’est pas envoyé', 'println envoie le texte entre guillemets tel quel.'),
    ] },
    ver: 'La ligne est dans setup(), après Serial.begin : elle est lue une seule fois, au démarrage, quand la liaison est ouverte. Le titre s’affiche une fois, au-dessus des valeurs envoyées ensuite par loop().',
    q2: 'Qu’est-ce qui rend l’annonce plausible ?',
    options: [
      F('println envoie toujours un texte une seule fois par programme', 'Dans loop(), le même println enverrait le titre à chaque tour.'),
      V('setup() n’est lu qu’une fois, après Serial.begin', 'Le titre part une fois, avant les mesures.'),
      F('le moniteur série supprime les lignes répétées à l’identique', 'Le moniteur affiche toutes les lignes reçues.'),
    ] }),
  P({ id: 'ard3-val-pinmode', domaine: DOM, niveau: 2, titre: 'pinMode en commentaire', plausible: false,
    enonce: 'Un élève met deux barres obliques devant pinMode(8, OUTPUT); dans setup(). Le reste du programme fait clignoter la broche 8 avec digitalWrite. Il annonce : « Ma LED clignote toujours, aussi brillante qu’avant ».',
    reperes: [['//', 'la suite de la ligne est ignorée par la carte'], ['pinMode(8, OUTPUT)', 'fait de la broche 8 une sortie qui impose 5 V ou 0 V']],
    estimation: { q: 'Que s’attend-on à voir sans pinMode(8, OUTPUT) ?', aide: 'La ligne en commentaire est-elle encore exécutée ? Que devient la broche 8 sans elle ?', conclusion: 'Sans pinMode, la broche 8 n’est pas une sortie : la LED ne reçoit qu’un très faible courant. L’annonce n’est pas plausible.', options: [
      F('une LED aussi brillante qu’avant : pinMode ne sert à rien ici', 'pinMode(8, OUTPUT) fait de la broche une vraie sortie.'),
      V('une LED presque éteinte : la broche 8 n’est plus une sortie', 'digitalWrite(8, HIGH) ne branche alors qu’une résistance interne de tirage.'),
      F('un message d’erreur du compilateur', 'Le programme compile : une ligne en commentaire est simplement ignorée.'),
    ] },
    ver: 'La ligne en commentaire est ignorée : la broche 8 n’est pas une sortie. digitalWrite(8, HIGH) ne fait alors que brancher une résistance interne de tirage vers 5 V : la LED ne reçoit qu’un très faible courant et reste presque éteinte.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      F('il croit qu’un commentaire provoque une erreur de compilation', 'Il n’a pas dit cela : il annonce une LED aussi brillante.'),
      F('il a mis le commentaire dans loop() au lieu de setup()', 'La ligne est bien dans setup().'),
      V('il pense que la ligne en commentaire est encore exécutée', 'Une ligne précédée de // est ignorée : la broche 8 n’est plus déclarée en sortie.'),
    ] }),
];
