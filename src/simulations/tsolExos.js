// Exercices ANA, VAL et S'APP de la simulation 312 « Chaud, froid : solubilité, température et recristallisation » (terminale STL, SPCL, Chimie et développement durable). Préfixe : tsol-.
// Capacités visées (jamais affichées) : lire et exploiter une courbe de solubilité ; prévoir la saturation et la masse de solide qui cristallise ; déterminer une masse d'eau minimale et un rendement de recristallisation.
// Valeurs de solubilité : modèle tsolModele.js (tables usuelles, g pour 100 g d'eau). Solides : NH4Cl et Li2CO3.
import * as M from './tsolModele.js';
const DOM = 'Solubilité, température et recristallisation';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const A = M.SOLIDES.nh4cl;

export const TSOL_ANA = [
  { id: 'tsol-ana-refroidir', domaine: DOM, titre: 'Refroidir une solution saturée',
    enonce: 'La solubilité du chlorure d’ammonium NH₄Cl dans l’eau augmente avec la température. On prépare une solution saturée de NH₄Cl à 80 °C, puis on la laisse refroidir jusqu’à 20 °C.', q: 'Que se passe-t-il pendant le refroidissement ?', options: [
      F('rien : la solution reste saturée et limpide', 'Une solution saturée à 80 °C contient plus de solide dissous que ce que l’eau peut garder à 20 °C : le surplus se dépose.'),
      F('la solution devient non saturée, tout reste dissous', 'En refroidissant, l’eau dissout moins de solide : on passe au-dessus de la courbe de solubilité, pas en dessous.'),
      V('des cristaux de NH₄Cl se déposent au fond du bécher', 'À 20 °C, l’eau dissout moins de NH₄Cl qu’à 80 °C : l’excès ne reste pas dissous et cristallise.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la solubilité diminue quand la température baisse : l’eau garde moins de solide dissous', 'À 20 °C, l’eau ne peut plus retenir toute la masse dissoute à 80 °C : le surplus cristallise.'),
      F('la solubilité augmente quand la température baisse, donc le solide se dissout davantage', 'Pour NH₄Cl, la solubilité augmente avec la température : refroidir la diminue.'),
      F('la solubilité d’un solide ne dépend pas de la température', 'La solubilité dépend de la température : c’est ce que montre sa courbe.'),
    ] } },
  { id: 'tsol-ana-chauffer', domaine: DOM, titre: 'Chauffer une solution de carbonate de lithium',
    enonce: 'Le carbonate de lithium Li₂CO₃ est l’un des rares solides dont la solubilité dans l’eau diminue quand la température augmente. Une solution saturée de Li₂CO₃ est préparée à 20 °C, puis chauffée jusqu’à 80 °C.', q: 'Qu’observe-t-on pendant le chauffage ?', options: [
      F('la solution devient non saturée : tout reste dissous', 'Ce serait vrai pour un solide dont la solubilité augmente avec T, pas pour Li₂CO₃.'),
      V('un dépôt de cristaux de Li₂CO₃ au fond du récipient', 'À 80 °C, l’eau dissout moins de Li₂CO₃ qu’à 20 °C : l’excès précipite.'),
      F('aucun changement : la solubilité ne dépend pas de T', 'La solubilité dépend de la température ; pour Li₂CO₃ elle diminue quand T augmente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('chauffer fait toujours mieux dissoudre un solide, quelle que soit la substance', 'Pour la plupart des solides, oui, mais pas pour Li₂CO₃, dont la solubilité diminue quand T augmente.'),
      F('en chauffant, l’eau s’évapore, ce qui concentre la solution et fait déposer le solide', 'Même sans évaporation, c’est la diminution de la solubilité qui fait précipiter Li₂CO₃.'),
      V('pour Li₂CO₃, la solubilité diminue quand T augmente : le surplus de solide se dépose', 'À 80 °C, l’eau ne retient plus toute la masse dissoute à 20 °C.'),
    ] } },
  { id: 'tsol-ana-eau', domaine: DOM, titre: 'Eau minimale selon la température',
    enonce: 'On veut dissoudre une masse donnée de chlorure d’ammonium dans la plus petite masse d’eau possible. Sa solubilité augmente avec la température. On compare deux températures de travail : 20 °C et 60 °C.', q: 'Comment la masse d’eau minimale à 60 °C se compare-t-elle à celle à 20 °C ?', options: [
      V('elle est plus petite à 60 °C', 'À 60 °C, 100 g d’eau dissolvent davantage de solide : il faut moins d’eau pour dissoudre la même masse.'),
      F('elle est plus grande à 60 °C', 'Plus s est grande, moins il faut d’eau : la masse d’eau minimale est inversement proportionnelle à s.'),
      F('elle est la même : la masse de solide est la même', 'La masse de solide est la même, mais la solubilité change : la masse d’eau minimale change aussi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la masse d’eau ne dépend que de la masse de solide à dissoudre, pas de la température', 'Elle dépend aussi de la solubilité, donc de la température.'),
      F('à 60 °C, l’eau est plus agitée, donc elle dissout moins de solide dans le même volume', 'La solubilité de NH₄Cl augmente avec la température : l’eau chaude en dissout plus.'),
      V('à 60 °C, 100 g d’eau dissolvent plus de solide : il en faut donc moins pour la même masse', 'La masse d’eau minimale est inversement proportionnelle à la solubilité.'),
    ] } },
];

export const TSOL_VAL = [
  P({ id: 'tsol-val-eau', domaine: DOM, niveau: 1, titre: 'Masse de cristaux et masse d’eau', plausible: true,
    enonce: 'Une solution saturée de chlorure d’ammonium est préparée à 80 °C avec 200 g d’eau, puis refroidie à 20 °C. Un élève calcule : « s(80 °C) − s(20 °C) = 65,6 − 37,2 = 28,4 g pour 100 g d’eau, donc 28,4 × 2 = 56,8 g de cristaux. »',
    reperes: [['Solubilité du sel de cuisine NaCl à 20 °C', 'environ 36 g pour 100 g d’eau'], ['Unité des solubilités des tables', 'grammes de soluté pour 100 g d’eau']],
    estimation: { q: 'Pour 100 g d’eau, la masse qui cristallise au refroidissement est la différence des solubilités, soit un peu moins de 30 g. Avec 200 g d’eau, quelle masse de cristaux attend-on ?', aide: 'Les solubilités sont données pour 100 g d’eau : combien de fois plus d’eau a-t-on ici ?', conclusion: 'On attend environ 57 g : le résultat de l’élève est plausible.', options: [
      F('environ 28 g, comme pour 100 g d’eau', 'Avec deux fois plus d’eau, il y a deux fois plus de solide dissous, donc deux fois plus de cristaux.'),
      V('environ 57 g, soit deux fois plus que pour 100 g', 'La masse de cristaux est proportionnelle à la masse d’eau : 2 × 28,4 g.'),
      F('environ 131 g, soit toute la masse dissoute à chaud', 'Après refroidissement, une partie du solide reste dissoute : seul l’excès cristallise.'),
    ] },
    ver: 'Les solubilités sont données pour 100 g d’eau : la différence 28,4 g doit être multipliée par frac(200|100) = 2. Les cristaux pèsent 56,8 g : le calcul de l’élève est correct.',
    q2: 'Pourquoi multiplier par 2 est-il justifié ?',
    options: [
      F('parce que la solution est refroidie de deux fois 40 °C successivement', 'La différence des solubilités tient déjà compte de l’écart de température entre 80 °C et 20 °C.'),
      V('parce que la masse d’eau est le double de celle donnée par la table', 'Les solubilités sont données pour 100 g d’eau : avec 200 g, tout est doublé.'),
      F('parce que la solubilité double quand on refroidit la solution', 'La solubilité de NH₄Cl diminue quand on refroidit : elle ne double pas.'),
    ] }),
  P({ id: 'tsol-val-rendement', domaine: DOM, niveau: 2, titre: 'Rendement d’une recristallisation', plausible: false,
    enonce: 'On refroidit une solution saturée de chlorure d’ammonium de 80 °C à 20 °C. Un élève calcule le rendement : « η = frac(65,6 − 37,2|37,2) = 0,76, soit 76 % de solide récupéré. »',
    reperes: [['Rendement d’une opération qui récupère tout le solide', '100 %']],
    estimation: { q: 'À 80 °C, 65,6 g de solide sont dissous ; à 20 °C, il en reste 37,2 g dissous. Quelle part du solide dissous à chaud cristallise à peu près ?', aide: 'Comparez la masse qui cristallise à la masse dissoute au départ (à 80 °C).', conclusion: 'Environ 43 % cristallisent (28,4 sur 65,6) : 76 % n’est pas plausible.', options: [
      F('environ 76 %, les trois quarts', 'Ce serait obtenir plus de la moitié du solide alors qu’il en reste plus de la moitié en solution à froid.'),
      V('un peu moins de la moitié, environ 43 %', '28,4 g cristallisent sur 65,6 g dissous au départ.'),
      F('100 %, tout le solide cristallise', 'À 20 °C, 37,2 g restent dissous : tout ne cristallise pas.'),
    ] },
    ver: 'Le rendement compare la masse récupérée à la masse initialement dissoute à 80 °C : η = frac(65,6 − 37,2|65,6) = 0,43, soit 43 %. Diviser par s(20 °C) donne un nombre qui n’a pas de sens physique (il pourrait dépasser 100 %).',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a fait une erreur de signe dans la différence', 'La différence 65,6 − 37,2 = 28,4 est correcte.'),
      F('il a oublié de multiplier par la masse d’eau', 'La masse d’eau se simplifie dans le rapport : le rendement n’en dépend pas.'),
      V('il a divisé par s(20 °C) au lieu de s(80 °C)', 'Le rendement se rapporte à la masse initialement dissoute, celle à la température la plus haute.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const g1 = v => M.nbf(v, 1);
export const TSOL_SAPP = [
  {
    id: 'tsol-sapp-cristaux', masquees: [0, 1], domaine: DOM, titre: 'Refroidir une solution saturée : masse dissoute et masse de cristaux', noms: ['Masse de chlorure d’ammonium dissoute à saturation à la température la plus haute', 'Masse de cristaux obtenue au refroidissement'],
    gen: () => ({ T1: tire([60, 80, 100]), T2: tire([0, 20, 40]), mEau: tire([150, 200, 250, 400]) }),
    build: epure((p, q) => {
      const s1 = M.sol(A, p.T1), s2 = M.sol(A, p.T2), m1 = s1 * p.mEau / 100, cr = (s1 - s2) * p.mEau / 100;
      const tokens = {
        me: tok(`${p.mEau} g`, 'Masse d’eau', p.mEau, 'g'), T1: tok(`${p.T1} °C`, 'Température de préparation de la solution saturée', p.T1, '°C'), T2: tok(`${p.T2} °C`, 'Température finale', p.T2, '°C'),
        s1: tok(`${g1(s1)} g`, `Solubilité du chlorure d’ammonium à ${p.T1} °C (pour 100 g d’eau)`, s1, 'g'), s2: tok(`${g1(s2)} g`, `Solubilité du chlorure d’ammonium à ${p.T2} °C (pour 100 g d’eau)`, s2, 'g'),
      };
      const debut = ['On prépare une solution saturée de chlorure d’ammonium dans ', T('me'), ' d’eau à ', T('T1'), ', puis on la refroidit à ', T('T2'), '. Solubilités (pour 100 g d’eau) : ', T('s1'), ' à ', `${p.T1} °C`, ' et ', T('s2'), ' à ', `${p.T2} °C`, '. '];
      if (q === 0) return { tokens, derivees: ['m dissoute = frac(s(T₁) × m(eau)|100)'], texte: [...debut, 'Quelle masse de chlorure d’ammonium est dissoute dans la solution saturée à la température la plus haute ?'], utiles: ['me', 's1'],
        raisons: { T1: 'La température ne sert pas : la solubilité à cette température est donnée.', T2: 'La température finale ne sert pas pour cette question.', s2: 'La solubilité à la température finale ne sert pas pour cette question.' },
        cherche: { bonne: 'La masse de NH₄Cl dissoute à saturation à la température la plus haute (en g)', faux: ['La masse de cristaux qui se déposent au refroidissement', 'La masse qui reste dissoute à la température finale', 'La masse d’eau minimale pour dissoudre cette quantité'] },
        manque: null, solution: { txt: 'm = frac(s(T₁) × m(eau)|100)', val: m1, u: 'g' } };
      return { tokens, derivees: ['cristaux = frac((s(T₁) − s(T₂)) × m(eau)|100)'], texte: [...debut, 'Quelle masse de cristaux se dépose au refroidissement ?'], utiles: ['me', 's1', 's2'],
        raisons: { T1: 'La température ne sert pas : les solubilités correspondantes sont données.', T2: 'La température ne sert pas : la solubilité à cette température est donnée.' },
        cherche: { bonne: 'La masse de cristaux qui se déposent au refroidissement (en g)', faux: ['La masse dissoute à saturation à la température la plus haute', 'La masse qui reste dissoute à la température finale', 'Le rendement de la recristallisation (en %)'] },
        manque: null, solution: { txt: 'cristaux = frac((s(T₁) − s(T₂)) × m(eau)|100)', val: cr, u: 'g' } };
    }),
  },
  {
    id: 'tsol-sapp-eaumin', masquees: [0, 1], domaine: DOM, titre: 'Recristallisation : eau minimale et rendement', noms: ['Masse d’eau minimale pour dissoudre le solide à chaud', 'Rendement de la recristallisation'],
    gen: () => ({ T1: tire([60, 80, 100]), T2: tire([0, 20]), m: tire([40, 60, 80, 120, 150]) }),
    build: epure((p, q) => {
      const s1 = M.sol(A, p.T1), s2 = M.sol(A, p.T2), eau = 100 * p.m / s1, eta = (s1 - s2) / s1;
      const tokens = {
        m: tok(`${p.m} g`, 'Masse de chlorure d’ammonium à recristalliser', p.m, 'g'), T1: tok(`${p.T1} °C`, 'Température de dissolution', p.T1, '°C'), T2: tok(`${p.T2} °C`, 'Température de refroidissement', p.T2, '°C'),
        s1: tok(`${g1(s1)} g`, `Solubilité du chlorure d’ammonium à ${p.T1} °C (pour 100 g d’eau)`, s1, 'g'), s2: tok(`${g1(s2)} g`, `Solubilité du chlorure d’ammonium à ${p.T2} °C (pour 100 g d’eau)`, s2, 'g'),
      };
      const debut = ['On purifie ', T('m'), ' de chlorure d’ammonium impur par recristallisation : dissolution à ', T('T1'), ' dans le minimum d’eau, puis refroidissement à ', T('T2'), '. Solubilités (pour 100 g d’eau) : ', T('s1'), ' à ', `${p.T1} °C`, ' et ', T('s2'), ' à ', `${p.T2} °C`, '. '];
      if (q === 0) return { tokens, derivees: ['m(eau) = frac(100 × m(solide)|s)(T₁)'], texte: [...debut, 'Quelle est la masse d’eau minimale à utiliser pour dissoudre tout le solide à chaud ?'], utiles: ['m', 's1'],
        raisons: { T1: 'La température ne sert pas : la solubilité à cette température est donnée.', T2: 'La température finale ne sert pas pour cette question.', s2: 'La solubilité à la température finale ne sert pas pour cette question.' },
        cherche: { bonne: 'La masse d’eau minimale pour dissoudre le solide à chaud (en g)', faux: ['La masse de cristaux obtenue après refroidissement', 'La masse de solide qui reste dissoute à froid', 'La masse d’eau qui dissout le solide à froid'] },
        manque: null, solution: { txt: 'm(eau) = frac(100 × m(solide)|s)(T₁)', val: eau, u: 'g' } };
      return { tokens, derivees: ['η = frac(s(T₁) − s(T₂)|s)(T₁)'], texte: [...debut, 'Quel est le rendement théorique de la recristallisation (cristaux sur solide dissous à chaud), en % ?'], utiles: ['s1', 's2'],
        raisons: { m: 'La masse de solide se simplifie dans le rapport : le rendement n’en dépend pas.', T1: 'La température ne sert pas : les solubilités sont données.', T2: 'La température ne sert pas : les solubilités sont données.' },
        cherche: { bonne: 'Le rendement théorique de la recristallisation (en %)', faux: ['La masse de cristaux obtenue (en g)', 'La masse d’eau minimale (en g)', 'La masse qui reste dissoute à froid (en g)'] },
        manque: null, solution: { txt: 'η = frac(s(T₁) − s(T₂)|s)(T₁)', val: eta * 100, u: '%' } };
    }),
  },
];
