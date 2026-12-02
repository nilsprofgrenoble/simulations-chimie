// Exercices ANA, VAL et S'APP de la simulation 351 « Électrodéposition : électricité et rendement » (terminale STL, SPCL, Chimie et développement durable). Préfixe : edp-.
// Capacités visées (jamais affichées) : relier quantité d’électricité, quantité de matière et masse déposée ; calculer un rendement d’électrolyse. Valeurs fictives.
const DOM = 'Électrodéposition : électricité et rendement';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const EDP_ANA = [
  { id: 'edp-ana-objet', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Recouvrir un objet de métal',
    enonce: 'On veut recouvrir un objet métallique d’une couche de nickel en l’immergeant dans une solution contenant des ions Ni²⁺.', q: 'Comment faut-il relier l’objet au générateur ?', options: [
      F('à la borne +, pour qu’il devienne l’anode', 'À l’anode, il y a une oxydation : le métal de l’objet se dissoudrait au lieu de se recouvrir.'),
      F('à aucune borne : il suffit de le plonger dans la solution', 'Sans générateur, la réduction de Ni²⁺ par l’objet n’est pas imposée.'),
      V('à la borne −, pour qu’il soit la cathode', 'Le dépôt résulte de la réduction Ni²⁺ + 2 e⁻ = Ni, qui a lieu à la cathode, reliée à la borne −.'),
      F('indifféremment à l’une ou l’autre borne', 'Le sens du courant impose le rôle des électrodes : seule la cathode reçoit le dépôt.'),
    ] },
  { id: 'edp-ana-duree', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Doubler la durée',
    enonce: 'On électrolyse une solution de sel métallique avec une intensité constante, d’abord pendant 10 minutes, puis pendant 20 minutes.', q: 'Comment évolue la masse théorique de métal déposé ?', options: [
      V('elle double', 'Q = I × Δt double, donc n(e⁻), n(M) et la masse théorique doublent aussi.'),
      F('elle reste la même car I est constante', 'Q dépend aussi de la durée : Q = I × Δt.'),
      F('elle est multipliée par quatre', 'Q est proportionnelle à Δt, pas à Δt².'),
      F('elle diminue car le métal se redissout', 'Dans le calcul de la masse théorique, la masse augmente avec la quantité d’électricité.'),
    ] },
  { id: 'edp-ana-z', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Argent ou nickel ?',
    enonce: 'Deux cuves reçoivent la même quantité d’électricité : l’une contient des ions Ag⁺ (z = 1), l’autre des ions Ni²⁺ (z = 2).', q: 'Que peut-on dire des quantités de métal déposées ?', options: [
      F('autant de moles dans les deux cuves', 'Chaque ion Ni²⁺ consomme 2 électrons contre 1 pour Ag⁺ : les quantités diffèrent.'),
      F('deux fois plus de moles de nickel', 'C’est l’inverse : il faut deux fois plus d’électrons par atome de nickel.'),
      F('autant de grammes dans les deux cuves', 'Les masses molaires sont différentes, et les quantités aussi.'),
      V('deux fois plus de moles d’argent', 'n(M) = n(e⁻) / z : avec z = 1 pour l’argent, la quantité est double de celle du nickel (z = 2).'),
    ] },
  { id: 'edp-ana-rend', schema: { type: 'edpSchema' }, domaine: DOM, titre: 'Dégagement de gaz à la cathode',
    enonce: 'Pendant un dépôt de zinc, des bulles de dihydrogène se forment aussi à la cathode.', q: 'Que peut-on dire du rendement du dépôt ?', options: [
      F('il est supérieur à 100 %', 'Un rendement ne peut pas dépasser 100 % : on ne peut pas déposer plus que la masse théorique.'),
      V('il est inférieur à 100 %', 'Une partie du courant réduit H⁺ en H₂ : moins de métal se dépose que la masse théorique.'),
      F('il est égal à 100 % car I est constante', 'Même à intensité constante, une partie des électrons sert à autre chose que le dépôt.'),
      F('il n’est pas défini', 'Le rendement se définit par m obtenue / m théorique × 100.'),
    ] },
];

export const EDP_VAL = [
  P({ id: 'edp-val-minutes', schema: { type: 'edpSchema' }, domaine: DOM, niveau: 2, titre: 'Une quantité d’électricité très faible', plausible: false,
    enonce: 'Un élève calcule : « I = 2,0 A pendant 10 min, donc Q = I × Δt = 2,0 × 10 = 20 C. »',
    reperes: [['Intensité', '2,0 A'], ['Durée', '10 min'], ['Relation', 'Q = I × Δt']],
    ver: 'Δt doit être exprimée en secondes : 10 min = 600 s, donc Q = 2,0 × 600 = 1 200 C, soixante fois plus.',
    q2: 'Où est l’erreur ?',
    options: [
      V('Δt n’est pas en secondes', 'Il faut convertir : 10 min = 600 s.'),
      F('il faut diviser I par Δt', 'La relation est un produit : Q = I × Δt.'),
      F('il faut ajouter la constante de Faraday', 'F intervient pour passer de Q à n(e⁻), pas dans le calcul de Q.'),
    ] }),
  P({ id: 'edp-val-rend', schema: { type: 'edpSchema' }, domaine: DOM, niveau: 2, titre: 'Un dépôt trop beau pour être vrai', plausible: false,
    enonce: 'Pour un dépôt de cuivre, un élève trouve une masse théorique de 1,20 g, pèse 1,32 g de dépôt et conclut : « Le rendement est de 110 %, l’électrolyse est très efficace. »',
    reperes: [['Masse théorique', '1,20 g'], ['Masse obtenue', '1,32 g'], ['Rendement annoncé', '110 %']],
    ver: 'Un rendement ne peut pas dépasser 100 % : la masse théorique est un maximum. Une masse pesée supérieure signale une erreur (dépôt humide, impuretés, erreur de calcul).',
    q2: 'Que faut-il en conclure ?',
    options: [
      F('que l’électrolyse a créé de la matière', 'La matière se conserve : on ne peut pas déposer plus que ce que le courant permet.'),
      F('que la constante de Faraday est fausse', 'F est une constante : le problème vient de la mesure ou du calcul.'),
      V('qu’il faut chercher une erreur', 'Dépôt non séché, impuretés ou erreur de calcul : un rendement supérieur à 100 % est impossible.'),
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
const gen = () => { const [nom, sym, M, z] = tire(METAUX), I = tire([1.0, 1.5, 2.0, 2.5, 3.0, 4.0]), t = tire([10, 15, 20, 25, 30, 40, 45]), Q = I * t * 60, mth = Q / Fa / z * M, R0 = tire([72, 78, 84, 88, 91, 95]), mo = Math.round(mth * R0 / 100 * 100) / 100, T0 = tire([20, 25, 30]);
  return { nom, sym, M, z, I, t, Q, mth, mo, R: mo / mth * 100, T0 }; };
export const EDP_SAPP = [
  {
    id: 'edp-sapp-masse', schema: () => ({ type: 'edpSchema' }), domaine: DOM, titre: 'Masse de métal déposée', noms: ['Quantité d’électricité', 'Masse théorique de métal'],
    gen,
    build: epure((p, q) => {
      const tokens = {
        I: tok(`${vir(p.I.toFixed(1))} A`, 'Intensité du courant', p.I, 'A'), t: tok(`${p.t} min`, 'Durée de l’électrolyse', p.t, 'min'), M: tok(`${vir(p.M)} g/mol`, `Masse molaire du ${p.nom}`, p.M, 'g/mol'), z: tok(`${p.z}`, 'Nombre d’électrons échangés par ion', p.z, ''),
        T0: tok(`${p.T0} °C`, 'Température de la solution', p.T0, '°C'),
      };
      const intro = ['On dépose du ', p.nom, ' à la cathode avec une intensité de ', T('I'), ' pendant ', T('t'), ', à ', T('T0'), '. Un ion du métal capte ', T('z'), ' électron(s) pour donner un atome (F = 96 500 C/mol). '];
      return q === 0
        ? { tokens, derivees: ['Q = I × Δt'], texte: [...intro, 'Quelle quantité d’électricité a traversé la cuve ?'], utiles: ['I', 't'],
          raisons: { T0: 'La température n’intervient pas dans Q = I × Δt.', z: 'Le nombre d’électrons par ion ne change pas la charge qui traverse le circuit.', M: 'La masse molaire sert pour la masse, pas pour Q.' }, cherche: { bonne: 'La quantité d’électricité Q', faux: ['La masse de métal déposée', 'La quantité d’électrons n(e⁻)', 'Le rendement'] }, manque: null, solution: { txt: 'I × Δt', val: p.Q, u: 'C' } }
        : { tokens, derivees: ['Q = I × Δt', 'n(e⁻) = Q / F', 'n(M) = n(e⁻) / z', 'm = n(M) × M'], texte: [...intro, 'Quelle masse maximale de métal peut-on déposer ? (masse molaire : ', T('M'), ')'], utiles: ['I', 't', 'M', 'z'],
          raisons: { T0: 'La température n’intervient pas dans ce calcul.' }, cherche: { bonne: 'La masse théorique de métal déposé', faux: ['La quantité d’électricité Q', 'Le rendement', 'La durée de l’électrolyse'] }, manque: null, solution: { txt: 'I Δt M / (z F)', val: p.mth, u: 'g' } };
    }),
  },
  {
    id: 'edp-sapp-rend', schema: () => ({ type: 'edpSchema' }), domaine: DOM, titre: 'Rendement d’une électrodéposition', noms: ['Masse théorique de métal', 'Rendement'],
    gen,
    build: epure((p, q) => {
      const tokens = {
        I: tok(`${vir(p.I.toFixed(1))} A`, 'Intensité du courant', p.I, 'A'), t: tok(`${p.t} min`, 'Durée de l’électrolyse', p.t, 'min'), M: tok(`${vir(p.M)} g/mol`, `Masse molaire du ${p.nom}`, p.M, 'g/mol'), z: tok(`${p.z}`, 'Nombre d’électrons échangés par ion', p.z, ''),
        mo: tok(`${vir(p.mo.toFixed(2))} g`, 'Masse de dépôt pesée', p.mo, 'g'), T0: tok(`${p.T0} °C`, 'Température de la solution', p.T0, '°C'),
      };
      const intro = ['On dépose du ', p.nom, ' avec ', T('I'), ' pendant ', T('t'), ', à ', T('T0'), '. Un ion du métal capte ', T('z'), ' électron(s) (F = 96 500 C/mol ; masse molaire ', T('M'), '). On pèse ensuite ', T('mo'), ' de dépôt. '];
      return q === 0
        ? { tokens, derivees: ['Q = I × Δt', 'n(M) = Q / (z F)', 'm = n(M) × M'], texte: [...intro, 'Quelle est la masse théorique de métal ?'], utiles: ['I', 't', 'M', 'z'],
          raisons: { T0: 'La température n’intervient pas dans le calcul.', mo: 'La masse pesée est la masse réellement obtenue, pas la masse théorique.' }, cherche: { bonne: 'La masse théorique de métal', faux: ['La masse réellement obtenue', 'Le rendement', 'La quantité d’électricité Q'] }, manque: null, solution: { txt: 'I Δt M / (z F)', val: p.mth, u: 'g' } }
        : { tokens, derivees: ['m théorique = I Δt M / (z F)', 'R = m obtenue / m théorique × 100'], texte: [...intro, 'Quel est le rendement du dépôt ?'], utiles: ['I', 't', 'M', 'z', 'mo'],
          raisons: { T0: 'La température n’intervient pas dans le calcul.' }, cherche: { bonne: 'Le rendement de l’électrodéposition', faux: ['La masse théorique de métal', 'La quantité d’électricité Q', 'La masse pesée'] }, manque: null, solution: { txt: 'm obtenue / m théorique × 100', val: p.R, u: '%' } };
    }),
  },
];
