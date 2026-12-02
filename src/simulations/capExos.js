// Exercices ANA, VAL et S'APP de la simulation 347 « Capacité d’un disque : diffraction et ouverture numérique » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : cap-.
// Capacités visées (jamais affichées) : relier la taille de la tache de diffraction (d = 1,22 λ / ON) à la capacité de stockage d’un disque ; comparer des supports selon λ et ON.
// Valeurs fictives : aucune valeur d’un support réel.
const DOM = 'Capacité d’un disque optique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CAP_ANA = [
  { id: 'cap-ana-tache', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, titre: 'Un laser focalisé n’est pas un point',
    enonce: 'Un objectif focalise un faisceau laser sur la piste d’un disque optique.', q: 'Pourquoi la lumière ne se concentre-t-elle pas en un point ?', options: [
      F('parce que le laser utilisé n’est pas assez puissant pour être concentré', 'La puissance n’y change rien : même un laser très puissant donne une tache.'),
      V('à cause de la diffraction', 'La lumière traversant une ouverture se diffracte : elle donne une tache entourée d’anneaux.'),
      F('parce que la surface de la piste est trop rugueuse', 'La rugosité n’est pas en cause : c’est la nature ondulatoire de la lumière.'),
      F('parce que l’objectif absorbe une partie du faisceau', 'L’absorption diminue l’intensité, mais ne crée pas de tache.'),
    ] },
  { id: 'cap-ana-on', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, titre: 'Augmenter l’ouverture numérique',
    enonce: 'On remplace l’objectif d’un lecteur par un objectif d’ouverture numérique plus grande. Le laser reste le même.', q: 'Que devient le diamètre de la tache centrale ?', options: [
      F('il augmente', 'La tache est inversement proportionnelle à ON : d = 1,22 λ / ON.'),
      V('il diminue', 'ON est au dénominateur : plus ON est grande, plus la tache est petite.'),
      F('il ne change pas, car λ est inchangée', 'La longueur d’onde n’est pas seule en cause : ON intervient aussi dans d.'),
      F('il s’annule', 'Une tache ne peut jamais devenir un point : la diffraction impose une taille minimale.'),
    ] },
  { id: 'cap-ana-lambda', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, titre: 'Changer la longueur d’onde du laser',
    enonce: 'Un lecteur utilise un laser rouge. On le remplace par un laser bleu, sans changer l’objectif.', q: 'Comment évolue la tache sur la piste ?', options: [
      V('elle devient plus petite', 'La longueur d’onde du bleu est plus courte : d = 1,22 λ / ON diminue.'),
      F('elle devient plus grande', 'C’est avec une longueur d’onde plus grande que la tache augmente.'),
      F('elle ne change pas', 'La longueur d’onde intervient directement dans d = 1,22 λ / ON.'),
      F('elle devient bleue mais garde la même taille', 'La couleur change, et la taille aussi : d est proportionnelle à λ.'),
    ] },
  { id: 'cap-ana-capacite', schema: { type: 'capSchema', type2: 'pistes' }, domaine: DOM, titre: 'Effet d’une tache deux fois plus petite',
    enonce: 'Le pas des pistes et la longueur d’un bit sont proportionnels au diamètre d de la tache. On change de laser et d de la tache est divisé par 2.', q: 'Comment évolue la capacité du disque ?', options: [
      F('elle est multipliée par 2 environ', 'Il y a deux directions (pas et longueur de bit) : il faut un facteur 2 dans chacune.'),
      F('elle est divisée par 2', 'Une tache plus petite permet de stocker plus, pas moins.'),
      F('elle reste identique, car le laser n’a pas changé de puissance', 'La capacité dépend de la taille de la tache.'),
      V('elle est × 4', 'Pas et longueur de bit sont chacun divisés par 2 : la capacité varie comme 1 / d², soit × 4.'),
    ] },
];

export const CAP_VAL = [
  P({ id: 'cap-val-laser', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, niveau: 2, titre: 'Passer à un laser de longueur d’onde plus grande', plausible: false,
    enonce: 'Un fabricant veut augmenter la capacité de ses disques. Un technicien propose : « Remplaçons le laser par un laser de longueur d’onde plus grande, car la tache sera plus petite et on pourra graver plus de données. »',
    reperes: [['Objectif', 'inchangé'], ['Laser', 'longueur d’onde plus grande'], ['Affirmation', 'la tache est plus petite']],
    ver: 'Le diamètre de la tache est d = 1,22 λ / ON, proportionnel à λ : une longueur d’onde plus grande donne une tache plus grande et donc une capacité plus faible.',
    q2: 'Quelle est l’erreur du technicien ?',
    options: [
      V('d est proportionnelle à λ : la tache grandit', 'Il faut au contraire réduire la longueur d’onde.'),
      F('la tache ne dépend que de l’ouverture numérique de l’objectif', 'λ intervient aussi dans d = 1,22 λ / ON.'),
      F('il faut une longueur d’onde infiniment grande', 'Ce serait l’opposé : la tache serait immense.'),
    ] }),
  P({ id: 'cap-val-on', schema: { type: 'capSchema', type2: 'objectif' }, domaine: DOM, niveau: 2, titre: 'Doubler l’ouverture numérique', plausible: false,
    enonce: 'Un élève affirme : « Si on double l’ouverture numérique de l’objectif, le diamètre de la tache double aussi, puisque d = 1,22 λ / ON dépend de ON. »',
    reperes: [['Relation', 'd = 1,22 λ / ON'], ['Variation de ON', 'doublée'], ['Affirmation', 'd double']],
    ver: 'ON est au dénominateur : si ON double, d est divisé par 2. La tache devient deux fois plus petite.',
    q2: 'Que devient réellement d ?',
    options: [
      F('il double aussi, comme ON', 'C’est l’erreur de l’élève : d varie en sens inverse de ON.'),
      V('il est divisé par 2', 'ON est au dénominateur : d est inversement proportionnel à ON.'),
      F('il est divisé par 4, car ON est au carré', 'La relation est en 1 / ON, pas en 1 / ON².'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
const dia = (lam, ON) => 1.22 * lam / ON / 1000;
export const CAP_SAPP = [
  {
    id: 'cap-sapp-tache', schema: () => ({ type: 'capSchema', type2: 'objectif' }), domaine: DOM, titre: 'Diamètre de la tache et ouverture numérique minimale', noms: ['Diamètre de la tache centrale', 'Ouverture numérique minimale'],
    gen: () => { const lam = tire([450, 500, 600, 700]), ON = tire([0.4, 0.5, 0.6, 0.7, 0.8]), dm = tire([1.2, 1.4, 1.6, 1.8, 2]); return { lam, ON, dm, P: tire([2, 5, 10]), v: tire([3.5, 4.8, 6]), d: dia(lam, ON), ONm: 1.22 * lam / 1000 / dm }; },
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser dans le vide', p.lam, 'nm'), ON: tok(`${vir(p.ON)}`, 'Ouverture numérique de l’objectif', p.ON, ''), dm: tok(`${vir(p.dm)} µm`, 'Diamètre maximal toléré pour la tache', p.dm, 'µm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), v: tok(`${vir(p.v)} m/s`, 'Vitesse de défilement de la piste', p.v, 'm/s'),
      };
      return q === 0
        ? { tokens, derivees: ['d = 1,22 λ / ON'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' est focalisé par un objectif d’ouverture numérique ', T('ON'), ' sur une piste qui défile à ', T('v'), '. Quel est le diamètre de la tache centrale ?'], utiles: ['lam', 'ON'],
          raisons: { P: 'La puissance du laser ne change pas la taille de la tache.', v: 'La vitesse de défilement de la piste ne change pas la taille de la tache.' }, cherche: { bonne: 'Le diamètre de la tache centrale', faux: ['L’ouverture numérique de l’objectif', 'La puissance reçue par la piste', 'Le pas des pistes'] }, manque: null, solution: { txt: '1,22 λ / ON', val: p.d, u: 'µm' } }
        : { tokens, derivees: ['ON ≥ 1,22 λ / d'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' est focalisé sur une piste qui défile à ', T('v'), '. La tache ne doit pas dépasser ', T('dm'), '. Quelle ouverture numérique minimale faut-il pour l’objectif ?'], utiles: ['lam', 'dm'],
          raisons: { P: 'La puissance du laser ne change pas l’ouverture numérique nécessaire.', v: 'La vitesse de défilement n’intervient pas dans la taille de la tache.' }, cherche: { bonne: 'L’ouverture numérique minimale de l’objectif', faux: ['Le diamètre de la tache obtenue', 'La longueur d’onde du laser', 'La puissance minimale du laser'] }, manque: null, solution: { txt: '1,22 λ / d', val: p.ONm, u: '' } };
    }),
  },
  {
    id: 'cap-sapp-capacite', schema: () => ({ type: 'capSchema', type2: 'pistes' }), domaine: DOM, titre: 'Comparer la capacité de deux supports', noms: ['Diamètre de la tache du support A', 'Rapport des capacités B / A'],
    gen: () => { const lA = tire([600, 650, 700]), oA = tire([0.4, 0.5]), lB = tire([450, 500]), oB = tire([0.6, 0.7, 0.8]); return { lA, oA, lB, oB, dA: dia(lA, oA), rap: (dia(lA, oA) / dia(lB, oB)) ** 2, e: tire([1.1, 1.2, 1.4]) }; },
    build: epure((p, q) => {
      const tokens = {
        lA: tok(`${p.lA} nm`, 'Longueur d’onde du laser du support A', p.lA, 'nm'), oA: tok(`${vir(p.oA)}`, 'Ouverture numérique du support A', p.oA, ''), lB: tok(`${p.lB} nm`, 'Longueur d’onde du laser du support B', p.lB, 'nm'), oB: tok(`${vir(p.oB)}`, 'Ouverture numérique du support B', p.oB, ''), e: tok(`${vir(p.e)} mm`, 'Épaisseur du disque', p.e, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['dA = 1,22 λA / ONA'], texte: ['Le support A est lu avec un laser de ', T('lA'), ' et un objectif d’ouverture numérique ', T('oA'), '. Le support B utilise ', T('lB'), ' et ', T('oB'), '. Les disques ont ', T('e'), ' d’épaisseur. Quel est le diamètre de la tache du support A ?'], utiles: ['lA', 'oA'],
          raisons: { lB: 'Les données du support B ne servent pas pour la tache du support A.', oB: 'Les données du support B ne servent pas pour la tache du support A.', e: 'L’épaisseur du disque ne change pas la taille de la tache.' }, cherche: { bonne: 'Le diamètre de la tache du support A', faux: ['Le diamètre de la tache du support B', 'Le rapport des capacités des deux supports', 'L’ouverture numérique du support A'] }, manque: null, solution: { txt: '1,22 λA / ONA', val: p.dA, u: 'µm' } }
        : { tokens, derivees: ['dA = 1,22 λA / ONA', 'dB = 1,22 λB / ONB', 'CB / CA = (dA / dB)²'], texte: ['Le support A est lu avec un laser de ', T('lA'), ' et un objectif d’ouverture numérique ', T('oA'), '. Le support B utilise ', T('lB'), ' et ', T('oB'), '. Les disques ont ', T('e'), ' d’épaisseur. Combien de fois la capacité de B est-elle supérieure à celle de A ?'], utiles: ['lA', 'oA', 'lB', 'oB'],
          raisons: { e: 'L’épaisseur du disque ne change pas le rapport des capacités.' }, cherche: { bonne: 'Le rapport des capacités du support B sur celui du support A', faux: ['Le rapport des diamètres des taches', 'La capacité du support B en octets', 'La différence des longueurs d’onde'] }, manque: null, solution: { txt: '(dA / dB)²', val: p.rap, u: '' } };
    }),
  },
];
