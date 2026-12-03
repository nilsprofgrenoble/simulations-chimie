// Exercices ANA, VAL et S'APP de la simulation 366 « Distiller : le principe de la distillation simple » (1re STL, SPCL). Préfixe : dsimple-.
// Capacités visées (jamais affichées) : expliquer le principe d’une distillation simple ; réaliser une distillation simple.
const DOM = 'Distiller : le principe de la distillation simple';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'dsimpleSchema' };

export const DSIMPLE_ANA = [
  { id: 'dsimple-ana-premier', schema: S, domaine: DOM, titre: 'Quel liquide passe en premier ?',
    enonce: 'On distille un mélange de deux liquides miscibles : l’un bout à 56 °C, l’autre à 111 °C. Le mélange contient autant de chaque liquide.', q: 'Que peut-on prévoir pour les premières gouttes de distillat ?', options: [
      F('elles sont plus riches en liquide qui bout à 111 °C', 'C’est le liquide le plus volatil, celui qui bout à la température la plus basse, qui passe en premier.'),
      F('elles ont exactement la composition du mélange de départ', 'La vapeur est plus riche en composé volatil que le liquide : le distillat s’en enrichit.'),
      V('elles sont plus riches en liquide qui bout à 56 °C', 'Le liquide le plus volatil, qui bout à 56 °C, est plus présent dans la vapeur : les premières gouttes en sont enrichies.'),
      F('elles sont formées uniquement du liquide qui bout à 111 °C', 'Ce liquide est le moins volatil : il reste surtout dans le ballon au début.'),
    ] },
  { id: 'dsimple-ana-palier', schema: S, domaine: DOM, titre: 'La température pendant la distillation',
    enonce: 'On distille du cyclohexane (température d’ébullition 81 °C) qui contient un colorant non volatil. Le thermomètre de la tête est bien placé.', q: 'Que lit-on pendant que le liquide distille ?', options: [
      F('une température qui monte régulièrement de 20 °C à 81 °C', 'Une fois l’ébullition établie, la vapeur qui passe reste à la température d’ébullition du liquide.'),
      V('une température à peu près constante, autour de 81 °C', 'La vapeur est du cyclohexane pur : elle est à sa température d’ébullition tant qu’il en reste dans le ballon.'),
      F('une température constante, égale à celle du colorant', 'Le colorant n’est pas volatil : il ne passe pas dans la vapeur.'),
      F('une température qui baisse, puisque la vapeur se refroidit', 'Le thermomètre mesure la vapeur qui part vers le réfrigérant, pas la vapeur refroidie.'),
    ] },
  { id: 'dsimple-ana-eau', schema: S, domaine: DOM, titre: 'L’eau du réfrigérant dans le mauvais sens',
    enonce: 'Un élève branche l’eau du réfrigérant avec l’entrée en haut et la sortie en bas, au lieu de l’entrée en bas et de la sortie en haut.', q: 'Que risque-t-il de se produire ?', options: [
      F('le réfrigérant chauffe la vapeur au lieu de la refroidir', 'L’eau reste froide ; le sens de circulation ne la chauffe pas.'),
      F('rien : le sens de circulation de l’eau n’a aucune importance', 'Le sens a une importance : il faut que la gaine reste pleine d’eau.'),
      V('le haut de la gaine peut se vider d’eau et refroidir mal la vapeur', 'Avec l’entrée en haut, l’eau descend sans remplir la gaine : le refroidissement est moins bon, de la vapeur peut s’échapper.'),
      F('le distillat sort plus chaud mais le thermomètre baisse', 'Le thermomètre est en tête de montage, avant le réfrigérant : il ne change pas.'),
    ] },
  { id: 'dsimple-ana-ecart', schema: S, domaine: DOM, titre: 'Quel mélange se sépare le mieux ?',
    enonce: 'On dispose de deux mélanges de liquides miscibles. Le mélange M1 contient deux liquides qui bouillent à 69 °C et à 81 °C. Le mélange M2 contient deux liquides qui bouillent à 40 °C et à 111 °C.', q: 'Lequel se sépare le mieux par une distillation simple ?', options: [
      F('M1, car ses liquides bouillent à des températures plus proches', 'Au contraire : des températures proches donnent un distillat encore très mélangé.'),
      F('les deux se séparent aussi bien, quel que soit l’écart', 'L’écart des températures d’ébullition décide de la qualité de la séparation.'),
      F('aucun : une distillation simple ne sépare jamais deux liquides', 'Elle sépare assez bien deux liquides dont les températures d’ébullition sont très différentes.'),
      V('M2, car l’écart entre ses températures d’ébullition est plus grand', 'Plus l’écart est grand, plus le distillat est riche en composé volatil.'),
    ] },
];

export const DSIMPLE_VAL = [
  P({ id: 'dsimple-val-constante', schema: S, domaine: DOM, niveau: 2, titre: 'Température constante, toujours ?', plausible: false,
    enonce: 'Un élève affirme : « Quand on distille un mélange de deux liquides miscibles, la température en tête reste constante pendant toute la distillation. »',
    reperes: [['Un liquide + soluté non volatil', 'température constante'], ['Deux liquides miscibles', 'le ballon s’appauvrit en composé volatil'], ['Conséquence', 'la température monte peu à peu']],
    ver: 'Avec un liquide pur et un soluté non volatil, la température reste constante. Avec deux liquides miscibles, le mélange restant dans le ballon s’appauvrit en composé volatil : il bout de plus en plus haut, et la température en tête augmente.',
    q2: 'Pourquoi la température en tête augmente-t-elle ?',
    options: [
      V('le ballon contient de moins en moins de composé volatil', 'Le liquide restant bout à plus haute température.'),
      F('le thermomètre se réchauffe peu à peu', 'La température mesurée est celle de la vapeur, pas celle du verre.'),
      F('l’eau du réfrigérant devient plus chaude', 'Elle n’intervient pas dans la température de la tête.'),
    ] }),
  P({ id: 'dsimple-val-sec', schema: S, domaine: DOM, niveau: 2, titre: 'Distiller jusqu’à sec', plausible: false,
    enonce: 'Une élève affirme : « Pour récupérer le maximum de liquide, on peut continuer la distillation jusqu’à ce que le ballon soit complètement sec. »',
    reperes: [['Ballon sec', 'verre très chaud, résidu surchauffé'], ['Résidu', 'peut se décomposer ou s’enflammer'], ['Règle', 'on arrête en laissant un peu de liquide']],
    ver: 'Un ballon qui se vide est chauffé sans liquide pour absorber la chaleur : le verre peut casser et le résidu se décomposer. On arrête le chauffage en laissant un peu de liquide dans le ballon.',
    q2: 'Que fait-on à la fin d’une distillation ?',
    options: [
      V('on arrête de chauffer en laissant un peu de liquide dans le ballon', 'Pour éviter la surchauffe du résidu.'),
      F('on chauffe plus fort pour tout récupérer', 'Ce serait surchauffer le résidu.'),
      F('on coupe d’abord l’eau du réfrigérant', 'On la coupe en dernier, quand tout est refroidi.'),
    ] }),
  P({ id: 'dsimple-val-bulbe', schema: S, domaine: DOM, niveau: 2, titre: 'Le bulbe du thermomètre', plausible: true,
    enonce: 'Un technicien affirme : « Pour lire la température de la vapeur qui passe vers le réfrigérant, le bulbe du thermomètre doit être au niveau de la sortie latérale de la tête de distillation. »',
    reperes: [['Au niveau de la sortie latérale', 'bulbe baigné par la vapeur qui part'], ['Trop haut', 'bulbe hors de la vapeur'], ['Mesure', 'température de la vapeur en tête']],
    ver: 'La vapeur monte, puis part par la sortie latérale vers le réfrigérant. Un bulbe à ce niveau est baigné par la vapeur qui passe et lit sa température. Trop haut, il ne la lit pas. L’affirmation est plausible.',
    q2: 'Que se passe-t-il si le bulbe est trop haut ?',
    options: [
      V('il n’est plus baigné par la vapeur : la lecture est faussée', 'La vapeur ne monte pas jusqu’à lui.'),
      F('il lit la température du liquide du ballon', 'Il est loin du liquide.'),
      F('il casse toujours à cause de la chaleur', 'Rien ne justifie la casse.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const DSIMPLE_SAPP = [
  { id: 'dsimple-sapp-distillat', schema: () => S, domaine: DOM, titre: 'Masse de liquide distillé', noms: ['Masse de liquide dans le ballon', 'Masse de distillat recueillie'],
    gen: () => ({ V: tire([200, 250, 300, 400]), rho: tire([0.78, 0.79, 0.87]), r: tire([80, 85, 90, 95]), T: tire([78, 81, 111]) }),
    build: epure((p, q) => {
      const m = p.rho * p.V, d = m * p.r / 100;
      const tokens = { V: tok(`${p.V} mL`, 'Volume de liquide à distiller', p.V, 'mL'), rho: tok(`${vf(p.rho)} g/mL`, 'Masse volumique du liquide', p.rho, 'g/mL'), r: tok(`${p.r} %`, 'Part de la masse du liquide qui est recueillie dans le récepteur', p.r, '%'), T: tok(`${p.T} °C`, 'Température d’ébullition du liquide', p.T, '°C') };
      const intro = ['On distille ', T('V'), ' d’un liquide de masse volumique ', T('rho'), ' et de température d’ébullition ', T('T'), ', qui contient un soluté non volatil. On arrête en laissant du liquide dans le ballon : ', T('r'), ' de la masse du liquide est recueillie dans le récepteur. '];
      const rais = { T: 'La température d’ébullition n’intervient pas dans une masse.' };
      return q === 0
        ? { tokens, derivees: ['masse = masse volumique × volume'], texte: [...intro, 'Quelle est la masse de liquide dans le ballon avant la distillation ?'], utiles: ['V', 'rho'], raisons: { ...rais, r: 'La part recueillie ne sert pas pour la masse de départ.' },
          cherche: { bonne: 'La masse de liquide dans le ballon avant la distillation', faux: ['La masse de distillat recueillie', 'La masse de liquide restant dans le ballon', 'Le volume de distillat'] }, manque: null, solution: { txt: 'ρ × V', val: m, u: 'g' } }
        : { tokens, derivees: ['masse initiale = masse volumique × volume', 'masse de distillat = masse initiale × part recueillie'], texte: [...intro, 'Quelle masse de distillat obtient-on ?'], utiles: ['V', 'rho', 'r'], raisons: rais,
          cherche: { bonne: 'La masse de distillat recueillie', faux: ['La masse de liquide dans le ballon avant la distillation', 'La masse de liquide restant dans le ballon', 'La température du distillat'] }, manque: null, solution: { txt: `ρ × V × ${vf(p.r / 100)}`, val: d, u: 'g' } };
    }) },
  { id: 'dsimple-sapp-debit', schema: () => S, domaine: DOM, titre: 'Volume distillé au cours du temps', noms: ['Volume de distillat recueilli', 'Volume restant dans le ballon'],
    gen: () => ({ V: tire([250, 300, 400]), d: tire([2, 3, 4]), t: tire([20, 30, 40]), Tb: tire([78, 81, 111]) }),
    build: epure((p, q) => {
      const rec = p.d * p.t;
      const tokens = { V: tok(`${p.V} mL`, 'Volume de liquide dans le ballon au départ', p.V, 'mL'), d: tok(`${p.d} mL par minute`, 'Débit de distillat dans le récepteur', p.d, 'mL/min'), t: tok(`${p.t} min`, 'Durée de la distillation', p.t, 'min'), Tb: tok(`${p.Tb} °C`, 'Température en tête', p.Tb, '°C') };
      const intro = ['Le ballon contient ', T('V'), ' de liquide. Pendant la distillation, le distillat tombe dans le récepteur à raison de ', T('d'), ', de manière régulière, à une température en tête de ', T('Tb'), '. La distillation dure ', T('t'), '. '];
      const rais = { Tb: 'La température en tête n’intervient pas dans un volume.' };
      return q === 0
        ? { tokens, derivees: ['volume recueilli = débit × durée'], texte: [...intro, 'Quel volume de distillat est dans le récepteur à la fin ?'], utiles: ['d', 't'], raisons: { ...rais, V: 'Le volume de départ ne donne pas le volume recueilli.' },
          cherche: { bonne: 'Le volume de distillat recueilli', faux: ['Le volume restant dans le ballon', 'La masse de distillat', 'Le débit de distillat'] }, manque: null, solution: { txt: 'd × t', val: rec, u: 'mL' } }
        : { tokens, derivees: ['volume recueilli = débit × durée', 'volume restant = volume de départ − volume recueilli'], texte: [...intro, 'Quel volume de liquide reste-t-il dans le ballon à la fin ?'], utiles: ['V', 'd', 't'], raisons: rais,
          cherche: { bonne: 'Le volume restant dans le ballon', faux: ['Le volume de distillat recueilli', 'Le volume de départ', 'La durée de la distillation'] }, manque: null, solution: { txt: 'V − d × t', val: p.V - rec, u: 'mL' } };
    }) },
];
