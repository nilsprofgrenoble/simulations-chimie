// Exercices « Régulation tout ou rien : seuils, hystérésis, détection » (terminale STL, SPCL, Systèmes et procédés), préfixe tor2- (simulation 429).
// Situation : enceinte (incubateur) chauffée par une lampe, relais commandé par un microcontrôleur, comme dans le TP Arduino « RegulTemp ».
// Les chiffres sont donnés dans les énoncés (jamais déduits du modèle de la simulation : leçon de SAPP919) ; une seule opération au plus par question.
// Capacités exigibles (programme de SPCL de terminale STL, « Système de régulation », texte du BO) :
//   [MICRO] « Concevoir et réaliser, à l'aide d'un microcontrôleur, un système de détection qui déclenche un signal d'avertissement ou de commande,
//            lorsque la valeur d'une grandeur mesurée atteint un seuil programmable. »
//   [TOR]   « Tracer et exploiter l'évolution temporelle des grandeurs utiles pour des régulations TOR à un seuil et à deux seuils de basculement fixés. »
//   [SEUILS] « Citer l'influence du choix des valeurs de seuil autour de la température de consigne sur la régulation de température. » (annexe BO 4.2.2)
import { presenter } from './presenter.js';
import { RGB_DOM } from './regulBainExos.js';

const DOM = RGB_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

const CTX = 'Un incubateur est chauffé par une lampe. Une sonde mesure la température T de l’air ; un microcontrôleur compare la mesure à deux seuils et commande le relais qui alimente la lampe (régulation tout ou rien). La consigne est 30\u00a0°C.';

// ───────────────────────────── S'APP : choisir les seuils ([SEUILS]) ─────────────────────────────
export const TORS_SIT = [
  {
    id: 'tor2-sapp-seuils', domaine: DOM, niveau: 1, titre: 'Choisir les deux seuils d’un incubateur',
    construire: () => ({
      enonce: `${CTX} Le cahier des charges demande une température moyenne égale à la consigne, et peu d’usure du relais. On hésite entre trois couples de seuils pour le programme.`,
      etapes: [
        { id: 'position', titre: 'Où placer les seuils', q: 'Pour que la température moyenne soit proche de la consigne de 30\u00a0°C, où faut-il placer les deux seuils ?',
          aide: 'La température oscille entre les deux seuils : autour de quelle valeur ?',
          o: [
            F('Les deux au-dessus de 30\u00a0°C, par exemple 30 et 32\u00a0°C, juste au-dessus de la consigne', 'La température oscille autour du milieu des seuils, ici 31\u00a0°C : la moyenne serait au-dessus de la consigne.'),
            V('De part et d’autre de 30\u00a0°C, à égale distance, par exemple 29 et 31\u00a0°C', 'Le milieu de 29 et 31\u00a0°C est 30\u00a0°C : la température oscille autour de la consigne.'),
            F('Les deux en dessous de 30\u00a0°C, par exemple 28 et 29\u00a0°C', 'Le milieu serait 28,5\u00a0°C : la moyenne serait sous la consigne.'),
          ] },
        { id: 'ecart', titre: 'Quel écart entre les seuils', q: 'On veut limiter les mises en marche du relais, tout en gardant la température entre 28 et 32\u00a0°C. Quel écart faut-il choisir entre les deux seuils ?',
          aide: 'Un écart plus grand réduit les commutations mais agrandit l’oscillation ; l’inertie de la lampe (encore chaude après la coupure) fait dépasser un peu les seuils.',
          o: [
            F('Le plus petit possible, 0,2\u00a0°C : très précis', 'Avec des seuils presque confondus, le relais bascule sans arrêt : c’est presque un seul seuil.'),
            F('Le plus grand possible, 10\u00a0°C : le relais ne bascule presque plus', 'La température sortirait largement de la bande de 28 à 32\u00a0°C.'),
            V('Un écart de 2 à 3\u00a0°C : les dépassements restent dans la bande', 'Les seuils doivent être un peu à l’intérieur de la bande : l’inertie de la lampe les fait dépasser.'),
          ] },
      ],
      retenir: ['Seuils centrés sur la consigne : température moyenne égale à la consigne.', 'Seuils écartés : moins de commutations mais oscillation plus grande ; la bande exigée fixe l’écart maximal.'],
    }),
  },
];

// ───────────────────────────── ANA : prévoir puis justifier ─────────────────────────────
export const TORS_ANA = [
  // [SEUILS] Erreur visée : « la consigne est 30 °C, donc la moyenne vaut 30 °C quels que soient les seuils ».
  { id: 'tor2-ana-centrage', domaine: DOM, titre: 'Des seuils au-dessus de la consigne',
    ...presenter({ contexte: `${CTX} Le programme utilise un seuil bas de 30\u00a0°C et un seuil haut de 32\u00a0°C. Le relais bascule correctement ; on regarde la régulation pendant plusieurs heures.` }),
    q: 'La température moyenne de l’air est…', options: [
      F('égale à 30\u00a0°C, la consigne', 'La consigne n’apparaît pas dans le programme : seuls 30 et 32\u00a0°C font basculer le relais.'),
      F('inférieure à 30\u00a0°C', 'La température remonte jusqu’à 32\u00a0°C avant d’être coupée : elle ne reste pas sous le seuil bas.'),
      V('supérieure à la consigne, vers 31\u00a0°C', 'La température oscille entre les deux seuils, donc autour de 31\u00a0°C : au-dessus de la consigne.'),
      F('impossible à prévoir, car elle change d’un cycle à l’autre', 'Elle varie peu d’un cycle à l’autre : sa moyenne est proche du milieu des deux seuils.'),
    ],
    justification: { q: 'Quelle règle permet de conclure ?', options: [
      F('La régulation ramène toujours la température moyenne à la consigne', 'Un régulateur tout ou rien ne connaît que ses seuils ; il ne vise pas la consigne.'),
      V('La température oscille autour du milieu exact des deux seuils', 'Ici le milieu est 31\u00a0°C. Pour que la moyenne soit 30\u00a0°C, il faut centrer les seuils sur la consigne.'),
      F('Le seuil bas fixe la température moyenne et le seuil haut la limite', 'Aucun des deux seuils ne fixe la moyenne : elle dépend de leur milieu.'),
    ] } },

  // [SEUILS] Erreur visée : « seuils écartés = régulation plus précise » ou « moins de commutations ET moins d'oscillation ».
  { id: 'tor2-ana-ecart', domaine: DOM, titre: 'Écarter les deux seuils',
    ...presenter({ contexte: `${CTX} Seuils d’abord à 29 et 31\u00a0°C. On les écarte ensuite : 28 et 32\u00a0°C, centrés sur la même valeur. Rien d’autre ne change.` }),
    q: 'Avec les seuils écartés…', options: [
      F('il y a plus de mises en marche du relais, et la température varie moins', 'C’est l’inverse : l’air met plus de temps à parcourir un intervalle plus large.'),
      V('il y a moins de mises en marche, et la température varie plus', 'L’intervalle à parcourir est plus large : les cycles sont plus longs, donc moins de commutations, et l’oscillation est plus grande.'),
      F('il y a moins de mises en marche, et la température varie moins', 'Des seuils écartés laissent la température s’éloigner davantage de la consigne.'),
      F('rien ne change, car la moyenne reste égale à 30\u00a0°C', 'La moyenne reste 30\u00a0°C, mais le nombre de commutations et l’amplitude, eux, changent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Le relais commute à chaque petite variation de la mesure de la sonde', 'Cela se produit avec un seul seuil ; avec deux seuils, il faut franchir un seuil.'),
      V('Il faut plus de temps pour aller d’un seuil à l’autre, car ils sont éloignés', 'Un cycle comprend une montée et une descente entre les seuils : plus ils sont éloignés, plus le cycle est long.'),
      F('La lampe chauffe moins fort quand les seuils sont éloignés', 'La puissance de la lampe ne dépend pas des seuils : elle est allumée ou éteinte.'),
    ] } },

  // [MICRO] Erreur visée : confondre la valeur du seuil programmable avec la condition du test.
  { id: 'tor2-ana-detection', domaine: DOM, titre: 'Déclencher l’alerte plus tôt',
    ...presenter({ contexte: 'Le microcontrôleur d’un incubateur allume un voyant d’alerte quand la température dépasse un seuil. Programme actuel :',
      code: 'SEUIL_ALERTE = 35   # en °C\nwhile True:\n    T = mesure()\n    if T > SEUIL_ALERTE:\n        voyant.on()\n    sleep(1)',
      suite: 'On veut maintenant que le voyant s’allume dès que la température dépasse 33\u00a0°C. On ne touche pas aux autres lignes.' }),
    q: 'Quelle modification faut-il faire ?', options: [
      F('Changer « > » en « < » dans le test', 'Le voyant s’allumerait alors quand la température est sous le seuil : c’est l’inverse de ce qu’on veut.'),
      F('Ajouter une instruction « sleep(33) » à la fin de la boucle', 'sleep règle le délai entre deux mesures ; elle ne change pas la valeur du seuil.'),
      V('Écrire « SEUIL_ALERTE = 33 » dans le programme', 'Le seuil est programmable : changer sa valeur change la température de déclenchement.'),
      F('Écrire « T = 33 » avant le test', 'T est écrasée par la mesure à chaque tour de boucle : cette ligne ne changerait rien.'),
    ],
    justification: { q: 'Pourquoi cette modification suffit-elle ?', options: [
      F('Le test compare la mesure à la consigne de l’incubateur', 'Le test compare la mesure à SEUIL_ALERTE, pas à une consigne.'),
      V('Le test compare la mesure T à la valeur de SEUIL_ALERTE', 'Le seuil n’est écrit qu’à un endroit : on change sa valeur, le test s’adapte.'),
      F('Le voyant s’allume quand la température est exactement égale au seuil', 'Le test « T > SEUIL_ALERTE » est vrai pour toute mesure au-dessus du seuil.'),
    ] } },

  // [TOR] Erreur visée : « une lampe plus puissante régule mieux » (oubli du dépassement dû à l’inertie de la lampe).
  { id: 'tor2-ana-puissance', domaine: DOM, titre: 'Une lampe plus puissante',
    ...presenter({ contexte: `${CTX} Seuils à 29 et 31\u00a0°C. On remplace la lampe de 40\u00a0W par une lampe de 80\u00a0W. La lampe reste chaude un moment après la coupure et met du temps à chauffer à l’allumage ; rien d’autre ne change.` }),
    q: 'Quand la température monte, la mesure atteint le seuil haut et le relais s’ouvre. Avec la lampe de 80\u00a0W, la température de l’air va ensuite…', options: [
      F('monter moins haut qu’avec la lampe de 40\u00a0W, car elle chauffe plus vite', 'Plus de puissance, c’est plus de chaleur encore cédée par la lampe après la coupure : la montée continue davantage.'),
      V('monter davantage : il dépasse plus le seuil haut', 'La lampe reste chaude après la coupure et continue de chauffer l’air ; avec 80\u00a0W elle garde plus de chaleur à céder.'),
      F('s’arrêter exactement à 31\u00a0°C, car le seuil est le même', 'Le relais s’ouvre à 31\u00a0°C, mais la lampe, encore chaude, continue de chauffer l’air un moment.'),
    ],
    justification: { q: 'Comment en tenir compte ?', options: [
      F('Il faut toujours choisir la lampe la plus puissante possible', 'Une lampe plus puissante dépasse davantage les seuils : ce n’est pas toujours un avantage.'),
      V('Le dépassement grandit : on rapproche les seuils de la consigne', 'Le dépassement vient de l’inertie de la lampe ; il croît avec sa puissance.'),
      F('Il faut retarder la mesure pour que le relais bascule plus tard', 'Cela augmenterait encore le dépassement.'),
    ] } },
];

// ───────────────────────────── VAL : juger une conclusion ([SEUILS]) ─────────────────────────────
export const TORS_VAL = [
  // Erreur visée : ne vérifier qu'un critère sur deux (bande respectée, mais commutations trop nombreuses).
  P({ id: 'tor2-val-seuils-proches', domaine: DOM, niveau: 2, titre: 'Des seuils très proches : conforme ?', plausible: false,
    ...presenter({ contexte: `${CTX} On teste des seuils à 29,5 et 30,5\u00a0°C pendant 40 minutes.`,
      liste: [['Cahier des charges', 'température comprise entre 28,5 et 31,5\u00a0°C ; au plus 6 mises en marche du relais par heure'], ['Résultat de l’essai', 'température entre 29,4 et 31,0\u00a0°C ; 10 mises en marche par heure']],
      suite: 'Un élève conclut : « La température reste entre 28,5 et 31,5\u00a0°C : le cahier des charges est respecté. »' }),
    reperes: [['Critères', 'température dans la bande ET au plus 6 mises en marche par heure']],
    estimation: { q: 'Combien de critères le cahier des charges impose-t-il, et combien l’élève en a-t-il vérifié ?', aide: 'Relisez le cahier des charges : y a-t-il une ou deux conditions ?', conclusion: 'Deux critères sont imposés (la bande de température et le nombre de mises en marche) ; l’élève n’en a vérifié qu’un : sa conclusion n’est pas plausible.', options: [
      F('un seul critère imposé, et il est vérifié', 'Le cahier des charges comporte la bande de température et le nombre de mises en marche par heure : deux critères.'),
      V('deux critères, un seul vérifié', 'Il a regardé la température, pas le nombre de mises en marche du relais.'),
      F('deux critères imposés, qui sont tous les deux vérifiés', 'Il n’a rien dit du nombre de mises en marche par heure.'),
    ] },
    ver: 'Température : 29,4 à 31,0\u00a0°C, dans la bande de 28,5 à 31,5\u00a0°C : premier critère respecté. Mises en marche : 10 par heure, plus que 6 : second critère non respecté. Le cahier des charges n’est donc pas respecté : des seuils trop proches font basculer le relais trop souvent et l’usent. Il faut écarter un peu les seuils, tout en gardant la température dans la bande.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('Il a mal lu la température : elle sort de la bande', 'Sa lecture est juste : la température reste bien entre 28,5 et 31,5\u00a0°C.'),
      V('Il n’a vérifié qu’un critère sur deux', 'Une conclusion se justifie par tous les critères du cahier des charges.'),
      F('Il aurait dû comparer la température aux seuils programmés', 'Les seuils sont des réglages ; le critère à respecter est celui du cahier des charges.'),
    ] }),

  // Erreur visée : « la moyenne vaut la consigne » sans regarder le milieu des seuils.
  P({ id: 'tor2-val-moyenne', domaine: DOM, niveau: 2, titre: 'Quelle température moyenne ?', plausible: false,
    ...presenter({ contexte: `${CTX} Le programme utilise les seuils 30 et 32\u00a0°C.`,
      suite: 'Un élève annonce : « Comme la consigne est 30\u00a0°C, la température moyenne de l’incubateur sera de 30\u00a0°C. »' }),
    reperes: [['Seuil bas', '30\u00a0°C'], ['Seuil haut', '32\u00a0°C']],
    estimation: { q: 'Autour de quelle valeur la température oscille-t-elle entre ces deux seuils ?', aide: 'Calculez le milieu des deux seuils : somme divisée par deux.', conclusion: 'La température oscille autour du milieu des seuils, 31\u00a0°C : l’annonce de 30\u00a0°C n’est pas plausible.', options: [
      F('autour de 30\u00a0°C, le seuil bas', 'Le seuil bas est la température où la lampe se rallume : la température remonte ensuite jusqu’à 32\u00a0°C.'),
      F('autour de 32\u00a0°C, le seuil haut', 'La température redescend ensuite jusqu’au seuil bas.'),
      V('autour de 31\u00a0°C, milieu des seuils', 'frac(30 + 32|2) = 31 : la température va et vient entre les deux seuils.'),
    ] },
    ver: 'La température oscille entre les deux seuils, autour de leur milieu : frac(30\u00a0°C + 32\u00a0°C|2) = 31\u00a0°C. La moyenne est donc au-dessus de la consigne, de l’ordre de 1\u00a0°C. Pour avoir une moyenne de 30\u00a0°C, il aurait fallu centrer les seuils sur la consigne, par exemple 29 et 31\u00a0°C. Hypothèse : chauffage et refroidissement à peu près symétriques sur un cycle.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('Il a pris la consigne pour la moyenne, sans regarder les seuils', 'Le programme ne contient pas la consigne : la moyenne dépend du milieu des seuils.'),
      F('Il a confondu la température moyenne et la température maximale atteinte', 'Il ne parle pas du maximum : son erreur est de croire que la moyenne égale la consigne.'),
      F('Il a oublié que la lampe reste chaude après la coupure', 'Cette inertie dépasse un peu les seuils, mais n’explique pas l’écart d’environ 1\u00a0°C.'),
    ] }),
];
