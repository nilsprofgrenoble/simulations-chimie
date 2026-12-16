// Exercices ANA, VAL et S'APP de la simulation 431 « Dureté d'une eau : titrage complexométrique par l'EDTA » (BTS Métiers de la chimie,
// Titrages et électrochimie). Préfixe : dur-. Le REA est la famille « dur-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact) :
//   [S6-LIG]  « Identifier, dans un complexe, l'ion ou l'atome central, le ou les ligands, leur caractère monodenté ou polydenté. »
//   [PROTO]   « Proposer et/ou mettre en œuvre et/ou exploiter un protocole de titrage par complexation pour déterminer la quantité de matière d'une espèce,
//              la concentration molaire, massique ou le titre d'une espèce en solution. »
//   [IND]     « Interpréter le repérage de l'équivalence effectué à l'aide d'un indicateur de fin de réaction. »
//   [MILIEU]  « Identifier une ou des caractéristiques du milieu influençant la complexation. »
// Exercices déjà présents sur le même thème (non dupliqués) : tit-cplx-indicateur, tit-cplx-ph, tit-cplx-eau-dure (analyseBtsExos.js).
import { presenter } from './presenter.js';

const DOM = 'Titrage par complexation : dureté d’une eau';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const DUR_ANA = [
  // [S6-LIG] Erreur visée : « un ligand = une liaison ».
  { id: 'dur-ana-denticite', domaine: DOM, titre: 'Combien de ligands autour d’un ion ?',
    ...presenter({ contexte: 'Un ion nickel(II) Ni²⁺ forme six liaisons avec les atomes donneurs qui l’entourent. On compare trois ligands : l’ammoniac NH₃ (un atome d’azote donneur), l’éthylènediamine (deux atomes d’azote donneurs) et l’EDTA (deux atomes d’azote et quatre atomes d’oxygène donneurs).' }),
    q: 'Combien faut-il de molécules de chaque ligand pour occuper les six positions ?', options: [
      F('6 dans les trois cas, car il faut six liaisons autour de l’ion', 'Un ligand polydenté forme plusieurs liaisons à lui seul : il en faut moins de six.'),
      V('6 NH₃, 3 éthylènediamines ou 1 EDTA', 'NH₃ est monodenté, l’éthylènediamine bidentée, l’EDTA hexadenté : 6 × 1 = 3 × 2 = 1 × 6.'),
      F('1 NH₃, 2 éthylènediamines ou 6 EDTA', 'C’est l’inverse : plus un ligand a d’atomes donneurs, moins il en faut.'),
      F('2 NH₃, 3 éthylènediamines ou 4 EDTA', 'Le nombre de ligands se déduit du nombre d’atomes donneurs de chacun.'),
    ],
    justification: { q: 'Quelle idée permet de conclure ?', options: [
      F('Le nombre de ligands est toujours égal à la charge de l’ion', 'La charge de Ni²⁺ est 2 : elle ne fixe pas le nombre de ligands.'),
      F('Seuls les atomes d’azote peuvent se lier à un ion métallique', 'Les atomes d’oxygène des carboxylates de l’EDTA se lient aussi à l’ion.'),
      V('Chaque atome donneur forme une liaison avec l’ion', 'Un ligand à n atomes donneurs (n-denté) occupe n positions autour de l’ion.'),
    ] } },

  // [PROTO][MILIEU] Erreur visée : « la soude ne change rien au dosage ».
  { id: 'dur-ana-ca-seul', domaine: DOM, titre: 'Deux titrages de la même eau',
    ...presenter({ contexte: 'Une eau contient des ions Ca²⁺ et Mg²⁺. Premier titrage par l’EDTA à pH 10 : volume V₁. Second titrage d’une même prise d’essai, après ajout de soude jusqu’à pH 12 à 13 : Mg²⁺ précipite en hydroxyde Mg(OH)₂, et l’on note V₂ (avec un indicateur adapté).' }),
    q: 'Que prévoit-on pour V₂ ?', options: [
      V('V₂ est plus petit que V₁', 'À pH 12-13, seul Ca²⁺ reste en solution et réagit avec l’EDTA.'),
      F('V₂ est égal à V₁', 'Le magnésium, précipité, ne réagit plus : il faut moins d’EDTA.'),
      F('V₂ est plus grand que V₁', 'Aucun ion n’est ajouté : il ne peut pas falloir plus d’EDTA.'),
      F('V₂ est nul, plus rien ne réagit', 'Les ions Ca²⁺ restent en solution à pH 12-13 et sont titrés.'),
    ],
    justification: { q: 'À quoi sert V₁ − V₂ ?', options: [
      V('Il correspond aux ions Mg²⁺ de la prise d’essai', 'V₁ dose Ca²⁺ + Mg²⁺, V₂ dose Ca²⁺ seul : la différence dose Mg²⁺.'),
      F('Il corrige l’erreur de lecture faite sur la burette', 'La différence a un sens chimique : elle correspond à un ion.'),
      F('Il correspond à la soude versée pour atteindre pH 12', 'La soude n’est pas versée par la burette d’EDTA.'),
    ] } },

  // [PROTO] Erreur visée : « le TH dépend de la prise d'essai ».
  { id: 'dur-ana-prise', domaine: DOM, titre: 'Doubler la prise d’essai',
    ...presenter({ contexte: 'On titre une eau par l’EDTA à pH 10 avec une prise d’essai de 50,0 mL. On refait le titrage de la même eau avec 100,0 mL, sans rien changer d’autre.' }),
    q: 'Que deviennent le volume à l’équivalence et le TH calculé ?', options: [
      F('Le volume ne change pas, le TH est divisé par 2', 'Deux fois plus d’eau contient deux fois plus d’ions : il faut plus d’EDTA.'),
      V('Le volume double, le TH ne change pas', 'n(ions) double, donc V_E double ; mais la concentration de l’eau est la même.'),
      F('Le volume double et le TH double aussi', 'Le TH est une concentration : elle ne dépend pas de la quantité d’eau prélevée.'),
      F('Les deux restent les mêmes qu’avec 50,0 mL', 'Le volume d’EDTA dépend de la quantité d’ions titrée, donc de la prise d’essai.'),
    ],
    justification: { q: 'Pourquoi le TH ne change-t-il pas ?', options: [
      F('Parce que l’EDTA est en excès dans les deux titrages', 'À l’équivalence, l’EDTA n’est pas en excès : il est versé en quantité égale à celle des ions.'),
      V('Le rapport V_E sur V₀ reste le même', '[Ca²⁺] + [Mg²⁺] = frac(c × V_E|V₀) : V_E et V₀ doublent ensemble.'),
      F('Parce que le pH est fixé à 10 par le tampon', 'Le pH fixe la qualité du virage, pas le résultat du calcul.'),
    ] } },

  // [IND][MILIEU] Erreur visée : « l'indicateur vire toujours à l'équivalence ».
  { id: 'dur-ana-sans-mg', domaine: DOM, titre: 'Une eau sans magnésium',
    ...presenter({ contexte: 'On titre à pH 10, avec le NET, une solution qui ne contient que des ions Ca²⁺. Données : le complexe Ca–NET est beaucoup moins stable que le complexe Mg–NET (log K 5,4 contre 7,0) ; le complexe Ca–EDTA reste très stable (log K 10,7).' }),
    q: 'Que prévoit-on pour le virage ?', options: [
      V('Il est plus progressif et un peu précoce', 'Le NET lâche Ca²⁺ dès qu’il en reste peu, avant l’équivalence : V_E lu est un peu trop petit.'),
      F('Il est aussi net qu’avec du magnésium et à l’équivalence', 'Le complexe Ca–NET, peu stable, se défait avant la fin du titrage.'),
      F('Il ne se produit jamais : la solution reste rose', 'Quand tout le calcium est complexé par l’EDTA, le NET libre est bleu.'),
      F('Il arrive après l’équivalence : le TH est surestimé', 'Un complexe indicateur peu stable fait virer trop tôt, pas trop tard.'),
    ],
    justification: { q: 'Comment éviter ce défaut en pratique ?', options: [
      F('En titrant à pH 7, où le NET est plus sensible au calcium', 'À pH 7, les complexes sont moins stables : le virage serait encore moins bon.'),
      V('En ajoutant un peu de complexe Mg–EDTA dans le tampon', 'Il libère des ions Mg²⁺ qui donnent avec le NET un virage net, sans changer V_E.'),
      F('En versant l’EDTA plus vite près de l’équivalence', 'La vitesse de versement ne rend pas le complexe Ca–NET plus stable.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const DUR_VAL = [
  // [PROTO] Erreur visée : confondre mmol/L et °f.
  P({ id: 'dur-val-unite', domaine: DOM, niveau: 2, titre: 'Un TH de 2,84 °f ?', plausible: false,
    ...presenter({ contexte: 'Un titrage à pH 10 donne [Ca²⁺] + [Mg²⁺] = 2,84 mmol/L pour une eau du robinet.',
      liste: [['Définition', '1 °f = 1,0 × 10⁻⁴ mol/L d’ions Ca²⁺ + Mg²⁺']],
      suite: 'Un élève écrit : « TH = 2,84 °f : l’eau est très douce. »' }),
    reperes: [['1 °f', '0,10 mmol/L']],
    estimation: { q: 'Combien vaut 1 °f en mmol/L ?', aide: '1,0 × 10⁻⁴ mol/L = 0,10 × 10⁻³ mol/L.', conclusion: '1 °f = 0,10 mmol/L : 2,84 mmol/L font 28,4 °f, pas 2,84.', options: [
      F('1,0 mmol/L', 'Ce serait 1,0 × 10⁻³ mol/L, dix fois trop.'),
      V('0,10 mmol/L', '1,0 × 10⁻⁴ mol/L = 0,10 mmol/L.'),
      F('0,010 mmol/L', 'Ce serait 1,0 × 10⁻⁵ mol/L, dix fois trop peu.'),
    ] },
    ver: 'TH = frac(2,84 × 10⁻³|1,0 × 10⁻⁴) = 28,4 °f : l’eau est plutôt dure. L’élève a recopié la concentration en mmol/L comme si c’était des degrés français.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû multiplier par la masse molaire du calcium', 'Le TH se calcule en quantité de matière : aucune masse molaire n’intervient.'),
      F('il a oublié de diviser par la prise d’essai', 'La prise d’essai intervient avant : 2,84 mmol/L est déjà une concentration.'),
      V('il a pris des mmol/L pour des degrés français', '1 °f vaut 0,10 mmol/L : il faut multiplier par 10.'),
    ] }),

  // [PROTO] Résultat juste.
  P({ id: 'dur-val-mg-ok', domaine: DOM, niveau: 2, titre: 'Le magnésium par différence', plausible: true,
    ...presenter({ contexte: 'Deux prises d’essai de 50,0 mL d’une eau, EDTA à 0,0100 mol/L.',
      liste: [['pH 10 (Ca²⁺ + Mg²⁺)', 'V₁ = 12,0 mL'], ['pH 12-13 (Ca²⁺ seul)', 'V₂ = 9,0 mL'], ['M(Mg)', '24,3 g/mol']],
      suite: 'Un élève annonce : « L’eau contient 14,6 mg/L d’ions Mg²⁺. »' }),
    reperes: [['Volume dû au magnésium', 'V₁ − V₂']],
    estimation: { q: 'Quelle est la concentration molaire des ions Mg²⁺ ?', aide: 'frac(c × (V₁ − V₂)|V₀) avec V₁ − V₂ = 3,0 mL.', conclusion: '6,0 × 10⁻⁴ mol/L, soit 6,0 × 10⁻⁴ × 24,3 = 0,0146 g/L = 14,6 mg/L : cohérent.', options: [
      V('6,0 × 10⁻⁴ mol/L', 'frac(0,0100 × 3,0|50,0) = 6,0 × 10⁻⁴ mol/L.'),
      F('2,4 × 10⁻³ mol/L', 'C’est le résultat avec V₁ : il contient aussi le calcium.'),
      F('1,80 × 10⁻³ mol/L', 'C’est le calcium (V₂).'),
    ] },
    ver: '[Mg²⁺] = frac(0,0100 × 3,0|50,0) = 6,0 × 10⁻⁴ mol/L ; en masse : 6,0 × 10⁻⁴ × 24,3 = 1,46 × 10⁻² g/L = 14,6 mg/L. Le résultat est juste.',
    q2: 'Pourquoi utiliser V₁ − V₂ ?',
    options: [
      V('V₁ dose Ca²⁺ + Mg²⁺ et V₂ le calcium seul', 'La différence correspond aux seuls ions Mg²⁺.'),
      F('pour retrancher le volume de soude versé', 'La soude n’est pas versée par la burette d’EDTA.'),
      F('pour corriger le volume de la goutte qui fait virer', 'Ces deux volumes sont des volumes équivalents distincts, pas une correction de goutte.'),
    ] }),

  // [IND] Erreur visée : attendre un bleu « bien foncé ».
  P({ id: 'dur-val-depasse', domaine: DOM, niveau: 2, titre: 'Attendre un bleu bien foncé', plausible: false,
    ...presenter({ contexte: 'Titrage d’une eau à pH 10 avec le NET. La solution devient bleu franc à 14,2 mL. L’élève continue de verser « pour être sûr » jusqu’à un bleu plus foncé et note 15,6 mL.',
      suite: 'Il conclut : « J’ai attendu que la couleur ne change plus : mon TH est plus fiable. »' }),
    reperes: [['Premier bleu franc', '14,2 mL'], ['Volume noté', '15,6 mL']],
    estimation: { q: 'De combien le TH calculé est-il trop grand ?', aide: 'Le TH est proportionnel au volume noté : comparez 15,6 et 14,2.', conclusion: 'frac(15,6|14,2) ≈ 1,10 : le TH est surestimé d’environ 10 %.', options: [
      F('de moins de 1 %', 'L’écart de 1,4 mL sur 14,2 mL dépasse largement 1 %.'),
      V('d’environ 10 %', 'frac(15,6 − 14,2|14,2) ≈ 0,10.'),
      F('d’environ 50 %', 'Ce serait le cas avec plus de 21 mL.'),
    ] },
    ver: 'Après l’équivalence, le NET est déjà libre : verser plus d’EDTA ne fait presque plus changer la couleur, mais ajoute de l’EDTA en excès. Le volume noté est trop grand : le TH est surestimé d’environ 10 %. Il faut noter le premier bleu franc, en finissant goutte à goutte.',
    q2: 'Quel volume aurait-il fallu noter ?',
    options: [
      V('le volume du premier bleu franc, soit 14,2 mL', 'C’est le repère de l’équivalence avec le NET.'),
      F('la moyenne des deux volumes, environ 14,9 mL', 'La moyenne mélange un bon repère et un volume trop grand.'),
      F('le volume où la teinte devient violette, avant le bleu', 'La teinte violette précède l’équivalence : on attend le bleu franc.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const DUR_SAPP = [
  {
    id: 'dur-sapp-th', domaine: DOM, titre: 'Dureté d’une eau : choisir les données', noms: ['Concentration totale en ions Ca²⁺ et Mg²⁺', 'Titre hydrotimétrique'],
    gen: () => ({ v0: tire([50.0, 100.0]), c: tire([0.0100, 0.0200]), ve: tire([8.4, 11.6, 13.2, 15.8, 18.4]), v2: tire([5.2, 6.4, 7.0]), ph: 10 }),
    build: epure((p, q) => {
      const conc = p.c * p.ve / p.v0;
      const tokens = {
        v0: tok(`${nbf(p.v0, 1)} mL`, 'Prise d’essai V₀', p.v0, 'mL'), c: tok(`${nbf(p.c, 4)} mol/L`, 'Concentration de l’EDTA', p.c, 'mol/L'),
        ve: tok(`${nbf(p.ve, 1)} mL`, 'Volume à l’équivalence à pH 10', p.ve, 'mL'), v2: tok(`${nbf(p.v2, 1)} mL`, 'Volume à l’équivalence à pH 12-13', p.v2, 'mL'),
        ph: tok('pH 10', 'pH du tampon', 10, ''), mm: tok('24,3 g/mol', 'Masse molaire du magnésium', 24.3, 'g/mol'), deg: tok('1,0 × 10⁻⁴ mol/L', 'Valeur d’un degré français', 1e-4, 'mol/L'),
      };
      const raisons = { v2: 'Le titrage à pH 12-13 dose le calcium seul : il ne sert pas pour Ca²⁺ + Mg²⁺.', mm: 'La masse molaire ne sert pas : TH et concentration sont en quantité de matière.', ph: 'Le pH fixe les conditions du titrage, il n’intervient pas dans le calcul.', deg: 'La valeur du degré français ne sert que pour exprimer le TH.' };
      const texte = ['Une eau est titrée par l’EDTA de concentration ', T('c'), '. À ', T('ph'), ' (NET), pour une prise d’essai de ', T('v0'), ', le volume à l’équivalence vaut ', T('ve'), '. Une seconde prise, à pH 12-13, donne ', T('v2'), '. Données : masse molaire du magnésium ', T('mm'), ' ; un degré français vaut ', T('deg'), '.'];
      return q === 0
        ? { tokens, derivees: ['[Ca²⁺] + [Mg²⁺] = frac(c × V_E|V₀)'], texte: [...texte, ' Quelle est la concentration totale en ions Ca²⁺ et Mg²⁺ ?'], utiles: ['c', 've', 'v0'], raisons: { ...raisons, deg: 'La valeur du degré français ne sert pas pour la concentration en mol/L.' },
          cherche: { bonne: 'La concentration [Ca²⁺] + [Mg²⁺] (en mol/L)', faux: ['Le TH en degrés français', 'La concentration en calcium seul', 'La masse de magnésium par litre'] }, manque: null, solution: { txt: '[Ca²⁺] + [Mg²⁺] = frac(c × V_E|V₀)', val: conc, u: 'mol/L' } }
        : { tokens, derivees: ['TH = frac(c × V_E|V₀ × 1,0 × 10⁻⁴)'], texte: [...texte, ' Quel est le titre hydrotimétrique de l’eau, en °f ?'], utiles: ['c', 've', 'v0', 'deg'], raisons,
          cherche: { bonne: 'Le titre hydrotimétrique TH (en °f)', faux: ['La concentration en calcium seul', 'La concentration en mmol/L', 'Le volume d’EDTA à verser'] }, manque: null, solution: { txt: 'TH = frac(c × V_E|V₀ × 1,0 × 10⁻⁴)', val: conc * 1e4, u: '°f' } };
    }),
  },
];
