// Exercices « Régulation tout ou rien d'un bain chauffé » (terminale STL, SPCL, Systèmes et procédés), préfixe rgb-tor- (rattachés à la simulation 384).
// Nés du DS de Nils sur le transport des fluides (déc. 2026) : les élèves ne savaient pas raisonner sur une règle, lire et exploiter ce qu'ils obtiennent,
// conclure par rapport à un critère, et oubliaient les unités. On anticipe ces difficultés dans le chapitre suivant, centré sur la régulation TOR.
// Peu de calcul (une opération au plus par question). Situation : le bain de la simulation 384, mais les courbes NE viennent PAS de son modèle
// (leçon de SAPP919) : enregistrement « type » dessiné pour être lu (torBainCourbe.js), résistance chauffante avec de l'inertie.
//
// Capacités exigibles (programme de SPCL de terminale STL, « Système de régulation », texte du BO) :
//   [TOR]  « Tracer et exploiter l'évolution temporelle des grandeurs utiles pour des régulations TOR à un seuil et à deux seuils de basculement fixés. »
//   [MICRO] « Concevoir et réaliser, à l'aide d'un microcontrôleur, un système de détection qui déclenche un signal d'avertissement ou de commande,
//            lorsque la valeur d'une grandeur mesurée atteint un seuil programmable. »
//   [PROG] « Compléter le programme d'un microcontrôleur pour : piloter un organe de commande, contrôler l'évolution d'une grandeur. »
import { presenter } from './presenter.js';
import { RGB_DOM } from './regulBainExos.js';

const DOM = RGB_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

const CTX = 'Une résistance chauffe un bain d’eau. Une sonde mesure la température T de l’eau ; une carte Arduino compare la mesure à deux seuils et commande le relais qui alimente la résistance (régulation tout ou rien).';
const CTX_COURT = 'Un bain d’eau est chauffé par une résistance, commandée en tout ou rien par une carte Arduino à partir de la mesure d’une sonde.';
const SEUILS = 'Les seuils programmés sont 48\u00a0°C et 52\u00a0°C.';

// unités proposées dans les saisies (1re unité = unité de la valeur de référence)
const UN_DUREE = [['min', 1], ['s', 60], ['h', 1 / 60], ['°C', null, 'Le degré Celsius est l’unité d’une température, pas d’une durée.']];
const UN_ECART = [['°C', 1], ['min', null, 'La minute est une unité de durée ; un écart de température s’exprime en °C (ou en K).'], ['%', null, 'Le dépassement demandé est un écart de température, en °C, pas un pourcentage.']];

// ───────────────────────────── S'APP : lire un enregistrement ([TOR]) ─────────────────────────────
// Erreurs visées : prendre les extrêmes pour les seuils ; donner une date au lieu d'une durée ; confondre chauffe et cycle ; oublier l'unité ;
// compter le dépassement à partir de la consigne.
export const TORB_SIT = [
  {
    id: 'rgb-tor-sapp-lecture', domaine: DOM, niveau: 1, titre: 'Lire l’enregistrement d’une régulation tout ou rien',
    construire: () => ({
      enonce: `${CTX} Le bain contient 1\u00a0L d’eau ; la résistance, de 200\u00a0W, est protégée par une gaine métallique. On a enregistré la température mesurée et l’état du relais pendant 14\u00a0min.`,
      schema: { type: 'torBain', vue: 'lecture' },
      etapes: [
        { id: 'seuils', titre: 'Les seuils de basculement', q: 'À quelles températures le relais change-t-il d’état ?',
          aide: 'Repérez sur le chronogramme (en bas) les instants où le relais bascule, puis lisez la température mesurée à ces mêmes instants, juste au-dessus.',
          o: [
            F('à 47\u00a0°C (mise en marche) et à 53\u00a0°C (arrêt)', 'Ce sont les températures extrêmes. Elles sont atteintes après chaque basculement : la température continue de varier un moment, à cause de l’inertie du chauffage.'),
            V('à 48\u00a0°C (marche) et à 52\u00a0°C (arrêt)', 'Le relais se ferme à t = 1\u00a0min et à t = 8\u00a0min, quand T descend à 48\u00a0°C ; il s’ouvre à t = 5\u00a0min et à t = 12\u00a0min, quand T monte à 52\u00a0°C. Ce sont les deux seuils de basculement.'),
            F('à 50\u00a0°C, pour la marche comme pour l’arrêt', '50\u00a0°C est au milieu des deux seuils, mais le relais ne bascule jamais à cette température : lisez T aux instants où la commande change.'),
          ] },
        { id: 'durees', type: 'saisie', titre: 'Deux durées', q: 'Lisez la durée d’une phase de chauffe (relais en marche), puis la durée d’un cycle complet. Choisissez l’unité de chaque résultat.',
          aide: 'Une durée est l’écart entre deux dates lues sur l’axe du temps : date de fin − date de début. Un cycle va d’une mise en marche à la suivante.',
          champs: [
            { id: 'chauffe', lib: 'Durée d’une phase de chauffe', unites: UN_DUREE, vrai: 4, tolAbs: 0.5,
              pieges: [[5, 'C’est la date de la fin de la chauffe, pas sa durée : retranchez la date du début (1\u00a0min).'], [3, 'C’est la durée de l’arrêt (relais ouvert), pas celle de la chauffe.'], [7, 'C’est la durée d’un cycle complet (chauffe puis arrêt).']] },
            { id: 'cycle', lib: 'Durée d’un cycle complet', unites: UN_DUREE, vrai: 7, tolAbs: 0.5,
              pieges: [[4, 'C’est la durée de la chauffe seule : un cycle comprend aussi l’arrêt.'], [8, 'C’est la date de la 2e mise en marche ; la 1re a lieu à 1\u00a0min.'], [3, 'C’est la durée de l’arrêt seul.']] },
          ],
          expl: 'Chauffe : le relais est en marche de 1\u00a0min à 5\u00a0min, soit 5 − 1 = 4\u00a0min. Cycle : d’une mise en marche (1\u00a0min) à la suivante (8\u00a0min), soit 8 − 1 = 7\u00a0min. Un nombre sans unité ne dit rien : 4\u00a0s, 4\u00a0min et 4\u00a0h sont trois durées très différentes.' },
        { id: 'depassement', type: 'saisie', titre: 'Le dépassement', q: 'De combien la température mesurée dépasse-t-elle le seuil haut ? Choisissez l’unité.',
          aide: 'Lisez la température la plus haute atteinte, puis retranchez la valeur du seuil haut trouvé à l’étape 1.',
          champs: [
            { id: 'dep', lib: 'Dépassement au-dessus du seuil haut', unites: UN_ECART, vrai: 1, tolAbs: 0.5,
              pieges: [[53, 'C’est la température maximale. Le dépassement est l’écart entre ce maximum et le seuil haut.'], [3, 'Vous avez retranché 50\u00a0°C : le dépassement se compte à partir du seuil haut (52\u00a0°C).'], [6, 'C’est l’écart entre le maximum et le minimum de la température.']] },
          ],
          expl: 'Maximum lu : 53\u00a0°C ; seuil haut : 52\u00a0°C ; dépassement : 53 − 52 = 1\u00a0°C. Il vient de l’inertie du chauffage : après la coupure, la résistance encore chaude continue de chauffer l’eau un moment, et la sonde suit l’eau avec un léger retard.' },
      ],
      retenir: ['Les seuils se lisent aux instants où la commande bascule, pas aux extrêmes de la température.', 'Une durée = date de fin − date de début, toujours écrite avec son unité.', 'À cause de l’inertie du chauffage, la température dépasse un peu les seuils.'],
    }),
  },
];

// ───────────────────────────── ANA : prévoir puis justifier ─────────────────────────────
export const TORB_ANA = [
  // [TOR] [PROG] La règle du thermostat. Erreur visée : « la consigne est atteinte, donc on coupe » (le programme ne contient pas la consigne).
  { id: 'rgb-tor-ana-regle', domaine: DOM, titre: 'La règle du thermostat',
    ...presenter({ schema: { type: 'torBain', vue: 'regle' },
      contexte: `${CTX} La consigne affichée sur le bain est 50\u00a0°C. Le programme de la carte ne contient que ces instructions sur le relais (HIGH : marche ; LOW : arrêt) :`,
      code: 'if (T < 48) {\n  digitalWrite(RELAIS, HIGH);\n}\nif (T > 52) {\n  digitalWrite(RELAIS, LOW);\n}',
      liste: [['Il y a 2\u00a0min', 'T = 47\u00a0°C'], ['Maintenant', 'T = 50\u00a0°C']] }),
    q: 'Maintenant, à 50\u00a0°C, le relais est…', options: [
      F('à l’arrêt : la consigne de 50\u00a0°C est atteinte', 'Le programme ne compare jamais T à 50\u00a0°C : il ne coupe la chauffe qu’au-dessus de 52\u00a0°C.'),
      F('à l’arrêt, car T est au-dessus du seuil bas', 'Dépasser le seuil bas n’arrête pas la chauffe : le relais ne s’ouvre qu’au-dessus du seuil haut.'),
      V('en marche : la chauffe continue encore', 'Il y a 2\u00a0min, T = 47\u00a0°C : le premier test était vrai, le relais a été mis en marche. Depuis, T est entre 48 et 52\u00a0°C : aucun des deux tests n’est vrai, le relais reste en marche jusqu’à ce que T dépasse 52\u00a0°C.'),
      F('impossible à prévoir avec ces données', 'L’historique suffit : à 47\u00a0°C, sous le seuil bas, le relais a été mis en marche, et rien ne l’a arrêté depuis.'),
    ],
    justification: { q: 'Quelle règle permet de conclure ?', options: [
      F('Le relais s’arrête dès que la température mesurée atteint la valeur de la consigne', 'La consigne n’apparaît pas dans le programme : seuls 48\u00a0°C et 52\u00a0°C font changer le relais.'),
      V('Entre les seuils, aucun test n’est vrai : le relais garde son état précédent', 'C’est l’hystérésis : entre les deux seuils, la commande dépend de ce qui s’est passé avant.'),
      F('Le relais change d’état à chaque nouvelle mesure envoyée par la sonde à la carte', 'Une nouvelle mesure ne fait changer le relais que si elle franchit un seuil.'),
    ] } },

  // [TOR] Associer T(t) et la commande. Erreur visée : croire que la chauffe est en marche exactement pendant que T monte (oubli de l'inertie).
  { id: 'rgb-tor-ana-chronogramme', domaine: DOM, titre: 'Quelle commande pour cette courbe ?',
    ...presenter({ schema: { type: 'torBain', vue: 'chronos' },
      contexte: `${CTX_COURT} ${SEUILS}`,
      suite: 'En haut : la température mesurée. En dessous : l’état du relais dessiné par trois élèves.' }),
    q: 'Le chronogramme qui correspond à l’enregistrement est…', options: [
      F('le A', 'Le A met la chauffe en marche au minimum de la température et l’arrête au maximum. Or le relais bascule quand la mesure franchit un seuil : à 48\u00a0°C en descendant (1\u00a0min, 8\u00a0min) et à 52\u00a0°C en montant (5\u00a0min, 12\u00a0min). Ensuite, la température continue un peu sur sa lancée.'),
      V('le B', 'Marche à 1\u00a0min et à 8\u00a0min (T descend à 48\u00a0°C), arrêt à 5\u00a0min et à 12\u00a0min (T monte à 52\u00a0°C). Après chaque basculement, la température continue un moment dans le même sens : c’est l’inertie du chauffage.'),
      F('le C', 'Le C est inversé : il chauffe pendant que la température est haute et coupe quand elle est basse.'),
      F('aucun des trois', 'Le B convient : ses basculements tombent aux instants où T franchit 48\u00a0°C et 52\u00a0°C.'),
    ],
    justification: { q: 'Comment le vérifier ?', options: [
      F('La chauffe est en marche exactement pendant que la température monte', 'La température monte encore un peu après l’arrêt et descend encore un peu après la mise en marche : c’est l’inertie du chauffage.'),
      F('La chauffe est en marche quand la température est au-dessus de 50\u00a0°C', 'C’est l’inverse d’un chauffage : on chauffe quand l’eau est trop froide.'),
      V('Le relais bascule quand T franchit 48 ou 52\u00a0°C, avant les extrêmes', 'On aligne chaque basculement avec la courbe : il tombe sur un seuil, puis la température atteint son extrême un peu plus tard.'),
    ] } },

  // [TOR] Inertie et dépassement. Erreur visée : « les seuils fixent les extrêmes, donc rien ne change ».
  { id: 'rgb-tor-ana-sonde-lente', domaine: DOM, titre: 'Une sonde plus lente',
    ...presenter({ schema: { type: 'torBain', vue: 'montage' },
      contexte: `${CTX_COURT} ${SEUILS} La température de l’eau oscille entre 47\u00a0°C et 53\u00a0°C.`,
      suite: 'On glisse la sonde dans un tube de verre épais : elle suit maintenant la température de l’eau avec plus de retard. Rien d’autre ne change.' }),
    q: 'La température maximale atteinte par l’eau…', options: [
      V('augmente : elle dépasse davantage le seuil de 52\u00a0°C', 'La mesure est en retard sur l’eau : quand elle atteint 52\u00a0°C et que le relais coupe, l’eau est déjà plus chaude, et elle a chauffé plus longtemps.'),
      F('ne change pas, car les seuils programmés sont les mêmes', 'Les seuils portent sur la MESURE. Avec une sonde en retard, l’eau est plus chaude que la mesure au moment de la coupure.'),
      F('diminue, car le tube de verre protège l’eau du bain', 'Le tube entoure la sonde, pas le bain : il ne retient pas la chaleur de l’eau, il retarde seulement la mesure.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Le relais coupe toujours quand l’eau est exactement à la température de 52\u00a0°C', 'Il coupe quand la MESURE atteint 52\u00a0°C ; avec une sonde lente, l’eau est alors au-dessus.'),
      V('La coupure arrive plus tard par rapport à la température réelle de l’eau', 'Le retard de la mesure s’ajoute à l’inertie du chauffage : le dépassement grandit, et les cycles s’allongent.'),
      F('Le tube isole le bain et réduit les pertes de chaleur vers la pièce', 'Le tube n’entoure que la sonde : les pertes du bain ne changent pas.'),
    ] } },

  // [PROG] [MICRO] Un « else » de trop : prévoir un programme à un seul seuil. Erreur visée : écrire if / else, qui ne laisse aucune zone où rien ne change.
  { id: 'rgb-tor-ana-else', domaine: DOM, titre: 'Un « else » de trop',
    ...presenter({ schema: { type: 'torBain', vue: 'montage' },
      contexte: `${CTX} On veut les seuils 48\u00a0°C et 52\u00a0°C. Un élève écrit (HIGH : marche ; LOW : arrêt) :`,
      code: 'if (T < 48) {\n  digitalWrite(RELAIS, HIGH);\n} else {\n  digitalWrite(RELAIS, LOW);\n}' }),
    q: 'Avec ce programme, une fois le bain chaud…', options: [
      F('T oscille entre 48 et 52\u00a0°C, comme voulu', 'Le nombre 52 n’apparaît pas dans le programme : le « else » coupe la chauffe dès que T ne vaut plus moins de 48\u00a0°C.'),
      V('T reste vers 48\u00a0°C et le relais claque sans arrêt', 'Dès que T dépasse 48\u00a0°C, le « else » coupe ; dès qu’elle repasse sous 48\u00a0°C, le premier test relance la chauffe. Il ne reste qu’un seuil : le relais bascule à chaque petite variation de la mesure.'),
      F('T monte jusqu’à 52\u00a0°C puis s’y stabilise sans osciller', 'La chauffe est coupée dès 48\u00a0°C : l’eau n’atteint pas 52\u00a0°C. Et une régulation tout ou rien n’amène jamais une température fixe.'),
      F('le bain ne chauffe jamais', 'Tant que T est sous 48\u00a0°C, le premier test est vrai : le relais est en marche et le bain chauffe.'),
    ],
    justification: { q: 'Quelle correction rétablit les deux seuils ?', options: [
      V('Remplacer « else » par « else if (T > 52) »', 'Entre 48 et 52\u00a0°C, plus aucun test n’est vrai : le relais garde son état, on retrouve les deux seuils.'),
      F('Remplacer « T < 48 » par « T < 52 »', 'Il resterait un seul seuil, à 52\u00a0°C cette fois, avec le même claquement du relais.'),
      F('Ajouter une ligne « if (T == 50) » pour la consigne', 'Une mesure vaut rarement 50 exactement : ce test ne serait presque jamais vrai, et il ne crée pas de zone où rien ne change.'),
    ] } },
];

// ───────────────────────────── VAL : juger une conclusion ([TOR]) ─────────────────────────────
export const TORB_VAL = [
  // Erreur visée : comparer le résultat au réglage (seuil) au lieu du critère du cahier des charges.
  P({ id: 'rgb-tor-val-cahier', domaine: DOM, niveau: 1, titre: 'Conclure : le cahier des charges est-il respecté ?', plausible: false,
    ...presenter({ schema: { type: 'torBain', vue: 'lecture' },
      contexte: `${CTX_COURT} ${SEUILS} Le graphique montre l’enregistrement obtenu.`,
      liste: [['Cahier des charges', 'température mesurée toujours comprise entre 46\u00a0°C et 54\u00a0°C ; au plus 12 mises en marche du relais par heure']],
      suite: 'Un élève conclut : « La température monte jusqu’à 53\u00a0°C, au-dessus du seuil haut de 52\u00a0°C : le cahier des charges n’est pas respecté. »' }),
    reperes: [['Une heure', '60\u00a0min']],
    estimation: { q: 'D’après le graphique, entre quelles valeurs la température mesurée varie-t-elle ?', aide: 'Lisez le point le plus bas et le point le plus haut de la courbe rouge.', conclusion: 'La température reste entre 47 et 53\u00a0°C, donc dans l’intervalle de 46 à 54\u00a0°C exigé : la conclusion de l’élève n’est pas plausible.', options: [
      F('exactement entre 48\u00a0°C et 52\u00a0°C', 'Ce sont les seuils du programme : la température les dépasse un peu, à cause de l’inertie.'),
      V('entre 47\u00a0°C et 53\u00a0°C environ', 'Minimum lu : 47\u00a0°C ; maximum lu : 53\u00a0°C.'),
      F('entre 46\u00a0°C et 54\u00a0°C', 'Ce sont les limites du cahier des charges, pas des valeurs lues sur la courbe.'),
    ] },
    ver: 'La température mesurée varie de 47 à 53\u00a0°C : elle reste entre les limites du cahier des charges, 46 et 54\u00a0°C. Un cycle dure 7\u00a0min (de 1 à 8\u00a0min), soit environ frac(60\u00a0min|7\u00a0min) ≈ 9 mises en marche par heure, moins que 12. Les deux critères sont respectés. Les seuils (48 et 52\u00a0°C) sont des réglages du programme ; que la température les dépasse un peu, par inertie, n’est pas un défaut.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('Il a comparé 53\u00a0°C au seuil haut (52\u00a0°C) au lieu de la limite (54\u00a0°C)', 'Le critère à respecter est celui du cahier des charges : 53\u00a0°C < 54\u00a0°C.'),
      F('Il a mal lu le maximum sur le graphique : la mesure ne dépasse jamais 52\u00a0°C', 'Sa lecture est juste : le maximum vaut bien 53\u00a0°C, au-dessus du seuil, à cause de l’inertie.'),
      F('Il n’a pas vérifié le nombre de mises en marche par heure', 'C’est vrai, mais ce n’est pas ce qui rend sa conclusion fausse : il conclut « non respecté » à cause de la température.'),
    ] }),

  // Erreur visée : ne vérifier qu'un critère sur deux (un seul seuil : plus précis, mais relais usé). Une seule opération : 3 600\u00a0s / 12\u00a0s.
  P({ id: 'rgb-tor-val-un-seuil', domaine: DOM, niveau: 2, titre: 'Un seuil ou deux : quel programme choisir ?', plausible: false,
    ...presenter({ schema: { type: 'torBain', vue: 'montage' },
      contexte: `${CTX_COURT} On compare deux programmes sur le même bain.`,
      liste: [['Programme 1 : un seul seuil, 50\u00a0°C', 'température entre 49,8 et 50,2\u00a0°C ; un cycle dure environ 12\u00a0s'], ['Programme 2 : deux seuils, 48 et 52\u00a0°C', 'température entre 47 et 53\u00a0°C ; un cycle dure 7\u00a0min'], ['Cahier des charges', 'température entre 46 et 54\u00a0°C ; au plus 12 mises en marche du relais par heure']],
      suite: 'Un élève choisit le programme 1 : « Il est plus précis : la température reste presque à 50\u00a0°C. »' }),
    reperes: [['Une heure', '3 600\u00a0s'], ['Un cycle', 'une mise en marche du relais']],
    estimation: { q: 'Avec le programme 1, combien de mises en marche du relais y a-t-il environ par heure ?', aide: 'Combien de cycles de 12\u00a0s y a-t-il dans 3 600\u00a0s ?', conclusion: 'Environ 300 mises en marche par heure, bien plus que 12 : le programme 1 ne respecte pas le cahier des charges, le choix de l’élève n’est pas plausible.', options: [
      F('environ 5 par heure seulement', 'C’est frac(60|12) : 60 est le nombre de minutes dans une heure, mais le cycle est donné en secondes.'),
      F('exactement 12', '12 est la durée d’un cycle en secondes, pas un nombre de mises en marche.'),
      V('environ 300 par heure', 'frac(3 600\u00a0s|12\u00a0s) = 300 cycles, donc 300 mises en marche par heure.'),
    ] },
    ver: 'Le programme 1 est bien le plus précis (±0,2\u00a0°C), mais le cahier des charges n’en demande pas tant (46 à 54\u00a0°C). Il fait basculer le relais environ frac(3 600\u00a0s|12\u00a0s) = 300 fois par heure, bien plus que 12 : le relais s’userait très vite. Le programme 2 respecte les deux critères : 47 à 53\u00a0°C, et environ 9 mises en marche par heure (un cycle de 7\u00a0min).',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('Il n’a vérifié qu’un critère sur deux : il a oublié l’usure du relais', 'Un choix se justifie par TOUS les critères du cahier des charges, pas seulement par la précision.'),
      F('Il a confondu les deux programmes : le 1 est en fait le moins précis', 'Le programme 1 est bien le plus précis : ce n’est pas là son erreur.'),
      F('Il aurait dû choisir le programme qui chauffe le moins longtemps à chaque cycle', 'Le cahier des charges porte sur la température et sur le nombre de mises en marche, pas sur la durée de chauffe.'),
    ] }),

  // Erreur visée : « même température, donc même commande » (oubli de l'état précédent entre les seuils).
  P({ id: 'rgb-tor-val-meme-temperature', domaine: DOM, niveau: 1, titre: 'La même température, deux états du relais', plausible: false,
    ...presenter({ schema: { type: 'torBain', vue: 'montage' },
      contexte: `${CTX_COURT} ${SEUILS}`,
      liste: [['À 10\u00a0h 02', 'T = 50\u00a0°C, relais en marche'], ['À 10\u00a0h 06', 'T = 50\u00a0°C, relais à l’arrêt']],
      suite: 'Un élève conclut : « Pour la même température, le relais n’est pas dans le même état : le programme est faux. »' }),
    reperes: [['Programme', 'marche si T < 48\u00a0°C ; arrêt si T > 52\u00a0°C']],
    estimation: { q: 'Que fait ce programme quand la mesure vaut 50\u00a0°C ?', aide: 'Testez les deux conditions avec T = 50\u00a0°C.', conclusion: 'À 50\u00a0°C le programme ne change rien : le relais garde l’état qu’il avait avant. Deux états différents à 50\u00a0°C sont donc possibles, la conclusion n’est pas plausible.', options: [
      F('il met le relais à l’arrêt : 50\u00a0°C est la consigne', 'Le programme ne contient pas 50\u00a0°C : il ne coupe qu’au-dessus de 52\u00a0°C.'),
      V('rien : aucune des deux conditions n’est vraie', '50\u00a0°C n’est ni sous 48\u00a0°C, ni au-dessus de 52\u00a0°C : le relais garde son état.'),
      F('il met le relais en marche : 50\u00a0°C est sous le seuil haut', 'Être sous le seuil haut ne suffit pas : la mise en marche n’a lieu que sous 48\u00a0°C.'),
    ] },
    ver: 'À 10\u00a0h 02, l’eau remontait après être passée sous 48\u00a0°C : le relais avait été mis en marche, il le reste jusqu’à 52\u00a0°C. À 10\u00a0h 06, elle redescendait après avoir dépassé 52\u00a0°C : le relais avait été arrêté, il le reste jusqu’à 48\u00a0°C. C’est le fonctionnement normal d’une régulation à deux seuils (hystérésis).',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('Il a mal lu l’une des deux températures : elles ne peuvent pas être égales', 'Les deux lectures peuvent être justes : l’eau passe par 50\u00a0°C en montant puis en descendant.'),
      V('Entre les seuils, il a oublié que l’état dépend de l’état précédent', 'À 50\u00a0°C, le relais garde l’état fixé au dernier seuil franchi : en marche après 48\u00a0°C, à l’arrêt après 52\u00a0°C.'),
      F('Il n’a pas attendu que la température se stabilise enfin à 50\u00a0°C', 'En tout ou rien, la température ne se stabilise jamais : elle oscille entre les seuils.'),
    ] }),
];
