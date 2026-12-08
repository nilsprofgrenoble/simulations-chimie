// Exercices ANA, VAL et S'APP de la simulation 318 « Pouvoir rotatoire, loi de Biot et excès énantiomérique » (terminale STL, SPCL, Chimie et développement durable). Préfixe : biot-.
// Capacités visées (jamais affichées) : déterminer l'excès énantiomérique à partir de la valeur de l'activité optique d'un mélange ; exploiter la loi de Biot.
import * as M from './biotModele.js';
const DOM = 'Pouvoir rotatoire et loi de Biot';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const BIOT_ANA = [
  { id: 'biot-ana-longueur', domaine: DOM, titre: 'Doubler la longueur de la cuve',
    enonce: 'Une solution d’un énantiomère pur donne un pouvoir rotatoire α = +4,0° dans une cuve de longueur L. On remplace la cuve par une cuve deux fois plus longue, sans changer la solution.', q: 'Que devient le pouvoir rotatoire mesuré ?', options: [
      F('il reste égal à +4,0° : seule la nature du composé compte', 'La longueur de la cuve intervient dans α = [α] × L × C.'),
      F('il est divisé par deux : α = +2,0°', 'Plus la lumière traverse de solution, plus le plan tourne : α augmente avec L.'),
      V('il double : α = +8,0°', 'α = [α] × L × C est proportionnel à L : L doublée, α doublé.'),
      F('il double et change de signe : α = −8,0°', 'Le signe de α dépend du composé (dextrogyre ou lévogyre), pas de la longueur de la cuve.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('α est proportionnel à la longueur de la cuve traversée', 'La loi de Biot s’écrit α = [α] × L × C : L doublée, α doublé.'),
      F('α dépend seulement de la nature du composé', 'La nature du composé fixe [α], mais α dépend aussi de L et de C.'),
      F('la lumière tourne moins dans une cuve plus longue', 'Plus la lumière traverse de solution, plus le plan de polarisation tourne.'),
    ] } },
  { id: 'biot-ana-dilution', domaine: DOM, titre: 'Diluer une solution',
    enonce: 'Une solution d’un énantiomère pur, de concentration C, donne α = −12° dans une cuve donnée. On la dilue avec de l’eau pour obtenir une solution de concentration frac(C|4), puis on mesure dans la même cuve.', q: 'Quel pouvoir rotatoire mesure-t-on ?', options: [
      F('α = −48° : la dilution augmente la rotation', 'Diluer diminue la quantité de molécules traversées : |α| diminue.'),
      F('α = +3,0° : la dilution change le sens de rotation', 'La dilution ne change pas le sens de rotation du composé : α reste négatif.'),
      F('α = 0° : une solution diluée n’est plus active', 'Une solution diluée reste optiquement active : |α| est seulement plus petit.'),
      V('α = −3,0° : α est proportionnel à C', 'α = [α] × L × C est proportionnel à C : C divisée par 4, frac(α|4).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('α est proportionnel à la concentration C', 'Concentration divisée par 4 : α est divisé par 4.'),
      F('α dépend seulement de la nature du composé, pas de sa concentration', 'α = [α] × L × C : la concentration intervient directement.'),
      F('une solution diluée tourne le plan dans l’autre sens', 'Le sens de rotation est une propriété du composé, pas de sa dilution.'),
    ] } },
  { id: 'biot-ana-racemique', domaine: DOM, titre: 'Un mélange à parts égales',
    enonce: 'Une solution contient 0,10 mol d’un énantiomère (+) dans un solvant inactif. On ajoute 0,10 mol de son énantiomère (−), puis on place la solution dans un polarimètre.', q: 'Quel est le pouvoir rotatoire de ce mélange ?', options: [
      F('le double de celui de l’énantiomère (+) seul', 'Les rotations s’ajoutent algébriquement : celle du (−) est de signe opposé et ne s’ajoute pas en valeur absolue.'),
      V('nul : les deux rotations opposées se compensent', 'Quantités égales, rotations opposées : α = 0, c’est un mélange racémique.'),
      F('celui de l’énantiomère (+) seul, car le (−) ne tourne pas le plan', 'L’énantiomère (−) est actif lui aussi, avec une rotation opposée à celle du (+).'),
      F('la moitié de celui de l’énantiomère (+) seul', 'La rotation ne vaut pas la moitié : la contribution du (−) annule exactement celle du (+).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les deux énantiomères tournent le plan en sens opposés, à parts égales', 'Les contributions s’annulent : α = 0.'),
      F('les rotations de deux énantiomères s’ajoutent toujours en valeur absolue', 'Les rotations sont de signes opposés : elles se retranchent.'),
      F('l’énantiomère (−) n’est pas actif sur la lumière polarisée', 'Les deux énantiomères sont actifs, avec des rotations opposées.'),
    ] } },
];

export const BIOT_VAL = [
  P({ id: 'biot-val-cm', domaine: DOM, niveau: 2, titre: 'Un pouvoir rotatoire calculé avec la bonne unité', plausible: true,
    enonce: 'Une solution d’un énantiomère pur, de concentration C = 0,10 g/mL, est placée dans une cuve de 10 cm ; son pouvoir rotatoire spécifique est [α] = +40 °·dm⁻¹·g⁻¹·mL. Un élève écrit : « la cuve mesure 10 cm = 1,0 dm, donc α = 40 × 1,0 × 0,10 = +4,0° ».',
    reperes: [['Conversion', '1 dm = 10 cm']],
    estimation: { q: 'Quelle valeur de L (en dm) doit-on utiliser pour une cuve de 10 cm ?', aide: 'Convertissez la longueur dans l’unité de [α].', conclusion: 'L = 1,0 dm : l’élève a bien converti la longueur, son calcul est plausible.', options: [
      V('1,0 dm', '10 cm = 1,0 dm : on divise par 10.'),
      F('10 dm', 'Ce serait la valeur en cm laissée telle quelle.'),
      F('0,10 dm', 'Ce serait une conversion dans le mauvais sens.'),
    ] },
    ver: 'La cuve mesure 10 cm = 1,0 dm : α = 40 × 1,0 × 0,10 = +4,0°. Le calcul de l’élève est correct.',
    q2: 'Quel jugement est correct ?',
    options: [
      V('Cohérent : L est en dm et α = +4,0°', 'La loi de Biot demande L en dm : le calcul est juste.'),
      F('Pas cohérent : L doit rester en cm dans la loi de Biot', 'Les unités de [α] imposent une longueur en dm.'),
      F('Pas cohérent : α devrait être négatif, car la solution est diluée', 'Le signe de α est celui de [α], quel que soit C.'),
    ] }),
  P({ id: 'biot-val-ee', domaine: DOM, niveau: 2, titre: 'Un excès énantiomérique annoncé', plausible: false,
    enonce: 'Une synthèse fournit un mélange contenant 70 % de l’énantiomère (+) et 30 % de l’énantiomère (−). Le chimiste annonce : « l’excès énantiomérique de mon produit est de 70 % ».',
    reperes: [['Énantiomère (+)', '70 %'], ['Énantiomère (−)', '30 %']],
    estimation: { q: 'Que vaut l’excès énantiomérique d’un mélange racémique (50 % de chaque énantiomère) ?', aide: 'Un racémique ne fait pas tourner le plan de polarisation.', conclusion: 'Un racémique a un excès de 0 % : pour 70 % / 30 %, l’excès est donc bien plus petit que 70 %, l’annonce n’est pas plausible.', options: [
      V('0 %', 'Les deux énantiomères sont à parts égales : aucun excès.'),
      F('50 %', 'C’est la proportion de chaque énantiomère, pas l’excès.'),
      F('100 %', 'L’excès vaut 100 % seulement pour un énantiomère pur.'),
    ] },
    ver: 'e.e. = frac(∣70 − 30∣|70 + 30) × 100 = 40 %. La valeur de 70 % est la proportion du (+), pas l’excès énantiomérique.',
    q2: 'Quelle est l’erreur du chimiste ?',
    options: [
      F('un excès énantiomérique ne peut jamais s’exprimer en pourcentage', 'L’excès énantiomérique s’exprime bien en pourcentage : 0 % pour un racémique, 100 % pour un énantiomère pur.'),
      V('il a donné la proportion du (+), pas la différence', 'L’excès est frac(∣n₊ − n₋∣|n₊ + n₋) × 100 = 40 % : on soustrait la part de (−).'),
      F('il aurait dû multiplier par le pouvoir rotatoire spécifique', 'Le pouvoir rotatoire n’intervient pas dans la définition de l’excès énantiomérique.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbf = M.nbf;
export const BIOT_SAPP = [
  {
    id: 'biot-sapp-alpha', masquees: [0, 1], schema: () => ({ type: 'polarimetre' }), domaine: DOM, titre: 'Loi de Biot : pouvoir rotatoire et concentration', noms: ['Pouvoir rotatoire α', 'Concentration de la solution'],
    gen: () => { const sub = M.SUBS[tire(M.LISTE)], Lc = tire([10, 20, 25]), C = tire([0.04, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2]); return { A: sub.A, M: sub.M, Lc, C, alpha: Math.round(sub.A * Lc / 10 * C * 100) / 100 }; },
    build: epure((p, q) => {
      const tokens = {
        A: tok(`+${p.A} °·dm⁻¹·g⁻¹·mL`, 'Pouvoir rotatoire spécifique', p.A, ''), L: tok(`${p.Lc} cm`, 'Longueur de la cuve', p.Lc / 10, 'dm'), C: tok(`${nbf(p.C, 2)} g/mL`, 'Concentration massique', p.C, 'g/mL'),
        alpha: tok(`${M.fmtDeg(p.alpha, 2)}°`, 'Pouvoir rotatoire mesuré', p.alpha, '°'), Mm: tok(`${p.M} g/mol`, 'Masse molaire du composé', p.M, 'g/mol'), temp: tok('20 °C', 'Température de la mesure', 20, '°C'),
      };
      const raisons = { Mm: 'La masse molaire ne sert pas ici : la loi de Biot est écrite avec la concentration massique, en g/mL.', temp: 'La température est une condition de la mesure, déjà prise en compte dans la valeur de [α].' };
      return q === 0
        ? { tokens, derivees: ['α = [α] × L × C'], texte: ['Un énantiomère dextrogyre pur, de pouvoir rotatoire spécifique ', T('A'), ' et de masse molaire ', T('Mm'), ', est dissous à la concentration ', T('C'), '. La solution est placée à ', T('temp'), ' dans une cuve de longueur ', T('L'), '. Quel pouvoir rotatoire α mesure-t-on ?'], utiles: ['A', 'L', 'C'],
          raisons, cherche: { bonne: 'Le pouvoir rotatoire α de la solution (en °)', faux: ['La concentration de la solution', 'La longueur de la cuve', 'Le pouvoir rotatoire spécifique du composé'] }, manque: null, solution: { txt: '[α] × L × C', val: p.A * p.Lc / 10 * p.C, u: '°' } }
        : { tokens, derivees: ['C = frac(α|[α] × L)'], texte: ['Un énantiomère dextrogyre pur, de pouvoir rotatoire spécifique ', T('A'), ' et de masse molaire ', T('Mm'), ', est dissous. La solution est placée à ', T('temp'), ' dans une cuve de longueur ', T('L'), ' et le polarimètre indique ', T('alpha'), '. Quelle est la concentration massique de la solution ?'], utiles: ['alpha', 'A', 'L'],
          raisons, cherche: { bonne: 'La concentration massique de la solution (en g/mL)', faux: ['Le pouvoir rotatoire α de la solution', 'La longueur de la cuve', 'La masse molaire du composé'] }, manque: null, solution: { txt: 'frac(α|[α] × L)', val: p.alpha / (p.A * p.Lc / 10), u: 'g/mL' } };
    }),
  },
  {
    id: 'biot-sapp-ee', masquees: [0, 1], domaine: DOM, titre: 'Excès énantiomérique d’un mélange', noms: ['Excès énantiomérique à partir des quantités', 'Excès énantiomérique à partir de α'],
    gen: () => { const [np, nm] = tire([[0.08, 0.02], [0.09, 0.01], [0.07, 0.03], [0.06, 0.04]]), apur = tire([5, 8, 10, 12]), ee = Math.round(Math.abs(np - nm) / (np + nm) * 100); return { np, nm, apur, ee, amel: apur * ee / 100, L: tire([1, 2]), C: tire([0.1, 0.2]), V: tire([50, 100, 250]) }; },
    build: epure((p, q) => {
      const tokens = {
        np: tok(`${nbf(p.np, 2)} mol`, 'Quantité de l’énantiomère (+)', p.np, 'mol'), nm: tok(`${nbf(p.nm, 2)} mol`, 'Quantité de l’énantiomère (−)', p.nm, 'mol'), V: tok(`${p.V} mL`, 'Volume de la solution', p.V, 'mL'),
        apur: tok(`+${nbf(p.apur, 1)}°`, 'Pouvoir rotatoire de l’énantiomère (+) pur', p.apur, '°'), amel: tok(`+${nbf(p.amel, 2)}°`, 'Pouvoir rotatoire du mélange', p.amel, '°'),
        L: tok(`${nbf(p.L, 1)} dm`, 'Longueur de la cuve', p.L, 'dm'), C: tok(`${nbf(p.C, 2)} g/mL`, 'Concentration totale', p.C, 'g/mL'),
      };
      return q === 0
        ? { tokens, derivees: ['e.e. = frac(∣n₊ − n₋∣|n₊ + n₋) × 100'], texte: ['Un mélange contient ', T('np'), ' de l’énantiomère (+) et ', T('nm'), ' de l’énantiomère (−), dissous dans ', T('V'), ' de solution, dans une cuve de ', T('L'), '. Quel est l’excès énantiomérique du mélange ?'], utiles: ['np', 'nm'],
          raisons: { L: 'La longueur de la cuve n’intervient pas dans la composition du mélange.', V: 'Le volume de solution n’intervient pas : l’excès compare seulement les quantités des deux énantiomères.' }, cherche: { bonne: 'L’excès énantiomérique du mélange (en %)', faux: ['Le pouvoir rotatoire du mélange', 'La concentration de l’énantiomère (+)', 'Le volume de solution'] }, manque: null, solution: { txt: 'frac(∣n₊ − n₋∣|n₊ + n₋) × 100', val: p.ee, u: '%' } }
        : { tokens, derivees: ['e.e. = frac(∣α∣|∣α pur∣) × 100'], texte: ['L’énantiomère (+) pur donne ', T('apur'), ' dans une cuve de ', T('L'), ', à la concentration ', T('C'), '. Un mélange des deux énantiomères, placé dans la même cuve à la même concentration totale, donne ', T('amel'), '. Quel est l’excès énantiomérique du mélange ?'], utiles: ['apur', 'amel'],
          raisons: { L: 'La longueur de la cuve est la même pour les deux mesures : elle se simplifie dans le rapport.', C: 'La concentration totale est la même pour les deux mesures : elle se simplifie dans le rapport.' }, cherche: { bonne: 'L’excès énantiomérique du mélange (en %)', faux: ['Le pouvoir rotatoire spécifique du composé', 'La concentration de l’énantiomère (+)', 'La longueur de la cuve'] }, manque: null, solution: { txt: 'frac(∣α∣|∣α pur∣) × 100', val: p.amel / p.apur * 100, u: '%' } };
    }),
  },
];
