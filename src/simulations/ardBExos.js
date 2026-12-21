// Exercices ANA et VAL de la simulation 463 « Apprendre Arduino (2) : brancher et téléverser » (première STL, SPCL, chaîne de mesure). Préfixe : ard2-.
// Simulation qualitative (pas de calcul) : pas de S'APP ni de REA, comme pour la 462. Les messages cités sont ceux du vrai logiciel d'envoi (avrdude).
// Capacités visées (BO 1STL SPCL, « Chaîne de mesure », jamais affichées) :
//   « Utiliser un microcontrôleur pour afficher la valeur de la mesure. »
//   « Réaliser une chaîne de mesure utilisée en tout ou rien à partir d'un capteur, d'un conditionneur et d'un microcontrôleur. »
export const ARD2_DOM = 'Câbler une chaîne de mesure sur une carte Arduino';
const DOM = ARD2_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ARD2_ANA = [
  // Erreur visée : « une carte allumée est forcément vue par l'ordinateur ».
  { id: 'ard2-ana-charge', domaine: DOM, titre: 'Un câble de charge seule',
    enonce: 'Un élève relie une carte Arduino Uno à son ordinateur avec un câble USB qui n’a que les fils du courant (câble « de charge »). Aucun autre appareil n’est branché sur l’USB.',
    q: 'Que voit-il ?', options: [
      F('la LED ON reste éteinte : sans données, la carte ne démarre pas', 'Le courant seul suffit à alimenter la carte : la LED ON s’allume.'),
      V('la LED ON est allumée, mais aucun nouveau port n’apparaît', 'La carte est alimentée ; sans les fils des données, l’ordinateur ne la voit pas.'),
      F('un nouveau port apparaît, mais le téléversement échoue ensuite', 'Sans les fils des données, l’ordinateur ne crée aucun port pour la carte.'),
      F('un port COM3 apparaît, avec le nom de la carte entre parenthèses', 'Le nom de la carte ne s’affiche que si la carte est vue par l’ordinateur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le courant alimente la carte ; le port n’existe que si les données passent', 'Un câble de charge apporte le courant, mais pas les messages entre la carte et l’ordinateur.'),
      F('la carte n’a besoin des fils des données que pour s’allumer', 'Elle s’allume avec le courant seul ; les données servent à communiquer.'),
      F('l’ordinateur crée un port pour tout appareil branché sur la prise USB, même sans données', 'Le port n’existe que si l’ordinateur dialogue réellement avec la carte.'),
    ] } },
  // Erreur visée : « le logiciel prend le port de force ».
  { id: 'ard2-ana-occupe', domaine: DOM, titre: 'Une page web reste connectée à la carte',
    enonce: 'Une page web de mesures est restée connectée à une carte Arduino Uno, sur le port COM3. Un élève choisit dans le logiciel Arduino la carte Uno et le port COM3 (Arduino Uno), puis touche « Téléverser ».',
    q: 'Que faut-il prévoir ?', options: [
      F('le téléversement réussit : le logiciel reprend le port à la page web qui l’utilise', 'Un port ne se partage pas : le logiciel ne peut pas le reprendre à la page.'),
      F('la carte s’éteint, car deux programmes se partagent le courant', 'Le courant ne dépend pas des programmes de l’ordinateur.'),
      V('le téléversement échoue avec « Access is denied », le port est déjà pris', 'Le port est ouvert par la page web : le logiciel ne peut pas l’ouvrir en même temps.'),
      F('le logiciel choisit tout seul un autre port, COM4, et réussit', 'Le logiciel ne change jamais de port de lui-même.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la page web a effacé le programme enregistré dans la mémoire de la carte', 'La page lit la carte ; elle n’efface rien.'),
      V('un port ne peut être ouvert que par un seul programme à la fois', 'Tant que la page garde le port ouvert, aucun autre programme ne peut y accéder.'),
      F('le câble USB ne peut transporter qu’un seul message à la fois', 'Le câble n’est pas en cause : c’est le port, côté ordinateur, qui est occupé.'),
    ] } },
  // Erreur visée : « le programme est dans l'ordinateur, il faut le renvoyer après chaque coupure ».
  { id: 'ard2-ana-debrancher', domaine: DOM, titre: 'Carte débranchée puis rebranchée',
    enonce: 'Un élève téléverse le programme Blink dans une carte Uno : la LED L clignote. Il débranche le câble USB pour aller déjeuner, puis le rebranche en revenant. Il n’ouvre plus le logiciel Arduino.',
    q: 'Que fait la LED L après le rebranchement ?', options: [
      F('elle reste éteinte jusqu’au prochain téléversement', 'Le programme n’a pas été effacé : la carte l’exécute dès qu’elle est alimentée.'),
      V('elle se remet à clignoter, sans nouveau téléversement', 'Le programme est resté enregistré dans la carte.'),
      F('elle reste allumée en continu', 'Le programme Blink l’éteint et la rallume en alternance.'),
      F('la carte efface son programme et attend un nouveau téléversement', 'Une carte n’efface pas son programme quand on la débranche.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le programme reste dans l’ordinateur et se renvoie tout seul à la carte au rebranchement', 'Rien ne se renvoie sans le logiciel Arduino, qui est fermé.'),
      F('la carte garde son programme seulement tant que le câble reste branché', 'Sa mémoire conserve le programme même sans courant.'),
      V('le programme est copié dans la mémoire de la carte, qui le conserve sans courant', 'Téléverser, c’est copier le programme dans la carte : elle le garde jusqu’au prochain téléversement.'),
    ] } },
  // Erreur visée : « la carte choisie dans le logiciel n'a pas d'importance ».
  { id: 'ard2-ana-carte', domaine: DOM, titre: 'La mauvaise carte dans le menu',
    enonce: 'Une carte Arduino Uno est branchée et son port est bien choisi. Par erreur, un élève a choisi dans le menu « Outils › Carte » l’option « Arduino Mega or Mega 2560 », puis touche « Téléverser ».',
    q: 'Que faut-il prévoir ?', options: [
      F('le téléversement réussit : le programme est le même pour toutes les cartes', 'Le logiciel prépare le programme et l’envoie selon le modèle choisi.'),
      V('la compilation réussit, mais l’envoi échoue au bout de quelques instants (« timeout »)', 'Le logiciel parle à la carte comme à une Mega, qui ne répond pas ainsi.'),
      F('la compilation échoue : le logiciel détecte que la carte branchée est une Uno, pas une Mega', 'Le logiciel ne vérifie pas le modèle branché avant d’envoyer.'),
      F('le logiciel corrige tout seul le choix de la carte et réussit', 'Le logiciel ne corrige jamais le choix de la carte.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le port de la carte change quand on change de modèle dans le menu Outils › Carte du logiciel', 'Le port ne dépend pas du menu : il est attribué par l’ordinateur.'),
      V('le logiciel envoie le programme comme pour une Mega, qui n’est pas la carte branchée', 'Une Uno ne répond pas à un envoi prévu pour une Mega : le logiciel attend en vain.'),
      F('une Uno ne peut recevoir que le programme Blink', 'Une Uno reçoit tout programme compatible, quand le bon modèle est choisi.'),
    ] } },
];

export const ARD2_VAL = [
  P({ id: 'ard2-val-clone-nom', domaine: DOM, niveau: 2, titre: 'Le nom d’un clone dans la liste des ports', plausible: false,
    enonce: 'Un élève branche une carte compatible Uno, un clone à puce USB CH340, dont le pilote est installé. Il annonce : « Dans la liste des ports, je vois COM5 (Arduino Uno), comme pour une carte d’origine ».',
    reperes: [['Carte d’origine', 'le logiciel affiche son nom entre parenthèses'], ['Clone à puce CH340', 'la puce USB n’est pas celle d’une carte d’origine']],
    estimation: { q: 'Que s’attend-on à lire pour un clone, dans la liste des ports ?', aide: 'Le logiciel reconnaît une carte d’origine à l’identifiant que sa puce USB envoie : le clone envoie-t-il le même ?', conclusion: 'Le clone n’envoie pas l’identifiant d’une carte d’origine : le port s’affiche sans nom de carte. La ligne annoncée n’est pas plausible.', options: [
      V('le nom du port seul, comme COM5', 'La puce CH340 n’envoie pas l’identifiant d’une carte Arduino d’origine : le logiciel n’ajoute pas de nom.'),
      F('COM5 (Arduino Uno), comme pour une carte d’origine', 'Ce nom n’apparaît que pour les cartes dont la puce envoie l’identifiant Arduino.'),
      F('le nom du fabricant du clone entre parenthèses', 'Le logiciel ne connaît pas les fabricants de clones.'),
    ] },
    ver: 'Le logiciel nomme une carte d’après l’identifiant envoyé par sa puce USB. La puce CH340 d’un clone n’envoie pas celui d’une carte Arduino d’origine : le port s’affiche seul, « COM5 ».',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      F('il a mal installé le pilote, donc le port s’affiche sous un autre nom que prévu', 'Avec le pilote, le port existe ; il est seulement affiché sans nom de carte.'),
      V('il décrit la ligne d’une carte d’origine, pas celle d’un clone', 'Pour un clone, la liste ne montre que le nom du port.'),
      F('il a lu le numéro du port à l’envers', 'Le numéro n’est pas en cause : c’est le nom entre parenthèses qui manque.'),
    ] }),
  P({ id: 'ard2-val-not-in-sync', domaine: DOM, niveau: 1, titre: 'Un message « not in sync »', plausible: true,
    enonce: 'La carte Uno d’un élève est sur le port COM3 (Arduino Uno). Il a choisi par erreur le port COM4, celui d’un autre appareil de l’ordinateur, et touche « Téléverser ». Les lignes « not in sync » s’affichent. Il explique : « le logiciel envoie le programme, mais rien ne lui répond comme une carte Arduino ».',
    reperes: [['« Access is denied »', 'le port est déjà utilisé par un autre programme'], ['« not in sync »', 'le logiciel envoie, rien ne répond comme une carte']],
    estimation: { q: 'Que s’attend-on à voir quand on téléverse sur un port qui n’est pas celui de la carte ?', aide: 'Le port existe et n’est pas occupé : le logiciel peut-il envoyer, et qui lui répond ?', options: [
      V('des lignes « not in sync » : le logiciel envoie, mais rien ne répond comme une carte', 'Le port est libre, donc l’envoi part ; aucune carte n’y répond.'),
      F('« Access is denied » : le port est refusé au logiciel, car un autre programme l’utilise', 'Ce message indique un port déjà ouvert par un autre programme.'),
      F('« Téléversement terminé », car l’envoi part bien', 'Le programme n’arrive dans aucune carte : le message de réussite ne s’affiche pas.'),
    ] },
    ver: 'Le port COM4 existe et n’est pas occupé : le logiciel y envoie son fichier. Aucune carte ne répond, d’où « not in sync ». L’explication de l’élève correspond bien à ce message.',
    q2: 'Qu’est-ce qui rend l’explication plausible ?',
    options: [
      V('« not in sync » apparaît quand l’envoi part mais que rien ne répond comme une carte', 'C’est le signe d’un port libre qui n’est pas celui de la carte.'),
      F('COM4 est toujours le port réservé à une carte Arduino branchée sur l’ordinateur Windows', 'COM4 est ici le port d’un autre appareil.'),
      F('le message indique le nom du port qui pose problème', 'Les lignes « not in sync » ne citent pas le port.'),
    ] }),
  P({ id: 'ard2-val-on-eteinte', domaine: DOM, niveau: 1, titre: 'Téléversement terminé, mais carte éteinte', plausible: false,
    enonce: 'Un élève annonce : « Le logiciel affiche “Téléversement terminé”, mais sur ma carte la LED ON est éteinte ».',
    reperes: [['LED ON', 'allumée quand la carte reçoit du courant'], ['Téléversement', 'le logiciel envoie le programme à la carte par le câble USB']],
    estimation: { q: 'Que voit-on sur la carte quand un téléversement vient de réussir ?', aide: 'Pour recevoir un programme, la carte doit-elle être alimentée ?', conclusion: 'La carte doit être alimentée pour recevoir le programme : la LED ON est allumée. Deux affirmations contradictoires : la situation n’est pas plausible.', options: [
      V('la LED ON est allumée : la carte est alimentée', 'Sans courant, la carte ne peut rien recevoir.'),
      F('la LED ON est éteinte : la carte s’éteint à la fin de l’envoi', 'La carte reste alimentée tant que le câble est branché.'),
      F('les LED TX et RX restent allumées en continu', 'Elles clignotent pendant l’envoi, puis s’éteignent.'),
    ] },
    ver: 'Un téléversement ne peut réussir que si la carte est alimentée : la LED ON est alors allumée. Les deux observations de l’élève se contredisent ; il faut revérifier l’une des deux.',
    q2: 'Que faut-il vérifier d’abord ?',
    options: [
      F('que la carte choisie dans le menu est bien Uno', 'Une mauvaise carte choisie fait échouer l’envoi, mais n’éteint pas la LED ON.'),
      V('le câble et la prise USB, car une carte éteinte n’est pas alimentée', 'Sans courant, la LED ON reste éteinte et rien ne peut être reçu.'),
      F('que le programme Blink est bien ouvert et enregistré dans le logiciel Arduino', 'Le programme n’influence pas la LED ON.'),
    ] }),
];
