// Exercices ANA, VAL et S'APP de la simulation 384 « Régulation d'un bain chauffé : procédé stable et critères de performance » (terminale STL, SPCL, Systèmes et procédés). Préfixe : rgb-.
// Capacités visées (jamais affichées) : caractéristique statique d'un procédé stable ; point de fonctionnement d'une régulation P et écart statique ; régulation TOR, P, PI ;
// critères précision, rapidité, stabilité ; influence de Kp et de Ti.
// Situations propres au site (bain d'eau chauffé ; pas de château d'eau).
export const RGB_DOM = 'Régulation d’un bain chauffé : procédé stable et critères';
const DOM = RGB_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RGB_ANA = [
  { id: 'rgb-ana-stable', domaine: DOM, titre: 'Pourquoi le bain se stabilise',
    enonce: 'Un bain d’eau est chauffé par une résistance alimentée à puissance constante, dans une pièce à 20 °C. Il perd de la chaleur vers la pièce, d’autant plus que l’eau est chaude. Sa température monte, puis se fixe.', q: 'Pourquoi la température se fixe-t-elle ?', options: [
      F('parce que la résistance chauffe de moins en moins avec le temps', 'La puissance est constante dans cette situation.'),
      V('parce que les pertes finissent par égaler la puissance de chauffe', 'À l’équilibre, la puissance reçue est égale à la puissance perdue : la température ne varie plus.'),
      F('parce que l’eau ne peut pas dépasser 50 °C quelle que soit la puissance', 'Il n’y a pas de limite générale : la valeur finale dépend de la puissance et des pertes.'),
      F('parce que la sonde de température se bloque à partir d’une certaine valeur', 'La sonde mesure ; elle ne limite pas la température du bain.'),
    ] },
  { id: 'rgb-ana-gain', domaine: DOM, titre: 'Un régulateur P plus énergique',
    enonce: 'Un bain est régulé à 45 °C par un régulateur proportionnel, dans une pièce à 20 °C. Le gain statique du bain est de 0,50 °C par % de commande. Avec Kp = 10 %/°C, l’eau se stabilise à 40,8 °C. On passe à Kp = 40 %/°C.', q: 'Que devient l’écart statique ?', options: [
      F('il augmente, car la commande devient plus violente', 'Un gain plus grand rapproche la température de la consigne.'),
      F('il s’annule, car le gain est devenu assez grand', 'Il diminue (environ 1,2 °C) mais ne s’annule pas : seule l’action intégrale l’annule.'),
      V('il diminue, mais n’est pas nul', 'ES = frac(c − Ta|1 + G × Kp) : avec Kp = 40, ES ≈ 1,2 °C au lieu de 4,2 °C.'),
      F('il ne change pas, car il ne dépend que de la consigne', 'Il dépend du gain Kp et du gain du procédé.'),
    ] },
  { id: 'rgb-ana-perturbation', domaine: DOM, titre: 'La pièce se refroidit',
    enonce: 'Un bain est régulé à 50 °C. Pendant la nuit, la pièce passe de 20 °C à 10 °C ; la consigne n’a pas changé. On compare un régulateur P et un régulateur PI, bien réglés.', q: 'Que mesure-t-on en régime permanent ?', options: [
      F('50 °C dans les deux cas : la régulation compense toujours tout', 'Un régulateur P laisse subsister un écart statique quand la perturbation change.'),
      V('sous 50 °C avec le P, 50 °C avec le PI', 'L’action intégrale agit tant qu’il reste un écart : elle ramène la température à la consigne ; le P garde un écart.'),
      F('50 °C avec le P, sous 50 °C avec le PI', 'C’est l’inverse : seul le PI annule l’écart statique.'),
      F('sous 50 °C dans les deux cas, d’une même valeur', 'Le PI annule l’écart statique, pas le P.'),
    ] },
  { id: 'rgb-ana-critere', domaine: DOM, titre: 'Quel critère de performance ?',
    enonce: 'Après un échelon de consigne de 40 à 50 °C, la température du bain monte jusqu’à 52 °C avant de revenir à 50 °C.', q: 'Quel critère de performance ce comportement dégrade-t-il surtout ?', options: [
      F('la précision, mesurée par l’écart statique', 'L’écart statique est nul : la température finit à 50 °C.'),
      F('la rapidité, mesurée par le temps de réponse', 'Le temps de réponse n’est pas ce qui est décrit ici.'),
      V('la stabilité, mesurée par le dépassement', 'Un dépassement de 2 °C sur 10 °C de variation (20 %) caractérise une stabilité dégradée.'),
      F('aucun : un dépassement est toujours sans conséquence', 'Un dépassement peut abîmer un produit sensible : c’est un critère de stabilité.'),
    ] },
];

export const RGB_VAL = [
  P({ id: 'rgb-val-pf', domaine: DOM, niveau: 1, titre: 'Température d’un bain régulé en P', plausible: true,
    enonce: 'Un bain a un gain statique de 0,50 °C par % de commande dans une pièce à 20 °C. Il est régulé en P (Kp = 10 %/°C) pour une consigne de 45 °C. Un élève annonce que la température se stabilise à 40,8 °C.',
    reperes: [['Gain du procédé', '0,50 °C par %'], ['Kp', '10 %/°C'], ['Consigne', '45 °C'], ['Pièce', '20 °C']],
    ver: 'À l’équilibre, T = Ta + G × Y avec Y = Kp × (c − T). On en tire T = frac(20 + 0,50 × 10 × 45|1 + 0,50 × 10) = frac(245|6) ≈ 40,8 °C : l’écart statique est de 4,2 °C.',
    q2: 'Comment vérifier ce résultat ?',
    options: [
      V('en cherchant l’intersection des caractéristiques procédé et régulateur', 'Le point de fonctionnement est cette intersection.'),
      F('en vérifiant que la température est égale à la consigne choisie', 'Avec un régulateur P, l’eau n’atteint pas la consigne.'),
      F('en supposant que la commande vaut 100 % à l’équilibre du système', 'La commande est de 21 % environ à l’équilibre, pas 100 %.'),
    ] }),
  P({ id: 'rgb-val-gain-infini', domaine: DOM, niveau: 2, titre: 'Un gain très grand annule-t-il l’écart ?', plausible: false,
    enonce: 'Un technicien affirme : « Avec un régulateur P, il suffit de choisir un gain Kp assez grand pour que l’écart statique du bain devienne exactement nul. »',
    reperes: [['Écart statique', 'ES = frac(c − Ta|1 + G × Kp)']],
    ver: 'ES = frac(c − Ta|1 + G × Kp) diminue quand Kp augmente, mais ne s’annule que pour un gain infini. De plus, un gain très grand rapproche le régulateur d’un tout ou rien et dégrade la stabilité. Seule l’action intégrale annule l’écart statique.',
    q2: 'Quelle est la bonne correction ?',
    options: [
      V('un gain élevé réduit l’écart sans l’annuler ; il faut ajouter l’action intégrale', 'C’est le rôle du PI.'),
      F('il faut au contraire diminuer le gain du régulateur pour annuler l’écart statique', 'Diminuer le gain augmente l’écart statique.'),
      F('l’affirmation est exacte dès que Kp dépasse 100 %/°C', 'Même pour un gain très grand, ES reste non nul.'),
    ] }),
  P({ id: 'rgb-val-ti', domaine: DOM, niveau: 2, titre: 'Réduire le dépassement d’un PI', plausible: false,
    enonce: 'Un bain régulé en PI dépasse la consigne de 12 % après un échelon. Pour réduire ce dépassement, un élève propose de diminuer le temps intégral Ti.',
    reperes: [['Régulateur', 'PI'], ['Dépassement', '12 %']],
    ver: 'Diminuer Ti renforce l’action intégrale : le dépassement et les oscillations augmentent. Pour réduire le dépassement, il faut augmenter Ti, au prix d’une réponse plus lente.',
    q2: 'Que se passe-t-il en réalité ?',
    options: [
      F('le dépassement diminue, car l’intégrale agit plus vite', 'Une intégrale plus rapide dépasse davantage.'),
      V('le dépassement augmente : il faut au contraire augmenter Ti', 'Ti petit signifie action intégrale forte.'),
      F('le dépassement reste le même, Ti n’agissant que sur l’écart statique', 'Ti agit aussi sur la stabilité.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// bain : caractéristique statique T = Ta + G × Y (procédé stable) ; commande nécessaire Y = (Tc − Ta) / G ; écart statique ES = Tc − T
const virg = (x, d) => x.toFixed(d).replace('.', ',');
export const RGB_SAPP = [
  {
    id: 'rgb-sapp-commande', domaine: DOM, titre: 'Bain régulé : commande nécessaire et écart statique', noms: ['Commande nécessaire', 'Écart statique'],
    gen: () => {
      let G, Ta, Tc; do { G = tire([0.4, 0.5]); Ta = tire([15, 20, 25]); Tc = tire([40, 45, 50, 55]); } while ((Tc - Ta) / G > 90);
      const Kp = tire([10, 20]);
      const Tm = Math.round(10 * (Ta + G * Kp * Tc) / (1 + G * Kp)) / 10;
      return { G, Ta, Tc, Kp, Tm, Y: (Tc - Ta) / G, ES: Math.round(10 * (Tc - Tm)) / 10 };
    },
    build: epure((p, q) => {
      const tokens = {
        G: tok(`${virg(p.G, 2)} °C`, 'Gain statique du bain (pente de sa caractéristique statique)', p.G, '°C/%'),
        Ta: tok(`${p.Ta} °C`, 'Température de la pièce (perturbation)', p.Ta, '°C'), Tc: tok(`${p.Tc} °C`, 'Température de consigne', p.Tc, '°C'),
        Tm: tok(`${virg(p.Tm, 1)} °C`, 'Température mesurée en régime permanent avec le régulateur P', p.Tm, '°C'),
        Pm: tok('200 W', 'Puissance maximale de la résistance', 200, 'W'), Ts: tok('20 s', 'Constante de temps de la sonde', 20, 's'),
        m: tok('1 L', 'Volume d’eau du bain', 1, 'L'),
      };
      const raisons = {
        m: 'Le volume d’eau fixe la durée de la montée en température, pas le régime permanent.',
        Ts: 'La sonde règle la rapidité de la mesure, pas la valeur atteinte en régime permanent.',
        Pm: 'La caractéristique statique relie déjà directement la commande Y à la température : la puissance de la résistance ne sert pas.',
      };
      const debut = ['Un bain de ', T('m'), ' est chauffé par une résistance de ', T('Pm'), ' commandée de 0 à 100 % (commande Y), et mesuré par une sonde de constante de temps ', T('Ts'), '. Sa caractéristique statique, relevée dans une pièce à ', T('Ta'), ', est une droite : en régime permanent, chaque % de commande élève la température du bain de ', T('G'), ' au-dessus de celle de la pièce. La consigne est de ', T('Tc'), '. '];
      return q === 0
        ? { tokens, derivees: [], texte: [...debut, 'Quelle commande Y faut-il envoyer à la résistance pour que le bain se stabilise exactement à la consigne ?'], utiles: ['G', 'Ta', 'Tc'],
          raisons, cherche: { bonne: 'La commande Y nécessaire au point de fonctionnement (en %)', faux: ['L’écart statique (en °C)', 'La température atteinte avec Y = 100 % (en °C)', 'Le temps de réponse de la régulation (en s)'] }, manque: null,
          solution: { txt: 'Y = frac(Tc − Ta|G)', val: p.Y, u: '%' } }
        : { tokens, derivees: [], texte: [...debut, 'Le bain est régulé par un régulateur proportionnel (P). En régime permanent, la sonde mesure ', T('Tm'), '. ', 'Quel est l’écart statique de cette régulation ?'], utiles: ['Tc', 'Tm'],
          raisons: { ...raisons, G: 'Le gain du bain explique pourquoi la température s’arrête là, mais l’écart statique se déduit directement de la mesure.', Ta: 'La température de la pièce influe sur le point de fonctionnement, mais l’écart statique se déduit directement de la mesure.' },
          cherche: { bonne: 'L’écart statique entre la consigne et la mesure (en °C)', faux: ['La commande Y envoyée par le régulateur (en %)', 'L’écart entre le bain et la pièce (en °C)', 'Le dépassement après un échelon (en %)'] }, manque: null,
          solution: { txt: 'ES = Tc − T', val: p.ES, u: '°C' } };
    }),
  },
];
