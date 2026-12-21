// Exercices ANA et VAL de la simulation 466 « Apprendre Arduino (4) : piloter la carte depuis l'ordinateur » (première STL, SPCL, chaîne de mesure). Préfixe : ard4-.
// Simulation qualitative (pas de calcul) : pas de S'APP ni de REA, comme pour 462, 463 et 465.
// Capacités visées (BO 1STL SPCL, « Chaîne de mesure », jamais affichées) :
//   « Utiliser un microcontrôleur pour afficher la valeur de la mesure. » (la carte envoie des lignes lisibles par l'ordinateur ; l'ordinateur lui envoie des ordres)
//   « Différencier un signal analogique d'un signal numérique. » (les caractères reçus sont des codes numériques : « 1 » est le code 49)
export const ARD4_DOM = 'Piloter une carte Arduino depuis l’ordinateur';
const DOM = ARD4_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ARD4_ANA = [
  // Erreur visée : « la fin de ligne n'est pas envoyée à la carte ».
  { id: 'ard4-ana-octets', domaine: DOM, titre: 'Ce que la carte reçoit en plus du chiffre',
    enonce: 'Dans le moniteur série, un élève tape 1, choisit « Nouvelle ligne » comme fin de ligne, puis clique sur Envoyer. La carte lit les caractères reçus un par un avec Serial.read().',
    q: 'Combien de caractères la carte reçoit-elle ?', options: [
      F('un seul : le caractère « 1 »', 'La fin de ligne choisie est ajoutée après le texte : elle est envoyée aussi.'),
      V('deux : le caractère « 1 » puis le caractère de nouvelle ligne', 'Le moniteur ajoute le caractère de fin de ligne (code 10) après le « 1 » (code 49).'),
      F('trois : le « 1 », le retour chariot et la nouvelle ligne', 'Le retour chariot n’est ajouté que si l’on choisit « Retour chariot » ou « Les deux ».'),
      F('aucun : un caractère n’est reçu que si le programme le demande', 'Les caractères arrivent dans le tampon de la carte, que le programme les lise ou non.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la carte compte seulement les chiffres, la fin de ligne est supprimée avant l’envoi', 'Rien n’est supprimé : le caractère de fin de ligne arrive bien.'),
      V('la fin de ligne choisie est un caractère de plus, envoyé après le texte', 'Chaque caractère envoyé est lu comme un code : « 1 » puis nouvelle ligne.'),
      F('le moniteur envoie toujours deux caractères, quelle que soit la fin de ligne choisie', 'Avec « Aucune fin de ligne », il n’en envoie qu’un.'),
    ] } },
  // Erreur visée : « le else ne concerne que le caractère 0 ».
  { id: 'ard4-ana-else', domaine: DOM, titre: 'Un else qui éteint trop vite',
    enonce: 'Le programme d’une carte lit un caractère c. Si c == \'1\', il allume la LED de la broche 8 et écrit « LED allumee » ; sinon (else), il l’éteint et écrit « LED eteinte ». Un élève envoie 1 avec « Nouvelle ligne ».',
    q: 'Que voit-on ?', options: [
      F('la LED reste allumée, et « LED allumee » est écrit une fois', 'Le caractère de nouvelle ligne est lu lui aussi, un instant plus tard.'),
      F('rien : le 1 est ignoré parce qu’il est suivi d’un autre caractère', 'Le « 1 » est bien lu en premier : la LED s’allume.'),
      V('la LED paraît éteinte ; les deux messages sont écrits', 'Le caractère de nouvelle ligne n’est pas un « 1 » : il tombe dans le else.'),
      F('la LED clignote sans arrêt jusqu’au prochain envoi', 'Après ces deux caractères, la carte n’en reçoit plus : l’état ne change plus.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le else s’exécute à la place du if quand le caractère reçu est le « 1 » lui-même', 'Pour « 1 », c’est le if qui s’exécute, pas le else.'),
      V('le else s’exécute pour tout caractère autre que « 1 », nouvelle ligne comprise', 'La LED est allumée pendant environ 1 ms seulement, trop court pour l’œil.'),
      F('la carte relit deux fois de suite le même caractère « 1 » dans son tampon', 'Serial.read() retire le caractère du tampon : on ne le relit pas.'),
    ] } },
  // Erreur visée : « parseInt s'arrête et efface la fin de ligne ».
  { id: 'ard4-ana-parseint', domaine: DOM, titre: 'Un nombre lu avec parseInt',
    enonce: 'Le programme d’une carte lit une durée avec Serial.parseInt(), allume la LED pendant cette durée en millisecondes, puis écrit la valeur lue dans le moniteur. Un élève envoie 250 avec « Nouvelle ligne ».',
    q: 'Que montre le moniteur série ?', options: [
      F('250 une fois, et rien d’autre', 'La nouvelle ligne reste dans le tampon : elle est lue au tour suivant.'),
      F('250, puis 250 encore une seconde plus tard', 'La seconde valeur n’est pas une copie de la première : elle vient d’une nouvelle lecture.'),
      V('250, puis 0 environ une seconde plus tard', 'Au tour suivant, parseInt saute la nouvelle ligne, attend un chiffre 1 s, puis renvoie 0.'),
      F('0 seulement, car la nouvelle ligne arrive en dernier', 'Les chiffres arrivent avant la nouvelle ligne : 250 est lu en premier.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('parseInt retire tous les caractères du tampon, nombre et fin de ligne compris', 'Il s’arrête au premier non-chiffre sans le retirer.'),
      V('parseInt s’arrête au premier non-chiffre, qu’il laisse dans le tampon', 'Il attend alors un chiffre jusqu’à 1 s, puis renvoie 0.'),
      F('parseInt convertit la nouvelle ligne en la valeur 0 sur-le-champ', 'Il n’attend pas de chiffre pour la nouvelle ligne : il la saute puis attend la suite.'),
    ] } },
  // Erreur visée : « "1" et '1' sont la même chose ».
  { id: 'ard4-ana-guillemets', domaine: DOM, titre: 'Apostrophes ou guillemets',
    enonce: 'Dans un programme, la variable c contient un caractère reçu par Serial.read(). Un élève écrit la ligne if (c == "1") { avec des guillemets doubles, puis clique sur « Vérifier » dans le logiciel Arduino.',
    q: 'Que se passe-t-il ?', options: [
      F('le programme est accepté et la LED s’allume quand on envoie 1', '"1" est un texte, pas le caractère « 1 » : le compilateur ne l’accepte pas ici.'),
      F('le programme est accepté, mais la LED ne s’allume jamais', 'Le compilateur refuse déjà cette comparaison, avant tout envoi.'),
      F('le programme est accepté, et la LED s’allume pour tout caractère reçu', 'Le test ne passe pas la compilation.'),
      V('le logiciel refuse de compiler et signale cette ligne', 'Le message parle d’une comparaison entre « pointer » et « integer ».'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une comparaison s’écrit avec un seul signe égal en langage Arduino', 'Pour comparer, on écrit deux signes égal ; un seul range une valeur.'),
      F('la variable c ne peut contenir que des nombres entiers', 'Une variable de type char contient un caractère.'),
      V('un caractère s’écrit entre apostrophes, un texte entre guillemets', 'On compare un caractère à un caractère : c == \'1\'.'),
    ] } },
];

export const ARD4_VAL = [
  P({ id: 'ard4-val-baud', domaine: DOM, niveau: 1, titre: 'Deux vitesses différentes', plausible: false,
    enonce: 'Le programme d’une carte contient Serial.begin(115200); et il est correct. Dans le moniteur série, la vitesse est restée à 9600 bauds. Un élève envoie 1 pour allumer la LED et annonce : « La LED s’allume et le moniteur affiche LED allumee ».',
    reperes: [['bauds', 'nombre de symboles envoyés par seconde sur la liaison série'], ['liaison série', 'les deux extrémités doivent utiliser la même vitesse']],
    estimation: { q: 'Que s’attend-on à voir ?', aide: 'À quelle vitesse la carte écoute-t-elle ? À quelle vitesse l’ordinateur parle-t-il ?', conclusion: 'Les deux extrémités ne parlent pas à la même vitesse : la carte ne comprend pas la commande. L’annonce n’est pas plausible.', options: [
      V('aucune réaction : la carte ne comprend pas ce que l’ordinateur envoie', 'Elle écoute à 115 200 bauds, alors que l’ordinateur parle à 9 600.'),
      F('la LED s’allume : la carte s’adapte seule à la vitesse de l’ordinateur', 'La carte n’adapte pas sa vitesse : elle garde celle de Serial.begin.'),
      F('la LED s’allume, mais le moniteur affiche des signes étranges', 'Sans commande comprise, la LED ne s’allume pas.'),
    ] },
    ver: 'La carte écoute à 115 200 bauds, l’ordinateur parle à 9 600 bauds : la commande n’est pas reconnue, la LED ne s’allume pas et rien ne répond. Il faut régler le moniteur à la vitesse de Serial.begin.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il n’a pas réglé le moniteur à la vitesse du programme', 'Les deux côtés doivent avoir la même vitesse : ici 115 200.'),
      F('il a oublié le caractère de fin de ligne après le 1', 'La fin de ligne n’est pas le problème : la vitesse l’est.'),
      F('il a écrit le 1 avec des guillemets au lieu d’apostrophes', 'Le programme est correct : l’erreur est dans le réglage du moniteur.'),
    ] }),
  P({ id: 'ard4-val-format', domaine: DOM, niveau: 2, titre: 'Une ligne que la page ne trace pas', plausible: false,
    enonce: 'Un élève programme une carte qui envoie, une fois par seconde, la ligne T=21.5 avec Serial.println. Il ouvre la page « Expériences connectées », qui trace les mesures reçues, et annonce : « La courbe de la température se trace toute seule ».',
    reperes: [['page Expériences connectées', 'trace les lignes faites de nombres séparés par un point-virgule, ou « nom:valeur »'], ['ligne de mots', 'affichée dans « La carte dit », sans être tracée']],
    estimation: { q: 'Que s’attend-on à voir sur la page ?', aide: 'La ligne T=21.5 est-elle faite de nombres séparés par un point-virgule ? Le signe = est-il celui que la page attend ?', conclusion: 'La page ne reconnaît pas T=21.5 comme une mesure : la ligne est affichée comme du texte, sans courbe. L’annonce n’est pas plausible.', options: [
      F('une courbe de 21,5 en fonction du temps', 'La page ne reconnaît pas cette écriture comme une mesure.'),
      V('la ligne affichée comme du texte, sans courbe', 'Pour nommer une valeur, la page attend un signe deux-points : T:21.5.'),
      F('un message d’erreur qui bloque la connexion avec la carte', 'La page affiche simplement la ligne comme du texte.'),
    ] },
    ver: 'La page lit des nombres séparés par un point-virgule, ou des valeurs nommées avec deux-points comme T:21.5. Une ligne T=21.5 est affichée comme du texte, sans être tracée.',
    q2: 'Comment corriger le programme ?',
    options: [
      F('en ajoutant « Serial.println(); » à la fin de la ligne envoyée', 'Le retour à la ligne est déjà envoyé par println : le problème est le signe =.'),
      V('en n’envoyant que le nombre, ou T:21.5 avec deux-points', 'Ces écritures sont celles que la page sait lire.'),
      F('en réglant la fin de ligne du moniteur sur « Les deux »', 'La page n’utilise pas le menu du moniteur pour lire les lignes de la carte.'),
    ] }),
  P({ id: 'ard4-val-ifdeux', domaine: DOM, niveau: 1, titre: 'Allumer, puis laisser allumé', plausible: true,
    enonce: 'Le programme d’une carte lit un caractère c, puis contient deux if séparés : l’un allume la LED si c == \'1\', l’autre l’éteint si c == \'0\'. Un élève envoie 1 avec « Nouvelle ligne » et annonce : « La LED s’allume et elle reste allumée ».',
    reperes: [['caractère de nouvelle ligne', 'envoyé après le 1, il est lu comme un caractère de plus'], ['deux if séparés', 'chacun ne réagit qu’à son propre caractère']],
    estimation: { q: 'Que s’attend-on à voir pour la LED ?', aide: 'Que font les deux if quand ils lisent le caractère de nouvelle ligne ?', options: [
      V('allumée, et elle y reste : la nouvelle ligne ne vérifie aucun test', 'Ni c == \'1\' ni c == \'0\' ne sont vrais pour la nouvelle ligne.'),
      F('allumée une milliseconde seulement, car la nouvelle ligne l’éteint aussitôt', 'Ce serait le cas avec un else, qui répond à tout autre caractère.'),
      F('éteinte : une carte ne peut pas lire deux caractères d’affilée', 'La carte lit les caractères un par un, à chaque tour de loop().'),
    ] },
    ver: 'Le caractère « 1 » allume la LED. Le caractère de nouvelle ligne ne vérifie ni c == \'1\' ni c == \'0\' : aucun if ne s’exécute et la LED reste allumée. L’annonce est plausible.',
    q2: 'Qu’est-ce qui rend l’annonce plausible ?',
    options: [
      F('le moniteur n’envoie pas de nouvelle ligne quand on tape un chiffre seul', 'Avec « Nouvelle ligne », le caractère est bien envoyé.'),
      F('un if exécute toujours le dernier test, celui de c == \'0\', même s’il est faux', 'Chaque if est évalué à part ; celui de \'0\' est faux ici.'),
      V('chaque if ne réagit qu’à son caractère : la nouvelle ligne n’en active aucun', 'La LED garde donc l’état qu’a donné le « 1 ».'),
    ] }),
];
