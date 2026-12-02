// Exercices ANA, VAL et S'APP de la simulation 337 « Propagation libre ou guidée : atténuation » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : att-.
// Capacités visées (jamais affichées) : distinguer propagation libre et guidée ; expliquer l’atténuation (divergence, absorption) ; calculer une atténuation en dB et une atténuation linéique ; exploiter I = P/(4πd²).
import * as M from './attModele.js';
const DOM = 'Atténuation : propagation libre et guidée';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ATT_ANA = [
  { id: 'att-ana-distance', schema: { type: 'attSchema', type2: 'libre' }, domaine: DOM, titre: 'Deux fois plus loin',
    enonce: 'Un émetteur rayonne une onde sphérique dans un milieu qui n’absorbe pas. Un récepteur est placé à la distance d de l’émetteur ; on le déplace ensuite à la distance 2d, sans changer sa surface.', q: 'Que devient la puissance surfacique I qui atteint le récepteur ?', options: [
      F('elle est divisée par 2, car la distance a doublé', 'La puissance se répartit sur une sphère dont l’aire est proportionnelle à d² : doubler d change l’aire d’un facteur 4, non 2.'),
      F('elle ne change pas, car le milieu n’absorbe pas l’onde', 'Même sans absorption, la puissance se répartit sur une surface plus grande : I diminue.'),
      V('elle est divisée par 4 : la sphère est 4 fois plus grande', 'I = frac(P|4π d²) : avec 2d, le dénominateur est multiplié par 4.'),
      F('elle est divisée par 8, car l’onde se propage en trois dimensions', 'Les trois dimensions interviennent par la surface de la sphère (en d²), pas en d³.'),
    ] },
  { id: 'att-ana-serie', schema: { type: 'attSchema', type2: 'guide' }, domaine: DOM, titre: 'Deux tronçons identiques',
    enonce: 'Une ligne est formée de deux tronçons de câble identiques, mis bout à bout. Chaque tronçon, pris seul, atténue la puissance de 6 dB.', q: 'Quelle est l’atténuation de l’ensemble ?', options: [
      V('12 dB : les atténuations en décibels s’additionnent', 'A = 10 log(frac(Pe|Ps)) : les rapports de puissance se multiplient, donc leurs logarithmes, et les atténuations en dB, s’additionnent.'),
      F('6 dB : l’atténuation ne dépend pas de la longueur du câble', 'L’atténuation d’un câble est proportionnelle à sa longueur : deux tronçons atténuent deux fois plus.'),
      F('36 dB : les atténuations se multiplient', 'Ce sont les rapports de puissance qui se multiplient ; en décibels (logarithme), les atténuations s’additionnent.'),
      F('3 dB : la puissance est répartie sur les deux tronçons', 'Rien n’est réparti : chaque tronçon absorbe une partie de la puissance qui l’atteint.'),
    ] },
  { id: 'att-ana-cause', schema: { type: 'attSchema', type2: 'guide' }, domaine: DOM, titre: 'Pourquoi un long câble atténue',
    enonce: 'Un signal électrique se propage dans un long câble coaxial, dont les conducteurs sont bien isolés des ondes parasites. On mesure la puissance en entrée et en sortie du câble.', q: 'Quelle est la principale cause de l’atténuation dans ce câble ?', options: [
      F('la divergence de l’onde, qui se répartit sur une surface de plus en plus grande', 'Dans un câble, l’onde est guidée : elle ne se répartit pas sur une sphère. La divergence est la cause principale en propagation libre.'),
      F('le changement de fréquence du signal le long du câble', 'La fréquence d’un signal périodique ne change pas en se propageant dans un milieu linéaire.'),
      F('la réflexion totale du signal sur les parois du câble', 'La réflexion totale concerne le guidage dans une fibre optique, pas l’atténuation d’un signal électrique dans un câble.'),
      V('l’absorption par le milieu, plus forte quand le câble est plus long', 'Une partie de l’énergie est dissipée dans le câble : la puissance en sortie est inférieure à celle en entrée, d’autant plus que le câble est long.'),
    ] },
  { id: 'att-ana-amplitude', schema: { type: 'attSchema', type2: 'courbes' }, domaine: DOM, titre: 'Une amplitude divisée par deux',
    enonce: 'Un signal sinusoïdal traverse un milieu qui l’atténue : son amplitude à la sortie est la moitié de son amplitude à l’entrée. La puissance transportée est proportionnelle au carré de l’amplitude.', q: 'Quelle est l’atténuation en décibels ?', options: [
      F('environ 3 dB, car l’amplitude est divisée par 2', '3 dB correspond à une puissance divisée par 2. Ici l’amplitude est divisée par 2, donc la puissance est divisée par 4.'),
      V('environ 6 dB, car la puissance est divisée par 4', 'A = 20 log(frac(Ue|Us)) = 20 log 2 ≈ 6,0 dB : la puissance, proportionnelle à U², est divisée par 4.'),
      F('environ 12 dB, car il faut multiplier par 2 le résultat', 'Rien ne justifie de doubler : 20 log 2 ≈ 6,0 dB suffit.'),
      F('environ 2 dB, car le rapport des amplitudes vaut 2', 'Le rapport vaut 2 mais l’atténuation en dB est un logarithme multiplié par 20, non égale au rapport.'),
    ] },
];

export const ATT_VAL = [
  P({ id: 'att-val-signe', schema: { type: 'attSchema', type2: 'guide' }, domaine: DOM, niveau: 2, titre: 'Une atténuation négative', plausible: false,
    enonce: 'Un élève mesure la puissance en entrée d’un câble, Pe = 8,0 mW, et en sortie, Ps = 2,0 mW. Il calcule A = 10 log(Ps / Pe) = −6,0 dB et conclut : « l’atténuation du câble est de −6,0 dB ».',
    reperes: [['Puissance à l’entrée', '8,0 mW'], ['Puissance à la sortie', '2,0 mW'], ['Calcul de l’élève', '10 log(Ps / Pe)'], ['Résultat annoncé', '−6,0 dB']],
    ver: 'Un câble absorbe de l’énergie : Ps < Pe, et l’atténuation est positive. L’élève a inversé le rapport : A = 10 log(frac(Pe|Ps)) = 10 log 4 ≈ +6,0 dB.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû utiliser 20 log, car il s’agit d’un câble', 'Le facteur 20 s’applique aux amplitudes ; ici on connaît des puissances, donc 10 log convient.'),
      V('il a inversé le rapport : A = 10 log(Pe / Ps)', 'Pe est au numérateur : A = 10 log(frac(Pe|Ps)) est positif quand le milieu atténue.'),
      F('il aurait dû convertir les puissances en watts avant de calculer', 'Le rapport Pe / Ps est sans unité : exprimer les deux puissances en mW ou en W ne change rien.'),
    ] }),
  P({ id: 'att-val-double', schema: { type: 'attSchema', type2: 'libre' }, domaine: DOM, niveau: 2, titre: 'Une atténuation qui double', plausible: false,
    enonce: 'Une onde se propage librement, sans absorption. À 10 m de l’émetteur, un récepteur mesure une atténuation de 30 dB ; à 20 m, un élève annonce 60 dB « car deux fois plus loin, c’est deux fois plus d’atténuation ».',
    reperes: [['Propagation', 'libre, sans absorption'], ['Distance 1', '10 m : 30 dB'], ['Distance 2', '20 m'], ['Résultat annoncé', '60 dB']],
    ver: 'En propagation libre, la puissance reçue est divisée par 4 quand la distance double : l’atténuation augmente de 10 log 4 ≈ 6 dB, donc A ≈ 36 dB à 20 m. La proportionnalité à la distance est celle d’un câble absorbant, pas d’une onde qui diverge.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié que l’air absorbe l’onde, ce qui ajoute de l’atténuation', 'L’énoncé précise qu’il n’y a pas d’absorption : l’atténuation vient seulement de la divergence.'),
      F('il a utilisé 20 log au lieu de 10 log pour des puissances', 'Le choix entre 10 log et 20 log ne change pas le fait que l’atténuation augmente de 6 dB, non de 30, quand la distance double.'),
      V('il a appliqué la proportionnalité d’un câble à une onde qui diverge', 'En propagation libre, A augmente de 6 dB chaque fois que la distance double ; la proportionnalité A = α L est celle de la propagation guidée.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbr = (x, d) => M.fr(x, d);
export const ATT_SAPP = [
  {
    id: 'att-sapp-libre', schema: () => ({ type: 'attSchema', type2: 'libre' }), domaine: DOM, titre: 'Intensité et puissance reçue en propagation libre', noms: ['Intensité reçue', 'Puissance reçue'],
    gen: () => { const P = tire([1.5, 2, 3, 5]), d = tire([20, 30, 50, 80]), S = tire([2, 4, 6, 8]), I = M.intensite(P, d) * 1e6; return { P, d, S, I, Pr: M.puissanceRecue(P, d, S * 1e-4) * 1e9, f: tire([100, 900, 2400]), h: tire([2, 5, 12]) }; },
    build: epure((p, q) => {
      const tokens = {
        P: tok(`${nbr(p.P, 1)} W`, 'Puissance de l’émetteur', p.P, 'W'), d: tok(`${p.d} m`, 'Distance émetteur – récepteur', p.d, 'm'), S: tok(`${p.S} cm²`, 'Surface du récepteur', p.S, 'cm²'),
        f: tok(`${p.f} MHz`, 'Fréquence de l’onde', p.f, 'MHz'), h: tok(`${p.h} m`, 'Hauteur de l’antenne', p.h, 'm'),
      };
      return q === 0
        ? { tokens, derivees: ['I = frac(P|4π d²)'], texte: ['Un émetteur de puissance ', T('P'), ' rayonne, à la fréquence ', T('f'), ', une onde sphérique dans un milieu qui n’absorbe pas. Son antenne est à ', T('h'), ' du sol. Un récepteur de surface ', T('S'), ' est placé à ', T('d'), ' de l’émetteur. Quelle est la puissance surfacique de l’onde au niveau du récepteur ?'], utiles: ['P', 'd'],
          raisons: { f: 'La fréquence n’intervient pas dans la répartition de la puissance sur la sphère.', h: 'La hauteur de l’antenne n’intervient pas dans ce modèle d’onde sphérique.', S: 'La surface du récepteur sert à calculer la puissance reçue, pas la puissance surfacique.' }, cherche: { bonne: 'La puissance surfacique de l’onde au niveau du récepteur', faux: ['La puissance reçue par le récepteur', 'L’atténuation en décibels', 'La distance maximale de réception'] }, manque: null, solution: { txt: 'frac(P|4π d²)', val: p.I, u: 'µW/m²' } }
        : { tokens, derivees: ['I = frac(P|4π d²)', 'P reçue = I × S'], texte: ['Un émetteur de puissance ', T('P'), ' rayonne, à la fréquence ', T('f'), ', une onde sphérique dans un milieu qui n’absorbe pas. Son antenne est à ', T('h'), ' du sol. Un récepteur de surface ', T('S'), ' est placé à ', T('d'), ' de l’émetteur. Quelle puissance reçoit-il ?'], utiles: ['P', 'd', 'S'],
          raisons: { f: 'La fréquence n’intervient pas dans la répartition de la puissance sur la sphère.', h: 'La hauteur de l’antenne n’intervient pas dans ce modèle d’onde sphérique.' }, cherche: { bonne: 'La puissance reçue par le récepteur', faux: ['La puissance surfacique de l’onde', 'La puissance de l’émetteur', 'La distance maximale de réception'] }, manque: null, solution: { txt: 'frac(P|4π d²) × S', val: p.Pr, u: 'nW' } };
    }),
  },
  {
    id: 'att-sapp-db', schema: () => ({ type: 'attSchema', type2: 'guide' }), domaine: DOM, titre: 'Atténuation en décibels et atténuation linéique', noms: ['Atténuation de la ligne', 'Atténuation linéique'],
    gen: () => { const Ps = tire([0.25, 0.5, 1, 2]), r = tire([2, 4, 5, 8, 10, 20, 25, 40, 50]), L = tire([0.5, 0.8, 1.2, 2, 2.5]), A = M.dbPar(r); return { Pe: Ps * r, Ps, L, A, al: A / L, Z: tire([50, 75]), f: tire([1, 10, 100]) }; },
    build: epure((p, q) => {
      const tokens = {
        Pe: tok(`${nbr(p.Pe, p.Pe < 1 ? 2 : p.Pe < 10 ? 1 : 0)} mW`, 'Puissance à l’entrée de la ligne', p.Pe, 'mW'), Ps: tok(`${nbr(p.Ps, p.Ps < 1 ? 2 : 1)} mW`, 'Puissance à la sortie de la ligne', p.Ps, 'mW'), L: tok(`${nbr(p.L, 1)} km`, 'Longueur de la ligne', p.L, 'km'),
        Z: tok(`${p.Z} Ω`, 'Impédance caractéristique du câble', p.Z, 'Ω'), f: tok(`${p.f} MHz`, 'Fréquence du signal', p.f, 'MHz'),
      };
      return q === 0
        ? { tokens, derivees: ['A = 10 log(frac(Pe|Ps))'], texte: ['Un signal de fréquence ', T('f'), ' entre dans une ligne coaxiale d’impédance ', T('Z'), ' avec la puissance ', T('Pe'), '. À la sortie, la puissance est ', T('Ps'), '. La ligne mesure ', T('L'), '. Quelle est l’atténuation de la ligne ?'], utiles: ['Pe', 'Ps'],
          raisons: { f: 'La fréquence n’intervient pas dans la définition de l’atténuation.', Z: 'L’impédance n’intervient pas dans le calcul de A à partir des puissances.', L: 'La longueur sert à l’atténuation linéique, pas à l’atténuation totale.' }, cherche: { bonne: 'L’atténuation de la ligne', faux: ['L’atténuation linéique de la ligne', 'La puissance perdue dans la ligne, en mW', 'Le rapport des amplitudes'] }, manque: null, solution: { txt: '10 log(frac(Pe|Ps))', val: p.A, u: 'dB' } }
        : { tokens, derivees: ['A = 10 log(frac(Pe|Ps))', 'α = frac(A|L)'], texte: ['Un signal de fréquence ', T('f'), ' entre dans une ligne coaxiale d’impédance ', T('Z'), ' avec la puissance ', T('Pe'), '. À la sortie, la puissance est ', T('Ps'), '. La ligne mesure ', T('L'), '. Quelle est l’atténuation linéique de la ligne ?'], utiles: ['Pe', 'Ps', 'L'],
          raisons: { f: 'La fréquence n’intervient pas dans le calcul de l’atténuation linéique à partir des mesures.', Z: 'L’impédance n’intervient pas dans le calcul à partir des puissances.' }, cherche: { bonne: 'L’atténuation linéique de la ligne', faux: ['L’atténuation totale de la ligne', 'La longueur maximale de la ligne', 'La puissance perdue dans la ligne, en mW'] }, manque: null, solution: { txt: 'frac(10 log(Pe/Ps)|L)', val: p.al, u: 'dB/km' } };
    }),
  },
];
