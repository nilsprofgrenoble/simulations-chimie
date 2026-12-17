// Exercices ANA, VAL et S'APP de la simulation 441 « Équilibre et température : ΔrH°, ΔrS°, ΔrG° et K° » (BTS Métiers de la chimie, Synthèse).
// Préfixe : eqt-. Le REA est la famille « eqt-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact, module « Quels paramètres faire évoluer pour optimiser une transformation chimique ? ») :
//   [DH] « À l’aide de données tabulées, déterminer l’enthalpie standard de réaction afin de prévoir l’influence de la température sur le rendement d’une réaction et afin d’adapter les échangeurs thermiques aux réacteurs. »
//   [DS] « À l’aide de données tabulées, déterminer une entropie standard de réaction. »
//   [DG] « À l’aide de données tabulées, déterminer une enthalpie libre standard de réaction à une température donnée. » ; « Relier l’enthalpie libre standard de réaction à la constante thermodynamique d’équilibre. »
//   [QR] « Prévoir le sens d’évolution spontanée d'un système physicochimique par comparaison de Qr et K°. »
//   [OPT] « Choisir le(s) paramètre(s) qui permet(tent) d'augmenter le rendement d'une transformation. »
import { presenter } from './presenter.js';

const DOM = 'Équilibre et température : ΔrH°, ΔrS°, ΔrG° et K°';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const NH3 = 'Synthèse de l’ammoniac (procédé Haber-Bosch) : N₂(g) + 3 H₂(g) = 2 NH₃(g). Données à 298 K : ΔrH° = −91,8 kJ/mol ; ΔrS° = −198,1 J·K⁻¹·mol⁻¹.';

// ───────────────────────────── ANA ─────────────────────────────
export const EQT_ANA = [
  // [DH][OPT] Erreur visée : chauffer augmenterait toujours le rendement.
  { id: 'eqt-ana-chauffer', domaine: DOM, titre: 'Chauffer un équilibre exothermique',
    ...presenter({ contexte: `${NH3} On compare deux réacteurs à la même pression, l’un à 400${NB}°C, l’autre à 500${NB}°C, en attendant chaque fois l’équilibre.` }),
    q: 'Dans quel réacteur le rendement en ammoniac à l’équilibre est-il le plus grand ?', options: [
      F('À 500 °C, car la réaction est plus rapide', 'La vitesse ne change pas la composition à l’équilibre ; ici, chauffer défavorise l’ammoniac.'),
      V('À 400 °C, le réacteur le moins chaud des deux', 'La réaction est exothermique : K° diminue quand T augmente (loi de Van’t Hoff).'),
      F('Le même dans les deux, car la pression est la même', 'La pression est la même, mais K° dépend de la température.'),
      F('On ne peut pas savoir sans connaître le catalyseur utilisé', 'Le catalyseur ne change pas l’équilibre.'),
    ],
    justification: { q: 'Quelle donnée permet de conclure ?', options: [
      F('Le signe de ΔrS°, négatif', 'ΔrS° intervient, mais c’est le signe de ΔrH° qui donne le sens de variation de K° avec T.'),
      V('Le signe de ΔrH°, négatif : exothermique', 'ΔrH° < 0 : réaction exothermique, K° diminue quand T augmente.'),
      F('Le nombre de molécules de gaz de chaque côté', 'Il renseigne sur l’effet de la pression, pas de la température.'),
    ] } },

  // [OPT] Erreur visée : la pression n'agirait pas sur un équilibre en phase gaz.
  { id: 'eqt-ana-pression', domaine: DOM, titre: 'Comprimer le mélange',
    ...presenter({ contexte: `${NH3} À température fixée, on passe de 100 à 200${NB}bar.` }),
    q: 'Que devient le rendement en ammoniac à l’équilibre ?', options: [
      F('Il diminue, car les gaz sont plus serrés', 'Comprimer favorise le côté qui compte le moins de molécules de gaz : celui de l’ammoniac.'),
      F('Il ne change pas, car K° ne dépend pas de la pression', 'K° ne dépend pas de P, mais Q_r oui : le système évolue pour la compenser.'),
      V('Il augmente : moins de gaz côté produits', '4 molécules de gaz donnent 2 molécules de gaz : la pression favorise les produits.'),
      F('Il double, car la pression double', 'Le rendement augmente, mais pas proportionnellement à P.'),
    ],
    justification: { q: 'Que fait la compression juste après, avant que le système évolue ?', options: [
      V('Q_r devient plus petit que K°', 'Avec moins de gaz du côté des produits, les activités sont proportionnelles à P et il y a trois facteurs au dénominateur contre un au numérateur : Q_r diminue quand P augmente.'),
      F('K° devient plus grande qu’avant', 'K° ne dépend que de la température.'),
      F('Q_r devient plus grand que K°', 'C’est l’inverse : Q_r diminue, donc évolution dans le sens direct.'),
    ] } },

  // [DS] Erreur visée : prévoir le signe de ΔrS° sans regarder les gaz.
  { id: 'eqt-ana-signe-s', domaine: DOM, titre: 'Le signe de l’entropie de réaction',
    ...presenter({ contexte: 'On chauffe du calcaire dans un four à chaux : CaCO₃(s) = CaO(s) + CO₂(g).' }),
    q: 'Quel est le signe de ΔrS° ?', options: [
      F('Négatif, car un solide disparaît', 'Un solide se transforme en un autre solide ; c’est surtout l’apparition d’un gaz qui compte.'),
      F('Nul, car il y a un solide de chaque côté de l’équation', 'Un gaz apparaît : l’entropie augmente.'),
      F('On ne peut rien prévoir sans les tables de données', 'L’apparition d’un gaz suffit à prévoir le signe.'),
      V('Positif, car un gaz se forme à partir d’un solide', 'Un gaz est beaucoup plus désordonné qu’un solide : ΔrS° > 0 (ici ≈ +160 J·K⁻¹·mol⁻¹).'),
    ],
    justification: { q: 'Cette réaction est endothermique (ΔrH° ≈ +179 kJ/mol). Que fait la température ?', options: [
      F('Elle diminue K°, comme pour la synthèse de l’ammoniac', 'Endothermique : K° augmente quand T augmente.'),
      V('Elle augmente K° : il faut chauffer fort', 'ΔrG° = ΔrH° − T·ΔrS° devient négative au-delà d’environ 1 100 K.'),
      F('Elle n’a aucun effet sur l’équilibre', 'ΔrG° dépend de T par le terme −T·ΔrS°.'),
    ] } },

  // [OPT] Erreur visée : un catalyseur augmenterait le rendement à l'équilibre.
  { id: 'eqt-ana-catalyseur', domaine: DOM, titre: 'Un meilleur catalyseur',
    ...presenter({ contexte: 'Dans une usine de méthanol, CO(g) + 2 H₂(g) = CH₃OH(g), on remplace le catalyseur par un catalyseur plus actif, sans changer la température ni la pression.' }),
    q: 'Que devient le rendement à l’équilibre ?', options: [
      F('Il augmente, car la réaction est favorisée', 'Le catalyseur accélère les deux sens de la réaction : il ne déplace pas l’équilibre.'),
      V('Il ne change pas : K° est la même', 'K° ne dépend que de T ; le catalyseur ne change que la vitesse.'),
      F('Il diminue, car la réaction inverse est accélérée', 'Les deux sens sont accélérés de la même façon : l’équilibre ne bouge pas.'),
      F('Il devient égal à 100 %', 'Le rendement à l’équilibre reste fixé par K° et la pression.'),
    ],
    justification: { q: 'Quel est alors l’intérêt du nouveau catalyseur ?', options: [
      F('Augmenter K°', 'K° ne dépend que de la température.'),
      F('Diminuer l’enthalpie standard ΔrH° de la réaction chimique', 'ΔrH° ne dépend que des états initial et final.'),
      V('Atteindre l’équilibre plus vite, ou plus froid', 'On peut travailler à plus basse température, où K° est plus grande.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const EQT_VAL = [
  // [DG] Erreur visée : ΔrS° laissée en J.
  P({ id: 'eqt-val-unites', domaine: DOM, niveau: 2, titre: 'Une enthalpie libre énorme', plausible: false,
    ...presenter({ contexte: NH3, suite: 'Un élève écrit : « À 298 K, ΔrG° = −91,8 − 298 × (−198,1) = 58 942 kJ/mol. »' }),
    reperes: [['ΔrH°', '−91,8 kJ/mol'], ['ΔrS°', '−198,1 J·K⁻¹·mol⁻¹']],
    estimation: { q: 'Que vaut ΔrS° en kJ·K⁻¹·mol⁻¹ ?', aide: '1 kJ = 1 000 J.', conclusion: 'ΔrS° = −0,1981 kJ·K⁻¹·mol⁻¹ : le terme T·ΔrS° vaut environ −59 kJ/mol, pas −59 000.', options: [
      F('−198 100 kJ·K⁻¹·mol⁻¹', 'On divise par 1 000, on ne multiplie pas.'),
      V('−0,1981 kJ·K⁻¹·mol⁻¹', '−198,1 divisé par 1 000.'),
      F('−1,981 kJ·K⁻¹·mol⁻¹', 'Un facteur 10 de trop.'),
    ] },
    ver: 'ΔrH° est en kJ/mol et ΔrS° en J·K⁻¹·mol⁻¹ : il faut les mettre dans la même unité. ΔrG° = −91,8 + 298 × 0,1981 = −32,8 kJ/mol. Une enthalpie libre de réaction de dizaines de milliers de kJ/mol n’a pas de sens.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il aurait dû prendre T en degrés Celsius', 'T est bien en kelvins : 298 K.'),
      V('ΔrS° n’est pas convertie en kJ·K⁻¹·mol⁻¹', 'Il fallait −0,1981 kJ·K⁻¹·mol⁻¹.'),
      F('Il fallait additionner T·ΔrS° à ΔrH° au lieu de soustraire', 'La relation est ΔrG° = ΔrH° − T·ΔrS° ; le signe est juste.'),
    ] }),

  // [DG] Erreur visée : température en degrés Celsius.
  P({ id: 'eqt-val-celsius', domaine: DOM, niveau: 2, titre: 'Une température mal convertie', plausible: false,
    ...presenter({ contexte: NH3, suite: 'Un élève écrit : « À 450 °C, ΔrG° = −91,8 − 450 × (−0,1981) = −2,7 kJ/mol, donc K° > 1. »' }),
    reperes: [['T', '450 °C'], ['ΔrS°', '−0,1981 kJ·K⁻¹·mol⁻¹']],
    estimation: { q: 'Que vaut 450 °C en kelvins ?', aide: 'T (K) = θ (°C) + 273.', conclusion: '450 °C = 723 K : le terme −T·ΔrS° vaut environ +143 kJ/mol, pas +89.', options: [
      F('177 K', 'On ajoute 273, on ne le retranche pas.'),
      V('723 K', '450 + 273 = 723.'),
      F('environ 450 K', 'C’est la valeur en °C, non convertie.'),
    ] },
    ver: 'La température doit être en kelvins. À 723 K : ΔrG° = −91,8 + 723 × 0,1981 = +51,4 kJ/mol, donc K° < 1 : la conclusion s’inverse.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Le signe de ΔrS° est faux', 'ΔrS° = −0,1981 kJ·K⁻¹·mol⁻¹ est juste.'),
      F('Il fallait convertir ΔrH° en J/mol', 'ΔrH° et ΔrS° sont tous deux en kJ : c’est cohérent.'),
      V('T n’est pas en kelvins : 723 K', 'Il fallait 723 K.'),
    ] }),

  // [DG] Calcul juste.
  P({ id: 'eqt-val-ok', domaine: DOM, niveau: 2, titre: 'L’ammoniac à 25 °C', plausible: true,
    ...presenter({ contexte: NH3, suite: 'Un élève écrit : « ΔrG° = −91,8 − 298 × (−0,1981) = −32,8 kJ/mol ; K° = exp(frac(32 800|8,314 × 298)) ≈ 5,6 × 10⁵ (5,5 à 5,6 × 10⁵ selon l’arrondi de ΔrG°). »' }),
    reperes: [['ΔrG°', '−32,8 kJ/mol'], ['R·T', '≈ 2 480 J/mol']],
    estimation: { q: 'Que vaut à peu près frac(−ΔrG°|R·T) ?', aide: '32 800 divisé par 2 480.', conclusion: 'Environ 13 : exp(13) ≈ 4 × 10⁵ à 6 × 10⁵, cohérent avec 5,6 × 10⁵.', options: [
      V('Environ 13', '32 800 divisé par 2 480 ≈ 13,2.'),
      F('Environ 0,013', 'ΔrG° doit être en J/mol, comme R·T.'),
      F('Environ 132 000', 'C’est un produit, pas un quotient.'),
    ] },
    ver: 'ΔrS° est convertie en kJ, T est en kelvins, ΔrG° est passée en J/mol pour l’exponentielle : K° = exp(13,2) ≈ 5,6 × 10⁵. Le calcul est juste ; à 25 °C l’équilibre est très favorable, mais la réaction est trop lente sans catalyseur et sans chauffer.',
    q2: 'Que montre ce résultat ?',
    options: [
      F('Que l’ammoniac se forme vite à 25 °C', 'K° renseigne sur l’équilibre, pas sur la vitesse.'),
      V('Que l’équilibre est favorable à 25 °C', 'K° très grande : à l’équilibre, beaucoup d’ammoniac.'),
      F('Que la réaction est endothermique à 25 °C', 'ΔrH° est négative : elle est exothermique.'),
    ] }),

  // [QR] Erreur visée : comparaison Qr / K° à l'envers.
  P({ id: 'eqt-val-sens', domaine: DOM, niveau: 2, titre: 'Le sens d’évolution d’un mélange', plausible: false,
    ...presenter({ contexte: 'Dans un réacteur de synthèse du méthanol à 523 K, CO(g) + 2 H₂(g) = CH₃OH(g), K° = 3,8 × 10⁻³. Un prélèvement donne Q_r = 1,2 × 10⁻².',
      suite: 'Un élève écrit : « Q_r > K°, donc le mélange évolue dans le sens direct : il va encore se former du méthanol. »' }),
    reperes: [['K°', '3,8 × 10⁻³'], ['Q_r', '1,2 × 10⁻²']],
    estimation: { q: 'Q_r est-il plus grand ou plus petit que K° ?', aide: 'Comparez 0,012 et 0,0038.', conclusion: 'Q_r est environ 3 fois plus grand que K°.', options: [
      F('Plus petit que K°', '0,012 est plus grand que 0,0038.'),
      V('Plus grand', '1,2 × 10⁻² > 3,8 × 10⁻³.'),
      F('Égal', 'Ils diffèrent d’un facteur 3 environ.'),
    ] },
    ver: 'Q_r > K° : le système évolue dans le sens qui fait diminuer Q_r, donc le sens inverse ; une partie du méthanol se décompose jusqu’à Q_r = K°.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il a inversé la règle : c’est le sens inverse', 'Q_r doit diminuer pour rejoindre K°.'),
      F('Il a mal calculé Q_r à partir des fractions', 'Q_r est donné par l’énoncé ; c’est la conclusion qui est fausse.'),
      F('On ne peut pas comparer Q_r et K° sous pression', 'On le peut : Q_r tient compte de la pression.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const SITUATIONS = [
  { nom: 'la synthèse de l’ammoniac', dH: -91.8, dS: -198.1 }, { nom: 'la synthèse du méthanol', dH: -90.5, dS: -219.3 },
  { nom: 'l’oxydation du dioxyde de soufre', dH: -197.8, dS: -188.0 }, { nom: 'le vaporeformage du méthane', dH: 205.9, dS: 214.7 },
];

export const EQT_SAPP = [
  {
    id: 'eqt-sapp-tables', domaine: DOM, titre: 'Équilibre et température : choisir les données utiles', noms: ['Enthalpie libre standard de réaction', 'Constante d’équilibre K°'],
    gen: () => ({ s: tire(SITUATIONS), T: tire([400, 500, 600, 700]), P: tire([50, 100, 200]), m: tire([20, 50, 80]), Mc: tire([2, 5]) }),
    build: epure((p, q) => {
      const dG = p.s.dH - p.T * p.s.dS / 1000, K = Math.exp(-dG * 1000 / (8.314 * p.T));
      const tokens = {
        dH: tok(`${nbf(p.s.dH, 1)} kJ/mol`, 'Enthalpie standard de réaction', p.s.dH, 'kJ/mol'), dS: tok(`${nbf(p.s.dS, 1)} J·K⁻¹·mol⁻¹`, 'Entropie standard de réaction', p.s.dS, 'J·K⁻¹·mol⁻¹'),
        T: tok(`${p.T} K`, 'Température du réacteur', p.T, 'K'), P: tok(`${p.P} bar`, 'Pression du réacteur', p.P, 'bar'),
        m: tok(`${p.m} t`, 'Masse de catalyseur dans le réacteur', p.m, 't'), Mc: tok(`${p.Mc} ans`, 'Durée de vie du catalyseur', p.Mc, 'ans'),
      };
      const raisons = { P: 'La pression change Q_r et la composition à l’équilibre, pas ΔrG° ni K°.', m: 'Le catalyseur change la vitesse, pas l’équilibre.', Mc: 'La durée de vie du catalyseur n’intervient pas dans l’équilibre.' };
      const texte = [`Pour ${p.s.nom}, on dispose des données suivantes : enthalpie standard de réaction `, T('dH'), ', entropie standard de réaction ', T('dS'), '. Le réacteur travaille à ', T('T'), ' sous ', T('P'), ' avec ', T('m'), ' de catalyseur, remplacé tous les ', T('Mc'), '.'];
      return q === 0
        ? { tokens, derivees: ['ΔrG° = ΔrH° − T·ΔrS°'], texte: [...texte, ' Quelle est l’enthalpie libre standard de réaction à la température du réacteur ?'], utiles: ['dH', 'dS', 'T'], raisons,
          cherche: { bonne: 'L’enthalpie libre standard ΔrG° (kJ/mol)', faux: ['La constante d’équilibre K°', 'Le quotient de réaction Q_r', 'L’enthalpie standard ΔrH°'] }, manque: null, solution: { txt: 'ΔrG° = ΔrH° − T·ΔrS°', val: dG, u: 'kJ/mol' } }
        : { tokens, derivees: ['ΔrG° = ΔrH° − T·ΔrS°', 'K° = exp(−frac(ΔrG°|R·T))'], texte: [...texte, ' Quelle est la constante d’équilibre à la température du réacteur ?'], utiles: ['dH', 'dS', 'T'], raisons,
          cherche: { bonne: 'La constante d’équilibre K° (sans unité)', faux: ['L’enthalpie libre ΔrG°', 'Le rendement à l’équilibre', 'Le quotient de réaction Q_r'] }, manque: null, solution: { txt: 'K° = exp(−frac(ΔrG°|R·T)), avec ΔrG° = ΔrH° − T·ΔrS°', val: K, u: '' } };
    }),
  },
];
