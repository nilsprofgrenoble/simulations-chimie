// Exercices ANA, VAL et S'APP de la simulation 446 « Suivi cinétique : loi de vitesse, constante de vitesse et loi d’Arrhenius » (BTS Métiers de la chimie, Synthèse).
// Préfixe : bcin-. Le REA est la famille « bcin-calcul » d'AtelierRealiserBanque.jsx (l’Arrhenius chiffré existe déjà : « bts-arrhenius-guide »).
// Capacités visées (référentiel BTS MC, « Aspects cinétiques », texte exact) :
//   [SUI] « Choisir une technique d’analyse pour suivre l’évolution temporelle d’une transformation chimique et estimer la durée d’une synthèse. »
//   [PAR] « Choisir le(s) paramètre(s) qui permet(tent) d'améliorer la cinétique d'une transformation. »
//   [LOI] « Exploiter une loi de vitesse afin de prévoir les paramètres d’influence sur la cinétique d’une transformation. »
//   [CHO] « Relier la vitesse d’une réaction à la fréquence des chocs efficaces entre les entités chimiques au niveau microscopique. »
//   notions « Loi de vitesse : constante de vitesse, énergie d’activation » ; « Loi d’Arrhénius ».
// Valeurs : saponification de l’éthanoate d’éthyle (k ≈ 0,11 L·mol⁻¹·s⁻¹ à 25 °C, Eₐ ≈ 45 kJ/mol, ordres de grandeur de la littérature) ; autres situations inventées.
import { presenter } from './presenter.js';
import { kDe, kelvin, R as RGP } from './bcinModele.js';

const DOM = 'Suivi cinétique : loi de vitesse et loi d’Arrhenius';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

// ───────────────────────────── ANA ─────────────────────────────
export const BCIN_ANA = [
  // [SUI] Erreur visée : choisir la spectrophotométrie par habitude.
  { id: 'bcin-ana-technique', domaine: DOM, titre: 'Suivre l’hydrolyse du 2-chloro-2-méthylpropane',
    ...presenter({ contexte: 'Dans un mélange eau-acétone, le 2-chloro-2-méthylpropane (incolore) réagit avec l’eau : (CH₃)₃CCl + 2 H₂O → (CH₃)₃COH + H₃O⁺ + Cl⁻. Toutes les espèces sont incolores et aucun gaz ne se dégage.' }),
    q: 'Quelle technique choisir pour suivre la transformation en continu ?', options: [
      F('La spectrophotométrie dans le visible', 'Aucune espèce n’absorbe dans le visible : l’absorbance resterait nulle.'),
      V('La conductimétrie', 'Des ions H₃O⁺ et Cl⁻ se forment à partir de molécules : la conductivité augmente avec l’avancement.'),
      F('La manométrie', 'Aucun gaz ne se forme : la pression ne varie pas.'),
      F('La mesure de la masse du mélange au cours du temps', 'La masse se conserve au cours d’une transformation chimique.'),
    ],
    justification: { q: 'Quelle grandeur varie avec l’avancement ?', options: [
      V('La quantité d’ions dans la solution', 'Elle augmente : la conductivité aussi.'),
      F('La couleur de la solution', 'La solution reste incolore.'),
      F('La température d’ébullition du mélange', 'On ne la mesure pas pour suivre une réaction.'),
    ] } },

  // [LOI] Erreur visée : un réactif en excès n'aurait aucune influence.
  { id: 'bcin-ana-exces', domaine: DOM, titre: 'Doubler le réactif en excès',
    ...presenter({ contexte: 'La saponification d’un ester suit la loi de vitesse v = k·[E]·[HO⁻]. On la suit avec l’ester en grand excès ([E]₀ = 0,10 mol/L ; [HO⁻]₀ = 5,0 mmol/L) : t½ = 64 s à 25 °C. On refait l’essai à 25 °C avec [E]₀ = 0,20 mol/L.' }),
    q: 'Que devient le temps de demi-réaction ?', options: [
      F('Il ne change pas, car l’ester est en excès', 'L’ester en excès garde une concentration constante, mais cette constante intervient dans k′ = k·[E]₀.'),
      V('Il est divisé par 2, environ 32 s', 'k′ = k·[E]₀ double, donc t½ = frac(ln 2|k′) est divisé par 2.'),
      F('Il est multiplié par 2, environ 128 s', 'Plus de réactif rend la réaction plus rapide, pas plus lente.'),
      F('Il est divisé par 4, environ 16 s', 'L’ordre par rapport à l’ester est 1, pas 2.'),
    ],
    justification: { q: 'Quelle relation le justifie ?', options: [
      F('t½ = frac([E]₀|k), loi d’ordre 0 appliquée à l’ester', 'Ce n’est pas la relation d’une loi d’ordre 1.'),
      F('k = A·exp(−frac(Eₐ|R·T)), la loi d’Arrhenius', 'Elle donne l’effet de la température, pas celui de la concentration.'),
      V('k′ = k·[E]₀ et t½ = frac(ln 2|k′)', 'La constante apparente est proportionnelle à [E]₀.'),
    ] } },

  // [LOI] Erreur visée : t½ dépendrait de la concentration du réactif suivi (ordre 1 apparent).
  { id: 'bcin-ana-limitant', domaine: DOM, titre: 'Doubler le réactif suivi',
    ...presenter({ contexte: 'Même saponification, ester toujours en grand excès ([E]₀ = 0,10 mol/L), 25 °C : avec [HO⁻]₀ = 5,0 mmol/L, t½ = 64 s. On refait l’essai avec [HO⁻]₀ = 10 mmol/L.' }),
    q: 'Que devient le temps de demi-réaction ?', options: [
      F('Il est divisé par deux', 'Ce serait vrai si [E]₀ doublait.'),
      F('Il double', 'Ce serait le cas d’une loi d’ordre 0.'),
      V('Il ne change pas', 'Ordre 1 apparent par rapport à HO⁻ : t½ = frac(ln 2|k′) ne dépend pas de [HO⁻]₀.'),
    ],
    justification: { q: 'Que vaut la vitesse au début dans le second essai ?', options: [
      V('Le double de celle du premier essai', 'v = k′·[HO⁻] double, mais il y a deux fois plus d’ions à consommer : t½ ne change pas.'),
      F('La même que dans le premier essai, car t½ est le même', 'v est proportionnelle à [HO⁻].'),
      F('La moitié de celle du premier essai', 'Plus de réactif ne ralentit pas la réaction.'),
    ] } },

  // [CHO] Erreur visée : diluer diviserait la vitesse par 2 seulement.
  { id: 'bcin-ana-dilution', domaine: DOM, titre: 'Diluer le mélange réactionnel',
    ...presenter({ contexte: 'Une réaction suit la loi v = k·[A]·[B]. On prépare un second mélange où les concentrations de départ de A et de B sont toutes les deux divisées par 2, à la même température.' }),
    q: 'Comment varie la vitesse au début de la réaction ?', options: [
      V('Elle est divisée par 4', 'v = k·[A]·[B] : chaque concentration est divisée par 2, le produit par 4.'),
      F('Elle est divisée par 2', 'Les deux concentrations interviennent.'),
      F('Elle ne change pas : k est la même', 'k est la même, mais les concentrations ont changé.'),
      F('Elle est multipliée par 2', 'Diluer ralentit la réaction.'),
    ],
    justification: { q: 'Que se passe-t-il au niveau microscopique ?', options: [
      F('Les chocs entre A et B sont moins énergétiques', 'La température, donc l’énergie des chocs, ne change pas.'),
      V('Chocs A – B 4 fois moins fréquents', 'Chaque entité A rencontre 2 fois moins de B, et il y a 2 fois moins de A par litre.'),
      F('Eₐ augmente', 'L’énergie d’activation Eₐ ne dépend pas des concentrations.'),
    ] } },

  // [SUI] Erreur visée : penser qu'une réaction est terminée après 2 t½.
  { id: 'bcin-ana-duree', domaine: DOM, titre: 'Quand arrêter la synthèse ?',
    ...presenter({ contexte: 'Une étape de synthèse suit une loi d’ordre 1 par rapport au réactif limitant ; son temps de demi-réaction vaut 10 min à la température du réacteur. On veut transformer 99 % du réactif limitant.' }),
    q: 'Quelle durée prévoir, environ ?', options: [
      F('20 min', 'Après 2 t½, il reste encore un quart du réactif : 75 % seulement sont transformés.'),
      V('1 h 10 min', 'Il faut frac(ln 100|ln 2) ≈ 6,6 temps de demi-réaction, soit environ 66 min.'),
      F('16 h 40 min', 'Ce serait 100 t½ : bien plus que nécessaire.'),
      F('5 min', 'C’est la moitié de t½ : moins de la moitié du réactif est transformée.'),
    ],
    justification: { q: 'Sur quoi repose cette estimation ?', options: [
      V('À chaque t½, il en reste deux fois moins', '2⁷ = 128 : après 7 t½, il reste moins de 1 %.'),
      F('La réaction est terminée après deux temps de demi-réaction', 'Il reste alors 25 % du réactif.'),
      F('La vitesse de la réaction reste constante jusqu’à la fin', 'Pour une loi d’ordre 1, la vitesse diminue avec la concentration.'),
    ] } },

  // [PAR] Erreur visée : agiter ou grossir le réacteur pour accélérer une réaction homogène.
  { id: 'bcin-ana-parametre', domaine: DOM, titre: 'Accélérer une étape en solution',
    ...presenter({ contexte: 'Dans un atelier, une réaction en solution homogène est réalisée à 30 °C ; son énergie d’activation vaut 60 kJ/mol. Le solvant bout à 82 °C et le produit se dégrade au-delà de 70 °C. On veut diviser la durée de l’étape par 4 environ, sans changer la recette.' }),
    q: 'Quel paramètre choisir ?', options: [
      F('Agiter deux fois plus vite le mélange', 'Le mélange est déjà homogène : l’agitation ne change pas k.'),
      F('Utiliser un réacteur deux fois plus grand', 'Le volume ne change pas les concentrations, donc pas la vitesse volumique.'),
      V('Chauffer à 50 °C environ', 'Avec Eₐ = 60 kJ/mol, k est multipliée par environ 4,5 de 30 à 50 °C, loin de 70 °C et de l’ébullition.'),
      F('Chauffer à 85 °C', 'Le solvant bouillirait et le produit se dégraderait.'),
    ],
    justification: { q: 'Pourquoi la température est-elle si efficace ?', options: [
      F('Elle augmente beaucoup le nombre d’entités dans le réacteur', 'Le nombre d’entités ne dépend pas de la température.'),
      V('Bien plus de chocs atteignent l’énergie Eₐ', 'Loi d’Arrhenius : k = A·exp(−frac(Eₐ|R·T)).'),
      F('Elle diminue l’énergie d’activation de la réaction', 'Eₐ est une caractéristique de la réaction (sans catalyseur).'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
const k20 = kDe(20), k40 = kDe(40), eaCelsius = RGP * Math.log(k40 / k20) / (1 / 20 - 1 / 40) / 1000;
export const BCIN_VAL = [
  // [LOI] Unité de k fausse pour une loi d'ordre global 2.
  P({ id: 'bcin-val-unite', domaine: DOM, niveau: 1, titre: 'Une constante de vitesse en s⁻¹ ?', plausible: false,
    ...presenter({ contexte: 'Saponification suivie avec l’ester en excès : k′ = 0,011 s⁻¹ avec [E]₀ = 0,10 mol/L. La loi de vitesse est v = k·[E]·[HO⁻].', suite: 'Un élève écrit : « La constante de vitesse vaut k = 0,011 s⁻¹. »' }),
    reperes: [['k′', '0,011 s⁻¹'], ['[E]₀', '0,10 mol/L']],
    estimation: { q: 'Quelle est l’unité de k pour v = k·[E]·[HO⁻] ?', aide: 'v est en mol·L⁻¹·s⁻¹ ; chaque concentration en mol/L.', conclusion: 'k s’exprime en L·mol⁻¹·s⁻¹ : la valeur en s⁻¹ est celle de k′, pas celle de k.', options: [
      V('L·mol⁻¹·s⁻¹', 'k = frac(v|[E]·[HO⁻]) : frac(mol·L⁻¹·s⁻¹|(mol·L⁻¹)²).'),
      F('s⁻¹', 'C’est l’unité d’une constante d’ordre 1, comme k′.'),
      F('mol·L⁻¹·s⁻¹', 'C’est l’unité de la vitesse v.'),
    ] },
    ver: 'L’élève donne k′, la constante apparente. La constante de vitesse vaut k = frac(k′|[E]₀) = frac(0,011|0,10) = 0,11 L·mol⁻¹·s⁻¹.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('Il confond k′ et k', 'k′ = k·[E]₀.'),
      F('Il aurait dû multiplier par [HO⁻]₀', '[HO⁻] n’intervient pas dans k′.'),
      F('Il oublie ln 2', 'ln 2 sert à passer de t½ à k′ ; ici k′ est déjà donnée.'),
    ] }),

  // [LOI] Chaîne de calcul juste.
  P({ id: 'bcin-val-ok', domaine: DOM, niveau: 2, titre: 'De t½ à la constante de vitesse', plausible: true,
    ...presenter({ contexte: 'Saponification à 35 °C, ester en excès : [E]₀ = 0,050 mol/L ; [HO⁻]₀ = 5,0 mmol/L. On lit t½ ≈ 72 s.', suite: 'Un technicien écrit : « k′ = frac(ln 2|72) ≈ 9,6 × 10⁻³ s⁻¹, donc k = frac(9,6 × 10⁻³|0,050) ≈ 0,19 L·mol⁻¹·s⁻¹. »' }),
    reperes: [['t½', '72 s'], ['[E]₀', '0,050 mol/L']],
    estimation: { q: 'À 25 °C, k ≈ 0,11 L·mol⁻¹·s⁻¹. À 35 °C, k doit être…', aide: 'Loi d’Arrhenius : k augmente avec T.', conclusion: 'Plus grande, environ 1,8 fois plus pour Eₐ ≈ 45 kJ/mol : 0,19 est cohérent.', options: [
      V('plus grande', 'k augmente avec la température.'),
      F('plus petite', 'C’est l’inverse.'),
      F('identique', 'k dépend de la température.'),
    ] },
    ver: 'k′ = frac(ln 2|t½) ≈ 9,6 × 10⁻³ s⁻¹ et k = frac(k′|[E]₀) ≈ 0,19 L·mol⁻¹·s⁻¹ : calcul, unités et ordre de grandeur sont cohérents avec k(25 °C) ≈ 0,11 L·mol⁻¹·s⁻¹.',
    q2: 'Pourquoi t½ est-il plus long qu’à 25 °C avec [E]₀ = 0,10 mol/L (64 s) ?',
    options: [
      F('Parce qu’à 35 °C la réaction est plus lente qu’à 25 °C', 'k est plus grande à 35 °C.'),
      V('Car [E]₀ est 2 fois plus petite : k′ est plus faible', 'k′ = k·[E]₀ ≈ 0,19 × 0,050 ≈ 0,0096 s⁻¹ contre 0,011 s⁻¹ à 25 °C.'),
      F('Parce que [HO⁻]₀ est plus grande que dans le premier essai', '[HO⁻]₀ est la même et n’intervient pas dans t½.'),
    ] }),

  // [Arrhenius] Températures en °C.
  P({ id: 'bcin-val-celsius', domaine: DOM, niveau: 2, titre: 'Une énergie d’activation de 0,4 kJ/mol ?', plausible: false,
    ...presenter({ contexte: `Pour une saponification : k = ${nbf(k20, 3)} L·mol⁻¹·s⁻¹ à 20 °C et k = ${nbf(k40, 3)} L·mol⁻¹·s⁻¹ à 40 °C.`, suite: `Un élève applique la loi d’Arrhenius à ces deux mesures en prenant T = 20 et T = 40 (les températures lues sur le thermomètre) ; il trouve Eₐ ≈ ${nbf(eaCelsius, 2)} kJ/mol.` }),
    reperes: [['k(20 °C)', `${nbf(k20, 3)} L·mol⁻¹·s⁻¹`], ['k(40 °C)', `${nbf(k40, 3)} L·mol⁻¹·s⁻¹`]],
    estimation: { q: 'De 20 à 40 °C, k est multipliée par environ 3. Pour une Eₐ inférieure à 1 kJ/mol, k varierait…', aide: 'k = A·exp(−frac(Eₐ|R·T)) : une petite Eₐ rend k peu sensible à T.', conclusion: 'Presque pas : une Eₐ de 0,4 kJ/mol est incompatible avec un facteur 3.', options: [
      V('presque pas', 'exp(−frac(Eₐ|R·T)) resterait proche de 1.'),
      F('beaucoup plus que d’un facteur 3', 'C’est l’inverse.'),
      F('d’un facteur 3 aussi', 'Le facteur dépend de Eₐ.'),
    ] },
    ver: `Il faut T en kelvins (293 K et 313 K), et non en °C. On trouve alors Eₐ ≈ ${nbf(RGP * Math.log(k40 / k20) / (1 / kelvin(20) - 1 / kelvin(40)) / 1000, 0)} kJ/mol.`,
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il a inversé k(40 °C) et k(20 °C) dans le logarithme', 'Le rapport est dans le bon sens.'),
      V('Il a pris T en °C, pas en kelvins', 'La loi d’Arrhenius utilise la température absolue.'),
      F('Il a oublié R', 'R figure bien dans sa formule ; le problème vient des températures.'),
    ] }),

  // [SUI] Durée sous-estimée.
  P({ id: 'bcin-val-duree', domaine: DOM, niveau: 1, titre: 'Terminée après deux temps de demi-réaction ?', plausible: false,
    ...presenter({ contexte: 'Une étape de synthèse suit une loi d’ordre 1 ; son temps de demi-réaction vaut 5 min.', suite: 'Le cahier de fabrication indique : « Arrêter le réacteur après 10 min : la transformation est terminée. »' }),
    reperes: [['t½', '5 min'], ['durée prévue', '10 min']],
    estimation: { q: 'Quelle fraction du réactif reste-t-il après 2 t½ ?', aide: 'À chaque t½, elle est divisée par 2.', conclusion: 'Un quart : 25 % du réactif n’a pas réagi.', options: [
      F('Rien', 'Il en reste toujours une fraction.'),
      V('Un quart', '1/2 × 1/2 = 1/4.'),
      F('La moitié', 'C’est après un seul t½.'),
    ] },
    ver: 'Après 10 min (2 t½), il reste 25 % du réactif limitant. Pour en transformer 99 %, il faut environ frac(ln 100|ln 2) ≈ 6,6 t½, soit environ 33 min.',
    q2: 'Que faut-il corriger ?',
    options: [
      V('Prévoir environ 35 min (99 % transformés)', '6,6 × 5 min ≈ 33 min.'),
      F('Prévoir 20 min, soit quatre temps de demi-réaction', 'Il resterait encore 1/16, environ 6 %.'),
      F('Rien : 10 min suffisent si l’on agite bien le réacteur', 'L’agitation ne change pas la loi de vitesse d’un mélange homogène.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const BCIN_SAPP = [
  {
    id: 'bcin-sapp-donnees', domaine: DOM, titre: 'Suivi cinétique : choisir les données utiles', noms: ['Constante de vitesse d’une saponification', 'Énergie d’activation à partir de deux mesures'],
    gen: () => ({ t12: tire([48, 64, 80, 96]), a: tire([0.05, 0.1, 0.2]), V: tire([100, 150, 200]), s0: tire([1.24, 1.25, 1.23]), T: tire([20, 25, 30]), M: 88.1,
      T1: tire([20, 25]), dT: tire([15, 20]), k1: tire([0.011, 0.024, 0.052]), f: tire([2.6, 3.1, 3.4]), duree: tire([10, 15, 20]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          t12: tok(`${p.t12} s`, 'Temps de demi-réaction lu sur la courbe', p.t12, 's'), a: tok(`${nbf(p.a, 2)} mol/L`, 'Concentration initiale en ester (en grand excès)', p.a, 'mol/L'),
          b: tok('5,0 mmol/L', 'Concentration initiale en ions hydroxyde', 0.005, 'mol/L'), V: tok(`${p.V} mL`, 'Volume du mélange', p.V, 'mL'),
          s0: tok(`${nbf(p.s0, 2)} mS/cm`, 'Conductivité au début', p.s0, 'mS/cm'), M: tok('88,1 g/mol', 'Masse molaire de l’ester', p.M, 'g/mol'), T: tok(`${p.T} °C`, 'Température du bain', p.T, '°C'),
        };
        const texte = ['On suit par conductimétrie la saponification d’un ester (masse molaire ', T('M'), ') dans un bécher thermostaté à ', T('T'), '. Le mélange de ', T('V'), ' contient l’ester à ', T('a'), ' et les ions hydroxyde à ', T('b'), ' ; la conductivité vaut ', T('s0'), ' au début. Sur la courbe de [HO⁻], on lit un temps de demi-réaction de ', T('t12'), '. La loi de vitesse est v = k·[E]·[HO⁻]. Quelle est la constante de vitesse k ?'];
        return { tokens, derivees: ['ordre 1 apparent : k′ = frac(ln 2|t½)', 'k′ = k·[E]₀'], texte, utiles: ['t12', 'a'],
          raisons: { b: '[HO⁻]₀ n’intervient pas : pour une loi d’ordre 1 apparent, t½ ne dépend pas de la concentration du réactif suivi.', V: 'Le volume ne change pas les concentrations.', s0: 'La conductivité sert à suivre [HO⁻] ; t½ est déjà lu.', M: 'La masse molaire servirait à préparer la solution, pas à trouver k.', T: 'k dépend de la température, mais sa valeur n’entre pas dans le calcul : elle précise seulement à quelle température vaut k.' },
          cherche: { bonne: 'La constante de vitesse k (L·mol⁻¹·s⁻¹)', faux: ['La constante apparente k′ (s⁻¹)', 'Le temps de demi-réaction', 'La vitesse au début de la réaction'] }, manque: null,
          solution: { txt: 'k = frac(ln 2|t½ × [E]₀)', val: Math.LN2 / (p.t12 * p.a), u: 'L·mol⁻¹·s⁻¹' } };
      }
      const T2 = p.T1 + p.dT, k2 = Number((p.k1 * p.f).toPrecision(2));
      const tokens = {
        k1: tok(`${nbf(p.k1, 3)} L·mol⁻¹·s⁻¹`, `Constante de vitesse à ${p.T1} °C`, p.k1, 'L·mol⁻¹·s⁻¹'), T1: tok(`${p.T1} °C`, 'Première température', p.T1 + 273.15, 'K'),
        k2: tok(`${nbf(k2, 3)} L·mol⁻¹·s⁻¹`, `Constante de vitesse à ${T2} °C`, k2, 'L·mol⁻¹·s⁻¹'), T2: tok(`${T2} °C`, 'Seconde température', T2 + 273.15, 'K'),
        a: tok(`${nbf(p.a, 2)} mol/L`, 'Concentration initiale en ester', p.a, 'mol/L'), duree: tok(`${p.duree} min`, 'Durée de chaque essai', p.duree, 'min'),
      };
      const texte = ['On mesure la constante de vitesse d’une réaction à deux températures, avec des essais de ', T('duree'), ' et ', T('a'), ' d’ester : k vaut ', T('k1'), ' à ', T('T1'), ' et ', T('k2'), ' à ', T('T2'), '. On admet la loi d’Arrhenius, k = A·exp(−frac(Eₐ|R·T)). Quelle est l’énergie d’activation de la réaction ?'];
      return { tokens, derivees: ['températures en kelvins : T = θ + 273,15', 'pente de ln k = f(1/T) = −frac(Eₐ|R)'], texte, utiles: ['k1', 'T1', 'k2', 'T2'],
        raisons: { a: 'La concentration n’intervient pas dans k : elle a seulement servi à mesurer k.', duree: 'La durée des essais ne change pas la valeur de k.' },
        cherche: { bonne: 'L’énergie d’activation Eₐ (J/mol ou kJ/mol)', faux: ['Le facteur A', 'La constante de vitesse à une troisième température', 'La durée de la réaction'] }, manque: { bonne: 'Il manque la constante des gaz parfaits R (8,314 J·K⁻¹·mol⁻¹)', faux: ['Il manque le volume du mélange', 'Il manque la masse molaire de l’ester', 'Il ne manque aucune donnée pour ce calcul'] },
        solution: { txt: 'pente = frac(ln k₂ − ln k₁|T₂⁻¹ − T₁⁻¹) puis Eₐ = −R × pente (T en kelvins)', val: RGP * Math.log(k2 / p.k1) / (1 / (p.T1 + 273.15) - 1 / (T2 + 273.15)) / 1000, u: 'kJ/mol' } };
    }),
  },
];
