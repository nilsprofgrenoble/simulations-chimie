// Exercices ANA, VAL et S'APP de la simulation 351 « Électrodéposition : électricité et rendement » (terminale STL, SPCL, Chimie et développement durable). Préfixe : edp-.
// Capacités visées (jamais affichées) : relier quantité d’électricité, quantité de matière et masse déposée ; calculer un rendement d’électrolyse. Valeurs fictives.
const DOM = 'Électrodéposition : électricité et rendement';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const EDP_ANA = [
  { id: 'edp-ana-duree', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Doubler la durée',
    enonce: 'On dépose du métal par électrolyse avec une intensité constante, d’abord pendant 10 minutes, puis pendant 20 minutes dans les mêmes conditions.', q: 'Quand on double la durée, comment évolue la masse théorique de métal déposé ?', options: [
      F('elle reste la même, car l’intensité est constante', 'L’intensité est la même, mais la durée change : la charge qui traverse la cuve augmente.'),
      F('elle est multipliée par quatre', 'La charge est proportionnelle à la durée, pas à son carré.'),
      V('elle est multipliée par deux', 'La quantité d’électricité double, donc la quantité d’électrons et la masse théorique doublent aussi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la masse déposée ne dépend que de l’intensité du courant', 'Elle dépend aussi de la durée : l’intensité est un débit de charge, et la charge totale augmente avec le temps.'),
      V('Q = I × Δt : la charge est proportionnelle à la durée, la masse à la charge', 'À intensité constante, doubler Δt double Q, donc n(e⁻), n(M) et m.'),
      F('la durée ne compte qu’au début : ensuite le dépôt ralentit fortement', 'Pour une intensité constante, le dépôt se fait au même rythme pendant toute l’électrolyse.'),
    ] } },
  { id: 'edp-ana-z', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Argent ou nickel ?',
    enonce: 'Deux cuves reçoivent la même quantité d’électricité : l’une contient des ions Ag⁺ (un électron par ion), l’autre des ions Ni²⁺ (deux électrons par ion).', q: 'Comparez les quantités de métal déposées : laquelle est la plus grande ?', options: [
      V('celle de l’argent', 'Il faut deux fois moins d’électrons par atome d’argent que par atome de nickel : on dépose deux fois plus de moles d’argent.'),
      F('celle du nickel', 'C’est l’inverse : chaque atome de nickel consomme deux électrons, donc la même charge en dépose moins.'),
      F('les deux, autant : la charge est la même', 'La charge est la même, mais elle ne se répartit pas de la même façon : le nombre d’électrons par atome diffère.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le nickel a une masse molaire plus petite, donc il se dépose en plus grande quantité', 'La masse molaire n’intervient pas dans une quantité de matière, seulement dans la masse.'),
      F('il faut le même nombre d’électrons pour déposer un atome de n’importe quel métal', 'Le nombre d’électrons par atome dépend de la charge de l’ion : 1 pour Ag⁺, 2 pour Ni²⁺.'),
      V('n(M) = frac(n(e⁻)|z) : un ion Ag⁺ capte 1 électron, un ion Ni²⁺ en capte 2', 'Pour une même quantité d’électrons, la quantité de métal est divisée par le nombre d’électrons captés par ion.'),
    ] } },
  { id: 'edp-ana-rend', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Dégagement de gaz à la cathode',
    enonce: 'Pendant un dépôt de zinc, des bulles de dihydrogène se forment aussi à la cathode. On compare la masse de zinc réellement déposée à la masse théorique, calculée avec l’intensité et la durée.', q: 'La masse réellement déposée est-elle plus grande, égale ou plus petite que la masse théorique ?', options: [
      F('elle est plus grande que la masse théorique', 'La masse théorique est un maximum : on ne peut pas déposer davantage que ce que la charge permet.'),
      V('elle est plus petite que la masse théorique', 'Une partie des électrons sert à former du dihydrogène : il en reste moins pour déposer le zinc.'),
      F('elle est égale à la masse théorique, puisque l’intensité est constante', 'Cela supposerait que tous les électrons servent au dépôt, ce qui n’est pas le cas avec un dégagement gazeux.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les bulles font diminuer la charge qui traverse la cuve : Q n’est plus égale à I × Δt', 'La charge qui traverse la cuve vaut toujours I × Δt : ce sont les électrons qui sont répartis entre deux réactions.'),
      V('une partie des électrons réduit H⁺ en H₂ au lieu de réduire Zn²⁺ en Zn', 'La charge totale est la même, mais elle se partage entre deux réductions : moins de zinc se forme.'),
      F('le dihydrogène formé s’ajoute au zinc sur la cathode et augmente la masse déposée', 'Le dihydrogène est un gaz : il se dégage et n’ajoute pas de masse au dépôt.'),
    ] } },
];

export const EDP_VAL = [
  P({ id: 'edp-val-minutes', schema: { type: 'edpSchema' }, domaine: DOM, niveau: 2, titre: 'Une quantité d’électricité très faible', plausible: false,
    enonce: 'Un technicien dépose du cuivre avec une intensité de 2,0 A pendant 10 min. Un élève calcule la quantité d’électricité : « Q = 2,0 × 10 = 20 C ».',
    reperes: [['Charge d’une mole d’électrons', '96 500 C'], ['Charge qui traverse une lampe de poche allumée 1 min', 'environ 15 C']],
    estimation: { q: 'Avec un courant de 2,0 A pendant 10 minutes, quel ordre de grandeur attend-on pour la charge qui traverse la cuve ?', aide: 'Un ampère, c’est un coulomb qui passe chaque seconde. Combien de secondes y a-t-il dans 10 minutes ?', conclusion: 'On attend de l’ordre de mille coulombs : 20 C est bien trop faible, le résultat n’est pas plausible.', options: [
      F('de l’ordre de 10 C', 'Cela correspond à une durée de quelques secondes seulement, pas à 10 minutes.'),
      V('de l’ordre de 1 000 C', '2,0 C par seconde pendant environ 600 secondes.'),
      F('de l’ordre de 100 000 C', 'C’est la charge d’une mole d’électrons : il faudrait un courant bien plus intense ou beaucoup plus de temps.'),
    ] },
    ver: 'Δt doit être exprimée en secondes : 10 min = 600 s, donc Q = 2,0 × 600 = 1 200 C, soixante fois plus.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('il a gardé la durée en minutes au lieu de secondes', 'L’intensité en ampères est une charge par seconde : la durée doit être en secondes.'),
      F('il a multiplié au lieu de diviser I par Δt', 'La charge est bien le produit de l’intensité par la durée.'),
      F('il a oublié de multiplier par la constante de Faraday', 'La constante de Faraday sert à passer de la charge à la quantité d’électrons, pas à calculer la charge.'),
    ] }),
  P({ id: 'edp-val-rend', schema: { type: 'edpSchema' }, domaine: DOM, niveau: 2, titre: 'Un dépôt trop beau pour être vrai', plausible: false,
    enonce: 'Pour un dépôt de cuivre, un élève calcule une masse théorique de 1,20 g, pèse ensuite 1,32 g de dépôt et conclut : « Le rendement est de 110 %, l’électrolyse est très efficace. »',
    reperes: [['Rendement d’une bonne électrodéposition', 'souvent entre 80 % et 95 %'], ['Masse d’une pièce de 1 centime d’euro', 'environ 2 g']],
    estimation: { q: 'Quel rendement attend-on à peu près pour un dépôt réel ?', aide: 'Peut-on déposer plus de métal que la charge n’en permet ?', conclusion: 'Un rendement réel est inférieur à 100 % : 110 % n’est pas plausible.', options: [
      F('un peu plus de 100 %, si l’électrolyse est très efficace', 'Même une électrolyse très efficace ne peut pas déposer plus que la masse théorique.'),
      F('autour de 50 %, jamais davantage', 'Un rendement de 50 % est possible, mais pas une limite : beaucoup de dépôts atteignent 80 % à 95 %.'),
      V('plutôt entre 80 % et 95 %, et au plus 100 %', 'Une partie du courant sert souvent à d’autres réactions : le rendement est inférieur à 100 %, jamais supérieur.'),
    ] },
    ver: 'Un rendement ne peut pas dépasser 100 % : la masse théorique est un maximum. Une masse pesée supérieure signale une erreur (dépôt encore humide, impuretés, erreur de calcul).',
    q2: 'Quelle erreur peut expliquer cette masse pesée trop élevée ?',
    options: [
      F('l’électrolyse a créé un peu de matière en plus du métal', 'La matière se conserve : on ne peut pas déposer plus que ce que la charge permet.'),
      F('la constante de Faraday dépend de l’expérience et vaut ici moins que 96 500 C/mol', 'La constante de Faraday est une constante : elle ne change pas d’une expérience à l’autre.'),
      V('le dépôt était encore humide ou impur au moment de la pesée', 'De l’eau ou des impuretés ajoutent de la masse qui n’est pas du métal déposé par le courant.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
const METAUX = [['argent', 'Ag', 107.9, 1], ['nickel', 'Ni', 58.7, 2], ['zinc', 'Zn', 65.4, 2], ['étain', 'Sn', 118.7, 2]];
const Fa = 96500;
const gen = () => { const [nom, sym, M, z] = tire(METAUX), I = tire([1.0, 1.5, 2.0, 2.5, 3.0, 4.0]), t = tire([10, 15, 20, 25, 30, 40, 45]), Q = I * t * 60, mth = Q / Fa / z * M, R0 = tire([72, 78, 84, 88, 91, 95]), mo = Math.round(mth * R0 / 100 * 100) / 100, T0 = tire([20, 25, 30]), mp = tire([12.4, 15.8, 18.3, 22.6]);
  return { nom, sym, M, z, I, t, Q, mth, mo, R: mo / mth * 100, T0, mp }; };
const toks = p => ({
  I: tok(`${vir(p.I.toFixed(1))} A`, 'Intensité du courant', p.I, 'A'), t: tok(`${p.t} min`, 'Durée de l’électrolyse', p.t, 'min'), M: tok(`${vir(p.M)} g/mol`, `Masse molaire du ${p.nom}`, p.M, 'g/mol'), z: tok(`${p.z}`, 'Nombre d’électrons échangés par ion', p.z, ''),
  T0: tok(`${p.T0} °C`, 'Température de la solution', p.T0, '°C'), mo: tok(`${vir(p.mo.toFixed(2))} g`, 'Masse de dépôt pesée', p.mo, 'g'), mp: tok(`${vir(p.mp.toFixed(1))} g`, 'Masse de la pièce avant dépôt', p.mp, 'g'),
});
export const EDP_SAPP = [
  {
    id: 'edp-sapp-masse', masquees: [0, 1], schema: () => ({ type: 'edpSchema' }), domaine: DOM, titre: 'Masse de métal déposée', noms: ['Quantité d’électricité', 'Masse théorique de métal'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const intro = ['Dans un atelier, on dépose du ', p.nom, ' sur une pièce de ', T('mp'), ', à la cathode, avec ', T('I'), ' pendant ', T('t'), ', à ', T('T0'), '. Un ion du métal capte ', T('z'), ' électron(s) ; masse molaire du métal : ', T('M'), '. F = 96 500 C/mol. '];
      return q === 0
        ? { tokens, derivees: ['Q = I × Δt'], texte: [...intro, 'Quelle quantité d’électricité a traversé la cuve ?'], utiles: ['I', 't'],
          raisons: { T0: 'La température n’intervient pas dans la charge qui a traversé la cuve.', z: 'Le nombre d’électrons par ion ne change pas la charge qui traverse le circuit.', M: 'La masse molaire sert pour la masse, pas pour la charge.', mp: 'La masse de la pièce n’a aucun lien avec la charge qui traverse la cuve.' }, cherche: { bonne: 'La quantité d’électricité Q qui a traversé la cuve (en C)', faux: ['La masse de métal déposée (en g)', 'La quantité d’électrons n(e⁻) (en mol)', 'Le rendement du dépôt (en %)'] }, manque: null, solution: { txt: 'I × Δt', val: p.Q, u: 'C' } }
        : { tokens, derivees: ['Q = I × Δt', 'n(e⁻) = frac(Q|F)', 'n(M) = frac(n(e⁻)|z)', 'm = n(M) × M'], texte: [...intro, 'Quelle masse maximale de métal peut-on déposer ?'], utiles: ['I', 't', 'M', 'z'],
          raisons: { T0: 'La température n’intervient pas dans ce calcul.', mp: 'La masse de la pièce avant dépôt ne sert pas à calculer la masse que le courant peut déposer.' }, cherche: { bonne: 'La masse théorique de métal déposé (en g)', faux: ['La quantité d’électricité Q (en C)', 'Le rendement du dépôt (en %)', 'La durée de l’électrolyse (en min)'] }, manque: null, solution: { txt: 'frac(I Δt M|z F)', val: p.mth, u: 'g' } };
    }),
  },
  {
    id: 'edp-sapp-rend', masquees: [0, 1], schema: () => ({ type: 'edpSchema' }), domaine: DOM, titre: 'Rendement d’une électrodéposition', noms: ['Masse théorique de métal', 'Rendement'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const intro = ['On dépose du ', p.nom, ' sur une pièce de ', T('mp'), ' avec ', T('I'), ' pendant ', T('t'), ', à ', T('T0'), '. Un ion du métal capte ', T('z'), ' électron(s) (F = 96 500 C/mol ; masse molaire ', T('M'), '). Le dépôt pèse ', T('mo'), '. '];
      return q === 0
        ? { tokens, derivees: ['Q = I × Δt', 'n(M) = frac(Q|z F)', 'm = n(M) × M'], texte: [...intro, 'Quelle est la masse théorique de métal ?'], utiles: ['I', 't', 'M', 'z'],
          raisons: { T0: 'La température n’intervient pas dans le calcul.', mo: 'La masse pesée est la masse réellement obtenue, pas la masse théorique.', mp: 'La masse de la pièce avant dépôt n’entre pas dans la masse que le courant peut déposer.' }, cherche: { bonne: 'La masse théorique de métal (en g)', faux: ['La masse réellement obtenue (en g)', 'Le rendement du dépôt (en %)', 'La quantité d’électricité Q (en C)'] }, manque: null, solution: { txt: 'frac(I Δt M|z F)', val: p.mth, u: 'g' } }
        : { tokens, derivees: ['m théorique = frac(I Δt M|z F)', 'R = frac(m obtenue|m théorique) × 100'], texte: [...intro, 'Quel est le rendement du dépôt ?'], utiles: ['I', 't', 'M', 'z', 'mo'],
          raisons: { T0: 'La température n’intervient pas dans le calcul.', mp: 'La masse de la pièce avant dépôt n’intervient pas : seule la masse du dépôt compte.' }, cherche: { bonne: 'Le rendement de l’électrodéposition (en %)', faux: ['La masse théorique de métal (en g)', 'La quantité d’électricité Q (en C)', 'La masse pesée (en g)'] }, manque: null, solution: { txt: 'frac(m obtenue|m théorique) × 100', val: p.R, u: '%' } };
    }),
  },
];
