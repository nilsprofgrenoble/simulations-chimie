// Exercices ANA, VAL et S'APP de la simulation 374 « La chaîne de mesure : conditionner et numériser » (première STL, SPCL, Instrumentation). Préfixe : chm1-.
// Capacités visées (jamais affichées) : rôle du conditionneur ; pont diviseur de tension ; amplification et saturation ; CAN : nombre d'états, quantum (q = pleine échelle / (2ⁿ − 1)), nombre N ;
// résolution = quantum / sensibilité ; temps de réponse à 90 %.
// Situations propres au site (capteur de pression, piste résistive d'un volet, balance de laboratoire, sonde d'humidité) : aucune situation des documents Moodle de la séquence 4.
export const CHM_DOM = 'Conditionner et numériser un signal';
const DOM = CHM_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CHM_ANA = [
  { id: 'chm-ana-conditionneur', domaine: DOM, titre: 'Adapter un signal faible au CAN',
    enonce: 'Un capteur de pression délivre de 0 à 80 mV sur toute son étendue de mesure. Il est relié à un CAN 10 bits de pleine échelle 5 V. On place entre eux un amplificateur de gain 50 (la tension amplifiée reste sous 5 V).', q: 'Comparé à la chaîne sans amplificateur, que prévoit-on pour la plus grande valeur du nombre N délivré par le CAN ?', options: [
      V('environ 50 fois plus grande', 'Sans amplificateur, N reste inférieur à 17 environ ; avec lui, la tension atteint 4 V et N environ 818.'),
      F('inchangée : le CAN ne tient pas compte de l’amplification', 'Le CAN convertit la tension qu’il reçoit : si elle est multipliée par 50, N l’est aussi.'),
      F('plus grande que 1 023 : le CAN sature', 'La tension amplifiée vaut 4 V, inférieure à 5 V : le CAN ne sature pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('N est proportionnel à la tension reçue par le CAN', 'Multiplier la tension par 50 multiplie N par 50.'),
      F('N dépend seulement du nombre de bits du CAN', 'Le nombre de bits fixe le quantum, mais N dépend aussi de la tension convertie.'),
      F('l’amplificateur augmente la pleine échelle du CAN', 'La pleine échelle est une propriété du CAN : l’amplificateur change la tension reçue, pas cette limite.'),
    ] } },
  { id: 'chm-ana-pont', domaine: DOM, titre: 'Tension aux bornes du capteur dans un pont diviseur',
    enonce: 'Un capteur résistif de résistance R est placé en série avec une résistance fixe Rf sous une tension constante E. La tension Us est prise aux bornes du capteur : Us = E × frac(R|R + Rf). La résistance du capteur augmente.', q: 'Comment évolue la tension Us ?', options: [
      V('elle augmente, mais moins vite que R', 'Us augmente avec R tout en restant inférieure à E : la caractéristique s’aplatit.'),
      F('elle diminue', 'Quand R augmente, la part de E aux bornes du capteur augmente : Us augmente.'),
      F('elle reste égale à E', 'Une partie de E est aux bornes de Rf : Us est toujours inférieure à E.'),
      F('elle augmente proportionnellement à R', 'On a oublié que R figure aussi au dénominateur : Us n’est pas proportionnelle à R.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('R figure au numérateur et au dénominateur : Us se rapproche de E sans l’atteindre', 'Quand R devient très grande devant Rf, frac(R|R + Rf) tend vers 1.'),
      F('plus R augmente, plus le courant diminue, donc la tension aux bornes du capteur diminue', 'Le courant diminue, mais la tension se répartit entre Rf et R : la part de R augmente.'),
      F('Us est proportionnelle à R, car c’est un pont diviseur', 'Un pont diviseur n’est pas proportionnel à la résistance variable : R intervient aussi dans la somme.'),
    ] } },
  { id: 'chm-ana-saturation', domaine: DOM, titre: 'Un facteur d’amplification trop grand',
    enonce: 'La tension d’un capteur varie de 0,20 V à 1,00 V. Elle est amplifiée par un amplificateur alimenté sous 5 V, dont la sortie ne peut pas dépasser 5 V. On règle son facteur d’amplification sur A = 8.', q: 'Que se passe-t-il pour les tensions du capteur proches de 1,00 V ?', options: [
      F('la sortie atteint 8 V et le CAN s’adapte à cette valeur', 'Un amplificateur alimenté sous 5 V ne peut pas délivrer 8 V : on a oublié sa limite.'),
      F('la sortie diminue pour revenir sous la limite de 5 V', 'La sortie ne diminue pas : elle reste bloquée à sa valeur maximale.'),
      V('la sortie sature à 5 V dès que l’entrée dépasse 0,625 V', 'Au-dessus de frac(5|8) = 0,625 V, la sortie vaut toujours 5 V : l’information est perdue.'),
      F('rien : la sortie reste proportionnelle à l’entrée', 'La proportionnalité n’existe que tant que la sortie reste sous la tension de saturation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la sortie est limitée à 5 V : bloquée dès 0,625 V en entrée', 'La condition de non-saturation est A × tension d’entrée ≤ 5 V.'),
      F('l’amplificateur peut délivrer une tension aussi grande que nécessaire', 'Sa sortie est limitée par sa tension d’alimentation.'),
      F('le CAN corrige automatiquement la saturation de l’amplificateur', 'Le CAN reçoit la tension saturée : il ne peut pas retrouver l’information perdue.'),
    ] } },
  { id: 'chm-ana-bits', domaine: DOM, titre: 'Un CAN 12 bits à la place d’un CAN 10 bits',
    enonce: 'On remplace un CAN 10 bits par un CAN 12 bits de même pleine échelle, dans la même chaîne de mesure.', q: 'Comment évolue le quantum ?', options: [
      F('il est divisé par 2', 'On a compté un seul bit de plus : il y en a deux, chacun divisant le quantum par 2.'),
      V('il est divisé par 4 environ', 'Le nombre de pas est multiplié par 2² = 4 : le quantum est divisé par 4 environ.'),
      F('il est multiplié par 4', 'Plus de bits donne plus de pas, donc un quantum plus petit, pas plus grand.'),
      F('il ne change pas : il dépend seulement de la pleine échelle', 'Le quantum dépend aussi du nombre de bits : q = frac(pleine échelle|2ⁿ − 1).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('deux bits de plus multiplient par 4 le nombre de pas', 'Chaque bit double le nombre de pas : 2 × 2 = 4.'),
      F('chaque bit ajouté divise le quantum par 10', 'Chaque bit double le nombre de pas : le quantum est divisé par 2, pas par 10.'),
      F('le nombre de bits n’a aucune influence sur le quantum', 'Le quantum est la pleine échelle répartie sur 2ⁿ − 1 pas : il dépend de n.'),
    ] } },
];

export const CHM_VAL = [
  P({ id: 'chm-val-quantum-12', domaine: DOM, niveau: 1, titre: 'Quantum d’un CAN 12 bits', plausible: false,
    enonce: 'Un élève calcule le quantum d’un CAN 12 bits de pleine échelle 5 V et annonce : « q = frac(5|12) = 0,42 V, soit environ 420 mV. »',
    reperes: [['Nombre d’états d’un CAN 12 bits', 'environ 4 000'], ['Tension d’une pile AA', 'environ 1,5 V']],
    estimation: { q: 'Pour un CAN 12 bits de pleine échelle 5 V, quel quantum attend-on à peu près ?', aide: 'Répartissez 5 V sur le nombre d’états du CAN, qui est de l’ordre de 4 000.', conclusion: 'Le quantum est de l’ordre de 1 mV : une valeur de 420 mV, environ 340 fois plus grande, n’est pas plausible.', options: [
      V('de l’ordre de 1 mV', '5 V répartis sur environ 4 000 pas donnent un pas de l’ordre du millivolt.'),
      F('de l’ordre de 0,4 V', 'Ce serait le résultat si l’on répartissait 5 V sur 12 pas : on a pris le nombre de bits pour le nombre d’états.'),
      F('de l’ordre de 1 µV', 'Ce serait un pas bien plus petit que ce que permettent 4 000 états sur 5 V.'),
    ] },
    ver: 'On divise par le nombre de pas, 2¹² − 1 = 4 095, et non par le nombre de bits : q = frac(5|4 095) ≈ 1,22 mV. La valeur annoncée est environ 340 fois trop grande.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il a divisé par le nombre de bits, pas par 2ⁿ − 1', 'Le dénominateur est le nombre de pas du CAN, pas le nombre de bits.'),
      F('il a oublié de convertir les volts en millivolts', 'Le calcul est faux avant la conversion : 0,42 V est déjà bien trop grand.'),
      F('il a multiplié la pleine échelle par le nombre de bits', 'Il a bien divisé 5 par 12 : l’erreur est dans le diviseur choisi.'),
    ] }),
  P({ id: 'chm-val-pas-de-saturation', domaine: DOM, niveau: 2, titre: 'Peut-on amplifier six fois ?', plausible: true,
    enonce: 'Un capteur résistif, monté dans un pont diviseur, délivre au plus 0,79 V. Un technicien règle l’amplificateur sur A = 6 (sortie limitée à 5 V) et affirme : « la sortie ne saturera jamais. »',
    reperes: [['Limite de la sortie d’un amplificateur', 'proche de sa tension d’alimentation']],
    estimation: { q: 'Quelle tension maximale attend-on en sortie de l’amplificateur ?', aide: 'Multipliez la tension maximale du capteur par le facteur d’amplification.', options: [
      V('environ 4,7 V', '6 × 0,79 V = 4,74 V : la sortie reste inférieure à 5 V.'),
      F('environ 0,13 V', 'On a divisé 0,79 V par 6 : l’amplificateur multiplie la tension.'),
      F('environ 6 V', 'On a pris la valeur du facteur A pour une tension : il faut multiplier 0,79 V par 6.'),
    ] },
    ver: 'La sortie maximale vaut 6 × 0,79 = 4,74 V, inférieure à 5 V : il n’y a pas de saturation. L’affirmation est correcte (le facteur maximal est frac(5|0,79) ≈ 6,3).',
    q2: 'Comment le vérifier ?',
    options: [
      V('en comparant A × tension maximale à 5 V', 'C’est la condition de non-saturation : A × tension max ≤ 5 V.'),
      F('en comparant A à la tension du pont', 'A est sans unité : il faut comparer des tensions entre elles.'),
      F('en comparant la tension minimale à 5 V', 'La saturation se produit à la tension maximale, pas à la minimale.'),
    ] }),
  P({ id: 'chm-val-t90', domaine: DOM, niveau: 2, titre: 'Temps de réponse à 90 %', plausible: false,
    enonce: 'Une sonde a une constante de temps τ = 2 s (premier ordre). Un élève annonce : « son temps de réponse à 90 % est égal à τ, soit 2 s. »',
    reperes: [['À t = τ', '63 % de l’écart final est atteint'], ['À t = 3 τ', '95 % de l’écart final est atteint']],
    estimation: { q: 'À quel instant, à peu près, la sortie a-t-elle parcouru 90 % de l’écart final ?', aide: 'Comparez avec les repères : à t = τ on est à 63 %, à t = 3 τ on est à 95 %.', conclusion: 'À t = τ = 2 s la sortie n’est qu’à 63 % : 90 % est atteint entre τ et 3 τ, soit vers 4,6 s. La valeur annoncée (2 s) n’est pas plausible.', options: [
      V('entre 2 s et 6 s, vers 4 à 5 s', '90 % se situe entre 63 % (à τ) et 95 % (à 3 τ) : entre 2 s et 6 s.'),
      F('à 2 s, comme la constante de temps', 'À τ, la sortie n’a atteint que 63 % de l’écart final.'),
      F('à moins de 1 s', 'La sortie est encore plus loin de 90 % avant τ.'),
    ] },
    ver: 'À t = τ, la sortie n’a parcouru qu’environ 63 % de l’écart. Il faut attendre t90 = τ × ln 10 ≈ 2,3 τ ≈ 4,6 s pour atteindre 90 %.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il a pris τ pour le temps de réponse à 90 %', 'τ correspond à 63 % de l’écart ; 90 % demande environ 2,3 τ.'),
      F('il a oublié de convertir τ en millisecondes', 'Les secondes conviennent : le problème est le pourcentage atteint, pas l’unité.'),
      F('il a utilisé le temps de réponse à 95 % au lieu de 90 %', '95 % correspondrait à 3 τ, soit 6 s : l’élève a donné 2 s.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u202f');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// quantum d'un CAN (pleine échelle / (2ⁿ − 1)) puis résolution = quantum / sensibilité
export const CHM_SAPP = [
  {
    id: 'chm-sapp-resolution', domaine: DOM, titre: 'Résolution d’une balance à jauge de contrainte', noms: ['Quantum q', 'Résolution'],
    gen: () => { const n = tire([10, 12]), PE = tire([2.5, 5]), s = tire([40, 80, 120]), q = PE / (2 ** n - 1) * 1000; return { n, PE, s, q, res: q / s }; },
    build: epure((p, k) => {
      const f = v => String(v).replace('.', ',');
      const tokens = {
        n: tok(`${p.n} bits`, 'Nombre de bits du CAN', p.n, 'bits'), PE: tok(`${f(p.PE)} V`, 'Pleine échelle du CAN', p.PE, 'V'), s: tok(`${p.s} mV/g`, 'Sensibilité moyenne de la balance et de son conditionneur', p.s, 'mV/g'),
        T: tok('22 °C', 'Température du local', 22, '°C'), d: tok('0,2 s', 'Durée d’une acquisition', 0.2, 's'),
      };
      const raisons = { T: 'La température du local ne figure pas dans le calcul du quantum ni de la résolution.', d: 'La durée d’une acquisition n’intervient pas dans le quantum ni dans la résolution.', s: 'La sensibilité sert à passer du quantum (en mV) à la résolution (en g), pas à calculer le quantum lui-même.' };
      const debut = ['Une balance de laboratoire à jauge de contrainte est reliée à un CAN de ', T('n'), ', de pleine échelle ', T('PE'), '. Sa sensibilité moyenne, conditionneur compris, est de ', T('s'), '. Le local est à ', T('T'), ' et une acquisition dure ', T('d'), '. '];
      return k === 0
        ? { tokens, derivees: ['q = frac(pleine échelle|2ⁿ − 1)'], texte: [...debut, 'Quel est le quantum du CAN ?'], utiles: ['n', 'PE'], raisons,
          cherche: { bonne: 'Le quantum q du CAN (en mV)', faux: ['La résolution de la balance (en g)', 'La sensibilité de la balance', 'Le nombre d’états du CAN'] }, manque: null, solution: { txt: 'q = frac(pleine échelle|2ⁿ − 1)', val: p.q, u: 'mV' } }
        : { tokens, derivees: ['q = frac(pleine échelle|2ⁿ − 1)', 'résolution = frac(q|s)'], texte: [...debut, 'Quelle est la plus petite variation de masse que la chaîne peut distinguer ?'], utiles: ['n', 'PE', 's'], raisons,
          cherche: { bonne: 'La résolution de la mesure de masse (en g)', faux: ['Le quantum du CAN', 'La masse maximale mesurable', 'Le nombre d’états du CAN'] }, manque: null, solution: { txt: 'résolution = frac(q|s) avec q = frac(pleine échelle|2ⁿ − 1)', val: p.res, u: 'g' } };
    }),
  },
];
