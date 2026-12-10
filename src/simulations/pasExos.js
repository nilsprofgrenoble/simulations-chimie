// Exercices ANA, VAL et S'APP de la simulation 348 « Pas d’un disque : le disque comme réseau » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : pas-.
// Capacités visées (jamais affichées) : exploiter la diffraction par un réseau (sin θ = m λ / p) pour déterminer le pas des pistes d’un disque. Valeurs fictives.
const DOM = 'Pas d’un disque optique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const PAS_ANA = [
  { id: 'pas-ana-lambda', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Changer la couleur du laser',
    enonce: 'On éclaire le même disque avec un laser rouge, puis on le remplace par un laser bleu. L’écran reste à la même distance.', q: 'Comment évolue l’écart entre la tache centrale et la première tache latérale ?', options: [
      V('plus petit avec le bleu', 'sin θ = frac(λ|p) : une longueur d’onde plus courte donne un angle plus petit, donc un écart plus petit.'),
      F('plus grand avec le laser bleu, car il est plus énergétique', 'C’est avec la plus grande longueur d’onde (le rouge) que les taches sont les plus écartées.'),
      F('il ne change pas', 'L’angle de diffraction dépend de la longueur d’onde.'),
      F('les taches disparaissent avec le bleu', 'Les taches existent pour toute longueur d’onde inférieure au pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sin θ = frac(λ|p) : à pas fixé, un λ plus petit donne un angle plus petit', 'λ est au numérateur : quand λ diminue, sin θ diminue.'),
      F('le bleu est plus énergétique, donc il est dévié davantage que le rouge', 'L’énergie de la lumière n’intervient pas dans l’angle : c’est la longueur d’onde.'),
      F('l’angle ne dépend que du pas du disque, pas de la couleur de la lumière', 'La longueur d’onde figure dans sin θ = frac(λ|p) : la couleur change l’angle.'),
    ] } },
  { id: 'pas-ana-pas', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Comparer deux disques',
    enonce: 'Avec le même laser et la même distance D, le disque A donne des taches moins rapprochées que le disque B.', q: 'Comment le pas des pistes du disque A se compare-t-il à celui du disque B ?', options: [
      F('le pas de A est plus grand que celui de B', 'sin θ = frac(λ|p) : un grand pas donne un petit angle, donc des taches rapprochées.'),
      F('les pas sont égaux', 'Des pas égaux donneraient les mêmes angles.'),
      V('le pas de A est plus petit', 'Des taches plus écartées correspondent à un angle plus grand, donc à un pas plus petit.'),
      F('on ne peut rien dire sans connaître la longueur d’onde', 'Le laser est le même pour les deux disques : la comparaison est possible.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sin θ = frac(λ|p) : à λ fixé, un angle plus grand vient d’un pas plus petit', 'Le pas est au dénominateur : angle et pas varient en sens inverse.'),
      F('un disque aux pistes plus larges diffracte davantage la lumière, à λ fixé', 'C’est l’inverse : des pistes plus serrées diffractent à de plus grands angles.'),
      F('à λ fixé, l’angle ne dépend pas du disque utilisé, seulement du laser', 'L’angle dépend du pas du disque : sin θ = frac(λ|p).'),
    ] } },
  { id: 'pas-ana-distance', schema: { type: 'pasSchema' }, domaine: DOM, titre: 'Éloigner l’écran',
    enonce: 'On recule l’écran du disque, sans rien changer d’autre.', q: 'Que deviennent l’angle θ de la première tache et l’écart d entre les taches ±1 ?', options: [
      F('θ augmente et d reste constant', 'L’angle ne dépend pas de la distance à l’écran.'),
      F('θ diminue et d diminue ensemble', 'L’angle est fixé par λ et p, il ne diminue pas.'),
      F('θ et d sont inchangés', 'L’écart d augmente quand on recule l’écran.'),
      V('θ constant, d augmente', 'θ ne dépend que de λ et de p ; d = 2 D tan θ augmente avec D.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les pistes fixent l’angle des faisceaux ; plus l’écran est loin, plus les taches s’écartent sur l’écran', 'L’écart d’un triangle grandit avec la distance, l’angle reste le même.'),
      F('l’angle augmente avec la distance de l’écran, car les faisceaux continuent de s’écarter', 'Les faisceaux gardent une direction fixée à la sortie du disque : c’est leur écart sur l’écran qui grandit.'),
      F('l’écart sur l’écran est fixé par les pistes seules, quelle que soit la distance de l’écran', 'Seule la direction est fixée par les pistes ; l’écart dépend aussi de la distance à l’écran.'),
    ] } },
];

export const PAS_VAL = [
  P({ id: 'pas-val-pas', schema: { type: 'pasSchema' }, domaine: DOM, niveau: 2, titre: 'Un grand pas écarte les taches', plausible: false,
    enonce: 'Un laser rouge de 650 nm éclaire successivement deux disques : A de pas 1,6 µm, et B de pas 0,8 µm. Un élève affirme : « Plus le pas des pistes est grand, plus les taches sont écartées : le disque A donne les taches les plus écartées. »',
    reperes: [['Longueurs d’onde de la lumière visible', 'de 400 nm (violet) à 800 nm (rouge)']],
    estimation: { q: 'Quel disque donne les taches les plus écartées sur l’écran ?', aide: 'Calcule sin θ = frac(λ|p) pour chaque disque, puis compare les angles : un plus grand angle écarte davantage les taches.', conclusion: 'Le disque B (sin θ ≈ 0,81) écarte davantage les taches que le disque A (sin θ ≈ 0,41) : l’affirmation de l’élève n’est pas plausible.', options: [
      V('le disque B, de pas plus petit : sin θ ≈ 0,81 contre 0,41', 'sin θ = frac(λ|p) : un pas plus petit donne un sinus, donc un angle, plus grand.'),
      F('le disque A, de pas plus grand : ses pistes larges écartent plus les taches', 'C’est l’inverse : un pas plus grand donne un angle plus petit.'),
      F('les deux disques : même laser, donc même écart, quel que soit le pas', 'À laser identique, l’angle dépend du pas : les deux disques ne donnent pas le même écart.'),
    ] },
    ver: 'sin θ = frac(λ|p) : si le pas augmente, sin θ et l’angle diminuent. Ici, sin θ ≈ 0,41 pour A (θ ≈ 24°) et ≈ 0,81 pour B (θ ≈ 54°) : les taches du disque B sont plus écartées.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il oublie que p est au dénominateur de sin θ', 'Un grand pas rapproche les taches.'),
      F('il croit que le pas p n’intervient pas dans l’angle de diffraction', 'p intervient : sin θ = frac(λ|p).'),
      F('il pense que l’angle double si le pas double', 'L’angle diminue quand le pas augmente, il n’est pas proportionnel au pas.'),
    ] }),
  P({ id: 'pas-val-tangente', schema: { type: 'pasSchema' }, domaine: DOM, niveau: 2, titre: 'Mesurer le pas à partir de l’écart des taches', plausible: true,
    enonce: 'Un laser de 650 nm éclaire un disque. Sur un écran à D = 25 cm du disque, les taches d’ordre +1 et −1 sont séparées de d = 20 cm. Un élève écrit : « Chaque tache est à frac(d|2) de la tache centrale : tan θ = frac(10|25) = 0,40, donc θ ≈ 22° et p = frac(λ|sin θ) ≈ 1,75 µm. »',
    reperes: [['Pas des pistes d’un disque (ordre de grandeur)', 'de l’ordre du micromètre']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour le pas de ce disque ?', aide: 'L’angle de la première tache est d’environ 20° : sin 20° ≈ 0,34. Compare ensuite λ à sin θ.', conclusion: 'Le résultat annoncé (1,75 µm) correspond à l’ordre de grandeur attendu (un peu moins de 2 µm) : il est plausible.', options: [
      V('un peu moins de 2 µm', 'p = frac(λ|sin θ) ≈ frac(650 nm|0,37) ≈ 1,8 µm.'),
      F('environ 0,24 µm, soit 2,4·10⁻⁷ m', 'Ce serait p = λ × sin θ : le pas se trouve en divisant λ par sin θ, et non en les multipliant.'),
      F('environ 6,5 µm, soit 6,5·10⁻⁶ m', 'Ce serait un angle d’environ 6° : ici les taches ±1 sont bien plus écartées.'),
    ] },
    ver: 'Les taches ±1 sont de part et d’autre de la tache centrale : chacune est à frac(d|2) = 10 cm de l’axe, donc tan θ = frac(10|25) = 0,40, θ ≈ 21,8° et sin θ ≈ 0,371. Alors p = frac(650|0,371) ≈ 1 750 nm ≈ 1,75 µm.',
    q2: 'Quelle propriété justifie le calcul de l’élève ?',
    options: [
      V('chaque tache ±1 est à frac(d|2) du centre', 'Le triangle est formé de la distance D et du décalage d’une seule tache.'),
      F('d est la distance entre la tache centrale et la tache +1 : tan θ = frac(d|D)', 'd sépare les deux taches ±1 : il faut le diviser par 2 pour avoir le décalage d’une seule tache.'),
      F('le pas se calcule par p = λ × sin θ', 'La relation du réseau est sin θ = frac(λ|p) : p = frac(λ|sin θ).'),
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
    id: 'pas-sapp-ecart', masquees: [0, 1], schema: () => ({ type: 'pasSchema' }), domaine: DOM, titre: 'Écart attendu entre les taches', noms: ['Angle de la première tache', 'Écart entre les taches ±1'],
    gen: () => { const lam = tire([450, 500, 600, 650]), pp = tire([1.4, 1.5, 1.6, 1.8]), D = tire([15, 20, 25]); const th = Math.asin(lam / 1000 / pp) * 180 / Math.PI; return { lam, pp, D, th, d: 2 * D * Math.tan(Math.asin(lam / 1000 / pp)), P: tire([1, 2, 5]), e: tire([1.2, 1.5]) }; },
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser', p.lam, 'nm'), pp: tok(`${vir(p.pp)} µm`, 'Pas des pistes du disque', p.pp, 'µm'), D: tok(`${p.D} cm`, 'Distance entre le disque et l’écran', p.D, 'cm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'), e: tok(`${vir(p.e)} mm`, 'Épaisseur du disque', p.e, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['sin θ = λ / p'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' éclaire un disque dont le pas est ', T('pp'), '. L’écran est à ', T('D'), ' du disque. Quel est l’angle θ de la première tache ?'], utiles: ['lam', 'pp'],
          raisons: { D: 'La distance à l’écran ne change pas l’angle.', P: 'La puissance du laser ne change pas l’angle.' }, cherche: { bonne: 'L’angle de la première tache', faux: ['L’écart entre les taches sur l’écran', 'Le pas du disque', 'Le nombre de taches visibles'] }, manque: null, solution: { txt: 'arcsin(λ / p)', val: p.th, u: 'degrés' } }
        : { tokens, derivees: ['sin θ = λ / p', 'd = 2 D tan θ'], texte: ['Un laser de longueur d’onde ', T('lam'), ' et de puissance ', T('P'), ' éclaire un disque d’épaisseur ', T('e'), ' dont le pas est ', T('pp'), '. L’écran est à ', T('D'), ' du disque. Quel est l’écart d entre les deux taches d’ordre ±1 ?'], utiles: ['lam', 'pp', 'D'],
          raisons: { P: 'La puissance du laser ne change pas l’écart.', e: 'L’épaisseur du disque ne change pas l’écart.' }, cherche: { bonne: 'L’écart entre les taches d’ordre +1 et −1', faux: ['L’angle de la première tache', 'Le pas du disque', 'La distance entre le disque et l’écran'] }, manque: null, solution: { txt: '2 D tan θ', val: p.d, u: 'cm' } };
    }),
  },
];
