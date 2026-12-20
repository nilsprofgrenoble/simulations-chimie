// Exercices ANA et VAL de la simulation 462 « Arduino sans peur (1) : le montage » (première STL, SPCL, chaîne de mesure). Préfixe : ard1-.
// Simulation surtout qualitative : pas de S'APP ni de REA (décision de la série). Les valeurs sont données dans les énoncés,
// jamais tirées du modèle caché de la simulation. Capacités visées (BO 1STL SPCL, « Chaîne de mesure », jamais affichées) :
//   « Différencier un signal analogique d'un signal numérique. »
//   « Identifier les grandeurs d'entrée et de sortie du capteur et du conditionneur. »
//   « Exploiter la loi des nœuds, la loi des mailles et la loi d'Ohm pour expliquer le principe du conditionneur pour un capteur résistif. »
//   « Concevoir et réaliser un conditionneur à partir d'un pont diviseur de tension pour un capteur résistif. »
//   « Utiliser un microcontrôleur pour afficher la valeur de la mesure. »
export const ARD_DOM = 'Câbler une chaîne de mesure sur une carte Arduino';
const DOM = ARD_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ARD_ANA = [
  // Erreur visée : « toutes les broches de la carte mesurent une tension ».
  { id: 'ard1-ana-numerique', domaine: DOM, titre: 'Une tension de capteur sur une broche numérique',
    enonce: 'Une photorésistance montée en pont diviseur donne une tension qui varie de 0,5 V à 4 V selon l’éclairement. Un élève relie cette tension à la broche numérique 7 d’une carte Arduino Uno, au lieu de l’entrée analogique A0.',
    q: 'Que pourra lire la carte sur la broche 7 ?', options: [
      F('un nombre N de 0 à 1 023, comme sur A0', 'Seules les entrées analogiques A0 à A5 sont reliées au convertisseur qui donne N.'),
      V('seulement deux états, 0 ou 1, pas une valeur', 'Une broche numérique ne distingue que deux niveaux de tension : l’information sur la valeur de l’éclairement est perdue.'),
      F('la tension en volts, avec deux décimales exactes', 'La carte ne lit jamais directement des volts : elle lit 0 ou 1 sur une broche numérique, un nombre N sur une entrée analogique.'),
      F('rien, et la carte s’éteint aussitôt', 'Une tension entre 0 et 5 V ne fait pas de court-circuit : la carte fonctionne, mais la mesure est inutilisable.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une broche numérique ne sait mesurer que les tensions inférieures à 1 V', 'Elle ne mesure pas la tension : elle dit seulement si elle est basse ou haute.'),
      F('la broche 7 est réservée à la liaison avec l’ordinateur', 'Ce sont les broches 0 et 1 qui servent à la liaison avec l’ordinateur.'),
      V('un signal numérique n’a que deux états possibles, haut ou bas', 'La tension du capteur est un signal analogique : il faut une entrée analogique pour la mesurer.'),
    ] } },
  // Erreur visée : confondre grandeur de sortie du capteur et grandeur de sortie du conditionneur.
  { id: 'ard1-ana-grandeurs', domaine: DOM, titre: 'Sortie du conditionneur d’une thermistance',
    enonce: 'Une thermistance et une résistance fixe de 10 kΩ forment un pont diviseur alimenté en 5 V. Le point commun des deux composants est relié à l’entrée A0 d’une carte Arduino, qui envoie un nombre N à l’ordinateur.',
    q: 'Quelle est la grandeur de sortie du conditionneur (le pont diviseur) ?', options: [
      F('la température de la thermistance, en degrés Celsius', 'La température est la grandeur d’entrée du capteur : c’est elle qu’on veut mesurer.'),
      F('la résistance de la thermistance', 'La résistance est la grandeur de sortie du capteur, et l’entrée du conditionneur.'),
      F('le nombre N, affiché sur l’écran de l’ordinateur', 'N est produit par le convertisseur de la carte, après le conditionneur.'),
      V('la tension du point commun, lue sur A0', 'Le pont diviseur transforme la résistance du capteur en une tension que la carte peut mesurer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il change la résistance du capteur en une tension', 'La carte ne mesure pas une résistance : le pont diviseur la convertit en tension.'),
      F('le conditionneur mesure directement la température de l’air', 'C’est le capteur, la thermistance, qui réagit à la température.'),
      F('le conditionneur affiche le résultat à l’écran pour l’élève', 'L’affichage est fait par le programme de la carte et l’ordinateur.'),
    ] } },
  // Erreur visée : « une CTN dont la résistance diminue fait diminuer la tension lue ».
  { id: 'ard1-ana-ctn', domaine: DOM, titre: 'La thermistance chauffe : que devient N ?',
    enonce: 'Une thermistance CTN (sa résistance diminue quand sa température augmente) est branchée entre 5 V et A0 ; une résistance fixe de 10 kΩ est branchée entre A0 et GND. La carte affiche le nombre N lu sur A0. On pince la thermistance entre deux doigts : sa température augmente.',
    q: 'Comment évolue le nombre N affiché ?', options: [
      F('il diminue, comme la résistance de la thermistance', 'C’est la tension aux bornes de la résistance fixe qui est lue, et elle augmente.'),
      V('il augmente, avec la tension de A0', 'La thermistance prend une part plus petite des 5 V : la tension de A0, aux bornes de la résistance fixe, augmente, et N aussi.'),
      F('il ne change pas, car la résistance fixe ne change pas', 'La tension se partage entre les deux composants : si l’un change, le partage change.'),
      F('il passe brusquement de 0 à 1 023', 'La tension varie progressivement avec la température : N aussi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la résistance fixe chauffe elle aussi, en même temps que la thermistance', 'Seule la thermistance est pincée ; la résistance fixe garde sa valeur.'),
      F('le courant diminue quand la résistance de la thermistance diminue, donc la tension aussi', 'Une résistance totale plus petite donne un courant plus grand, pas plus petit.'),
      V('le courant augmente, donc la tension aux bornes de la résistance fixe augmente', 'Loi d’Ohm : U = R × I pour la résistance fixe ; R constante et I plus grand donnent une tension plus grande.'),
    ] } },
  // Erreur visée : « une résistance plantée n'importe où sur la plaque est dans le circuit ».
  { id: 'ard1-ana-colonne', domaine: DOM, titre: 'Deux pattes dans la même colonne',
    enonce: 'Pour réaliser un pont diviseur sur une plaque d’essai, un élève plante la résistance fixe avec une patte en b6 et l’autre en e6. Le fil de A0 arrive en a6, celui de GND en c6.',
    q: 'Que fait cette résistance dans le montage ?', options: [
      F('elle limite le courant entre A0 et GND, comme prévu', 'Le courant ne la traverse pas : la plaque relie déjà ses deux pattes.'),
      F('elle relie la colonne 6 à la colonne 7, sa voisine', 'Ses deux pattes sont dans la colonne 6 : elle ne touche pas la colonne 7.'),
      V('rien : ses deux pattes sont déjà reliées par la plaque', 'Les cinq trous de la colonne 6 (a6 à e6) sont reliés : la résistance est court-circuitée, et A0 est reliée directement à GND.'),
      F('elle provoque un court-circuit entre la broche 5 V et GND', 'Aucun fil n’amène 5 V dans cette colonne : A0 est seulement reliée à GND.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les cinq trous d’une colonne sont reliés sous la plaque', 'Un composant doit être planté à cheval sur deux colonnes pour être dans le circuit.'),
      F('les trous d’une même rangée b sont reliés sur toute la longueur', 'Ce sont les rails (+ et −) qui sont reliés sur la longueur, pas les rangées a à e.'),
      F('la coupure centrale sépare les deux pattes de la résistance', 'b6 et e6 sont toutes les deux dans la moitié du haut : la coupure ne les sépare pas.'),
    ] } },
];

export const ARD_VAL = [
  P({ id: 'ard1-val-pont-ok', domaine: DOM, niveau: 1, titre: 'Thermistance et résistance de même valeur', plausible: true,
    enonce: 'À 25 °C, une thermistance vaut 10 kΩ. Elle est placée entre 5 V et A0, avec une résistance fixe de 10 kΩ entre A0 et GND. Un élève mesure 2,5 V sur A0 au voltmètre, et la carte (CAN 10 bits, 0 à 5 V) affiche N = 512.',
    reperes: [['Valeurs possibles de N (CAN 10 bits)', 'de 0 à 1 023'], ['Deux résistances égales en série', 'chacune reçoit la moitié de la tension']],
    estimation: { q: 'Quelle tension attend-on à peu près sur A0 ?', aide: 'Les deux résistances sont égales : comment se partagent-elles les 5 V ?', options: [
      V('environ 2,5 V, la moitié des 5 V', 'Deux résistances égales en série se partagent la tension en deux parts égales.'),
      F('environ 5 V : la CTN ne compte pas', 'A0 serait à 5 V seulement si la thermistance avait une résistance nulle.'),
      F('environ 0 V : tout reste dans la thermistance', 'A0 serait à 0 V seulement si la résistance fixe avait une résistance nulle.'),
    ] },
    ver: 'Les deux résistances valent 10 kΩ : chacune reçoit la moitié des 5 V, soit 2,5 V sur A0. La moitié de la plage du CAN correspond à N ≈ 512. Les deux résultats sont cohérents.',
    q2: 'Qu’est-ce qui permet de le vérifier sans calcul ?',
    options: [
      V('2,5 V est la moitié de 5 V, et 512 la moitié de 1 024', 'La tension et le nombre N sont tous les deux à la moitié de leur plage.'),
      F('512 est une puissance de 2, donc la mesure est forcément juste', 'Être une puissance de 2 ne prouve rien : c’est la position dans la plage qui compte.'),
      F('la carte affiche toujours 512 quand rien n’est branché', 'Une entrée reliée à rien donne des valeurs qui changent au hasard.'),
    ] }),
  P({ id: 'ard1-val-pont-inverse', domaine: DOM, niveau: 2, titre: 'Tension lue sur A0 avec une petite résistance fixe', plausible: false,
    enonce: 'Une thermistance de 10 kΩ est placée entre 5 V et A0 ; la résistance fixe, entre A0 et GND, vaut 1 kΩ. Un élève annonce : « la tension lue sur A0 vaut environ 4,5 V ».',
    reperes: [['Pont diviseur', 'la plus grande résistance reçoit la plus grande part de la tension']],
    estimation: { q: 'Quelle tension attend-on à peu près sur A0, aux bornes de la résistance fixe ?', aide: 'La résistance fixe (1 kΩ) est dix fois plus petite que la thermistance : reçoit-elle une grande ou une petite part des 5 V ?', conclusion: 'La résistance fixe reçoit une petite part des 5 V : environ 0,5 V sur A0. Une valeur de 4,5 V n’est pas plausible.', options: [
      V('environ 0,5 V, une petite part', 'La résistance fixe, dix fois plus petite que la thermistance, reçoit environ un onzième des 5 V.'),
      F('environ 4,5 V, presque tout', 'C’est la tension aux bornes de la thermistance, pas celle de A0.'),
      F('environ 2,5 V, la moitié de la tension', 'Ce serait le cas si les deux résistances étaient égales.'),
    ] },
    ver: 'A0 mesure la tension aux bornes de la résistance fixe : 5 × frac(1|10 + 1) ≈ 0,45 V. La valeur annoncée, 4,5 V, est la tension aux bornes de la thermistance.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      F('il a oublié de convertir les kilo-ohms en ohms', 'Les deux résistances sont dans la même unité : le rapport ne change pas.'),
      V('il a donné la tension aux bornes de la thermistance', 'A0 est reliée au point commun : la tension lue est celle de la résistance fixe, entre A0 et GND.'),
      F('il a additionné les deux résistances au lieu de les soustraire', 'La somme des résistances est bien utile : c’est le partage de la tension qui est inversé.'),
    ] }),
];
