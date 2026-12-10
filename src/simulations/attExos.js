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
      F('elle est divisée par 2, car la distance a doublé', 'Erreur : croire I inversement proportionnelle à d. Sur quelle surface la puissance se répartit-elle ?'),
      F('elle ne change pas, car le milieu n’absorbe pas l’onde', 'Erreur : croire que sans absorption rien ne diminue. La puissance se répartit sur une surface de plus en plus grande.'),
      V('elle est divisée par 4', 'I = frac(P|4π d²) : avec 2d, le dénominateur est multiplié par 4.'),
      F('elle est divisée par 8, car l’onde se propage en trois dimensions', 'Erreur : faire intervenir d³. Les trois dimensions interviennent par l’aire de la sphère, proportionnelle à d².'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la puissance se répartit sur une sphère d’aire proportionnelle à d²', 'Doubler d multiplie l’aire par 2² = 4.'),
      F('une partie de la puissance est absorbée par l’air sur le trajet', 'Erreur : l’énoncé précise que le milieu n’absorbe pas ; la baisse vient de la seule divergence.'),
      F('la puissance émise par l’antenne diminue avec la distance parcourue', 'Erreur : la puissance émise ne change pas ; c’est la puissance par unité de surface qui diminue.'),
    ] } },
  { id: 'att-ana-serie', schema: { type: 'attSchema', type2: 'guide' }, domaine: DOM, titre: 'Deux tronçons identiques',
    enonce: 'Un tronçon de câble atténue la puissance de 6 dB. On ajoute, bout à bout, un second tronçon identique.', q: 'Quelle est l’atténuation de l’ensemble ?', options: [
      V('12 dB', 'A = 10 log(frac(Pe|Ps)) : les rapports de puissance se multiplient, donc les atténuations en dB s’additionnent.'),
      F('6 dB seulement', 'Erreur : croire que la longueur du câble n’intervient pas. Deux tronçons absorbent deux fois plus.'),
      F('36 dB', 'Erreur : multiplier les atténuations. Ce sont les rapports de puissance qui se multiplient ; en décibels, on additionne.'),
      F('3 dB', 'Erreur : croire que la puissance est répartie entre les tronçons. Chaque tronçon absorbe une part de ce qui l’atteint.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le logarithme transforme le produit des rapports de puissance en somme', 'Chaque tronçon divise la puissance par 4 : 4 × 4 = 16, et 10 log 16 ≈ 12 dB = 6 dB + 6 dB.'),
      F('l’atténuation d’un câble ne dépend pas de sa longueur, seulement de sa nature', 'Erreur : pour un câble, l’atténuation est proportionnelle à la longueur.'),
      F('en décibels, on multiplie les atténuations des tronçons mis bout à bout', 'Erreur : on multiplie les rapports de puissance, mais pas les valeurs en dB.'),
    ] } },
  { id: 'att-ana-amplitude', schema: { type: 'attSchema', type2: 'courbes' }, domaine: DOM, titre: 'Une amplitude divisée par deux',
    enonce: 'Un signal sinusoïdal traverse un milieu qui l’atténue : son amplitude à la sortie est la moitié de son amplitude à l’entrée. La puissance transportée est proportionnelle au carré de l’amplitude.', q: 'Quelle est l’atténuation en décibels ?', options: [
      F('environ 3 dB', 'Erreur : confondre amplitude divisée par 2 et puissance divisée par 2. Comment la puissance dépend-elle de l’amplitude ?'),
      V('environ 6 dB', 'A = 20 log(frac(Ue|Us)) = 20 log 2 ≈ 6,0 dB : la puissance, proportionnelle à U², est divisée par 4.'),
      F('environ 12 dB', 'Erreur : doubler le résultat sans raison. Rien dans la démarche ne le justifie.'),
      F('environ 2 dB', 'Erreur : prendre le rapport des amplitudes pour une valeur en dB. L’atténuation est un logarithme.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la puissance est proportionnelle à U², donc divisée par 4 ; A = 10 log 4', 'Amplitude divisée par 2 : puissance divisée par 4, soit environ 6 dB.'),
      F('la puissance est divisée par 2, tout comme l’amplitude, donc A = 10 log 2', 'Erreur : prendre la puissance proportionnelle à l’amplitude, alors qu’elle l’est à son carré.'),
      F('l’atténuation en dB est égale au rapport des amplitudes', 'Erreur : une atténuation en dB est un logarithme, pas un rapport.'),
    ] } },
];

export const ATT_VAL = [
  P({ id: 'att-val-signe', schema: { type: 'attSchema', type2: 'guide' }, domaine: DOM, niveau: 2, titre: 'Une atténuation négative', plausible: false,
    enonce: 'Un élève mesure la puissance en entrée d’un câble, Pe = 8,0 mW, et en sortie, Ps = 2,0 mW. Il calcule A = 10 log(frac(Ps|Pe)) = −6,0 dB et conclut : « l’atténuation du câble est de −6,0 dB ».',
    reperes: [['Puissance divisée par 2', '≈ 3 dB'], ['Un câble absorbe de l’énergie', 'il n’en crée pas']],
    estimation: { q: 'La puissance passe de 8,0 mW à 2,0 mW. Quelle atténuation attend-on ?', aide: 'Par quel facteur la puissance est-elle divisée ? Chaque division par 2 vaut environ 3 dB.', conclusion: 'Le résultat annoncé (−6,0 dB) a le bon ordre de grandeur mais le mauvais signe : il n’est pas plausible.', options: [
      V('environ +6 dB : puissance divisée par 4, atténuation positive', 'Deux divisions par 2 successives font environ 3 dB + 3 dB ; un câble qui absorbe a une atténuation positive.'),
      F('environ −6 dB : puissance divisée par 4, atténuation négative', 'Une atténuation négative correspondrait à une puissance qui augmente, ce qui n’est pas le cas dans un câble passif.'),
      F('environ +2 dB : puissance divisée par 4, soit 4 − 2', 'Aucune règle ne donne 2 dB : 4 est un rapport de puissances, à convertir avec un logarithme.'),
    ] },
    ver: 'Un câble absorbe de l’énergie : Ps < Pe, et l’atténuation est positive. L’élève a inversé le rapport : A = 10 log(frac(Pe|Ps)) = 10 log 4 ≈ +6,0 dB.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû utiliser 20 log, car il s’agit d’un câble', 'Le facteur 20 s’applique aux amplitudes ; ici on connaît des puissances, donc 10 log convient.'),
      V('il a inversé le rapport : A = 10 log(frac(Pe|Ps))', 'Pe est au numérateur : A est positif quand le milieu atténue.'),
      F('il aurait dû convertir les puissances en watts avant de calculer', 'Le rapport Pe sur Ps est sans unité : exprimer les deux puissances en mW ou en W ne change rien.'),
    ] }),
  P({ id: 'att-val-double', schema: { type: 'attSchema', type2: 'libre' }, domaine: DOM, niveau: 2, titre: 'Une atténuation qui augmente de peu', plausible: true,
    enonce: 'Une onde se propage librement, sans absorption. À 10 m de l’émetteur, un récepteur mesure une atténuation de 30 dB ; à 20 m, un élève annonce 36 dB.',
    reperes: [['Atténuation d’un câble absorbant', 'proportionnelle à sa longueur'], ['Puissance divisée par 4', '≈ 6 dB']],
    estimation: { q: 'En doublant la distance, l’atténuation sera-t-elle plutôt doublée ou augmentée de quelques dB ?', aide: 'En propagation libre, la puissance se répartit sur une sphère dont l’aire varie comme d².', conclusion: 'L’augmentation annoncée (6 dB) correspond à l’ordre de grandeur attendu : le résultat est plausible.', options: [
      V('augmentée de quelques dB seulement (environ 6)', 'La puissance reçue est divisée par 4 quand d double : environ 6 dB de plus.'),
      F('doublée, soit environ 60 dB', 'Erreur : appliquer la proportionnalité à la distance d’un câble absorbant à une onde qui diverge.'),
      F('inchangée, car le milieu n’absorbe pas la puissance', 'Même sans absorption, la puissance se répartit sur une surface plus grande.'),
    ] },
    ver: 'En propagation libre, la puissance reçue est divisée par 4 quand la distance double : l’atténuation augmente de 10 log 4 ≈ 6 dB, donc 36 dB à 20 m. Le résultat annoncé est correct.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : puissance divisée par 4, soit 6 dB de plus', '30 + 6 = 36 dB.'),
      F('trop faible : l’atténuation devrait doubler, soit 60 dB', 'Erreur : confondre avec la proportionnalité de l’atténuation d’un câble à sa longueur.'),
      F('trop forte : sans absorption, l’atténuation ne change pas', 'Erreur : oublier la divergence, qui fait diminuer la puissance surfacique.'),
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
    id: 'att-sapp-libre', masquees: [0, 1], schema: () => ({ type: 'attSchema', type2: 'libre' }), domaine: DOM, titre: 'Intensité et puissance reçue en propagation libre', noms: ['Intensité reçue', 'Puissance reçue'],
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
    id: 'att-sapp-db', masquees: [0, 1], schema: () => ({ type: 'attSchema', type2: 'guide' }), domaine: DOM, titre: 'Atténuation en décibels et atténuation linéique', noms: ['Atténuation de la ligne', 'Atténuation linéique'],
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
