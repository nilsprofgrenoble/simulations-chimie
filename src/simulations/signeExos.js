// Exercices ANA, VAL et S'APP de la simulation 238 « Conservation de l'énergie : bilan et signe des transferts ». Préfixe : sgn-.
// Capacités visées (jamais affichées) : distinguer, dans un bilan d'énergie, la variation de l'énergie stockée et les transferts d'énergie (travail, transfert thermique) ; algébriser les transferts ; exploiter le principe de conservation de l'énergie ; ΔU = m c ΔT (relation donnée).
const DOM = 'Conservation de l’énergie : bilan et signe des transferts';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const SGN_ANA = [
  { id: 'sgn-ana-recoit', domaine: DOM, titre: 'Une pièce chaude plongée dans un bac d’eau',
    enonce: 'Une pièce métallique chaude est plongée dans un grand bac d’eau froide : elle cède 400 J à l’eau par transfert thermique. On change de système d’étude : d’abord « l’eau du bac », puis « la pièce ».', q: 'Quelles sont les valeurs algébriques du transfert thermique Q pour l’eau, puis pour la pièce ?', options: [
      V('Q = +400 J pour l’eau et Q = −400 J pour la pièce', 'Le même échange est compté + par celui qui le reçoit (l’eau) et − par celui qui le cède (la pièce).'),
      F('Q = −400 J pour l’eau et Q = +400 J pour la pièce', 'Signes inversés : l’eau reçoit l’énergie (+), la pièce la cède (−).'),
      F('Q = +400 J pour les deux, car la valeur de l’échange est la même', 'La valeur absolue est la même, mais le signe dépend du système : ce qui est reçu est compté +, ce qui est cédé est compté −.'),
      F('Q = −400 J pour les deux, car un transfert thermique est toujours négatif', 'Un transfert thermique n’a pas de signe imposé : le signe dépend du sens de l’échange pour le système considéré.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le signe dépend du système étudié : + pour celui qui reçoit l’énergie, − pour celui qui la cède', 'ΔE = W + Q pour un système donné, avec W et Q positifs quand ils sont reçus par ce système.'),
      F('le signe dépend de la nature du transfert : un transfert thermique est toujours positif', 'Un transfert thermique peut être reçu (+) ou cédé (−) : seul le sens de l’échange pour le système compte.'),
      F('l’énergie cédée par la pièce n’est pas reçue par l’eau : une partie disparaît', 'L’énergie se conserve : ce que la pièce cède, l’eau le reçoit (ici 400 J).'),
    ] } },
  { id: 'sgn-ana-conservation', domaine: DOM, titre: 'Un système qui reçoit un travail et cède un transfert thermique',
    enonce: 'Un système reçoit un travail W = +300 J et cède un transfert thermique Q = −100 J. On suppose qu’il n’échange pas d’autre énergie.', q: 'Comment varie l’énergie stockée par ce système ?', options: [
      V('elle augmente de 200 J, car ΔE = (+300 J) + (−100 J) = +200 J', 'Le principe de conservation : la variation de l’énergie stockée est la somme algébrique des transferts, soit +300 + (−100) = +200 J.'),
      F('elle augmente de 400 J, car il faut additionner les valeurs absolues', 'Les transferts s’ajoutent avec leur signe : +300 − 100 = +200 J, pas 400 J.'),
      F('elle diminue de 100 J, car le système cède de la chaleur', 'Le système reçoit aussi 300 J : le bilan est +200 J, l’énergie stockée augmente.'),
      F('elle ne varie pas, car le système reçoit et cède de l’énergie', 'Elle ne serait constante que si les transferts se compensaient exactement, ce qui n’est pas le cas (300 J reçus, 100 J cédés).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la variation d’énergie stockée est la somme algébrique des transferts reçus et cédés : +300 J − 100 J', 'Principe de conservation : ΔE = W + Q, chaque transfert étant compté avec son signe.'),
      F('la variation d’énergie stockée est la somme des valeurs absolues des transferts', 'Un transfert cédé retire de l’énergie au système : on l’additionne avec son signe négatif.'),
      F('seul le travail reçu compte : la chaleur cédée est perdue', 'L’énergie cédée sous forme de chaleur sort bien du système : elle diminue d’autant l’énergie stockée.'),
    ] } },
  { id: 'sgn-ana-regime', domaine: DOM, titre: 'Un four à température constante',
    enonce: 'Un four électrique fonctionne depuis longtemps : la température de son enceinte ne varie plus. Il reçoit du travail électrique et cède de la chaleur à la pièce.', q: 'Comment se comparent, en valeur absolue, le travail électrique reçu et la chaleur cédée ?', options: [
      V('ils sont égaux : ΔE = 0, donc l’énergie reçue égale l’énergie cédée', 'ΔE = 0, donc la somme algébrique des transferts est nulle : |W| = |Q|.'),
      F('le travail électrique reçu est plus grand, car le four doit en garder une partie', 'Si le four en gardait une partie, son énergie interne augmenterait et sa température aussi.'),
      F('la chaleur cédée est plus grande, car le four est plus chaud que la pièce', 'Le sens du transfert dépend des températures, mais sa valeur est fixée par le bilan : elle est égale au travail reçu.'),
      F('on ne peut rien dire sans connaître la température de la pièce', 'Ce n’est pas nécessaire : température constante signifie ΔE = 0, donc |W| = |Q|.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une température constante signifie une énergie interne constante : tout ce qui entre ressort', 'ΔU = W + Q = 0, donc |W| = |Q|.'),
      F('une partie de l’énergie reçue sert à maintenir le four chaud, elle reste donc stockée', 'Maintenir une température constante ne demande pas de stocker davantage d’énergie : l’énergie interne ne varie plus.'),
      F('la chaleur cédée dépend de l’écart de température avec la pièce, pas du travail reçu', 'En régime permanent, l’écart de température s’ajuste précisément pour que la chaleur cédée égale le travail reçu.'),
    ] } },
];

export const SGN_VAL = [
  P({ id: 'sgn-val-bilan', domaine: DOM, niveau: 1, titre: 'Bilan d’énergie d’un bloc métallique', plausible: true,
    enonce: 'Un bloc métallique reçoit un travail W = +600 J et cède un transfert thermique Q = −250 J à l’air. Un élève trouve ΔU = +350 J et en conclut que la température du bloc augmente (pas de changement d’état).',
    reperes: [['Énergie pour chauffer 1 kg de cuivre de 1 K', 'environ 385 J'], ['Variation d’énergie interne d’un système qui reçoit autant qu’il cède', 'nulle']],
    ver: 'ΔU = W + Q = 600 + (−250) = +350 J. ΔU est positive et il n’y a pas de changement d’état : la température du bloc augmente. L’élève a raison.',
    q2: 'Si le même bloc recevait W = +250 J et cédait Q = −250 J, que deviendrait sa température ?',
    options: [
      V('elle resterait constante, car ΔU = 250 − 250 = 0', 'Les transferts se compensent : ΔU = 0, la température ne varie pas.'),
      F('elle augmenterait, car le bloc reçoit un travail électrique', 'Il cède aussi 250 J : le bilan est nul, la température ne varie pas.'),
      F('elle diminuerait, car il cède de la chaleur', 'Il reçoit autant qu’il cède : ΔU = 0 et la température reste constante.'),
    ],
    estimation: { q: 'Un bloc métallique reçoit 600 J par travail et cède 250 J à l’air. Quel signe et quel ordre de grandeur attend-on pour la variation de son énergie interne ?', aide: 'Comptez + ce que le bloc reçoit et − ce qu’il cède.', options: [
      V('positive, de l’ordre de +350 J : il reçoit plus qu’il ne cède', 'Reçu : +600 J ; cédé : −250 J. Le solde est positif, d’environ +350 J.'),
      F('négative, de l’ordre de −250 J : il cède de la chaleur', 'Il reçoit aussi 600 J : le solde n’est pas −250 J, il est positif.'),
      F('positive, de l’ordre de +850 J : on additionne tout ce qui s’échange', 'Un transfert cédé se retranche : on n’additionne pas les valeurs absolues.'),
    ] } }),
  P({ id: 'sgn-val-signe', domaine: DOM, niveau: 2, titre: 'Un bloc chaud qui cède de la chaleur', plausible: false,
    enonce: 'Un bloc chaud cède 120 J à l’air de la pièce par transfert thermique. Un élève écrit « Q = +120 J pour le bloc » et en déduit que l’énergie interne du bloc augmente.',
    reperes: [['Casserole chaude posée sur une table', 'elle refroidit peu à peu'], ['Un objet qui refroidit', 'sa température baisse']],
    ver: 'Le bloc cède de l’énergie : on compte ce transfert négativement, Q = −120 J. Sans autre transfert, ΔU = −120 J : l’énergie interne du bloc diminue. Le raisonnement de l’élève n’est pas plausible.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a compté + une énergie cédée par le système', 'Reçu : +, cédé : − pour le système étudié. Le bloc cède l’énergie, donc Q est négatif.'),
      F('il a oublié que l’air ne stocke pas d’énergie', 'L’air stocke de l’énergie interne ; le problème est le signe attribué à Q pour le bloc.'),
      F('il a confondu un transfert thermique avec un travail', 'Le transfert est bien thermique ; c’est son signe pour le bloc qui est faux.'),
    ],
    estimation: { q: 'Un bloc chaud cède 120 J à l’air de la pièce. Que peut-on attendre pour la variation d’énergie interne du bloc ?', aide: 'Une casserole chaude posée sur une table refroidit : dans quel sens varie son énergie interne ?', conclusion: 'Un bloc qui cède de l’énergie voit son énergie interne diminuer : l’affirmation de l’élève n’est pas plausible.', options: [
      V('une diminution d’environ 120 J : le bloc perd de l’énergie', 'Le bloc cède 120 J et ne reçoit rien d’autre : son énergie interne baisse de 120 J.'),
      F('une augmentation d’environ 120 J : un transfert thermique réchauffe', 'Réchauffe celui qui reçoit : ici le bloc cède l’énergie, c’est l’air qui la reçoit.'),
      F('aucune variation : l’air reprend exactement ce que le bloc perd', 'Ce que l’air reçoit n’est plus stocké par le bloc : pour le système « bloc », l’énergie interne diminue bien.'),
    ] } }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); const dedans = ([k]) => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dedans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dedans)) }; };
const vir = x => String(Number(Number(x).toPrecision(3))).replace('.', ',');
export const SGN_SAPP = [
  {
    id: 'sgn-sapp-bloc', domaine: DOM, titre: 'Bilan d’énergie d’un bloc et variation de température', noms: ['Variation d’énergie interne', 'Variation de température'],
    gen: () => ({ W: tire([400, 600, 900, 1200]), Q: tire([100, 200, 300]), m: tire([0.40, 0.50, 0.80]), c: 385, dt: tire([30, 60, 120]), T0: tire([18, 20, 22]) }),
    build: epure((p, q) => {
      const tokens = {
        W: tok(`${p.W} J`, 'Travail électrique reçu par le bloc', p.W, 'J'),
        Q: tok(`${p.Q} J`, 'Transfert thermique cédé à l’air par le bloc', p.Q, 'J'),
        m: tok(`${vir(p.m)} kg`, 'Masse du bloc de cuivre', p.m, 'kg'),
        c: tok(`${p.c} J·kg⁻¹·K⁻¹`, 'Capacité thermique massique du cuivre', p.c, 'J·kg⁻¹·K⁻¹'),
        dt: tok(`${p.dt} s`, 'Durée de l’opération', p.dt, 's'),
        T0: tok(`${p.T0} °C`, 'Température initiale du bloc', p.T0, '°C'),
      };
      const debut = ['Un bloc de cuivre de masse ', T('m'), ' reçoit un travail électrique ', T('W'), ' et cède à l’air un transfert thermique ', T('Q'), ', pendant ', T('dt'), '. '];
      if (q === 0) return { tokens, derivees: ['ΔU = W + Q, avec W reçu (+) et Q cédé (−)'], texte: [...debut, 'Quelle est la variation d’énergie interne du bloc, en joules ?'], utiles: ['W', 'Q'],
        raisons: { m: 'La masse ne sert pas pour la variation d’énergie : elle servira pour la température.', c: 'La capacité thermique ne sert pas pour ce bilan.', dt: 'La durée ne sert pas : on cherche une énergie, pas une puissance.' },
        cherche: { bonne: 'La variation d’énergie interne du bloc (en J)', faux: ['La variation de température du bloc (en K)', 'La puissance du transfert thermique (en W)', 'L’énergie cédée à l’air (en J)'] },
        manque: null, solution: { txt: 'ΔU = W − Q (Q cédé)', val: p.W - p.Q, u: 'J' } };
      return { tokens, derivees: ['ΔU = W + Q, avec W reçu (+) et Q cédé (−)', 'ΔT = frac(ΔU|m × c)'], texte: [...debut, 'Il est initialement à ', T('T0'), '. La capacité thermique massique du cuivre vaut ', T('c'), '. Quelle est la variation de température du bloc, en kelvins ?'], utiles: ['W', 'Q', 'm', 'c'],
        raisons: { dt: 'La durée ne sert pas : on cherche une variation de température, pas une puissance.', T0: 'La température initiale ne sert pas : on cherche une variation de température, pas la température finale.' },
        cherche: { bonne: 'La variation de température du bloc (en K)', faux: ['La variation d’énergie interne du bloc (en J)', 'La puissance du travail électrique (en W)', 'L’énergie cédée à l’air (en J)'] },
        manque: null, solution: { txt: 'ΔT = frac(W − Q|m c)', val: (p.W - p.Q) / (p.m * p.c), u: 'K' } };
    }),
  },
  {
    id: 'sgn-sapp-air', masquees: [0, 1], domaine: DOM, titre: 'Énergie reçue par l’air et puissance du transfert', noms: ['Énergie reçue par l’air', 'Puissance du transfert thermique'],
    gen: () => ({ Q: tire([150, 240, 360, 450]), dt: tire([30, 60, 90, 120]), W: tire([600, 900]), m: tire([0.40, 0.50, 0.80]) }),
    build: epure((p, q) => {
      const tokens = {
        Q: tok(`${p.Q} J`, 'Énergie cédée par le bloc à l’air (transfert thermique)', p.Q, 'J'),
        dt: tok(`${p.dt} s`, 'Durée du transfert', p.dt, 's'),
        W: tok(`${p.W} J`, 'Travail électrique reçu par le bloc', p.W, 'J'),
        m: tok(`${vir(p.m)} kg`, 'Masse du bloc de cuivre', p.m, 'kg'),
      };
      const debut = ['Un bloc de cuivre de masse ', T('m'), ' reçoit un travail électrique ', T('W'), ' et cède à l’air de la pièce un transfert thermique ', T('Q'), ' en ', T('dt'), '. '];
      if (q === 0) return { tokens, derivees: ['pour l’air, le transfert est reçu : valeur algébrique positive'], texte: [...debut, 'On étudie le système « l’air de la pièce ». Quelle est la valeur algébrique du transfert thermique qu’il reçoit, en joules ?'], utiles: ['Q'],
        raisons: { m: 'La masse du bloc ne sert pas pour le transfert reçu par l’air.', W: 'Le travail est reçu par le bloc, pas par l’air.', dt: 'La durée ne sert pas : on cherche une énergie, pas une puissance.' },
        cherche: { bonne: 'Le transfert thermique reçu par l’air (en J, valeur algébrique)', faux: ['Le transfert thermique cédé par le bloc (en J, valeur algébrique)', 'La puissance du transfert (en W)', 'La variation d’énergie interne du bloc (en J)'] },
        manque: null, solution: { txt: 'Q reçu par l’air = + Q cédé par le bloc', val: p.Q, u: 'J' } };
      return { tokens, derivees: ['P = frac(∣Q∣|Δt)'], texte: [...debut, 'Quelle est la puissance de ce transfert thermique, en watts ?'], utiles: ['Q', 'dt'],
        raisons: { m: 'La masse du bloc ne sert pas pour cette puissance.', W: 'Le travail reçu par le bloc ne sert pas : on étudie le transfert thermique.' },
        cherche: { bonne: 'La puissance du transfert thermique (en W)', faux: ['Le transfert thermique reçu par l’air (en J)', 'La variation d’énergie interne du bloc (en J)', 'La puissance du travail électrique (en W)'] },
        manque: null, solution: { txt: 'P = frac(∣Q∣|Δt)', val: p.Q / p.dt, u: 'W' } };
    }),
  },
];
