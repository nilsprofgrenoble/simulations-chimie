// Exercices ANA, VAL et S'APP de la simulation 348 « Pas d’un disque : le disque comme réseau » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : pas-.
// Capacités visées (jamais affichées) : exploiter la diffraction par un réseau (sin θ = m λ / p) pour déterminer le pas des pistes d’un disque. Valeurs fictives.
const DOM = 'Pas d’un disque optique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const PAS_ANA = [
  { id: 'pas-ana-reseau', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Pourquoi des taches sur l’écran ?',
    enonce: 'Un laser éclaire un disque et on observe sur un écran plusieurs taches alignées.', q: 'Comment expliquer ces taches ?', options: [
      F('le disque émet lui-même sa propre lumière', 'Le disque ne fait que renvoyer la lumière du laser.'),
      V('les pistes diffractent la lumière', 'Les pistes régulières se comportent comme un réseau : elles diffractent le laser dans des directions bien précises.'),
      F('le laser se divise en plusieurs faisceaux dans l’air libre', 'Dans l’air, un laser reste un seul faisceau.'),
      F('l’écran est rayé et réfléchit plusieurs fois', 'L’écran n’intervient pas : les taches viennent du disque.'),
    ] },
  { id: 'pas-ana-lambda', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Changer la couleur du laser',
    enonce: 'On éclaire le même disque avec un laser rouge, puis avec un laser bleu. L’écran reste à la même distance.', q: 'Comment évolue l’écart entre la tache centrale et la première tache latérale ?', options: [
      V('plus petit avec le bleu', 'sin θ = λ / p : une longueur d’onde plus courte donne un angle plus petit, donc un écart plus petit.'),
      F('il est plus grand avec le laser bleu, car il est plus énergétique', 'C’est avec la plus grande longueur d’onde (le rouge) que les taches sont les plus écartées.'),
      F('il ne change pas', 'L’angle de diffraction dépend de la longueur d’onde.'),
      F('les taches disparaissent avec le bleu', 'Les taches existent pour toute longueur d’onde inférieure au pas.'),
    ] },
  { id: 'pas-ana-pas', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Comparer deux disques',
    enonce: 'Avec le même laser et la même distance D, le disque A donne des taches plus écartées que le disque B.', q: 'Que peut-on dire des pas des deux disques ?', options: [
      F('le pas de A est plus grand que celui de B', 'sin θ = λ / p : un grand pas donne un petit angle, donc des taches rapprochées.'),
      F('les pas sont égaux', 'Des pas égaux donneraient les mêmes angles.'),
      V('le pas de A est plus petit', 'Des taches plus écartées correspondent à un angle plus grand, donc à un pas plus petit.'),
      F('on ne peut rien dire sans connaître la longueur d’onde', 'Le laser est le même pour les deux disques : la comparaison est possible.'),
    ] },
  { id: 'pas-ana-distance', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Éloigner l’écran',
    enonce: 'On recule l’écran du disque, sans rien changer d’autre.', q: 'Que deviennent l’angle θ de la première tache et l’écart d entre les taches ±1 ?', options: [
      F('θ augmente et d reste constant', 'L’angle ne dépend pas de la distance à l’écran.'),
      F('θ diminue et d diminue ensemble', 'L’angle est fixé par λ et p, il ne diminue pas.'),
      F('θ et d sont inchangés', 'L’écart d augmente quand on recule l’écran.'),
      V('θ constant, d augmente', 'θ ne dépend que de λ et de p ; d = 2 D tan θ augmente avec D.'),
    ] },
];

export const PAS_VAL = [
  P({ id: 'pas-val-pas', schema: { type: 'pasSchema' }, domaine: DOM, niveau: 2, titre: 'Un grand pas écarte les taches', plausible: false,
    enonce: 'Un élève affirme : « Plus le pas des pistes est grand, plus les taches sont écartées sur l’écran, puisque le disque diffracte davantage. »',
    reperes: [['Relation', 'sin θ = λ / p'], ['Variation', 'pas plus grand'], ['Affirmation', 'taches plus écartées']],
    ver: 'sin θ = λ / p : si le pas augmente, sin θ et l’angle diminuent. Les taches se rapprochent.',
    q2: 'Que se passe-t-il vraiment ?',
    options: [
      V('p est au dénominateur', 'Un grand pas rapproche les taches.'),
      F('le pas p n’intervient pas dans l’angle de diffraction', 'p intervient : sin θ = λ / p.'),
      F('l’angle double si le pas double', 'L’angle diminue quand le pas augmente, il n’est pas proportionnel au pas.'),
    ] }),
  P({ id: 'pas-val-tangente', schema: { type: 'pasSchema' }, domaine: DOM, niveau: 2, titre: 'Confondre d et D tan θ', plausible: false,
    enonce: 'Pour trouver le pas, un élève écrit : « tan θ = d / D, car d est l’écart entre les deux premières taches, donc p = λ / sin θ. »',
    reperes: [['Écart d', 'entre les taches +1 et −1'], ['Distance D', 'disque – écran'], ['Écriture', 'tan θ = d / D']],
    ver: 'Les taches ±1 sont de part et d’autre de la tache centrale : chacune est à d / 2 de l’axe. L’angle est tel que tan θ = (d / 2) / D.',
    q2: 'Où est l’erreur ?',
    options: [
      F('il faut utiliser le cosinus de θ ici', 'Le triangle impose bien la tangente.'),
      F('D doit être remplacée par λ', 'D est la distance du disque à l’écran.'),
      V('la tache +1 est à d / 2', 'Il faut tan θ = (d / 2) / D.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
const pasDe = (lam, D, d) => lam / 1000 * Math.sqrt(1 + 4 * D * D / (d * d));
export const PAS_SAPP = [
  {
    id: 'pas-sapp-pas', schema: () => ({ type: 'pasSchema' }), domaine: DOM, titre: 'Pas d’un disque d’après l’écart des taches', noms: ['Angle de la première tache', 'Pas du disque'],
    gen: () => { const lam = tire([500, 550, 600, 650, 700]), D = tire([15, 20, 25, 30]), d = tire([12, 16, 20, 24, 30]); const th = Math.atan(d / 2 / D) * 180 / Math.PI; return { lam, D, d, th, p: pasDe(lam, D, d), P: tire([1, 2, 5]), e: tire([1.2, 1.5]) }; },
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser', p.lam, 'nm'), D: tok(`${p.D} cm`, 'Distance entre le disque et l’écran', p.D, 'cm'), d: tok(`${p.d} cm`, 'Écart entre les taches d’ordre +1 et −1', p.d, 'cm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), e: tok(`${vir(p.e)} mm`, 'Épaisseur du disque', p.e, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['tan θ = (d / 2) / D'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' éclaire un disque d’épaisseur ', T('e'), '. Sur un écran placé à ', T('D'), ' du disque, les deux taches d’ordre ±1 sont séparées de ', T('d'), '. Quel est l’angle θ de la première tache ?'], utiles: ['D', 'd'],
          raisons: { lam: 'La longueur d’onde ne sert pas à trouver l’angle géométrique.', P: 'La puissance du laser ne change pas l’angle.', e: 'L’épaisseur du disque ne change pas l’angle.' }, cherche: { bonne: 'L’angle de la première tache', faux: ['Le pas du disque', 'La distance entre le disque et l’écran', 'La longueur d’onde du laser'] }, manque: null, solution: { txt: 'arctan[(d / 2) / D]', val: p.th, u: 'degrés' } }
        : { tokens, derivees: ['tan θ = (d / 2) / D', 'p = λ / sin θ'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' éclaire un disque d’épaisseur ', T('e'), '. Sur un écran placé à ', T('D'), ' du disque, les deux taches d’ordre ±1 sont séparées de ', T('d'), '. Quel est le pas des pistes ?'], utiles: ['lam', 'D', 'd'],
          raisons: { P: 'La puissance du laser ne change pas le pas.', e: 'L’épaisseur du disque ne change pas le pas.' }, cherche: { bonne: 'Le pas des pistes du disque', faux: ['L’angle de la première tache', 'La longueur d’onde du laser', 'La distance entre le disque et l’écran'] }, manque: null, solution: { txt: 'λ / sin θ', val: p.p, u: 'µm' } };
    }),
  },
  {
    id: 'pas-sapp-ecart', schema: () => ({ type: 'pasSchema' }), domaine: DOM, titre: 'Écart attendu entre les taches', noms: ['Angle de la première tache', 'Écart entre les taches ±1'],
    gen: () => { const lam = tire([450, 500, 600, 650]), pp = tire([1.4, 1.5, 1.6, 1.8]), D = tire([15, 20, 25]); const th = Math.asin(lam / 1000 / pp) * 180 / Math.PI; return { lam, pp, D, th, d: 2 * D * Math.tan(Math.asin(lam / 1000 / pp)), P: tire([1, 2, 5]) }; },
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser', p.lam, 'nm'), pp: tok(`${vir(p.pp)} µm`, 'Pas des pistes du disque', p.pp, 'µm'), D: tok(`${p.D} cm`, 'Distance entre le disque et l’écran', p.D, 'cm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'),
      };
      return q === 0
        ? { tokens, derivees: ['sin θ = λ / p'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' éclaire un disque dont le pas est ', T('pp'), '. L’écran est à ', T('D'), ' du disque. Quel est l’angle θ de la première tache ?'], utiles: ['lam', 'pp'],
          raisons: { D: 'La distance à l’écran ne change pas l’angle.', P: 'La puissance du laser ne change pas l’angle.' }, cherche: { bonne: 'L’angle de la première tache', faux: ['L’écart entre les taches sur l’écran', 'Le pas du disque', 'Le nombre de taches visibles'] }, manque: null, solution: { txt: 'arcsin(λ / p)', val: p.th, u: 'degrés' } }
        : { tokens, derivees: ['sin θ = λ / p', 'd = 2 D tan θ'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' éclaire un disque dont le pas est ', T('pp'), '. L’écran est à ', T('D'), ' du disque. Quel est l’écart d entre les deux taches d’ordre ±1 ?'], utiles: ['lam', 'pp', 'D'],
          raisons: { P: 'La puissance du laser ne change pas l’écart.' }, cherche: { bonne: 'L’écart entre les taches d’ordre +1 et −1', faux: ['L’angle de la première tache', 'Le pas du disque', 'La distance entre le disque et l’écran'] }, manque: null, solution: { txt: '2 D tan θ', val: p.d, u: 'cm' } };
    }),
  },
];
