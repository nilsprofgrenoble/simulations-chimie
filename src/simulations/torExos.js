// Exercices ANA, VAL et S'APP de la simulation 375 « Chaîne de mesure en tout ou rien : alerte et régulation » (première STL, SPCL, Instrumentation). Préfixe : tor1-.
// Capacités visées (jamais affichées) : décrire une chaîne de mesure utilisée en tout ou rien et en identifier des applications ; caractéristique de transfert
// (avec ou sans hystérésis) ; fixer un seuil dans le code ; intérêt de l'hystérésis ; influence de la consigne, des seuils et de la puissance.
// Situations propres au site (pas de château d'eau, de pendule, de CO₂ en classe ni de badge RFID : liste interdite du Moodle).
const DOM = 'Chaîne de mesure en tout ou rien et régulation';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

export const TOR1_ANA = [
  { id: 'tor1-ana-etats', domaine: DOM, titre: 'Reconnaître une chaîne en tout ou rien',
    enonce: 'Une hotte de cuisine démarre quand l’humidité de l’air dépasse 70 %. L’humidité passe de 60 % à 80 %, puis monte encore jusqu’à 95 %.', q: 'Que fait la sortie de la chaîne de mesure (marche ou arrêt de la hotte) ?', options: [
      V('elle passe à la marche vers 70 % et y reste jusqu’à 95 %', 'Dans une chaîne en tout ou rien, la sortie n’a que deux états : seul compte le franchissement du seuil.'),
      F('elle tourne de plus en plus fort quand l’humidité monte de 80 % à 95 %', 'On a pris la chaîne pour une mesure proportionnelle : en tout ou rien, la sortie n’a que deux valeurs.'),
      F('elle reste à l’arrêt, car l’humidité n’atteint jamais 100 %', 'Le seuil est 70 % : il est franchi dès que l’humidité dépasse cette valeur.'),
      F('elle ne démarre qu’à 95 %, la valeur maximale atteinte', 'Le seuil de déclenchement est 70 %, pas la valeur maximale atteinte.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('seuls deux états existent : au-dessus ou en dessous du seuil', 'La sortie est un état de marche ou d’arrêt, pas une valeur mesurée.'),
      F('la sortie d’une telle chaîne est proportionnelle à la grandeur mesurée', 'Une sortie proportionnelle caractérise un instrument de mesure, pas une chaîne en tout ou rien.'),
      F('la hotte s’adapte à l’humidité : elle ralentit près du seuil', 'En tout ou rien, il n’y a pas de régime intermédiaire.'),
    ] } },
  { id: 'tor1-ana-hysteresis', domaine: DOM, titre: 'Un seul seuil ou deux ?',
    enonce: 'Un aquarium est chauffé par une résistance commandée par un relais. Avec un seul seuil à 25 °C, le relais claque plusieurs fois par minute. On passe à deux seuils, 24,5 °C et 25,5 °C.', q: 'Que va-t-on observer ?', options: [
      F('le relais commute encore plus souvent qu’avec un seul seuil', 'Entre les deux seuils, la commande ne change pas : il commute moins.'),
      V('le relais commute bien moins, l’eau oscille un peu plus', 'C’est l’intérêt de l’hystérésis : moins de commutations, au prix d’une oscillation un peu plus grande.'),
      F('l’eau reste exactement à 25 °C, sans aucune oscillation', 'Une régulation tout ou rien fait toujours osciller la grandeur.'),
      F('la résistance chauffe à moitié entre les deux seuils', 'Le relais n’a que deux positions : 0 ou 100 %.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('entre les seuils, la commande reste la même malgré les fluctuations', 'La commande ne bascule qu’en franchissant le seuil haut ou le seuil bas.'),
      F('avec deux seuils, le relais ne bascule plus jamais du tout', 'Il bascule toujours, mais seulement lorsque la température sort de l’intervalle entre les seuils.'),
      F('deux seuils rendent le chauffage plus puissant, donc plus rapide', 'Les seuils ne changent pas la puissance de la résistance : ils changent les instants de basculement.'),
    ] } },
  { id: 'tor1-ana-puissance', domaine: DOM, titre: 'Une résistance plus puissante',
    enonce: 'Dans une régulation de température à deux seuils, on remplace la résistance de chauffage par une résistance deux fois plus puissante, sans toucher aux seuils. La sonde réagit avec un léger retard.', q: 'Que devient la température maximale atteinte par le liquide ?', options: [
      V('elle augmente : le liquide chauffe plus vite pendant le retard de la sonde', 'Le dépassement du seuil haut grandit quand la puissance augmente.'),
      F('elle diminue : la résistance se coupe plus tôt qu’avant le changement', 'Elle coupe quand la mesure atteint le seuil haut, comme avant : mais le liquide a monté plus vite.'),
      F('elle ne change pas : seuls les seuils fixent la température maximale du liquide', 'On a oublié le retard de la sonde, qui fait dépasser le seuil, d’autant plus que la montée est rapide.'),
      F('elle devient égale au seuil bas, le seul qui compte alors', 'Le seuil bas sert à rallumer le chauffage, pas à limiter la température maximale.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le liquide chauffe plus vite pendant le retard de la sonde', 'Le dépassement du seuil est proportionnel à la vitesse de montée en température.'),
      F('la température maximale est toujours égale au seuil haut', 'Elle n’en est égale que si la sonde réagit sans aucun retard.'),
      F('une résistance plus puissante chauffe moins longtemps, donc moins fort', 'Elle chauffe plus vite : la durée plus courte ne compense pas la montée plus rapide pendant le retard.'),
    ] } },
  { id: 'tor1-ana-consigne', domaine: DOM, titre: 'Une consigne plus haute',
    enonce: 'Une étuve chauffée par une résistance tout ou rien est régulée à 40 °C dans une pièce à 20 °C, avec des seuils 39 et 41 °C. La puissance de la résistance reste bien supérieure aux pertes thermiques. On règle l’étuve à 70 °C (seuils 69 et 71 °C).', q: 'Comment évolue le nombre de mises en marche par heure ?', options: [
      F('il diminue, car l’étuve chaude garde mieux sa chaleur', 'On a inversé le sens : l’étuve perd davantage de chaleur quand l’écart avec la pièce est grand.'),
      F('il ne change pas, puisque l’écart des seuils est le même', 'L’écart des seuils est le même, mais la vitesse de refroidissement ne l’est pas.'),
      F('il devient nul : à 70 °C la résistance reste toujours allumée', 'La résistance coupe toujours au seuil haut.'),
      V('il augmente : l’étuve refroidit plus vite', 'Les pertes augmentent avec l’écart de température (50 °C au lieu de 20 °C) : la température redescend plus vite au seuil bas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les pertes croissent avec l’écart avec la pièce', 'Avec 50 °C d’écart au lieu de 20 °C, la perte d’énergie est plus grande.'),
      F('une consigne plus haute rend la résistance plus puissante', 'La puissance de la résistance est fixée par le matériel : elle ne dépend pas de la consigne.'),
      F('les pertes thermiques ne dépendent pas de la température de l’étuve', 'Les pertes augmentent avec l’écart entre l’intérieur et la pièce.'),
    ] } },
];

export const TOR1_VAL = [
  P({ id: 'tor1-val-seuils-inverses', domaine: DOM, niveau: 2, titre: 'Un programme de chauffage à deux seuils', plausible: false,
    enonce: 'Pour réguler un bain à 50 °C avec deux seuils (49 et 51 °C), un élève écrit : « si T > 51 : allumer le chauffage ; si T < 49 : éteindre le chauffage ». Il affirme que le bain restera autour de 50 °C.',
    reperes: [['Température ambiante de la salle', 'environ 20 °C']],
    estimation: { q: 'Avec ce programme, que devient un bain qui part de 20 °C ?', aide: 'À 20 °C, quelle condition du programme est vraie, et quelle action déclenche-t-elle ?', conclusion: 'À 20 °C, la condition « T < 49 » est vraie et éteint le chauffage : le bain ne chauffe jamais. Rester autour de 50 °C n’est pas plausible.', options: [
      V('il reste à peu près à 20 °C', 'Sous 49 °C, le programme éteint le chauffage ; il ne s’allume qu’au-dessus de 51 °C.'),
      F('il monte à 50 °C et s’y maintient', 'Pour monter, il faudrait que le chauffage soit allumé sous le seuil bas.'),
      F('il oscille entre 49 °C et 51 °C', 'Une oscillation entre les seuils suppose de chauffer sous le seuil bas et de couper au-dessus du seuil haut.'),
    ] },
    ver: 'Les actions sont inversées : on chauffe quand la température est déjà au-dessus de 51 °C, on arrête quand elle est sous 49 °C. Le bain ne se régule pas. Il faut chauffer sous le seuil bas et arrêter au-dessus du seuil haut.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il a inversé les actions : il faut chauffer sous le seuil bas', 'Sous 49 °C on chauffe, au-dessus de 51 °C on arrête.'),
      F('il aurait dû choisir un seul seuil, placé à 50 °C, pour être plus précis', 'Un seul seuil marcherait, mais ferait commuter le relais sans arrêt.'),
      F('ses seuils sont beaucoup trop écartés pour réguler à 50 °C', 'Un écart de 2 °C est raisonnable ; le problème est le sens des actions.'),
    ] }),
  P({ id: 'tor1-val-claque', domaine: DOM, niveau: 1, titre: 'Un relais qui claque sans arrêt', plausible: true,
    enonce: 'Une couveuse est régulée à 37,5 °C avec un seul seuil. La sonde donne une mesure qui fluctue de ±0,05 °C. Un technicien affirme que le relais commute des centaines de fois par heure une fois la température atteinte.',
    reperes: [['Lecture de la sonde', 'une mesure par seconde'], ['Une heure', '3 600 secondes']],
    estimation: { q: 'Avec un seul seuil et une mesure qui fluctue autour de lui, combien de fois par heure le relais peut-il commuter ?', aide: 'À chaque fluctuation qui franchit le seuil, la commande bascule.', options: [
      V('très souvent : des centaines de fois, voire plus', 'Chaque franchissement du seuil par la mesure fait basculer le relais, et il y en a de nombreux.'),
      F('jamais : la température est stable à 37,5 °C', 'La température est stable en moyenne, mais la mesure fluctue : elle franchit le seuil sans cesse.'),
      F('une fois par heure, pour maintenir la température', 'Rien ne limite le nombre de basculements à un par heure : ils suivent les fluctuations de la mesure.'),
    ] },
    ver: 'Au voisinage du seuil, chaque petite fluctuation de la mesure fait basculer la commande : avec une lecture chaque seconde, des centaines de commutations par heure sont tout à fait possibles. C’est pour cela qu’on utilise deux seuils.',
    q2: 'Pourquoi le relais commute-t-il autant ?',
    options: [
      F('parce que le relais est défectueux et doit être changé', 'Un relais neuf commuterait autant : c’est la commande à un seul seuil qui est en cause.'),
      F('parce que la résistance est trop puissante pour la couveuse', 'La puissance joue sur la montée, pas sur le basculement autour du seuil.'),
      V('la mesure franchit sans cesse le seuil unique en fluctuant', 'Avec deux seuils, ces fluctuations n’ont plus d’effet.'),
    ] }),
  P({ id: 'tor1-val-unite', domaine: DOM, niveau: 2, titre: 'Un seuil écrit dans la mauvaise unité', plausible: false,
    enonce: 'Un programme calcule la température T (en °C) à partir du nombre lu par le CAN, puis allume une alarme « si T > SEUIL ». Pour une alarme à 6 °C, un élève écrit SEUIL = 0,56, la tension du capteur à 6 °C. Il annonce que l’alarme se déclenchera à 6 °C.',
    reperes: [['Température d’un réfrigérateur', 'environ 4 °C']],
    estimation: { q: 'Avec SEUIL = 0,56 et T exprimée en °C, à partir de quelle température l’alarme se déclenche-t-elle ?', aide: 'Le programme compare T, en °C, à la valeur 0,56.', conclusion: 'L’alarme se déclenche dès que T dépasse 0,56 °C, donc presque tout le temps dans un réfrigérateur : elle ne se déclenche pas à 6 °C.', options: [
      V('dès 0,56 °C', 'Le programme compare deux températures : SEUIL = 0,56 signifie 0,56 °C.'),
      F('à 6 °C, comme prévu', 'Cela supposerait que 0,56 soit converti en 6 °C : le programme ne le fait pas.'),
      F('à 56 °C environ', 'On a confondu 0,56 avec 56 : il n’y a pas de facteur 100 dans le programme.'),
    ] },
    ver: 'Le programme compare une température en °C : avec SEUIL = 0,56, l’alarme se déclenche dès 0,56 °C, donc presque tout le temps dans un réfrigérateur. Il faut écrire SEUIL = 6.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      F('il aurait dû exprimer le seuil en volts, comme le capteur', 'Cela dépend de ce que compare le programme : ici, une température.'),
      V('il a pris la tension comme seuil alors que T est en °C', 'Le seuil doit avoir l’unité de la grandeur comparée : SEUIL = 6.'),
      F('le CAN ne peut pas mesurer une tension de 0,56 V', '0,56 V est dans la plage du CAN ; le problème est l’unité du seuil.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// capteur U = U0 + s × T ; CAN n bits sur une pleine échelle Vref ; quantum q = Vref / (2ⁿ − 1)
export const TOR1_SAPP = [
  {
    id: 'tor1-sapp-seuil', domaine: DOM, titre: 'Seuil d’une alarme en nombre N', noms: ['Tension au seuil', 'Nombre N au seuil'],
    gen: () => { const c = tire([[10, 3.3], [10, 5], [12, 3.3], [12, 5]]), T0 = tire([4, 8, 25, 30, 40]); return { bits: c[0], vref: c[1], T0, u: 0.5 + 0.01 * T0, f: tire([1, 2, 5]), L: tire([1.5, 2, 3]) }; },
    build: epure((p, q) => {
      const nmax = 2 ** p.bits - 1, qv = p.vref / nmax;
      const tokens = {
        T0: tok(`${p.T0} °C`, 'Température d’alerte', p.T0, '°C'), u0: tok('0,500 V', 'Tension du capteur à 0 °C', 0.5, 'V'), s: tok('0,010 V par °C', 'Sensibilité du capteur', 0.01, 'V/°C'),
        bits: tok(`${p.bits} bits`, 'Nombre de bits du CAN', p.bits, ''), vref: tok(`${nbf(p.vref, 1)} V`, 'Pleine échelle du CAN', p.vref, 'V'),
        f: tok(`${p.f} mesure${p.f > 1 ? 's' : ''} par seconde`, 'Fréquence des mesures', p.f, 'Hz'), L: tok(`${nbf(p.L, 1)} m`, 'Longueur du câble du capteur', p.L, 'm'),
      };
      const raisons = { f: 'La fréquence des mesures ne change pas la valeur du seuil.', L: 'La longueur du câble ne sert pas au calcul.' };
      const debut = ['Un capteur de température délivre ', T('u0'), ' à 0 °C et sa tension augmente de ', T('s'), '. Il est relié par un câble de ', T('L'), ' au CAN d’un microcontrôleur (', T('bits'), ', de 0 à ', T('vref'), '), qui fait ', T('f'), '. On veut une alarme au-dessus de ', T('T0'), '. '];
      return q === 0
        ? { tokens, derivees: ['U = U₀ + s × T'], texte: [...debut, 'Quelle est la tension du capteur au seuil d’alarme ?'], utiles: ['u0', 's', 'T0'],
          raisons: { ...raisons, bits: 'Le CAN ne sert pas à calculer la tension du capteur.', vref: 'La pleine échelle du CAN ne sert pas à calculer la tension du capteur.' }, cherche: { bonne: 'La tension du capteur au seuil (en V)', faux: ['Le nombre N lu au seuil', 'Le quantum du CAN', 'La température d’alerte'] }, manque: null, solution: { txt: 'U = 0,500 + 0,010 × T', val: p.u, u: 'V' } }
        : { tokens, derivees: ['U = U₀ + s × T', 'N = frac(U|q), q = frac(pleine échelle|2ⁿ − 1)'], texte: [...debut, 'Quel nombre N faut-il écrire comme seuil dans un programme qui compare directement N ?'], utiles: ['u0', 's', 'T0', 'bits', 'vref'],
          raisons, cherche: { bonne: 'Le nombre N correspondant au seuil (sans unité)', faux: ['La tension du capteur au seuil', 'Le quantum du CAN', 'Le nombre de bits du CAN'] }, manque: null, solution: { txt: 'N = frac(U|q)', val: p.u / qv, u: '' } };
    }),
  },
  {
    id: 'tor1-sapp-montee', domaine: DOM, titre: 'Durée de la montée en température', noms: ['Énergie pour chauffer le bain', 'Durée de la montée'],
    gen: () => { const m = tire([0.5, 1, 2]), P = tire([250, 500, 1000]), Ti = tire([18, 20]), Tc = tire([35, 37, 40, 45]); return { m, P, Ti, Tc, E: m * 4180 * (Tc - Ti) }; },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${nbf(p.m, 1)} kg`, 'Masse d’eau du bain', p.m, 'kg'), c: tok('4 180 J·kg⁻¹·°C⁻¹', 'Capacité thermique massique de l’eau', 4180, 'J/(kg·°C)'), P: tok(`${p.P} W`, 'Puissance de la résistance', p.P, 'W'),
        Ti: tok(`${p.Ti} °C`, 'Température initiale de l’eau', p.Ti, '°C'), Tp: tok('22 °C', 'Température de la pièce', 22, '°C'), Tc: tok(`${p.Tc} °C`, 'Température de consigne', p.Tc, '°C'), e: tok('1 °C', 'Écart entre les deux seuils', 1, '°C'),
      };
      const raisons = { e: 'L’écart des seuils joue une fois la consigne atteinte, pas pendant la montée.', Tp: 'La pièce est à 22 °C, mais on néglige les pertes : sa température ne sert pas.' };
      const debut = ['Dans une pièce à ', T('Tp'), ', un bain contient ', T('m'), ' d’eau (', T('c'), ') à ', T('Ti'), '. Une résistance de ', T('P'), ', commandée en tout ou rien avec un écart de ', T('e'), ' entre les seuils, doit le porter à ', T('Tc'), '. On néglige les pertes pendant la montée. '];
      return q === 0
        ? { tokens, derivees: ['E = m × c × ΔT'], texte: [...debut, 'Quelle énergie faut-il fournir à l’eau ?'], utiles: ['m', 'c', 'Ti', 'Tc'],
          raisons: { ...raisons, P: 'La puissance sert à calculer la durée, pas l’énergie.' }, cherche: { bonne: 'L’énergie à fournir à l’eau (en J)', faux: ['La durée de la montée', 'La puissance de la résistance', 'La température de consigne'] }, manque: null, solution: { txt: 'E = m × c × (Tc − Ti)', val: p.E, u: 'J' } }
        : { tokens, derivees: ['E = m × c × ΔT', 'Δt = frac(E|P)'], texte: [...debut, 'Combien de temps dure la montée en température ?'], utiles: ['m', 'c', 'Ti', 'Tc', 'P'],
          raisons, cherche: { bonne: 'La durée de la montée (en s)', faux: ['L’énergie à fournir à l’eau', 'Le nombre de mises en marche', 'L’écart entre les seuils'] }, manque: null, solution: { txt: 'Δt = frac(m × c × (Tc − Ti)|P)', val: p.E / p.P, u: 's' } };
    }),
  },
];
