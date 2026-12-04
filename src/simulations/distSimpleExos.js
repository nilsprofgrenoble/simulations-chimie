// Exercices ANA, VAL et S'APP de la simulation 366 « Distiller : le principe de la distillation simple » (1re STL, SPCL). Préfixe : dsimple-.
// Capacités visées (jamais affichées) : expliquer le principe d’une distillation simple ; réaliser une distillation simple.
const DOM = 'Distiller : le principe de la distillation simple';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'dsimpleSchema' };

export const DSIMPLE_ANA = [
  { id: 'dsimple-ana-premier', schema: S, domaine: DOM, titre: 'Quel liquide passe en premier ?',
    enonce: 'On chauffe un mélange de deux liquides miscibles : l’un bout à 56 °C, l’autre à 111 °C. Le mélange contient autant de chaque liquide.', q: 'Que peut-on prévoir pour les premières gouttes de distillat ?', options: [
      F('elles sont plus riches en liquide qui bout à 111 °C', 'Confusion entre « bout plus haut » et « passe plus facilement en vapeur » : c’est l’inverse.'),
      F('elles ont exactement la composition du mélange de départ', 'La vapeur n’a pas la composition du liquide : elle est enrichie en l’un des deux liquides.'),
      V('elles sont plus riches en liquide qui bout à 56 °C', 'Le liquide qui bout le plus bas est le plus volatil : il est plus présent dans la vapeur, donc dans les premières gouttes.'),
      F('elles sont formées uniquement du liquide qui bout à 56 °C', 'Une distillation simple enrichit sans séparer complètement : l’autre liquide passe aussi, en moindre quantité.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le liquide qui bout le plus bas est le plus volatil : il passe plus facilement en vapeur', 'La vapeur est plus riche en composé volatil que le liquide dont elle provient.'),
      F('le liquide qui bout le plus haut est le plus chaud, donc il passe en vapeur en premier', 'Une température d’ébullition élevée signifie qu’il faut chauffer davantage : le liquide passe plus difficilement en vapeur.'),
      F('la vapeur a la même composition que le liquide : une distillation ne change rien', 'Si la composition ne changeait pas, la distillation ne séparerait rien.'),
    ] } },
  { id: 'dsimple-ana-palier', schema: S, domaine: DOM, titre: 'On chauffe plus fort',
    enonce: 'On distille du cyclohexane (température d’ébullition 81 °C) qui contient un colorant non volatil. Le thermomètre est bien placé en tête. Les premières gouttes tombent à 81 °C. À mi-distillation, l’élève augmente le chauffage.', q: 'Que prévoit-on pour la température lue et pour le débit du distillat ?', options: [
      V('la température reste voisine de 81 °C, et le distillat tombe plus vite', 'Tant que le liquide bout, la vapeur reste à sa température d’ébullition : chauffer plus fort accélère l’ébullition.'),
      F('la température lue augmente nettement au-dessus de 81 °C, et le distillat tombe à la même vitesse', 'Confusion entre puissance de chauffage et température de la vapeur : la température de la vapeur n’est pas celle du chauffe-ballon.'),
      F('la température lue baisse, car la vapeur se refroidit plus vite dans le réfrigérant', 'Le thermomètre est en tête de montage : il mesure la vapeur avant qu’elle n’arrive dans le réfrigérant.'),
      F('rien ne change : ni la température, ni la vitesse de distillation', 'Le débit dépend de la puissance de chauffe : en chauffant plus, on évapore plus de liquide par minute.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la vapeur est à la température d’ébullition du liquide ; la puissance règle le débit', 'Un liquide pur qui bout garde une température constante, quelle que soit la puissance fournie.'),
      F('plus on chauffe, plus la température lue augmente : le thermomètre suit la puissance de chauffe', 'Fournir plus d’énergie fait bouillir plus de liquide, pas bouillir à plus haute température.'),
      F('le colorant monte en température et réchauffe la vapeur qui passe', 'Le colorant n’est pas volatil : il reste dans le ballon et n’agit pas sur la vapeur qui passe en tête.'),
    ] } },
  { id: 'dsimple-ana-eau', schema: S, domaine: DOM, titre: 'L’eau du réfrigérant dans le mauvais sens',
    enonce: 'Un élève change le branchement du réfrigérant : l’eau entre par le haut et sort par le bas, au lieu d’entrer par le bas et de sortir par le haut.', q: 'Que risque-t-il de se produire ?', options: [
      F('le réfrigérant chauffe la vapeur au lieu de la refroidir', 'L’eau du robinet reste froide : le sens de circulation ne la chauffe pas.'),
      F('rien : le sens de circulation de l’eau n’a aucune importance', 'Le sens a une importance : il règle le remplissage de la gaine du réfrigérant.'),
      V('la gaine ne se remplit pas : la vapeur est mal refroidie', 'Avec l’entrée en haut, l’eau descend sans remplir toute la gaine : le refroidissement est moins bon, de la vapeur peut s’échapper.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’eau qui entre par le haut tombe par gravité sans remplir toute la gaine', 'Pour que la gaine reste pleine, l’eau doit entrer par le bas et monter.'),
      F('l’eau froide, plus dense, doit toujours entrer par le haut pour refroidir mieux', 'La densité de l’eau froide n’a pas d’effet utile ici : l’important est que la gaine soit pleine.'),
      F('le sens de circulation ne change pas la quantité d’eau présente dans la gaine', 'Le remplissage de la gaine dépend du sens : de haut en bas, l’eau s’écoule sans la remplir.'),
    ] } },
  { id: 'dsimple-ana-ecart', schema: S, domaine: DOM, titre: 'Quel mélange se sépare le mieux ?',
    enonce: 'On distille deux mélanges de liquides miscibles avec le même montage, en changeant seulement le mélange. Le mélange M1 contient deux liquides qui bouillent à 69 °C et à 81 °C. Le mélange M2 contient deux liquides qui bouillent à 40 °C et à 111 °C.', q: 'Lequel donne le distillat le plus enrichi en liquide volatil ?', options: [
      F('M1, car ses liquides bouillent à des températures plus proches', 'Des températures proches donnent des volatilités proches : le distillat reste très mélangé.'),
      F('les deux de la même façon, quel que soit l’écart des températures', 'L’écart des températures d’ébullition décide de la qualité de la séparation.'),
      V('M2, car l’écart entre ses températures d’ébullition est grand', 'Plus l’écart est grand, plus la vapeur est riche en composé volatil.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus l’écart de volatilité est grand, plus la vapeur est enrichie en liquide volatil', 'Avec un écart de 71 °C pour M2 contre 12 °C pour M1, la vapeur de M2 est bien plus riche en composé volatil.'),
      F('la séparation est d’autant meilleure que les deux liquides bouillent à haute température', 'Ce n’est pas la valeur des températures qui compte, mais leur écart.'),
      F('seule compte la température d’ébullition la plus basse, quelle que soit celle de l’autre liquide', 'Les deux températures interviennent : c’est leur écart qui fixe l’enrichissement.'),
    ] } },
];

export const DSIMPLE_VAL = [
  P({ id: 'dsimple-val-constante', schema: S, domaine: DOM, niveau: 2, titre: 'Température constante, toujours ?', plausible: false,
    enonce: 'Un élève distille un mélange de deux liquides miscibles qui bouillent à 56 °C et à 111 °C. Il lit 56 °C en tête au début et annonce : « la température restera à 56 °C jusqu’à la fin de la distillation, comme pour un liquide pur ».',
    reperes: [['Liquide pur qui bout', 'température constante en tête'], ['Acétone, éthanol, eau', 'bouillent respectivement à 56 °C, 78 °C et 100 °C']],
    estimation: { q: 'En fin de distillation, quand il ne reste presque que le liquide qui bout à 111 °C, que lira-t-on à peu près en tête ?', aide: 'Que contient la vapeur en fin de distillation ?', conclusion: 'La température en tête va monter peu à peu vers 111 °C : une température restant à 56 °C jusqu’à la fin n’est pas plausible.', options: [
      V('une température proche de 111 °C', 'Le ballon s’appauvrit en liquide volatil : en fin de distillation, la vapeur est celle du liquide qui bout à 111 °C.'),
      F('toujours 56 °C, comme au début', 'Cette température est celle du liquide le plus volatil : il ne reste presque plus de ce liquide en fin de distillation.'),
      F('moins de 56 °C, la vapeur se refroidit', 'La température en tête ne descend pas en dessous de la température d’ébullition du liquide le plus volatil.'),
    ] },
    ver: 'Avec un liquide pur et un soluté non volatil, la température reste constante. Avec deux liquides miscibles, le mélange restant dans le ballon s’appauvrit en composé volatil : il bout de plus en plus haut, et la température en tête augmente de 56 °C vers 111 °C.',
    q2: 'Quelle erreur a conduit l’élève à cette annonce ?',
    options: [
      V('il a appliqué à un mélange de deux liquides le palier d’un liquide pur', 'Le palier de température vaut pour un liquide pur ; dans un mélange, la composition évolue et la température aussi.'),
      F('il a cru que le thermomètre mesure la température du liquide dans le ballon', 'Le thermomètre est en tête, dans la vapeur : l’erreur n’est pas là.'),
      F('il a oublié que l’eau du réfrigérant réchauffe la vapeur', 'L’eau du réfrigérant refroidit la vapeur après la tête : elle n’agit pas sur le thermomètre.'),
    ] }),
  P({ id: 'dsimple-val-sec', schema: S, domaine: DOM, niveau: 2, titre: 'Quand arrêter le chauffage ?', plausible: true,
    enonce: 'Une élève distille 200 mL d’un liquide contenant un soluté non volatil. Elle arrête le chauffage quand il reste environ 20 mL dans le ballon, puis elle écrit dans son compte rendu : « on ne distille jamais jusqu’au sec ».',
    reperes: [['Verre du ballon', 'peut casser s’il est chauffé sans liquide'], ['Soluté non volatil', 'reste dans le ballon']],
    estimation: { q: 'Quand on arrête une distillation, quelle quantité de liquide laisse-t-on à peu près dans le ballon ?', aide: 'Pensez à ce que devient le ballon chauffé s’il n’y a plus de liquide pour absorber la chaleur.', options: [
      V('une petite part, de l’ordre de 10 % du volume de départ', 'Ce reste de liquide absorbe la chaleur et évite de surchauffer le verre et le résidu.'),
      F('aucun liquide : on distille jusqu’au sec pour tout récupérer', 'Un ballon chauffé à sec surchauffe : le verre peut casser et le résidu se décomposer.'),
      F('la moitié du volume de départ, au moins', 'Laisser la moitié est inutile et gaspille du produit : une petite part suffit.'),
    ] },
    ver: 'Chauffer un ballon vide de liquide surchauffe le verre et le résidu (risque de casse et de décomposition). On arrête quand il reste un peu de liquide, ici environ 10 % du volume de départ : l’élève a raison.',
    q2: 'Pourquoi laisse-t-on un peu de liquide dans le ballon ?',
    options: [
      V('le liquide restant absorbe la chaleur, ce qui évite la surchauffe du ballon', 'Un ballon chauffé à sec peut casser et le résidu se décomposer.'),
      F('le liquide restant sert à rincer le réfrigérant en fin de distillation', 'Le liquide restant est dans le ballon : il ne passe pas dans le réfrigérant.'),
      F('le soluté non volatil se met à bouillir quand il n’y a plus de liquide', 'Un soluté non volatil ne bout pas : le risque vient de la surchauffe.'),
    ] }),
  P({ id: 'dsimple-val-bulbe', schema: S, domaine: DOM, niveau: 2, titre: 'Le bulbe du thermomètre', plausible: true,
    enonce: 'On distille du cyclohexane pur. Le bulbe du thermomètre est au niveau de la sortie latérale de la tête de distillation, baigné par la vapeur qui part vers le réfrigérant. Le thermomètre indique 81 °C.',
    reperes: [['Température de la pièce', 'environ 20 °C'], ['Température de la vapeur dans le chauffe-ballon', 'peut dépasser 150 °C']],
    estimation: { q: 'Pour du cyclohexane pur qui distille, que doit lire un thermomètre bien placé dans la vapeur ?', aide: 'La vapeur d’un liquide pur qui bout est à la température de son ébullition.', options: [
      V('environ 81 °C, la température d’ébullition', 'La vapeur d’un liquide pur qui bout est à sa température d’ébullition.'),
      F('environ 20 °C, la température de la pièce où l’on travaille', 'Un bulbe baigné par la vapeur chaude ne peut pas rester à la température de la pièce.'),
      F('bien plus de 81 °C, la température du chauffe-ballon', 'La vapeur ne prend pas la température du chauffe-ballon : le liquide qui bout la maintient à sa température d’ébullition.'),
    ] },
    ver: 'Un bulbe à la hauteur de la sortie latérale est baigné par la vapeur qui passe et lit sa température, qui est celle de l’ébullition du cyclohexane : 81 °C est plausible.',
    q2: 'Que se passe-t-il si le bulbe est placé trop haut ?',
    options: [
      V('il n’est plus dans la vapeur : la lecture est trop basse', 'La vapeur ne monte pas jusqu’à lui : il se rapproche de la température de l’air.'),
      F('il lit la température du liquide resté dans le ballon', 'Il est loin du liquide : il ne peut pas lire sa température.'),
      F('il casse à coup sûr, car la vapeur est trop chaude', 'Rien ne justifie une casse : le thermomètre est simplement mal placé.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const DSIMPLE_SAPP = [
  { id: 'dsimple-sapp-distillat', schema: () => S, domaine: DOM, titre: 'Masse de liquide distillé', noms: ['Masse de liquide dans le ballon', 'Masse de distillat recueillie'],
    gen: () => { const [rho, T] = tire([[0.79, 78], [0.78, 81], [0.87, 111]]); return { V: tire([200, 250, 300]), rho, r: tire([80, 85, 90, 95]), T }; },
    build: epure((p, q) => {
      const m = p.rho * p.V, d = m * p.r / 100;
      const tokens = { V: tok(`${p.V} mL`, 'Volume de liquide à distiller', p.V, 'mL'), rho: tok(`${vf(p.rho)} g/mL`, 'Masse volumique du liquide', p.rho, 'g/mL'), r: tok(`${p.r} %`, 'Part de la masse du liquide qui est recueillie dans le récepteur', p.r, '%'), T: tok(`${p.T} °C`, 'Température d’ébullition du liquide', p.T, '°C'), B: tok('500 mL', 'Capacité du ballon', 500, 'mL') };
      const intro = ['Dans un ballon de ', T('B'), ', on distille ', T('V'), ' d’un liquide de masse volumique ', T('rho'), ', qui bout à ', T('T'), ' et contient un soluté non volatil. On arrête en laissant du liquide : ', T('r'), ' de la masse du liquide est recueillie dans le récepteur. '];
      const rais = { T: 'La température d’ébullition n’intervient pas dans une masse.', B: 'La capacité du ballon ne dit pas combien de liquide il contient.' };
      return q === 0
        ? { tokens, derivees: ['masse = masse volumique × volume'], texte: [...intro, 'Quelle est la masse de liquide dans le ballon avant la distillation ?'], utiles: ['V', 'rho'], raisons: { ...rais, r: 'La part recueillie ne sert pas pour la masse de départ.' },
          cherche: { bonne: 'La masse de liquide dans le ballon avant la distillation', faux: ['La masse de distillat recueillie', 'La masse de liquide restant dans le ballon', 'Le volume de distillat'] }, manque: null, solution: { txt: 'ρ × V', val: m, u: 'g' } }
        : { tokens, derivees: ['masse initiale = masse volumique × volume', 'masse de distillat = masse initiale × part recueillie'], texte: [...intro, 'Quelle masse de distillat obtient-on ?'], utiles: ['V', 'rho', 'r'], raisons: rais,
          cherche: { bonne: 'La masse de distillat recueillie', faux: ['La masse de liquide dans le ballon avant la distillation', 'La masse de liquide restant dans le ballon', 'La température du distillat'] }, manque: null, solution: { txt: `ρ × V × ${vf(p.r / 100)}`, val: d, u: 'g' } };
    }) },
  { id: 'dsimple-sapp-debit', schema: () => S, domaine: DOM, titre: 'Volume distillé au cours du temps', noms: ['Volume de distillat recueilli', 'Volume restant dans le ballon'],
    gen: () => ({ V: tire([250, 300, 400]), d: tire([2, 3, 4]), t: tire([20, 30, 40]), Tb: tire([78, 81, 111]) }),
    build: epure((p, q) => {
      const rec = p.d * p.t;
      const tokens = { V: tok(`${p.V} mL`, 'Volume de liquide dans le ballon au départ', p.V, 'mL'), d: tok(`${p.d} mL par minute`, 'Débit de distillat dans le récepteur', p.d, 'mL/min'), t: tok(`${p.t} min`, 'Durée de la distillation', p.t, 'min'), Tb: tok(`${p.Tb} °C`, 'Température en tête', p.Tb, '°C'), R: tok('250 mL', 'Capacité du récepteur', 250, 'mL') };
      const intro = ['Le ballon contient ', T('V'), ' de liquide. Pendant la distillation, le distillat tombe dans un récepteur de ', T('R'), ' à raison de ', T('d'), ', de manière régulière, à une température en tête de ', T('Tb'), '. La distillation dure ', T('t'), '. '];
      const rais = { Tb: 'La température en tête n’intervient pas dans un volume.', R: 'La capacité du récepteur ne dit pas combien de distillat il contient.' };
      return q === 0
        ? { tokens, derivees: ['volume recueilli = débit × durée'], texte: [...intro, 'Quel volume de distillat est dans le récepteur à la fin ?'], utiles: ['d', 't'], raisons: { ...rais, V: 'Le volume de départ ne donne pas le volume recueilli.' },
          cherche: { bonne: 'Le volume de distillat recueilli', faux: ['Le volume restant dans le ballon', 'La masse de distillat', 'Le débit de distillat'] }, manque: null, solution: { txt: 'd × t', val: rec, u: 'mL' } }
        : { tokens, derivees: ['volume recueilli = débit × durée', 'volume restant = volume de départ − volume recueilli'], texte: [...intro, 'Quel volume de liquide reste-t-il dans le ballon à la fin ?'], utiles: ['V', 'd', 't'], raisons: rais,
          cherche: { bonne: 'Le volume restant dans le ballon', faux: ['Le volume de distillat recueilli', 'Le volume de départ', 'La durée de la distillation'] }, manque: null, solution: { txt: 'V − d × t', val: p.V - rec, u: 'mL' } };
    }) },
];
