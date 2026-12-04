// Exercices ANA, VAL et S'APP de la simulation 368 « La CCM et la pureté d'un produit » (1re STL, SPCL). Préfixe : ccmpur-.
// Capacités visées (jamais affichées) : expliquer le principe de la CCM ; effectuer une CCM et interpréter les chromatogrammes ; commenter la pureté d’un produit à l’aide d’une CCM.
const DOM = 'La CCM et la pureté d’un produit';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'ccmpurSchema' };

export const CCMPUR_ANA = [
  { id: 'ccmpur-ana-polaire', schema: S, domaine: DOM, titre: 'Quelle espèce monte le plus haut ?',
    enonce: 'On réalise une CCM sur une plaque de silice, phase stationnaire très polaire. On dépose deux espèces : A, peu polaire, et B, très polaire. L’éluant est un liquide peu polaire.', q: 'Que peut-on prévoir ?', options: [
      F('B monte plus haut que A, car elle est plus polaire que l’éluant', 'Confusion sur le rôle de la silice : elle est polaire, donc elle retient l’espèce polaire, qui monte peu.'),
      F('A et B montent exactement à la même hauteur', 'Des polarités différentes donnent des interactions différentes avec la silice : les hauteurs ne sont pas les mêmes.'),
      F('ni A ni B ne montent, car l’éluant est peu polaire', 'L’éluant monte par capillarité et entraîne au moins l’espèce la moins retenue.'),
      V('A monte plus haut que B : B est davantage retenue par la silice', 'La silice retient surtout l’espèce polaire, qui migre peu ; l’espèce peu polaire est entraînée plus haut.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la silice retient davantage l’espèce polaire, l’autre est entraînée par l’éluant', 'Plus une espèce interagit avec la phase stationnaire, moins elle monte.'),
      F('l’espèce la plus polaire est la plus soluble dans l’éluant, qui l’entraîne plus haut', 'L’éluant est peu polaire : il dissout mieux l’espèce peu polaire que l’espèce très polaire.'),
      F('les deux espèces partent du même dépôt, donc leurs Rf sont égaux', 'Un même point de départ ne donne pas le même Rf : la migration dépend de l’espèce.'),
    ] } },
  { id: 'ccmpur-ana-eluant', schema: S, domaine: DOM, titre: 'Changer d’éluant',
    enonce: 'Toutes les taches d’une plaque de silice sont restées près de la ligne de dépôt (Rf voisins de 0,05). On refait la CCM sur une plaque identique en changeant d’éluant : le nouvel éluant est plus polaire.', q: 'Que prévoit-on pour les rapports frontaux ?', options: [
      V('ils augmentent : les taches montent plus haut', 'Un éluant plus polaire est plus efficace pour entraîner les espèces retenues par la silice.'),
      F('ils diminuent encore : les taches restent plus bas', 'Ce serait la conséquence d’un éluant moins polaire, pas d’un éluant plus polaire.'),
      F('ils ne changent pas : le Rf ne dépend que de l’espèce', 'Le Rf dépend de l’espèce, mais aussi de l’éluant et de la plaque : il se mesure dans des conditions précises.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un éluant plus polaire concurrence la silice et entraîne mieux les espèces', 'L’éluant polaire « remplace » la silice dans les interactions avec les espèces et les fait monter.'),
      F('un éluant plus polaire est plus dense, donc il monte plus vite et monte plus haut', 'La densité n’est pas en cause : c’est la polarité qui change l’entraînement des espèces.'),
      F('le Rf est une caractéristique de l’espèce, indépendante de l’éluant', 'Le même composé n’a pas le même Rf dans deux éluants : il faut toujours préciser l’éluant.'),
    ] } },
  { id: 'ccmpur-ana-depot', schema: S, domaine: DOM, titre: 'Ligne de dépôt trop basse',
    enonce: 'Un élève trace sa ligne de dépôt à 3 mm du bas de la plaque, puis verse dans la cuve de l’éluant jusqu’à 5 mm, ce qui augmente le niveau au-dessus de la ligne de dépôt.', q: 'Que va-t-il observer ?', options: [
      F('les taches monteront normalement, avec les Rf attendus', 'Les dépôts plongent dans le liquide : ils ne peuvent pas migrer normalement sur la plaque.'),
      F('les taches seront pâles mais bien séparées', 'Les espèces qui se dissolvent dans la cuve ne migrent pas sur la plaque : il ne reste rien à séparer.'),
      V('les dépôts se dissolvent dans la cuve : on n’obtient rien d’exploitable', 'La ligne de dépôt doit rester au-dessus du niveau d’éluant, sinon les espèces passent dans l’éluant de la cuve.'),
      F('les taches seront très étalées vers le haut, avec des Rf plus grands que prévu', 'Un dépôt plongé n’est plus sur la plaque : il n’y a plus de taches à comparer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’éluant recouvre le dépôt : les espèces se dissolvent dans la cuve', 'Les dépôts doivent rester hors du liquide au départ pour monter avec le front.'),
      F('plus il y a d’éluant dans la cuve, plus les espèces migrent loin', 'Le volume d’éluant n’augmente pas la migration : elle est limitée par la plaque et par le front.'),
      F('la hauteur de la ligne de dépôt n’a aucune importance pour la migration', 'Elle en a : elle doit être au-dessus du niveau de l’éluant.'),
    ] } },
  { id: 'ccmpur-ana-reference', schema: S, domaine: DOM, titre: 'Brut et référence',
    enonce: 'On dépose un produit brut, puis on ajoute à côté la référence du produit attendu P. Après élution, la voie du brut montre deux taches : l’une à la hauteur de la tache de la référence, l’autre plus bas.', q: 'Que peut-on en conclure ?', options: [
      F('le brut est pur, puisqu’il contient bien le produit attendu P, comme la référence', 'Une seconde tache est le signe d’une seconde espèce : le brut n’est pas une espèce unique.'),
      F('le brut ne contient pas P, puisqu’une tache est plus basse que la référence', 'Une tache est à la hauteur de la référence : P est probablement présent.'),
      F('les deux taches sont deux fois la même espèce, à des concentrations différentes', 'Des Rf différents correspondent à des espèces différentes.'),
      V('le brut contient P et au moins une autre espèce : il n’est pas pur', 'La tache à la hauteur de la référence correspond à P ; l’autre tache montre une espèce supplémentaire.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('chaque tache est une espèce : l’une est compatible avec P, l’autre est une autre espèce', 'Dans les mêmes conditions, un Rf identique est compatible avec la même espèce.'),
      F('la tache la plus basse est du produit P qui a moins migré que la référence', 'Une même espèce monte à la même hauteur dans les mêmes conditions : une tache plus basse est une autre espèce.'),
      F('deux taches sur une même voie signifient seulement que le dépôt était trop concentré', 'Un dépôt trop concentré étale une tache, mais ne la dédouble pas en deux taches de Rf différents.'),
    ] } },
];

export const CCMPUR_VAL = [
  P({ id: 'ccmpur-val-unique', schema: S, domaine: DOM, niveau: 2, titre: 'Une seule tache', plausible: false,
    enonce: 'Un élève réalise une CCM de son produit dans un seul éluant. Il observe une seule tache, avec un Rf de 0,45, et écrit : « mon produit est pur, c’est sûr ».',
    reperes: [['Deux espèces de polarités voisines', 'peuvent avoir le même Rf dans un éluant'], ['Impureté très peu abondante', 'peut rester invisible après révélation']],
    estimation: { q: 'Qu’est-ce qu’une seule tache, dans un seul éluant, permet d’affirmer ?', aide: 'Pensez à deux espèces dont les polarités sont voisines.', conclusion: 'Une tache unique dans un seul éluant ne prouve pas la pureté : écrire « c’est sûr » n’est pas plausible.', options: [
      V('qu’aucune autre espèce n’a été détectée, sans preuve de pureté', 'Deux espèces peuvent migrer ensemble, ou une impureté peut rester invisible : la CCM ne prouve pas la pureté.'),
      F('que le produit est certainement pur, sans aucun doute possible', 'Le « certainement » va trop loin : une espèce qui migre avec le produit passe inaperçue.'),
      F('que le produit est impur, car il devrait donner plusieurs taches', 'Un produit pur donne une seule tache : une seule tache est compatible avec un produit pur.'),
    ] },
    ver: 'Une tache unique signifie qu’une seule espèce a été détectée dans cet éluant et avec cette révélation. Deux espèces peuvent migrer ensemble, et une impureté peut être trop peu abondante pour être vue : on ne peut pas écrire « c’est sûr ». On confirme avec un autre éluant et d’autres critères (température de fusion).',
    q2: 'Quelle erreur a-t-il commise ?',
    options: [
      V('il a conclu à la pureté d’après un seul éluant', 'Un seul éluant ne permet pas de distinguer deux espèces de Rf identiques.'),
      F('il a mal calculé le Rf de sa tache à la règle', 'Le Rf de 0,45 n’est pas en cause : l’erreur est dans la conclusion qu’il en tire.'),
      F('il aurait dû obtenir une tache plus haute', 'La hauteur d’une tache dépend de la polarité, pas de la pureté.'),
    ] }),
  P({ id: 'ccmpur-val-memerf', schema: S, domaine: DOM, niveau: 2, titre: 'Deux taches de même hauteur', plausible: true,
    enonce: 'Sur la même plaque et avec le même éluant, une technicienne mesure un Rf de 0,52 pour son produit et de 0,50 pour la référence. Elle conclut : « mon produit est compatible avec la référence, sans que ce soit une preuve ».',
    reperes: [['Mesure de D et de d au double-décimètre', 'à 1 mm près'], ['Plaque et éluant', 'identiques pour les deux voies']],
    estimation: { q: 'Deux taches de Rf 0,52 et 0,50 sur la même plaque correspondent-elles plutôt à la même espèce ou à deux espèces différentes ?', aide: 'Quelle différence de Rf peut s’expliquer par la lecture à la règle ?', options: [
      V('plutôt la même : 0,02 est de l’ordre de la précision', 'Une différence de 0,02 est du même ordre que l’incertitude de la lecture à la règle.'),
      F('deux espèces différentes, car 0,52 est différent de 0,50', 'Deux mesures ne sont jamais rigoureusement égales : un écart de 0,02 est dans l’incertitude.'),
      F('la même espèce, avec une certitude absolue', 'Deux espèces différentes peuvent aussi avoir des Rf proches : on ne peut pas être certain.'),
    ] },
    ver: 'Dans les mêmes conditions, une espèce a un Rf caractéristique : 0,52 et 0,50 sont compatibles avec la même espèce, l’écart étant de l’ordre de la précision de lecture. On ne peut pas l’affirmer avec certitude, car deux espèces différentes peuvent avoir des Rf proches. La conclusion de la technicienne est plausible.',
    q2: 'Que peut-on dire de deux taches de même Rf ?',
    options: [
      V('elles sont compatibles avec la même espèce', 'Un Rf identique ne prouve pas que les espèces sont les mêmes.'),
      F('elles sont forcément la même espèce chimique', 'Deux espèces différentes peuvent avoir des Rf proches ou égaux.'),
      F('elles ne peuvent jamais être la même espèce', 'C’est justement le principe de la comparaison avec une référence.'),
    ] }),
  P({ id: 'ccmpur-val-front', schema: S, domaine: DOM, niveau: 2, titre: 'Repérer le front', plausible: false,
    enonce: 'Une élève n’a pas marqué le front de l’éluant avant que la plaque sèche. Elle sait qu’il était à 5,0 cm de la ligne de dépôt. Une tache est montée de 2,5 cm. Elle divise par la hauteur de la plaque (8,0 cm) et annonce Rf = 0,31.',
    reperes: [['Rf', 'grandeur sans unité, comprise entre 0 et 1']],
    estimation: { q: 'Une tache est montée de 2,5 cm, alors que l’éluant est monté de 5,0 cm. Quel Rf attend-on à peu près ?', aide: 'Quelle fraction du trajet de l’éluant la tache a-t-elle parcourue ?', conclusion: 'La tache a parcouru la moitié du trajet de l’éluant : on attend Rf = 0,5. Le résultat annoncé (0,31) n’est pas plausible.', options: [
      V('environ 0,5 : la tache a fait la moitié du trajet de l’éluant', 'Rf compare la distance de la tache à celle de l’éluant : 2,5 sur 5,0 donne 0,5.'),
      F('environ 0,3 : la tache a parcouru 2,5 cm sur 8,0 cm de plaque', 'Cette valeur compare avec la hauteur de la plaque, pas avec le trajet de l’éluant.'),
      F('environ 2,5 : le Rf est la distance parcourue par la tache', 'Un Rf n’a pas d’unité : il compare deux distances.'),
    ] },
    ver: 'Le rapport frontal compare la distance parcourue par la tache (2,5 cm) à celle de l’éluant, du dépôt jusqu’au front (5,0 cm) : Rf = 2,5 divisé par 5,0 = 0,50. En divisant par 8,0 cm, la hauteur de la plaque, on trouve 0,31, ce qui est faux.',
    q2: 'Quelle erreur a-t-elle commise ?',
    options: [
      V('elle a divisé par la hauteur de la plaque au lieu de la distance parcourue par l’éluant', 'Le front, qui marque l’arrivée de l’éluant, est la bonne référence : c’est pourquoi on le marque avant séchage.'),
      F('elle a mesuré la distance de la tache depuis le bord de la plaque au lieu de la ligne de dépôt', 'Elle a bien utilisé 2,5 cm, distance parcourue par la tache depuis le dépôt : l’erreur n’est pas là.'),
      F('elle a oublié de convertir les centimètres en millimètres', 'Les deux distances étant dans la même unité, le Rf ne dépend pas de l’unité choisie.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const CCMPUR_SAPP = [
  { id: 'ccmpur-sapp-rf', schema: () => S, domaine: DOM, titre: 'Rapport frontal d’une tache', noms: ['Rapport frontal de la tache', 'Distance parcourue par une autre tache'],
    gen: () => { const [D, d] = tire([[4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3], [5, 4]]); return { D, d, r2: tire([0.3, 0.4, 0.6, 0.8]) }; },
    build: epure((p, q) => {
      const Rf = p.d / p.D, d2 = p.r2 * p.D;
      const tokens = { d: tok(`${p.d} cm`, 'Distance parcourue par la tache', p.d, 'cm'), D: tok(`${p.D} cm`, 'Distance parcourue par l’éluant (ligne de dépôt jusqu’au front)', p.D, 'cm'), r2: tok(`${vf(p.r2)}`, 'Rapport frontal d’une autre espèce, dans les mêmes conditions', p.r2, ''), L: tok('8 cm', 'Hauteur de la plaque', 8, 'cm'), sp: tok('2 µL', 'Volume déposé pour chaque espèce', 2, 'µL') };
      const intro = ['Sur une plaque de CCM de ', T('L'), ' de haut, on dépose ', T('sp'), ' de chaque espèce. L’éluant a parcouru ', T('D'), ' depuis la ligne de dépôt jusqu’au front, et une tache a parcouru ', T('d'), '. '];
      const rais = { L: 'La hauteur de la plaque n’est pas la distance parcourue par l’éluant.', sp: 'Le volume déposé ne change pas les distances parcourues.' };
      return q === 0
        ? { tokens, derivees: ['Rf = frac(d|D)'], texte: [...intro, 'Quel est le rapport frontal de cette tache ?'], utiles: ['d', 'D'], raisons: rais,
          cherche: { bonne: 'Le rapport frontal de la tache', faux: ['La distance parcourue par l’éluant', 'La distance parcourue par la tache', 'La polarité de l’éluant'] }, manque: null, solution: { txt: 'Rf = frac(d|D)', val: Rf, u: '' } }
        : { tokens, derivees: ['d′ = Rf′ × D'], texte: [...intro, 'Une autre espèce a un rapport frontal de ', T('r2'), ' dans les mêmes conditions. Quelle distance a-t-elle parcourue ?'], utiles: ['D', 'r2'], raisons: { ...rais, d: 'Elle concerne la première tache.' },
          cherche: { bonne: 'La distance parcourue par l’autre tache', faux: ['Le rapport frontal de la première tache', 'La distance parcourue par l’éluant', 'La hauteur de la plaque'] }, manque: null, solution: { txt: 'd′ = Rf′ × D', val: d2, u: 'cm' } };
    }) },
  { id: 'ccmpur-sapp-plaque', schema: () => S, domaine: DOM, titre: 'Mesures sur une plaque', noms: ['Distance parcourue par l’éluant', 'Rapport frontal d’une tache repérée en hauteur'],
    gen: () => { const [L, dep, mar] = tire([[6, 1, 0.5], [7, 1.5, 1], [8, 1, 1], [6, 1, 1]]); const D = L - dep - mar; return { L, dep, mar, r: tire([0.2, 0.4, 0.6, 0.8]), D }; },
    build: epure((p, q) => {
      const h = Math.round((p.dep + p.r * p.D) * 100) / 100;
      const tokens = { L: tok(`${vf(p.L)} cm`, 'Hauteur de la plaque', p.L, 'cm'), dep: tok(`${vf(p.dep)} cm`, 'Hauteur de la ligne de dépôt, mesurée depuis le bas', p.dep, 'cm'), mar: tok(`${vf(p.mar)} cm`, 'Distance entre le front et le haut de la plaque', p.mar, 'cm'), h: tok(`${vf(h)} cm`, 'Hauteur du centre de la tache, mesurée depuis le bas de la plaque', h, 'cm'), t: tok('12 min', 'Durée de l’élution', 12, 'min'), lg: tok('2 cm', 'Largeur de la plaque', 2, 'cm') };
      const intro = ['Une plaque de CCM, large de ', T('lg'), ', mesure ', T('L'), ' de haut. La ligne de dépôt est à ', T('dep'), ' du bas ; après ', T('t'), ' d’élution, le front est à ', T('mar'), ' du haut. Le centre d’une tache est à ', T('h'), ' du bas. '];
      const rais = { lg: 'La largeur de la plaque n’intervient pas dans une distance verticale.', t: 'La durée de l’élution ne donne pas la distance parcourue.' };
      return q === 0
        ? { tokens, derivees: ['D = hauteur de la plaque − hauteur du dépôt − distance du front au haut'], texte: [...intro, 'Quelle distance a parcourue l’éluant ?'], utiles: ['L', 'dep', 'mar'], raisons: { ...rais, h: 'La hauteur de la tache n’intervient pas dans D.' },
          cherche: { bonne: 'La distance parcourue par l’éluant', faux: ['La distance parcourue par la tache', 'Le rapport frontal de la tache', 'La hauteur de la plaque'] }, manque: null, solution: { txt: 'D = L − dép − marge', val: p.D, u: 'cm' } }
        : { tokens, derivees: ['D = hauteur de la plaque − hauteur du dépôt − distance du front au haut', 'd = h − hauteur du dépôt'], texte: [...intro, 'Quel est le rapport frontal de la tache ?'], utiles: ['L', 'dep', 'mar', 'h'], raisons: rais,
          cherche: { bonne: 'Le rapport frontal de la tache', faux: ['La distance parcourue par l’éluant', 'La distance parcourue par la tache', 'La hauteur de la tache'] }, manque: null, solution: { txt: 'Rf = frac(h − dép|L − dép − marge)', val: p.r, u: '' } };
    }) },
];
