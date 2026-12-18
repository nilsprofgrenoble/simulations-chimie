// Exercices ANA, VAL et S'APP de la simulation 452 « Reconnaître une espèce : température de fusion, indice de réfraction, densité, pouvoir rotatoire » (BTS MC, Analyse).
// Préfixe : rgp-. Le REA est la famille « rgp-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Quelles grandeurs physiques caractéristiques d’une espèce chimique peut-on mesurer ? », texte exact) :
//   [BDD] « Extraire d’une banque de données des informations sur les propriétés physiques des espèces chimiques. »
//   [ECA] « Comparer les données tabulées aux valeurs mesurées et interpréter d’éventuels écarts. »
//   [FUS] « Mesurer une température de fusion. » ; [PAL] « Relever la température d’un palier de distillation. »
//   [IND] « Mesurer un indice de réfraction à une température donnée. » ; [DEN] « Mesurer et exploiter des valeurs de densité. »
//   [POL] « Mesurer un pouvoir rotatoire afin de déterminer une concentration, d’identifier une espèce chimique, d’effectuer le suivi temporel d’une transformation chimique. »
//   [BIO] « Citer et exploiter la loi de Biot. »
// Données des tables : valeurs usuelles (CRC Handbook), arrondies ; situations fictives.
import { presenter } from './presenter.js';

const DOM = 'Identifier une espèce : grandeurs physiques caractéristiques';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const RGP_ANA = [
  // [FUS] [ECA] étalonnage du banc.
  { id: 'rgp-ana-etalon', domaine: DOM, titre: 'Un banc Kofler à étalonner',
    ...presenter({ contexte: 'Avant une série de mesures, on dépose sur le banc Kofler un étalon d’acide benzoïque (Tfus = 122 °C) : le curseur placé sur le front de fusion indique 125 °C.' }),
    q: 'Que faire avant de mesurer les échantillons ?', options: [
      F('Rien : 3 °C d’écart est négligeable', 'Tous les résultats seraient décalés de 3 °C.'),
      V('Régler l’index sur 122 °C avec l’étalon', 'C’est l’étalonnage : on corrige l’appareil avec une substance de Tfus connue.'),
      F('Retirer 3 °C seulement aux résultats supérieurs à 122 °C', 'Le décalage concerne toutes les lectures.'),
      F('Remplacer l’acide benzoïque par un échantillon inconnu', 'Un étalon doit avoir une Tfus connue.'),
    ],
    justification: { q: 'Pourquoi choisir un étalon de Tfus proche de celle attendue ?', options: [
      V('L’étalonnage est plus juste près de lui', 'Le gradient du banc n’est pas parfaitement régulier.'),
      F('Pour que l’étalon fonde plus vite', 'La vitesse n’est pas en cause.'),
      F('Parce que le banc n’a qu’une seule graduation', 'Il est gradué sur toute sa longueur.'),
    ] } },

  // [PAL] influence de la pression.
  { id: 'rgp-ana-pression', domaine: DOM, titre: 'Un palier à la montagne',
    ...presenter({ contexte: 'Dans un laboratoire en altitude (pression 900 hPa), le palier de distillation de l’éthanol pur se situe à 75 °C, alors que la table indique 78,4 °C sous 1 013 hPa.' }),
    q: 'Comment expliquer cet écart ?', options: [
      F('L’éthanol est impur', 'Une impureté volatile ne donne pas un palier net plus bas de cette façon.'),
      F('Le thermomètre est forcément faux', 'L’écart s’explique sans erreur d’appareil.'),
      V('La pression est plus basse', 'Sous une pression plus faible, un liquide bout à plus basse température.'),
    ],
    justification: { q: 'Que noter avec un palier de distillation ?', options: [
      V('La pression du jour', 'Teb dépend de la pression : on la note pour comparer aux tables.'),
      F('La couleur du distillat', 'Elle n’intervient pas dans Teb.'),
      F('Le volume du ballon', 'Il n’intervient pas dans Teb.'),
    ] } },

  // [IND] température des prismes.
  { id: 'rgp-ana-indice-t', domaine: DOM, titre: 'Mesurer l’indice un jour de canicule',
    ...presenter({ contexte: 'Un jour de canicule, les prismes du réfractomètre sont à 30 °C. On mesure l’indice d’un cyclohexane pur (n²⁰D = 1,4262 dans les tables).' }),
    q: 'Quelle valeur lira-t-on environ ?', options: [
      F('1,4262 exactement', 'L’indice dépend de la température.'),
      V('Un peu moins, vers 1,4217', 'L’indice baisse d’environ 4,5 × 10⁻⁴ par degré : 10 °C de plus, environ −0,0045.'),
      F('Un peu plus, vers 1,4307, car il chauffe', 'L’indice diminue quand la température augmente.'),
    ],
    justification: { q: 'Pourquoi l’indice baisse-t-il quand T monte ?', options: [
      F('Le liquide se colore', 'Il reste incolore.'),
      V('Le liquide se dilate', 'Il devient moins dense : la lumière y est moins ralentie.'),
      F('Les prismes se rayent', 'Aucun rapport.'),
    ] } },

  // [DEN] densité ou masse volumique.
  { id: 'rgp-ana-densite', domaine: DOM, titre: 'Densité ou masse volumique ?',
    ...presenter({ contexte: 'Un technicien mesure au pycnomètre, à 20 °C, une densité d = 0,867 pour du toluène. Une table indique ρ = 0,867 g/mL.' }),
    q: 'Quelle différence entre ces deux grandeurs ?', options: [
      F('Aucune : ce sont les mêmes', 'L’une a une unité, l’autre non.'),
      F('La densité s’exprime toujours en g/L', 'La densité est sans unité.'),
      V('d est sans unité ; ρ est en g/mL', 'd = ρ / ρ(eau) : les valeurs sont proches car ρ(eau) ≈ 1 g/mL.'),
    ],
    justification: { q: 'Pourquoi le pycnomètre donne-t-il une densité ?', options: [
      V('On compare au même volume d’eau', 'On fait le rapport de deux masses.'),
      F('On mesure directement un volume', 'Le volume n’est pas mesuré.'),
      F('On chauffe le liquide', 'Il est à 20 °C.'),
    ] } },

  // [POL] identifier par le signe.
  { id: 'rgp-ana-carvone', domaine: DOM, titre: 'Menthe ou carvi ?',
    ...presenter({ contexte: 'La carvone de la menthe verte est l’énantiomère (R), lévogyre ([α] ≈ −61) ; celle du carvi est l’énantiomère (S), dextrogyre ([α] ≈ +61). Les deux ont même Teb, même indice et même densité.' }),
    q: 'Quelle mesure permet de savoir quelle carvone on a ?', options: [
      F('La température d’ébullition', 'Elle est la même pour deux énantiomères.'),
      F('L’indice de réfraction', 'Il est le même pour deux énantiomères.'),
      V('Le pouvoir rotatoire', 'Deux énantiomères dévient la lumière polarisée d’angles opposés.'),
    ],
    justification: { q: 'Qu’observera-t-on pour la carvone de menthe ?', options: [
      V('Un angle α négatif', 'Elle est lévogyre.'),
      F('Un angle α positif', 'C’est la carvone du carvi.'),
      F('Un angle nul', 'Elle est chirale et pure.'),
    ] } },

  // [POL] suivi temporel.
  { id: 'rgp-ana-suivi', domaine: DOM, titre: 'Suivre une réaction sans prélever',
    ...presenter({ contexte: 'On veut suivre l’hydrolyse du saccharose (dextrogyre) en glucose et fructose (mélange final lévogyre). On place le mélange réactionnel dans le tube du polarimètre et on relève α toutes les 5 minutes.' }),
    q: 'Pourquoi cette méthode convient-elle au suivi ?', options: [
      F('α reste toujours nul pendant toute la réaction', 'Il varie, du positif au négatif.'),
      V('α varie avec la composition, sans prélever', 'Chaque angle correspond à un avancement.'),
      F('Le polarimètre arrête la réaction', 'La lumière ne l’arrête pas.'),
    ],
    justification: { q: 'Quel paramètre doit rester constant pendant le suivi ?', options: [
      F('La couleur de la lampe et son intensité', 'Elle est fixée par la lampe à sodium.'),
      V('La température', 'Elle influe sur la vitesse et sur α.'),
      F('L’heure de la mesure', 'C’est précisément ce qui varie.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const RGP_VAL = [
  // [ECA] fusion étalée.
  P({ id: 'rgp-val-fusion', domaine: DOM, niveau: 1, titre: 'Acétanilide pur ?', plausible: false,
    ...presenter({ contexte: 'Un produit de synthèse commence à fondre à 108 °C et finit à 112 °C sur le banc Kofler étalonné. Table : acétanilide, Tfus = 114 °C.', suite: 'Un élève conclut : « C’est de l’acétanilide pur. »' }),
    reperes: [['fusion observée', '108 à 112 °C'], ['table', '114 °C']],
    estimation: { q: 'Comment fond un corps pur ?', aide: 'Comparez avec la table et regardez l’étendue de la fusion.', conclusion: 'Un corps pur fond nettement, à la valeur des tables ; ici la fusion est plus basse et étalée sur 4 °C.', options: [
      V('Nettement, à la valeur des tables', 'Sur un ou deux degrés au plus.'),
      F('Toujours sur 4 à 5 °C, même s’il est pur', 'C’est le signe d’une impureté.'),
      F('Toujours plus bas que la table', 'Pas si le banc est étalonné.'),
    ] },
    ver: 'Fusion abaissée et étalée : le produit est probablement de l’acétanilide impur. Il faut le purifier (recristallisation) avant de conclure.',
    q2: 'Que faire ?',
    options: [
      F('Rien : valider tel quel le lot de produit', 'Il est impur.'),
      V('Recristalliser puis remesurer', 'Une fusion nette à 114 °C confirmera.'),
      F('Mesurer sa couleur', 'Elle ne renseigne pas sur la pureté ici.'),
    ] }),

  // [IND] correction juste.
  P({ id: 'rgp-val-indice', domaine: DOM, niveau: 2, titre: 'Indice ramené à 20 °C', plausible: true,
    ...presenter({ contexte: 'On lit n = 1,3588 à 26 °C pour un liquide. On admet que l’indice baisse de 4,5 × 10⁻⁴ par degré.', suite: 'Le technicien écrit : « n²⁰ ≈ 1,3615 : compatible avec l’éthanol (1,3611). »' }),
    reperes: [['n lu', '1,3588 à 26 °C'], ['correction', '4,5 × 10⁻⁴ par °C']],
    estimation: { q: 'Faut-il ajouter ou retirer la correction ?', aide: 'À 20 °C, plus froid, l’indice est…', conclusion: 'Plus grand : on ajoute 6 × 4,5 × 10⁻⁴ ≈ 0,0027.', options: [
      V('L’ajouter', 'À 20 °C, l’indice est plus grand qu’à 26 °C.'),
      F('La retirer', 'On s’éloignerait de 20 °C.'),
      F('Aucune correction à faire', 'L’indice dépend de T.'),
    ] },
    ver: 'n²⁰ = 1,3588 + 0,0027 = 1,3615 : compatible avec l’éthanol (écart de 4 × 10⁻⁴, de l’ordre de l’incertitude). Sans correction, on aurait conclu à tort à l’acétone (1,3588).',
    q2: 'Que faire pour confirmer ?',
    options: [
      F('Rien : l’indice de réfraction suffit toujours', 'Une seule grandeur suffit rarement.'),
      V('Mesurer une autre grandeur (Teb, d)', 'On confronte plusieurs grandeurs.'),
      F('Mesurer l’indice à 40 °C', 'On compliquerait la comparaison.'),
    ] }),

  // [BIO] tube en cm.
  P({ id: 'rgp-val-biot', domaine: DOM, niveau: 2, titre: 'Un sirop à 0,006 g/mL ?', plausible: false,
    ...presenter({ contexte: 'Un sirop de saccharose ([α] = +66,5) donne α = +8,0° dans un tube de 2 dm.', suite: 'Un élève écrit : « c = frac(8,0|66,5 × 20) ≈ 0,006 g/mL. »' }),
    reperes: [['α', '+8,0°'], ['tube', '2 dm = 20 cm']],
    estimation: { q: 'Dans la loi de Biot, ℓ s’exprime en…', aide: 'Le pouvoir rotatoire spécifique est en °·dm⁻¹·g⁻¹·mL.', conclusion: 'ℓ en dm : 2, pas 20.', options: [
      F('cm', 'C’est l’erreur de l’élève.'),
      V('dm', 'Unité imposée par [α].'),
      F('m', 'Ce n’est pas l’unité de [α].'),
    ] },
    ver: 'c = frac(8,0|66,5 × 2) ≈ 0,060 g/mL : la valeur de l’élève est 10 fois trop petite (ℓ pris en cm).',
    q2: 'Quelle est la bonne valeur ?',
    options: [
      V('0,060 g/mL', 'Soit environ 60 g/L.'),
      F('0,6 g/mL', 'Un facteur 10 en trop.'),
      F('1 064 g/mL', 'On a multiplié au lieu de diviser.'),
    ] }),

  // [DEN] densité trop forte.
  P({ id: 'rgp-val-densite', domaine: DOM, niveau: 1, titre: 'Un propan-2-ol de densité 0,83 ?', plausible: false,
    ...presenter({ contexte: 'Un flacon de propan-2-ol (table : ρ = 0,786 g/mL ; n²⁰ = 1,3776) donne au pycnomètre d = 0,830 et n²⁰ = 1,3760.', suite: 'Un élève conclut : « Le produit est pur ; l’écart vient de l’incertitude du pycnomètre. »' }),
    reperes: [['d mesurée', '0,830'], ['table', '0,786 g/mL']],
    estimation: { q: 'L’écart de densité est d’environ…', aide: 'Comparez 0,830 et 0,786.', conclusion: 'Environ 5 % : bien plus que l’incertitude d’un pycnomètre (quelques millièmes).', options: [
      F('0,05 %', 'C’est 100 fois moins.'),
      V('5 %', '0,044 sur 0,786.'),
      F('50 %', 'C’est 10 fois plus.'),
    ] },
    ver: 'Un tel écart ne vient pas de l’incertitude : le produit contient probablement de l’eau (plus dense et d’indice plus faible : l’indice, un peu plus bas que la table, va dans le même sens ; le propan-2-ol est très hygroscopique). Le produit n’est pas pur.',
    q2: 'Que faire ?',
    options: [
      F('Valider le flacon', 'Il ne correspond pas aux tables.'),
      V('Doser l’eau ou sécher le produit', 'Puis remesurer.'),
      F('Mesurer seulement l’indice de réfraction', 'Il faut confirmer l’hypothèse de l’eau.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const nbf = (v, d) => Number(v).toFixed(d).replace('.', ',');

export const RGP_SAPP = [
  {
    id: 'rgp-sapp-donnees', domaine: DOM, titre: 'Densité et pouvoir rotatoire : choisir les données utiles', noms: ['Densité au pycnomètre', 'Concentration par la loi de Biot'],
    gen: () => ({ m0: tire([24.815, 25.312, 26.047]), V: tire([24.9, 25.0]), rho: tire([0.779, 0.867, 0.902]), T: tire([20]), h: tire([45, 60]), teb: tire([80, 111]),
      a: tire([5.3, 8.0, 13.3]), l: tire([1, 2]), lam: tire([589]), tp: tire([20, 22]), vt: tire([10, 25]), col: tire(['incolore']) }),
    build: epure((p, q) => {
      if (q === 0) {
        const m1 = Math.round((p.m0 + 0.9982 * p.V) * 1000) / 1000, m2 = Math.round((p.m0 + p.rho * p.V) * 1000) / 1000;
        const tokens = {
          m0: tok(`${nbf(p.m0, 3)} g`, 'Masse du pycnomètre vide et sec', p.m0, 'g'), m1: tok(`${nbf(m1, 3)} g`, 'Masse du pycnomètre plein d’eau', m1, 'g'), m2: tok(`${nbf(m2, 3)} g`, 'Masse du pycnomètre plein du liquide', m2, 'g'),
          V: tok(`${nbf(p.V, 1)} mL`, 'Volume nominal du pycnomètre', p.V, 'mL'), T: tok(`${p.T} °C`, 'Température des pesées', p.T, '°C'), h: tok(`${p.h} min`, 'Durée de la mise en température', p.h, 'min'), teb: tok(`${p.teb} °C`, 'Température d’ébullition du liquide', p.teb, '°C'),
        };
        const texte = ['Un pycnomètre de ', T('V'), ', thermostaté ', T('h'), ' à ', T('T'), ', pèse ', T('m0'), ' vide et sec, ', T('m1'), ' plein d’eau et ', T('m2'), ' plein d’un liquide qui bout à ', T('teb'), '. Quelle est la densité du liquide ?'];
        return { tokens, derivees: ['d = frac(m₂ − m₀|m₁ − m₀)'], texte, utiles: ['m0', 'm1', 'm2'],
          raisons: { V: 'Le volume nominal n’est pas assez précis : la pesée d’eau donne le volume réel.', h: 'La durée de mise en température est une condition opératoire.', teb: 'La température d’ébullition sert à identifier, pas à calculer d.', T: 'La température doit être notée pour comparer aux tables, mais n’entre pas dans le calcul.' },
          cherche: { bonne: 'La densité d du liquide (sans unité)', faux: ['La masse du liquide', 'Le volume du pycnomètre', 'La masse volumique de l’eau'] }, manque: null,
          solution: { txt: 'd = frac(m₂ − m₀|m₁ − m₀)', val: (m2 - p.m0) / (m1 - p.m0), u: '' } };
      }
      const tokens = {
        a: tok(`+${nbf(p.a, 1)}°`, 'Angle mesuré au polarimètre', p.a, '°'), l: tok(`${p.l} dm`, 'Longueur du tube', p.l, 'dm'), sp: tok('+66,5 °·dm⁻¹·g⁻¹·mL', 'Pouvoir rotatoire spécifique du saccharose', 66.5, '°·dm⁻¹·g⁻¹·mL'),
        lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lampe à sodium', p.lam, 'nm'), tp: tok(`${p.tp} °C`, 'Température de la mesure', p.tp, '°C'), vt: tok(`${p.vt} mL`, 'Volume de solution dans le tube', p.vt, 'mL'),
      };
      const texte = ['Une solution de saccharose (pouvoir rotatoire spécifique ', T('sp'), ') remplit un tube de ', T('l'), ' contenant ', T('vt'), '. À ', T('tp'), ', avec une lampe à sodium (', T('lam'), '), on mesure α = ', T('a'), '. Quelle est la concentration en masse de saccharose ?'];
      return { tokens, derivees: ['c = frac(α|[α] × ℓ)'], texte, utiles: ['a', 'l', 'sp'],
        raisons: { lam: 'La longueur d’onde est celle des tables ([α] mesuré à 589 nm) : c’est une condition, pas une donnée du calcul.', tp: 'La température doit être celle des tables ; elle n’entre pas dans le calcul.', vt: 'Le volume du tube n’intervient pas : seule sa longueur compte.' },
        cherche: { bonne: 'La concentration en masse c (g/mL)', faux: ['Le pouvoir rotatoire spécifique', 'L’angle de rotation', 'La masse de saccharose dans le tube'] }, manque: null,
        solution: { txt: 'c = frac(α|[α] × ℓ)', val: p.a / (66.5 * p.l), u: 'g/mL' } };
    }),
  },
];
