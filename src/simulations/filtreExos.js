// Exercices ANA, VAL et S'APP de la simulation 316 « Filtres passifs : passe-bas, passe-haut et fréquence de coupure » (terminale STL, SPCL, Systèmes et procédés). Préfixe : filt-.
// Capacités visées (jamais affichées) : exploiter des résultats expérimentaux pour caractériser un filtre (facteur d'amplification, nature, bande passante).
import * as M from './filtreModele.js';
const DOM = 'Filtrage et amplification de tension';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const FILT_ANA = [
  { id: 'filt-ana-nature', domaine: DOM, titre: 'Une fréquence encore plus haute',
    enonce: 'Un filtre RC est alimenté par une tension sinusoïdale d’amplitude constante. À 100 Hz, la tension de sortie a presque la même amplitude que celle d’entrée ; quand la fréquence augmente jusqu’à 50 kHz, cette amplitude devient très petite.', q: 'Si on augmente encore la fréquence jusqu’à 500 kHz, l’amplitude de la tension de sortie…', options: [
      V('reste très petite : les hautes fréquences sont atténuées', 'Le filtre atténue de plus en plus les hautes fréquences : c’est un passe-bas, la sortie reste très faible.'),
      F('redevient presque égale à celle de l’entrée, comme pour un passe-bande', 'Ce serait le cas d’un passe-bande ou d’un coupe-bande : l’amplitude de sortie reviendrait vers celle de l’entrée au-delà d’une certaine fréquence. Rien ne l’indique ici.'),
      F('augmente : au-delà de 50 kHz, on est dans la bande passante', 'Ce serait le comportement d’un passe-haut. Ici, l’amplitude diminue déjà quand la fréquence augmente.'),
      F('dépasse l’amplitude d’entrée', 'Un filtre RC passif n’amplifie pas : l’amplitude de sortie ne dépasse jamais celle d’entrée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’amplitude diminue quand la fréquence augmente : le filtre atténue les hautes fréquences, la tendance se poursuit', 'Un passe-bas transmet les basses fréquences et atténue de plus en plus les hautes.'),
      F('un filtre atténue toujours un peu plus à haute fréquence, quelle que soit sa nature', 'Erreur : généraliser. Un passe-haut fait l’inverse, et un passe-bande atténue des deux côtés de sa bande.'),
      F('à 100 Hz le signal passe presque intact : le filtre ne fait donc rien à 500 kHz non plus', 'Erreur : ne regarder qu’une seule fréquence. Le comportement d’un filtre dépend de la fréquence.'),
    ] } },
  { id: 'filt-ana-compare', domaine: DOM, titre: 'Comparer deux fréquences',
    enonce: 'Un filtre passe-bas RC passif a une fréquence de coupure fc = 1 kHz. On lui envoie successivement deux tensions sinusoïdales de même amplitude : l’une à 200 Hz, l’autre à 10 kHz.', q: 'Quand on passe de 200 Hz à 10 kHz, l’amplitude de la tension de sortie…', options: [
      V('diminue : 10 kHz est atténuée, 200 Hz est transmise', 'À 10 kHz on est bien au-dessus de fc : le passe-bas atténue fortement. À 200 Hz, on est dans la bande passante.'),
      F('augmente : un passe-bas renforce les fréquences élevées', 'C’est l’inverse : un passe-bas atténue les hautes fréquences, il ne les renforce pas.'),
      F('reste la même aux deux fréquences, puisque l’amplitude d’entrée est la même', 'A dépend de la fréquence : c’est justement ce que le filtre modifie.'),
      F('dépasse celle de l’entrée à 200 Hz', 'Un filtre passif n’amplifie pas : A ≤ 1.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('10 kHz est bien au-dessus de fc, donc atténuée ; 200 Hz est dans la bande passante, donc transmise presque intacte', 'Un passe-bas atténue au-delà de fc et transmet en dessous.'),
      F('un passe-bas atténue les basses fréquences : 200 Hz est plus atténuée que 10 kHz', 'Erreur : confondre passe-bas et passe-haut. Un passe-bas transmet les basses fréquences.'),
      F('avec la même amplitude à l’entrée, la sortie a la même amplitude quelle que soit la fréquence', 'Erreur : oublier que le facteur d’amplification A dépend de la fréquence : c’est tout l’intérêt d’un filtre.'),
    ] } },
  { id: 'filt-ana-capa', domaine: DOM, titre: 'Doubler la capacité',
    enonce: 'Un filtre RC passe-bas a une fréquence de coupure fc. On remplace son condensateur par un condensateur de capacité deux fois plus grande, sans changer la résistance.', q: 'Comment la fréquence de coupure évolue-t-elle ?', options: [
      V('elle diminue', 'Le produit R × C augmente : la fréquence de coupure diminue.'),
      F('elle augmente', 'Plus R × C est grand, plus fc est petite : doubler C la diminue.'),
      F('elle ne change pas', 'fc dépend de R et de C : changer C la modifie.'),
      F('elle devient nulle', 'fc devient plus petite, mais elle ne s’annule pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('fc dépend du produit R × C : si C double, R × C double et fc est divisée par 2', 'fc = frac(1|2π × R × C) : elle varie en sens inverse de R × C.'),
      F('un condensateur plus grand laisse passer davantage de signal, donc fc augmente', 'Erreur : relier « plus grand » à « fc plus grande » sans regarder la relation. C est au dénominateur de fc.'),
      F('fc ne dépend que de la résistance R', 'Erreur : oublier le condensateur. fc dépend à la fois de R et de C.'),
    ] } },
  { id: 'filt-ana-bande', domaine: DOM, titre: 'Dans la bande passante ?',
    enonce: 'Un filtre passe-haut a une fréquence de coupure fc = 500 Hz. Un signal sinusoïdal à 2 kHz est transmis presque intact. On diminue sa fréquence jusqu’à 200 Hz, sans changer son amplitude.', q: 'Quand on passe de 2 kHz à 200 Hz, le signal sort-il de la bande passante ?', options: [
      V('oui : 200 Hz est inférieure à fc, le signal est atténué', 'La bande passante d’un passe-haut est l’ensemble des fréquences supérieures à fc : A y est au moins égal à 0,7 × Amax.'),
      F('non : plus la fréquence est basse, mieux le signal est transmis', 'C’est le comportement d’un passe-bas. Ici c’est un passe-haut : il atténue les basses fréquences.'),
      F('non : un filtre transmet toujours les fréquences proches de fc', 'La bande passante est un ensemble de fréquences d’un seul côté de fc pour un passe-haut, pas un voisinage de fc.'),
      F('on ne peut pas répondre sans connaître l’amplitude à l’entrée', 'La bande passante ne dépend pas de l’amplitude d’entrée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un passe-haut transmet les fréquences supérieures à fc : 200 Hz est inférieure à 500 Hz, donc atténuée', 'Pour un passe-haut, la bande passante est au-dessus de la fréquence de coupure.'),
      F('une bande passante est une plage de fréquences autour de fc : 200 Hz en fait partie', 'Erreur : confondre passe-haut et passe-bande. Un passe-haut transmet au-dessus de fc, pas autour de fc.'),
      F('plus la fréquence est basse, mieux le signal passe, quel que soit le filtre', 'Erreur : généraliser le comportement d’un passe-bas. Un passe-haut fait l’inverse.'),
    ] } },
];

export const FILT_VAL = [
  P({ id: 'filt-val-amp', domaine: DOM, niveau: 2, titre: 'Un filtre passif qui amplifie ?', plausible: false,
    enonce: 'On mesure l’entrée et la sortie d’un filtre RC passif (résistance et condensateur seuls) : Ue,max = 4,0 V et Us,max = 5,0 V. Un élève conclut : « A = frac(5,0|4,0) = 1,25 : ce filtre amplifie le signal. »',
    reperes: [['Composants', 'R et C seulement, aucune source d’énergie']],
    estimation: { q: 'Quel facteur d’amplification attend-on pour un filtre RC passif ?', aide: 'Un filtre passif ne contient que des composants passifs : peut-il ajouter de l’énergie au signal ?', conclusion: 'Le facteur d’amplification annoncé (1,25) dépasse la valeur maximale attendue (1) : il n’est pas plausible.', options: [
      V('au plus égal à 1 : la sortie ne dépasse pas l’entrée', 'Sans source d’énergie, un filtre ne peut que transmettre ou atténuer le signal, jamais l’amplifier.'),
      F('toujours supérieur à 1, puisqu’un filtre renforce le signal utile', 'Erreur : confondre filtrer et amplifier. Un filtre sélectionne des fréquences, il n’ajoute pas d’énergie.'),
      F('exactement égal à 1 à toutes les fréquences', 'Erreur : un filtre se caractérise justement par un facteur d’amplification qui dépend de la fréquence.'),
    ] },
    ver: 'Un filtre passif (sans source d’énergie) ne peut pas amplifier : A ≤ 1, donc Us,max ≤ Ue,max. La mesure est fausse (voies inversées, calibres différents ou lecture erronée).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a conclu sans vérifier la mesure : un filtre passif ne peut pas avoir A > 1', 'Sans source d’énergie, la sortie ne peut pas avoir une amplitude supérieure à l’entrée : la mesure est à revérifier (voies inversées, calibres différents, lecture erronée).'),
      F('il a mal calculé le quotient : il aurait dû écrire A = frac(Ue,max|Us,max)', 'La définition de A est correcte : c’est la valeur mesurée qui n’est pas plausible.'),
      F('il n’a pas tenu compte du fait que ce filtre est un passe-haut', 'La nature du filtre ne dit rien sur l’amplification : un passe-haut passif ne peut pas non plus amplifier.'),
    ] }),
  P({ id: 'filt-val-fc', domaine: DOM, niveau: 2, titre: 'Lire la fréquence de coupure', plausible: false,
    enonce: 'La courbe A(f) d’un filtre passe-bas a un maximum Amax = 1. Un élève lit la fréquence de coupure là où A = 0,5 et trouve fc = 3,2 kHz.',
    reperes: [['Fréquence de coupure', 'fréquence qui sépare la bande passante de la zone où le signal est atténué']],
    estimation: { q: 'À la fréquence de coupure, quelle fraction de la valeur maximale Amax attend-on pour A ?', aide: 'Entre « presque tout passe » et « presque rien ne passe » : où se situe la coupure ?', conclusion: 'Pour un filtre dont Amax = 1, on attend A ≈ 0,7 à fc ; la lecture à A = 0,5 donne une autre fréquence : l’affirmation n’est pas plausible.', options: [
      V('environ 70 % de Amax', 'À la fréquence de coupure, l’amplitude de sortie vaut environ 0,7 fois sa valeur maximale.'),
      F('la moitié de Amax', 'Erreur : confondre la coupure avec une amplitude réduite de moitié. La moitié de Amax est atteinte plus loin dans la zone atténuée.'),
      F('presque toute la valeur maximale Amax (95 %)', 'Erreur : A est proche de Amax au cœur de la bande passante, pas à la fréquence de coupure qui en marque le bord.'),
    ] },
    ver: 'La fréquence de coupure correspond à A = frac(Amax|sqrt(2)) ≈ 0,7 × Amax, soit 0,7 ici. Lire la courbe à A = 0,5 donne une fréquence plus grande que fc pour un passe-bas.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a lu la courbe à A = 0,5 au lieu de A = 0,7', 'À la fréquence de coupure, A = frac(Amax|sqrt(2)) ≈ 0,7 × Amax.'),
      F('il a confondu le passe-bas avec un passe-haut en lisant la courbe', 'La nature du filtre n’intervient pas dans la définition de fc.'),
      F('il aurait dû lire la courbe là où A atteint sa valeur maximale Amax', 'A = Amax est la valeur maximale, atteinte loin de la coupure, pas à fc.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const g2 = v => M.nbf(v, 2);
const sig2 = v => Number(v.toPrecision(2));
const hz = v => (v >= 1000 ? `${M.nbf(v / 1000, v >= 10000 ? 0 : 1)} kHz` : `${Math.round(v)} Hz`);
// epure : ne garde que les données présentes dans le texte (jetons et raisons)
const epure2 = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
export const FILT_SAPP = [
  {
    id: 'filt-sapp-gain', domaine: DOM, titre: 'Facteur d’amplification et amplitude de sortie', noms: ['Facteur d’amplification du filtre', 'Amplitude de la sortie pour une autre tension d’entrée'],
    gen: () => ({ ue: tire([2, 3, 4, 5]), A: tire([0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), ue2: tire([1, 1.5, 2.5, 6]), f: tire([200, 500, 2000, 5000]) }),
    build: epure2((p, q) => {
      const us = Math.round(p.ue * p.A * 100) / 100, A = us / p.ue, us2 = A * p.ue2;
      const fc = sig2(p.f / Math.sqrt(1 / (A * A) - 1));      // passe-bas du premier ordre : A = 1/racine(1 + (f/fc)²), donc fc cohérente avec A et f
      const tokens = {
        ue: tok(`${M.nbf(p.ue, 1)} V`, 'Amplitude de la tension d’entrée', p.ue, 'V'), us: tok(`${g2(us)} V`, 'Amplitude de la tension de sortie', us, 'V'),
        f: tok(`${p.f} Hz`, 'Fréquence du signal', p.f, 'Hz'), ue2: tok(`${M.nbf(p.ue2, 1)} V`, 'Nouvelle amplitude d’entrée', p.ue2, 'V'),
        fc: tok(hz(fc), 'Fréquence de coupure du filtre', fc, 'Hz'),
      };
      const rfc = 'La fréquence de coupure situe le filtre, mais le facteur d’amplification à la fréquence du signal se déduit des deux amplitudes mesurées.';
      const debut = ['Un filtre RC passe-bas passif, de fréquence de coupure ', T('fc'), ', est alimenté à ', T('f'), '. Il reçoit une tension d’amplitude Ue,max = ', T('ue'), ' et délivre une tension d’amplitude Us,max = ', T('us'), '. '];
      if (q === 0) return { tokens, derivees: ['A = frac(Us,max|Ue,max)'], texte: [...debut, 'Quel est le facteur d’amplification A du filtre à cette fréquence ?'], utiles: ['ue', 'us'],
        raisons: { f: 'La fréquence ne sert pas au calcul de A : elle précise seulement dans quelles conditions A a été mesuré.', fc: rfc },
        cherche: { bonne: 'Le facteur d’amplification A (sans unité)', faux: ['L’amplitude de la sortie pour une autre entrée', 'La fréquence de coupure du filtre', 'L’atténuation en volts'] },
        manque: null, solution: { txt: 'A = frac(Us,max|Ue,max)', val: A, u: '' } };
      return { tokens, derivees: ['A = frac(Us,max|Ue,max)', 'Us,max′ = A × Ue,max′'], texte: [...debut, 'À la même fréquence, on applique une tension d’amplitude Ue,max′ = ', T('ue2'), '. Quelle est l’amplitude de la tension de sortie ?'], utiles: ['ue', 'us', 'ue2'],
        raisons: { f: 'La fréquence est la même : A reste identique, elle ne sert pas au calcul.', fc: rfc },
        cherche: { bonne: 'L’amplitude de la sortie pour la nouvelle entrée (en V)', faux: ['Le facteur d’amplification A', 'La fréquence de coupure', 'La différence Ue,max − Us,max'] },
        manque: null, solution: { txt: 'Us,max′ = frac(Us,max|Ue,max) × Ue,max′', val: us2, u: 'V' } };
    }),
  },
  {
    id: 'filt-sapp-coupure', domaine: DOM, titre: 'Valeur de A à la fréquence de coupure', noms: ['Valeur de A à la fréquence de coupure', 'Amplitude de la sortie à la fréquence de coupure'],
    gen: () => { let Amax, ue; do { Amax = tire([1, 2, 4, 5, 10]); ue = tire([0.5, 1, 2, 3]); } while (Amax * ue > 8); return { Amax, ue, fc: tire([300, 800, 1500, 3000]) }; },
    build: epure2((p, q) => {
      const Ac = p.Amax * Math.SQRT1_2, usc = Ac * p.ue;
      const tokens = { Am: tok(`${p.Amax}`, 'Valeur maximale du facteur d’amplification', p.Amax, ''), ue: tok(`${M.nbf(p.ue, 1)} V`, 'Amplitude de la tension d’entrée', p.ue, 'V'), fc: tok(hz(p.fc), 'Fréquence de coupure', p.fc, 'Hz'), alim: tok('±12 V', 'Tension d’alimentation du filtre actif', 12, 'V') };
      const rfc = 'La valeur de la fréquence de coupure ne change pas la valeur de A à cette fréquence : A(fc) se déduit de Amax.';
      const debut = ['Un filtre actif alimenté en ', T('alim'), ' a un facteur d’amplification maximal Amax = ', T('Am'), ' et une fréquence de coupure fc = ', T('fc'), '. On lui applique une tension sinusoïdale d’amplitude Ue,max = ', T('ue'), '. '];
      if (q === 0) return { tokens, derivees: ['A(fc) = frac(Amax|sqrt(2))'], texte: [...debut, 'Quelle est la valeur de A à la fréquence de coupure ?'], utiles: ['Am'],
        raisons: { ue: 'L’amplitude d’entrée ne sert pas pour cette question.', fc: rfc, alim: 'L’alimentation limite la sortie mais ne fixe pas la valeur de A à la coupure.' },
        cherche: { bonne: 'La valeur de A à la fréquence de coupure', faux: ['La fréquence de coupure fc', 'L’amplitude de la sortie à fc', 'La largeur de la bande passante'] },
        manque: null, solution: { txt: 'A(fc) = frac(Amax|sqrt(2))', val: Ac, u: '' } };
      return { tokens, derivees: ['A(fc) = frac(Amax|sqrt(2))', 'Us,max = A(fc) × Ue,max'], texte: [...debut, 'Quelle est l’amplitude de la tension de sortie à la fréquence de coupure ?'], utiles: ['Am', 'ue'],
        raisons: { fc: rfc, alim: 'L’alimentation limite la sortie (ici, la sortie reste bien en dessous) mais n’intervient pas dans le calcul.' },
        cherche: { bonne: 'L’amplitude de la sortie à fc (en V)', faux: ['La valeur de A à fc', 'La fréquence de coupure fc', 'L’amplitude de la sortie à très basse fréquence'] },
        manque: null, solution: { txt: 'Us,max = frac(Amax|sqrt(2)) × Ue,max', val: usc, u: 'V' } };
    }),
  },
];
