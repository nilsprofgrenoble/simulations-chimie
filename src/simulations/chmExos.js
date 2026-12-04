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
    enonce: 'Un capteur de pression délivre une tension qui varie de 0 à 80 mV sur toute son étendue de mesure. Le CAN du microcontrôleur accepte des tensions de 0 à 5 V.', q: 'Que faut-il ajouter entre le capteur et le CAN ?', options: [
      F('un afficheur plus grand', 'L’afficheur est en bout de chaîne : il ne change pas la tension reçue par le CAN.'),
      V('un conditionneur qui amplifie la tension', 'Le conditionneur adapte le signal : en amplifiant, on fait occuper au signal une grande partie de la pleine échelle du CAN.'),
      F('rien : un CAN amplifie lui-même les signaux faibles', 'Un CAN ne fait que convertir : avec 80 mV sur 5 V, il n’utiliserait qu’environ 1,6 % de sa plage.'),
      F('un second capteur placé en parallèle', 'Un second capteur ne change ni l’amplitude ni la gamme de la tension vers le CAN.'),
    ] },
  { id: 'chm-ana-pont', domaine: DOM, titre: 'Tension aux bornes du capteur dans un pont diviseur',
    enonce: 'Un capteur résistif de résistance R est placé en série avec une résistance fixe Rf sous une tension constante E. La tension Us est prise aux bornes du capteur : Us = E × frac(R|R + Rf). La résistance du capteur augmente.', q: 'Comment évolue la tension Us ?', options: [
      V('elle augmente, mais moins vite que R', 'Us = E × frac(R|R + Rf) augmente avec R tout en restant inférieure à E : la caractéristique s’aplatit.'),
      F('elle diminue', 'Quand R augmente, la part de E aux bornes du capteur augmente : Us augmente.'),
      F('elle reste égale à E', 'Une partie de E est aux bornes de Rf : Us est toujours inférieure à E.'),
      F('elle augmente proportionnellement à R', 'Us n’est pas proportionnelle à R : R figure aussi au dénominateur.'),
    ] },
  { id: 'chm-ana-saturation', domaine: DOM, titre: 'Un facteur d’amplification trop grand',
    enonce: 'La tension d’un capteur varie de 0,20 V à 1,00 V. Elle est amplifiée par un amplificateur alimenté sous 5 V, dont la sortie ne peut pas dépasser 5 V. On règle son facteur d’amplification sur A = 8.', q: 'Que se passe-t-il pour les tensions du capteur proches de 1,00 V ?', options: [
      F('la sortie atteint 8 V et le CAN s’adapte', 'Un amplificateur alimenté sous 5 V ne peut pas délivrer 8 V : sa sortie est limitée.'),
      F('la sortie diminue pour revenir sous 5 V', 'La sortie ne diminue pas : elle reste bloquée à sa valeur maximale.'),
      V('la sortie sature à 5 V : les tensions au-dessus de 0,625 V ne se distinguent plus', 'Au-dessus de frac(5|8) = 0,625 V, la sortie vaut toujours 5 V : l’information sur la grandeur est perdue.'),
      F('rien : la sortie reste proportionnelle à l’entrée', 'La proportionnalité n’existe que tant que la sortie reste sous la tension de saturation.'),
    ] },
  { id: 'chm-ana-bits', domaine: DOM, titre: 'Un CAN 12 bits à la place d’un CAN 10 bits',
    enonce: 'On remplace un CAN 10 bits par un CAN 12 bits de même pleine échelle, dans la même chaîne de mesure.', q: 'Comment évolue le quantum ?', options: [
      F('il est divisé par 2', 'Chaque bit supplémentaire divise q par 2 ; avec deux bits de plus, le facteur est 2 × 2.'),
      V('il est divisé par 4 environ', 'Le nombre de pas est multiplié par 2² = 4 : le quantum est divisé par 4 environ (pour n grand).'),
      F('il est multiplié par 4', 'Plus de bits donne plus de pas, donc un quantum plus petit, pas plus grand.'),
      F('il ne change pas : il dépend seulement de la pleine échelle', 'Le quantum dépend aussi du nombre de bits : q = frac(pleine échelle|2ⁿ − 1).'),
    ] },
];

export const CHM_VAL = [
  P({ id: 'chm-val-quantum-12', domaine: DOM, niveau: 1, titre: 'Quantum d’un CAN 12 bits', plausible: false,
    enonce: 'Un élève calcule le quantum d’un CAN 12 bits de pleine échelle 5 V et annonce : « q = frac(5|12) = 0,42 V, soit environ 420 mV. »',
    reperes: [['Nombre de bits', '12'], ['Pleine échelle', '5 V']],
    ver: 'On divise par le nombre de pas, 2¹² − 1 = 4 095, et non par le nombre de bits : q = frac(5|4 095) ≈ 1,22 mV. La valeur annoncée est environ 340 fois trop grande.',
    q2: 'Quelle est la bonne correction ?',
    options: [
      V('q = frac(5|2¹² − 1) ≈ 1,22 mV', 'Le dénominateur est le nombre de pas du CAN, 2ⁿ − 1.'),
      F('q = frac(5|12) mais exprimé en mV : 420 mV', 'Le calcul est faux, pas seulement l’unité : on ne divise pas par le nombre de bits.'),
      F('q = 5 × 12 = 60 V', 'Multiplier par le nombre de bits n’a pas de sens : le quantum est une petite fraction de la pleine échelle.'),
    ] }),
  P({ id: 'chm-val-pas-de-saturation', domaine: DOM, niveau: 2, titre: 'Peut-on amplifier six fois ?', plausible: true,
    enonce: 'Un capteur résistif, monté dans un pont diviseur, délivre au plus 0,79 V. Un technicien règle l’amplificateur sur A = 6 (sortie limitée à 5 V) et affirme : « la sortie ne saturera jamais. »',
    reperes: [['Tension maximale du pont', '0,79 V'], ['A', '6'], ['Limite de la sortie', '5 V']],
    ver: 'La sortie maximale vaut 6 × 0,79 = 4,74 V, inférieure à 5 V : il n’y a pas de saturation. L’affirmation est correcte (le facteur maximal est frac(5|0,79) ≈ 6,3).',
    q2: 'Comment le vérifier ?',
    options: [
      V('en comparant A × tension maximale à 5 V', 'C’est la condition de non-saturation : A × Ve max ≤ 5 V.'),
      F('en comparant A à la tension du pont', 'A est sans unité : il faut comparer des tensions entre elles.'),
      F('en comparant la tension minimale à 5 V', 'La saturation se produit à la tension maximale, pas à la minimale.'),
    ] }),
  P({ id: 'chm-val-t90', domaine: DOM, niveau: 2, titre: 'Temps de réponse à 90 %', plausible: false,
    enonce: 'Une sonde a une constante de temps τ = 2 s (premier ordre). Un élève annonce : « son temps de réponse à 90 % est égal à τ, soit 2 s. »',
    reperes: [['Constante de temps', '2 s'], ['Relation', 't90 = τ × ln 10']],
    ver: 'À t = τ, la sortie n’a parcouru qu’environ 63 % de l’écart. Il faut attendre t90 = τ × ln 10 ≈ 2,3 τ ≈ 4,6 s pour atteindre 90 %.',
    q2: 'Quel est le bon temps de réponse à 90 % ?',
    options: [
      V('environ 4,6 s', 't90 = 2,3 × τ avec τ = 2 s.'),
      F('environ 1 s', 'Le temps de réponse à 90 % est plus long que τ, pas plus court.'),
      F('2 s, car τ est le temps de réponse', 'τ est la durée pour atteindre 63 % de l’écart ; 90 % demande 2,3 fois plus de temps.'),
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
        T: tok('22 °C', 'Température du local', 22, '°C'), d: tok('0,2 s', 'Durée d’une acquisition', 0.2, 's'),
      };
      const raisons = { T: 'La température du local ne figure pas dans le calcul du quantum ni de la résolution.', d: 'La durée d’une acquisition n’intervient pas dans le quantum ni dans la résolution.', s: 'La sensibilité sert à passer du quantum (en mV) à la résolution (en g), pas à calculer le quantum lui-même.' };
      const debut = ['Une balance de laboratoire à jauge de contrainte est reliée à un CAN de ', T('n'), ', de pleine échelle ', T('PE'), '. Sa sensibilité moyenne, conditionneur compris, est de ', T('s'), '. Le local est à ', T('T'), ' et une acquisition dure ', T('d'), '. '];
      return k === 0
        ? { tokens, derivees: ['q = frac(pleine échelle|2ⁿ − 1)'], texte: [...debut, 'Quel est le quantum du CAN ?'], utiles: ['n', 'PE'], raisons,
          cherche: { bonne: 'Le quantum q du CAN (en mV)', faux: ['La résolution de la balance (en g)', 'La sensibilité de la balance', 'Le nombre d’états du CAN'] }, manque: null, solution: { txt: 'q = frac(pleine échelle|2ⁿ − 1)', val: p.q, u: 'mV' } }
        : { tokens, derivees: ['q = frac(pleine échelle|2ⁿ − 1)', 'résolution = frac(q|s)'], texte: [...debut, 'Quelle est la plus petite variation de masse que la chaîne peut distinguer ?'], utiles: ['n', 'PE', 's'], raisons,
          cherche: { bonne: 'La résolution de la mesure de masse (en g)', faux: ['Le quantum du CAN', 'La masse maximale mesurable', 'Le nombre d’états du CAN'] }, manque: null, solution: { txt: 'résolution = frac(q|s) avec q = frac(pleine échelle|2ⁿ − 1)', val: p.res, u: 'g' } };
    }),
  },
];
