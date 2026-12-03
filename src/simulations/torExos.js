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
    enonce: 'Dans une cuisine, on trouve un détecteur de fumée, un four dont le thermostat allume ou éteint la résistance, une balance qui affiche la masse au gramme près et une hotte qui se met en marche quand l’humidité dépasse 70 %.', q: 'Lequel de ces appareils n’utilise PAS une chaîne de mesure en tout ou rien ?', options: [
      F('le détecteur de fumée, qui déclenche ou non sa sirène', 'Sirène ou silence : deux états, c’est du tout ou rien.'),
      F('la hotte, qui démarre au-dessus de 70 % d’humidité', 'Marche ou arrêt selon un seuil : c’est du tout ou rien.'),
      V('la balance, qui affiche la masse au gramme près', 'Sa sortie prend de nombreuses valeurs : c’est un instrument de mesure, pas une chaîne en tout ou rien.'),
      F('le four, dont la résistance est allumée ou éteinte', 'Le thermostat commande la résistance en marche ou arrêt : tout ou rien.'),
    ] },
  { id: 'tor1-ana-hysteresis', domaine: DOM, titre: 'Un seul seuil ou deux ?',
    enonce: 'Un aquarium est chauffé par une résistance commandée par un relais. Avec un seul seuil à 25 °C, le relais claque plusieurs fois par minute. On passe à deux seuils, 24,5 °C et 25,5 °C.', q: 'Que va-t-on observer ?', options: [
      F('le relais commute encore plus souvent qu’avec un seul seuil', 'Entre les deux seuils, la commande ne change pas : il commute moins.'),
      V('le relais commute bien moins, l’eau oscille un peu plus', 'C’est l’intérêt de l’hystérésis : moins de commutations, au prix d’une oscillation un peu plus grande.'),
      F('l’eau reste exactement à 25 °C, sans aucune oscillation', 'Une régulation tout ou rien fait toujours osciller la grandeur.'),
      F('la résistance chauffe à moitié entre les deux seuils', 'Le relais n’a que deux positions : 0 ou 100 %.'),
    ] },
  { id: 'tor1-ana-puissance', domaine: DOM, titre: 'Une résistance plus puissante',
    enonce: 'Dans une régulation de température à deux seuils, on remplace la résistance de chauffage par une résistance deux fois plus puissante, sans toucher aux seuils. La sonde réagit avec un léger retard.', q: 'Que devient la température maximale atteinte par le liquide ?', options: [
      V('elle augmente : le liquide chauffe plus vite pendant le retard de la sonde', 'Le dépassement du seuil haut grandit quand la puissance augmente.'),
      F('elle diminue : la résistance se coupe plus tôt qu’avant le changement', 'Elle coupe quand la mesure atteint le seuil haut, comme avant, mais le liquide a monté plus vite.'),
      F('elle ne change pas : seuls les seuils fixent la température maximale du liquide', 'Le retard de la sonde fait dépasser le seuil, d’autant plus que la montée est rapide.'),
      F('elle devient égale au seuil bas, le seul qui compte alors', 'Le seuil bas sert à rallumer le chauffage, pas à limiter la température maximale.'),
    ] },
  { id: 'tor1-ana-consigne', domaine: DOM, titre: 'Une consigne plus haute',
    enonce: 'Une étuve chauffée par une résistance tout ou rien est régulée à 40 °C dans une pièce à 20 °C, avec des seuils 39 et 41 °C. On la règle à 70 °C (seuils 69 et 71 °C).', q: 'Comment évolue le nombre de mises en marche par heure ?', options: [
      F('il diminue, car l’étuve chaude garde mieux sa chaleur', 'Au contraire : elle perd plus de chaleur quand l’écart avec la pièce est grand.'),
      F('il ne change pas, puisque l’écart des seuils est le même', 'L’écart des seuils est le même, mais le refroidissement est plus rapide.'),
      F('il devient nul : à 70 °C la résistance reste toujours allumée', 'La résistance coupe toujours au seuil haut.'),
      V('il augmente : l’étuve refroidit plus vite', 'Les pertes augmentent avec l’écart de température (50 °C au lieu de 20 °C) : la température redescend plus vite au seuil bas.'),
    ] },
];

export const TOR1_VAL = [
  P({ id: 'tor1-val-seuils-inverses', domaine: DOM, niveau: 2, titre: 'Un programme de chauffage à deux seuils', plausible: false,
    enonce: 'Pour réguler un bain à 50 °C avec deux seuils (49 et 51 °C), un élève écrit : « si T > 51 : allumer le chauffage ; si T < 49 : éteindre le chauffage ». Il affirme que le bain restera autour de 50 °C.',
    reperes: [['Seuil bas', '49 °C'], ['Seuil haut', '51 °C']],
    ver: 'Les actions sont inversées : on chauffe quand la température est déjà au-dessus de 51 °C, on arrête quand elle est sous 49 °C. Le bain ne se régule pas. Il faut chauffer sous le seuil bas et arrêter au-dessus du seuil haut.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('actions inversées : il faut chauffer sous le seuil bas', 'Sous 49 °C on chauffe, au-dessus de 51 °C on arrête.'),
      F('il fallait un seul seuil, placé à 50 °C, pour être plus précis', 'Un seul seuil marcherait, mais ferait commuter le relais sans arrêt.'),
      F('les seuils sont beaucoup trop écartés pour réguler à 50 °C', 'Un écart de 2 °C est raisonnable ; le problème est le sens des actions.'),
    ] }),
  P({ id: 'tor1-val-claque', domaine: DOM, niveau: 1, titre: 'Un relais qui claque sans arrêt', plausible: true,
    enonce: 'Une couveuse est régulée à 37,5 °C avec un seul seuil. La sonde donne une mesure qui fluctue de ±0,05 °C. Un technicien affirme que le relais commute des centaines de fois par heure une fois la température atteinte.',
    reperes: [['Seuil', '37,5 °C (un seul)'], ['Fluctuation de la mesure', '±0,05 °C']],
    ver: 'Au voisinage du seuil, chaque petite fluctuation de la mesure fait basculer la commande : avec une lecture chaque seconde, des centaines de commutations par heure sont tout à fait possibles. C’est pour cela qu’on utilise deux seuils.',
    q2: 'Pourquoi le relais commute-t-il autant ?',
    options: [
      F('parce que le relais est défectueux et doit être changé', 'Un relais neuf commuterait autant : c’est la règle à un seul seuil qui est en cause.'),
      F('parce que la résistance est trop puissante pour la couveuse', 'La puissance joue sur la montée, pas sur le basculement autour du seuil.'),
      V('la mesure franchit sans cesse le seuil unique en fluctuant', 'Avec deux seuils, ces fluctuations n’ont plus d’effet.'),
    ] }),
  P({ id: 'tor1-val-unite', domaine: DOM, niveau: 2, titre: 'Un seuil écrit dans la mauvaise unité', plausible: false,
    enonce: 'Un programme calcule la température T (en °C) à partir du nombre lu par le CAN, puis allume une alarme « si T > SEUIL ». Pour une alarme à 6 °C, un élève écrit SEUIL = 0,56, la tension du capteur à 6 °C. Il annonce que l’alarme se déclenchera à 6 °C.',
    reperes: [['Grandeur comparée', 'T en °C'], ['Valeur écrite', '0,56']],
    ver: 'Le programme compare une température en °C : avec SEUIL = 0,56, l’alarme se déclenche dès 0,56 °C, donc presque tout le temps dans un réfrigérateur. Il faut écrire SEUIL = 6.',
    q2: 'Pourquoi l’alarme ne se déclenchera-t-elle pas à 6 °C ?',
    options: [
      F('parce qu’il faut toujours exprimer un seuil en volts', 'Cela dépend de ce que compare le programme : ici, une température.'),
      V('le seuil doit avoir l’unité de la grandeur comparée (°C)', 'T est en °C : SEUIL doit être 6.'),
      F('parce que le CAN ne peut pas mesurer une tension de 0,56 V', '0,56 V est dans la plage du CAN ; le problème est l’unité du seuil.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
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
        T0: tok(`${p.T0} °C`, 'Température d’alerte', p.T0, '°C'), u0: tok('0,500 V', 'Tension du capteur à 0 °C', 0.5, 'V'), s: tok('0,010 V par °C', 'Sensibilité du capteur', 0.01, 'V/°C'),
        bits: tok(`${p.bits} bits`, 'Nombre de bits du CAN', p.bits, ''), vref: tok(`${nbf(p.vref, 1)} V`, 'Pleine échelle du CAN', p.vref, 'V'),
        f: tok(`${p.f} mesure${p.f > 1 ? 's' : ''} par seconde`, 'Fréquence des mesures', p.f, 'Hz'), L: tok(`${nbf(p.L, 1)} m`, 'Longueur du câble du capteur', p.L, 'm'),
      };
      const raisons = { f: 'La fréquence des mesures ne change pas la valeur du seuil.', L: 'La longueur du câble ne sert pas au calcul.' };
      const debut = ['Un capteur de température délivre ', T('u0'), ' à 0 °C et sa tension augmente de ', T('s'), '. Il est relié par un câble de ', T('L'), ' au CAN d’un microcontrôleur (', T('bits'), ', de 0 à ', T('vref'), ', quantum égal à la pleine échelle divisée par 2ⁿ − 1), qui fait ', T('f'), '. On veut une alarme au-dessus de ', T('T0'), '. '];
      return q === 0
        ? { tokens, derivees: ['U = U₀ + s × T'], texte: [...debut, 'Quelle est la tension du capteur au seuil d’alarme ?'], utiles: ['u0', 's', 'T0'],
          raisons: { ...raisons, bits: 'Le CAN ne sert pas à calculer la tension du capteur.', vref: 'La pleine échelle du CAN ne sert pas à calculer la tension du capteur.' }, cherche: { bonne: 'La tension du capteur au seuil (en V)', faux: ['Le nombre N lu au seuil', 'Le quantum du CAN', 'La température d’alerte'] }, manque: null, solution: { txt: 'U = 0,500 + 0,010 × T', val: p.u, u: 'V' } }
        : { tokens, derivees: ['U = U₀ + s × T', 'N = frac(U|q), q = frac(pleine échelle|2ⁿ − 1)'], texte: [...debut, 'Quel nombre N faut-il écrire comme seuil dans un programme qui compare directement N ?'], utiles: ['u0', 's', 'T0', 'bits', 'vref'],
          raisons, cherche: { bonne: 'Le nombre N correspondant au seuil (sans unité)', faux: ['La tension du capteur au seuil', 'Le quantum du CAN', 'Le nombre de bits du CAN'] }, manque: null, solution: { txt: 'N = frac(U|q)', val: p.u / qv, u: '' } };
    }),
  },
  {
    id: 'tor1-sapp-montee', domaine: DOM, titre: 'Durée de la montée en température', noms: ['Énergie pour chauffer le bain', 'Durée de la montée'],
    gen: () => { const m = tire([0.5, 1, 2]), P = tire([250, 500, 1000]), Ti = tire([18, 20]), Tc = tire([35, 37, 40, 45]); return { m, P, Ti, Tc, E: m * 4180 * (Tc - Ti) }; },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${nbf(p.m, 1)} kg`, 'Masse d’eau du bain', p.m, 'kg'), c: tok('4 180 J·kg⁻¹·°C⁻¹', 'Capacité thermique massique de l’eau', 4180, 'J/(kg·°C)'), P: tok(`${p.P} W`, 'Puissance de la résistance', p.P, 'W'),
        Ti: tok(`${p.Ti} °C`, 'Température initiale de l’eau', p.Ti, '°C'), Tc: tok(`${p.Tc} °C`, 'Température de consigne', p.Tc, '°C'), e: tok('1 °C', 'Écart entre les deux seuils', 1, '°C'),
      };
      const raisons = { e: 'L’écart des seuils joue une fois la consigne atteinte, pas pendant la montée.' };
      const debut = ['Un bain contient ', T('m'), ' d’eau (', T('c'), ') à ', T('Ti'), '. Une résistance de ', T('P'), ', commandée en tout ou rien avec un écart de ', T('e'), ' entre les seuils, doit le porter à ', T('Tc'), '. On néglige les pertes pendant la montée. '];
      return q === 0
        ? { tokens, derivees: ['E = m × c × ΔT'], texte: [...debut, 'Quelle énergie faut-il fournir à l’eau ?'], utiles: ['m', 'c', 'Ti', 'Tc'],
          raisons: { ...raisons, P: 'La puissance sert à calculer la durée, pas l’énergie.' }, cherche: { bonne: 'L’énergie à fournir à l’eau (en J)', faux: ['La durée de la montée', 'La puissance de la résistance', 'La température de consigne'] }, manque: null, solution: { txt: 'E = m × c × (Tc − Ti)', val: p.E, u: 'J' } }
        : { tokens, derivees: ['E = m × c × ΔT', 'Δt = frac(E|P)'], texte: [...debut, 'Combien de temps dure la montée en température ?'], utiles: ['m', 'c', 'Ti', 'Tc', 'P'],
          raisons, cherche: { bonne: 'La durée de la montée (en s)', faux: ['L’énergie à fournir à l’eau', 'Le nombre de mises en marche', 'L’écart entre les seuils'] }, manque: null, solution: { txt: 'Δt = frac(m × c × (Tc − Ti)|P)', val: p.E / p.P, u: 's' } };
    }),
  },
];
