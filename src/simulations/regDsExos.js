// Exercices de préparation à un contrôle « régulation, signaux, moteur pas à pas » (terminale STL, SPCL, Systèmes et procédés), préfixe dsr-.
// Ils comblent des gestes qu'aucun exercice ne faisait travailler : lire une sensibilité sur une courbe non linéaire, écrire la ligne Arduino d'un modèle,
// relier la tension de commande au contact d'un relais, compléter un algorigramme à deux seuils, TRACER la commande sous T(t), compléter le programme
// d'un moteur pas à pas et compter les pas avec un réducteur. Situations originales : aucune n'est reprise d'un devoir.
import { presenter } from './presenter.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const nb = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });
const tire = l => l[Math.floor(Math.random() * l.length)];

const CAPTEUR = 'Capteur : caractéristique et sensibilité';
const SIGNAUX = 'Transmission de signaux numériques';
const REGUL = 'Régulation';
const PAP = 'Contrôle des systèmes';

// Enregistrement « type » d'un aquarium chauffé en tout ou rien : seuils 24 °C et 26 °C, mise en marche à 2 min et 10 min, arrêt à 5 min et 13 min.
export const AQUA = {
  points: [[0, 25], [2, 24], [2.7, 23.6], [3.4, 24], [5, 26], [5.7, 26.4], [6.4, 26], [10, 24], [10.7, 23.6], [11.4, 24], [13, 26], [13.7, 26.4], [14, 26.25]],
  seuilBas: 24, seuilHaut: 26, duree: 14,
  marche: [[2, 5], [10, 13]],
};
export const solutionChrono = () => Array.from({ length: AQUA.duree }, (_, i) => AQUA.marche.some(([d, f]) => i >= d && i < f));

export const DSR_ANA = [
  { id: 'dsr-ana-sensible', domaine: CAPTEUR, titre: 'Sur quelle plage ce capteur est-il assez sensible ?',
    ...presenter({ schema: { type: 'dsrCourbe' },
      contexte: 'Un capteur de distance à infrarouge fournit une tension U qui dépend de la distance d à l’obstacle. Sa courbe d’étalonnage est donnée ci-dessous.',
      liste: [['Critère du cahier des charges', 'la tension doit varier d’au moins 0,05\u00a0V par centimètre']] }),
    q: 'Le capteur est assez sensible pour une distance comprise entre…', options: [
      V('10\u00a0cm et 30\u00a0cm', 'De 10 à 20\u00a0cm, U chute de 1,4\u00a0V, soit 0,14\u00a0V par cm. De 20 à 30\u00a0cm, elle chute de 0,5\u00a0V, soit 0,05\u00a0V par cm : c’est juste suffisant. Au-delà, la courbe est trop plate.'),
      F('30\u00a0cm et 60\u00a0cm', 'C’est la partie la plus plate : U n’y varie que de 0,6\u00a0V sur 30\u00a0cm, soit 0,02\u00a0V par cm.'),
      F('10\u00a0cm et 60\u00a0cm', 'La tension varie partout, mais pas assez partout : il faut au moins 0,05\u00a0V par centimètre.'),
      F('10\u00a0cm et 20\u00a0cm', 'Cette plage convient, mais elle n’est pas complète : de 20 à 30\u00a0cm, le critère est encore respecté.'),
    ],
    justification: { q: 'Comment le vérifier sur la courbe ?', options: [
      F('On lit la valeur de U et on garde les distances où elle dépasse 0,5\u00a0V', 'La sensibilité n’est pas la valeur de la tension : c’est sa variation quand la distance change.'),
      V('On calcule la variation de U par centimètre sur chaque tronçon', 'La sensibilité est la pente de la courbe : |ΔU| divisée par Δd, comparée au seuil du cahier des charges.'),
      F('On vérifie seulement que la tension diminue quand la distance augmente', 'Elle diminue sur toute la courbe : cela ne dit pas si la variation est assez grande.'),
    ] } },

  { id: 'dsr-ana-ligne-modele', domaine: SIGNAUX, titre: 'Écrire la ligne Arduino d’un modèle d’étalonnage',
    ...presenter({ schema: { type: 'dsrChaine' },
      contexte: 'Un luxmètre est fabriqué avec un capteur et une carte Arduino. Le tableur a donné le modèle d’étalonnage E = 12,5 + 84 × U + 3,6 × U², avec U en volts et E en lux. Le début du programme est écrit :',
      code: 'int N = analogRead(A1);\nfloat U = N * 5.0 / 1023;\nfloat E;\n// ligne à compléter\nSerial.println(E);' }),
    q: 'La ligne qui calcule E est…', options: [
      F('E = 12,5 + 84 * U + 3,6 * U * U;', 'Dans un programme, la virgule n’est pas un séparateur décimal : il faut écrire 12.5 et 3.6 avec un point.'),
      F('E = 12.5 + 84 * U + 3.6 * U^2;', 'En langage Arduino, le signe ^ ne calcule pas une puissance. Le carré s’écrit U * U (ou pow(U, 2)).'),
      F('E = 12.5 + 84U + 3.6 * U * U', 'La multiplication s’écrit toujours avec le signe *, et l’instruction se termine par un point-virgule.'),
      V('E = 12.5 + 84 * U + 3.6 * U * U;', 'Point décimal, signe * à chaque multiplication, carré écrit U * U et point-virgule final.'),
    ],
    justification: { q: 'Un camarade écrit E = 12.5 + 84 * U + 3.6 * U * 2; et le programme se lance. Que vaut ce résultat ?', options: [
      F('Il est juste, car « U * 2 » et « U * U » calculent la même chose', '« U * 2 » double la tension ; « U * U » l’élève au carré. Les deux ne coïncident que pour U = 0 ou U = 2\u00a0V.'),
      F('Il est faux, et la carte affiche alors un message d’erreur à l’écran', 'La ligne est correcte pour le langage : la carte calcule sans rien signaler, mais avec la mauvaise formule.'),
      V('Il est faux : le programme tourne mais ne suit plus le modèle', 'Une erreur de formule ne bloque rien. Il faut toujours tester une valeur à la calculatrice.'),
    ] } },

  { id: 'dsr-ana-pap-code', domaine: PAP, titre: 'Compléter le programme d’un moteur pas à pas',
    ...presenter({ schema: { type: 'dsrMoteur' },
      contexte: 'Un moteur pas à pas a quatre bobines, commandées par les sorties 4, 5, 6 et 7 d’une carte Arduino. Pour le faire tourner, on alimente une seule bobine à la fois, l’une après l’autre. Les trois premiers pas sont écrits (HIGH : bobine alimentée) :',
      code: 'pas(HIGH, LOW,  LOW,  LOW);\ndelay(10);\npas(LOW,  HIGH, LOW,  LOW);\ndelay(10);\npas(LOW,  LOW,  HIGH, LOW);\ndelay(10);\n// 4e pas à écrire',
      suite: 'La fonction « pas » donne, dans l’ordre, l’état des sorties 4, 5, 6 et 7.' }),
    q: 'Le 4e pas s’écrit…', options: [
      F('pas(LOW, HIGH, LOW, LOW);', 'C’est le 2e pas : le rotor reviendrait en arrière au lieu d’avancer.'),
      F('pas(LOW, LOW, HIGH, HIGH);', 'Deux bobines seraient alimentées : ce n’est pas la suite « une bobine à la fois » du programme.'),
      F('pas(HIGH, LOW, LOW, LOW);', 'C’est le 1er pas : il vient après le 4e, quand on recommence le cycle. La bobine de la sortie 7 serait oubliée.'),
      V('pas(LOW, LOW, LOW, HIGH);', 'La bobine alimentée avance d’un rang à chaque pas : sortie 4, puis 5, puis 6, puis 7. Ensuite on recommence.'),
    ],
    justification: { q: 'On exécute les quatre pas dans l’ordre inverse. Que se passe-t-il ?', options: [
      V('Le rotor tourne dans l’autre sens, avec le même angle à chaque pas', 'L’ordre d’alimentation des bobines fixe le sens de rotation ; la durée d’attente fixe la vitesse.'),
      F('Le rotor tourne dans le même sens, mais deux fois plus lentement', 'La vitesse dépend de la durée d’attente entre les pas, pas de l’ordre des bobines.'),
      F('Le rotor reste immobile, car les bobines sont alimentées à l’envers', 'Les bobines sont alimentées de la même façon : seul leur ordre change, et le rotor suit cet ordre.'),
    ] } },
];

export const DSR_SIT = [
  { id: 'dsr-sapp-relais', domaine: REGUL, niveau: 1, titre: 'Relais : tension de commande et état du contact',
    construire: () => ({
      enonce: 'Un boîtier électronique est refroidi par un ventilateur de 12\u00a0V. Une carte Arduino le commande avec un relais : sa sortie numérique fournit 0\u00a0V (LOW) ou 5\u00a0V (HIGH). Le ventilateur est câblé entre les bornes COM et NO ; le contact se ferme quand la tension de commande vaut 5\u00a0V.',
      schema: { type: 'dsrRelais' }, schemaEnIndice: true,
      etapes: [
        { id: 'high', titre: 'Sortie à l’état HIGH', q: 'La sortie de la carte est à l’état HIGH. Que se passe-t-il ?', aide: 'HIGH correspond à 5\u00a0V. NO signifie « normalement ouvert » : ouvert tant que le relais n’est pas commandé.',
          o: [
            V('Commande 5\u00a0V, contact fermé, ventilateur en marche', 'La tension de 5\u00a0V commande le relais : le contact COM–NO se ferme et le courant de 12\u00a0V passe dans le ventilateur.'),
            F('Commande 5\u00a0V, contact ouvert, ventilateur à l’arrêt', 'Sans commande, le contact NO est ouvert ; avec 5\u00a0V, il se ferme.'),
            F('Commande 12\u00a0V, contact fermé, ventilateur en marche', 'La carte ne fournit que 5\u00a0V. Les 12\u00a0V alimentent le ventilateur, à travers le contact.'),
          ] },
        { id: 'low', titre: 'Sortie à l’état LOW', q: 'La sortie de la carte repasse à l’état LOW. Que se passe-t-il ?', aide: 'LOW correspond à 0\u00a0V : le relais n’est plus commandé.',
          o: [
            F('Commande 0\u00a0V, contact fermé, ventilateur en marche', 'Sans commande, le relais revient au repos et un contact « normalement ouvert » s’ouvre.'),
            V('Commande 0\u00a0V, contact ouvert, ventilateur à l’arrêt', 'Le relais n’est plus commandé : le contact revient à sa position de repos, ouvert.'),
            F('Commande 0\u00a0V, contact ouvert, ventilateur en marche', 'Contact ouvert, aucun courant ne circule dans le ventilateur.'),
          ] },
        { id: 'nc', titre: 'Une erreur de câblage', q: 'Un élève branche le ventilateur sur la borne NC (normalement fermé) à la place de NO. Le programme ne change pas.', aide: 'La borne NC fait l’inverse de la borne NO.',
          o: [
            F('Le ventilateur tourne sur HIGH et s’arrête sur LOW', 'C’est le comportement du câblage sur NO.'),
            V('Le ventilateur tourne sur LOW et s’arrête sur HIGH', 'Le contact NC est fermé au repos et s’ouvre quand le relais est commandé : tout est inversé.'),
            F('Le ventilateur tourne en permanence, sur LOW comme sur HIGH', 'Le contact NC s’ouvre bien quand le relais est commandé : le ventilateur s’arrête alors.'),
          ] },
      ],
      retenir: ['Relais : la carte commande en 0 ou 5\u00a0V un contact qui peut couper un circuit d’une autre tension.', 'NO est ouvert au repos, NC est fermé au repos.'],
    }),
  },

  { id: 'dsr-sapp-algorigramme', domaine: REGUL, niveau: 2, titre: 'Compléter l’algorigramme d’un chauffage d’aquarium',
    construire: () => ({
      enonce: 'L’eau d’un aquarium est chauffée par une résistance commandée en tout ou rien : la commande vaut 0\u00a0% ou 100\u00a0%. Les seuils sont 24\u00a0°C et 26\u00a0°C. Le premier test du programme détecte une eau trop froide.',
      etapes: [{
        id: 'algo', type: 'trous', titre: 'Compléter l’algorigramme', q: 'Choisissez le contenu de chacune des quatre cases numérotées.',
        aide: 'Une eau trop froide est sous le seuil bas ; une eau trop chaude est au-dessus du seuil haut. Entre les deux, la commande ne change pas.',
        zones: [
          { id: 'c1', bonne: 'froid', choix: 'test' }, { id: 'a1', bonne: 'on', choix: 'action' },
          { id: 'c2', bonne: 'chaud', choix: 'test' }, { id: 'a2', bonne: 'off', choix: 'action' },
        ],
        choix: {
          test: [['chaud', 'T > 26 °C ?'], ['froid', 'T < 24 °C ?'], ['faux1', 'T > 24 °C ?'], ['faux2', 'T < 26 °C ?']],
          action: [['off', 'commande = 0 %'], ['mi', 'commande = 50 %'], ['on', 'commande = 100 %']],
        },
        expl: 'T < 24\u00a0°C : trop froid, on chauffe (100\u00a0%). Sinon, T > 26\u00a0°C : trop chaud, on coupe (0\u00a0%). Sinon, T est entre les deux seuils : on ne change rien, c’est ce qui évite que le relais claque sans arrêt.',
      }],
      retenir: ['Une régulation tout ou rien à deux seuils a deux tests ; entre les seuils, la commande garde sa valeur précédente.'],
    }),
  },

  { id: 'dsr-sapp-tracer', domaine: REGUL, niveau: 2, titre: 'Tracer la commande sous la courbe de température',
    construire: () => ({
      enonce: 'L’eau d’un aquarium est chauffée en tout ou rien avec les seuils 24\u00a0°C et 26\u00a0°C. On a enregistré la température. À la date t = 0, la commande vaut 0\u00a0%.',
      etapes: [{
        id: 'trace', type: 'chrono', titre: 'Tracer la commande', q: 'Sous la courbe, touchez les minutes pendant lesquelles la commande vaut 100\u00a0%.',
        aide: 'La commande ne change que lorsque T franchit un seuil : 24\u00a0°C en descendant (mise en marche), 26\u00a0°C en montant (arrêt). Entre deux, elle garde sa valeur.',
        solution: solutionChrono(),
        expl: 'La commande passe à 100\u00a0% quand T descend à 24\u00a0°C (t = 2\u00a0min et 10\u00a0min) et revient à 0\u00a0% quand T monte à 26\u00a0°C (t = 5\u00a0min et 13\u00a0min). La température dépasse ensuite un peu les seuils à cause de l’inertie : ce n’est pas elle qui fait basculer la commande.',
      }],
      retenir: ['La commande bascule aux instants où T franchit un seuil, pas aux maximums ni aux minimums.'],
    }),
  },

  { id: 'dsr-sapp-reducteur', domaine: PAP, niveau: 2, titre: 'Un moteur pas à pas avec réducteur',
    construire: () => {
      const a = tire([11.25, 7.5, 18]), r = tire([10, 16, 32]), d = tire([5, 10, 20]);
      const axe = a / r, n = Math.round(360 / axe), t = n * d / 1000;
      return {
        enonce: `Un distributeur de croquettes est entraîné par un moteur pas à pas alimenté sous 5\u00a0V. Le rotor tourne de ${nb(a)}° à chaque pas. Un réducteur est placé entre le rotor et l’axe de sortie : l’axe tourne ${r} fois moins que le rotor. Le programme attend ${d}\u00a0ms entre deux pas.`,
        schema: { type: 'dsrReducteur' }, schemaEnIndice: true,
        etapes: [
          { id: 'angle', type: 'saisie', titre: 'L’angle de l’axe', q: 'De quel angle tourne l’axe de sortie à chaque pas ?', aide: `L’axe tourne ${r} fois moins que le rotor.`,
            champs: [{ id: 'axe', lib: 'Angle de l’axe par pas', unites: [['°', 1], ['s', null, 'La seconde est une unité de durée : un angle s’exprime en degrés.']], vrai: axe, tolAbs: axe * 0.02, pieges: [[a, 'C’est l’angle du rotor : il reste à tenir compte du réducteur.'], [a * r, 'Le réducteur diminue l’angle : il faut diviser, pas multiplier.']] }],
            expl: `frac(${nb(a)}°|${r}) = ${nb(axe, 4)}° : le réducteur rend chaque pas plus fin.` },
          { id: 'pas', type: 'saisie', titre: 'Le nombre de pas', q: 'Combien de pas faut-il pour que l’axe de sortie fasse un tour complet ?', aide: 'Un tour complet fait 360°.',
            champs: [{ id: 'n', lib: 'Nombre de pas pour un tour de l’axe', unites: [['pas', 1], ['°', null, 'On demande un nombre de pas, pas un angle.']], vrai: n, tolAbs: 0.5, pieges: [[360 / a, 'C’est le nombre de pas pour un tour du rotor, sans le réducteur.']] }],
            expl: `frac(360°|${nb(axe, 4)}°) = ${n}\u00a0pas.` },
          { id: 'duree', type: 'saisie', titre: 'La durée d’un tour', q: 'Quelle est la durée d’un tour de l’axe ?', aide: `Il y a ${d}\u00a0ms entre deux pas. Convertissez en secondes.`,
            champs: [{ id: 't', lib: 'Durée d’un tour', unites: [['s', 1], ['ms', 1000]], vrai: t, tolAbs: t * 0.02, pieges: [[n * d, 'Ce nombre est la durée en millisecondes : l’unité choisie ne convient pas.']] }],
            expl: `${n} × ${d}\u00a0ms = ${n * d}\u00a0ms = ${nb(t)}\u00a0s. La tension de 5\u00a0V ne sert pas dans ce calcul.` },
        ],
        retenir: ['Avec un réducteur, chaque pas est plus petit : il faut plus de pas pour un tour, donc un tour plus lent mais plus précis.'],
      };
    },
  },
];
