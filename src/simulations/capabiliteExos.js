// Exercices ANA, VAL et S'APP de la simulation 432 « Tolérance, capabilité et décision de conformité » (BTS Métiers de la chimie, Mesures et fiabilité).
// Préfixe : tcp-. Le REA est la famille « tcp-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, S5, texte exact) :
//   [TOL]   « Associer la tolérance à la variabilité des caractéristiques d'un produit. »
//   [VAR]   « Distinguer la variabilité du processus de fabrication de la variabilité du processus de mesure. »
//   [BESOIN] « Identifier le besoin de mesure à partir d'un cahier des charges ou une demande client (tolérance, capabilité…). »
//   [CAP]   « Relier la capabilité d'une méthode ou d'un moyen de mesure à la tolérance et à l'incertitude cible du processus de mesure. »
//   [DEC]   « Comparer le résultat du mesurage à une spécification afin de prendre une décision. »
// La relation de capabilité est toujours donnée dans l'énoncé (relation fournie : C_m = frac(IT|4 × U), capable si C_m ≥ 1).
import { presenter } from './presenter.js';

const DOM = 'Tolérance, capabilité et décision de conformité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const REL = 'Relation fournie par le laboratoire (une convention, pas une loi) : C_m = frac(IT|4 × U), où C_m est l’indice de capabilité, IT l’intervalle de tolérance et U = 2 × u l’incertitude élargie ; la mesure est capable si C_m ≥ 1.';
const REGLE = 'Règle de décision : conforme si tout l’intervalle de x − U à x + U est dans la tolérance, non conforme s’il est entièrement dehors, zone de doute sinon.';

// ───────────────────────────── ANA ─────────────────────────────
export const TCP_ANA = [
  // [VAR] Erreur visée : croire que doser plusieurs produits mesure la variabilité de la méthode.
  { id: 'tcp-ana-meme-produit', domaine: DOM, titre: 'Isoler la variabilité de la mesure',
    ...presenter({ contexte: 'Un laboratoire veut connaître la seule variabilité de sa méthode de dosage du chlorure dans des flacons de saumure, sans y mêler les écarts de fabrication entre flacons.' }),
    q: 'Quelle expérience faut-il faire ?', options: [
      F('Doser une fois chacun 20 flacons différents du même lot', 'Les écarts mélangeraient fabrication (flacons différents) et mesure.'),
      V('Doser 10 fois un même flacon bien homogénéisé', 'Le produit ne change pas : seuls les écarts de la mesure apparaissent.'),
      F('Doser une fois un flacon de chacun des 10 derniers lots', 'Des lots différents ajoutent encore la variabilité de fabrication entre lots.'),
      F('Comparer la valeur moyenne du lot à la valeur cible', 'Cette comparaison parle de la cible, pas de la dispersion de la méthode.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Parce que 10 mesures suffisent toujours à connaître u exactement', 'Avec 10 mesures, l’écart-type reste incertain ; ce n’est pas la raison du choix.'),
      F('Parce qu’un flacon unique est forcément conforme à la cible', 'Le flacon peut s’écarter de la cible : peu importe, il reste le même à chaque mesure.'),
      V('Le même échantillon ne varie pas : seule la mesure varie', 'C’est la variabilité du processus de mesure seul.'),
    ] } },

  // [TOL] Erreur visée : « la tolérance ne dépend pas de la dispersion de la fabrication ».
  { id: 'tcp-ana-fab', domaine: DOM, titre: 'Une fabrication plus dispersée',
    ...presenter({ contexte: 'Des comprimés doivent contenir 500 mg ± 25 mg de paracétamol. L’écart-type de fabrication passe de 6 mg à 12 mg après un réglage de la machine, la moyenne restant à 500 mg.' }),
    q: 'Que prévoit-on pour la part de comprimés hors tolérance ?', options: [
      V('Elle augmente : de l’ordre de quelques pour cent', 'Avec 12 mg, 25 mg ne représente plus que 2 écarts-types environ : quelques % des comprimés sortent.'),
      F('Elle ne change pas, la moyenne est toujours 500 mg', 'La moyenne ne suffit pas : la dispersion fait sortir les comprimés éloignés.'),
      F('Elle diminue, car les comprimés sont plus variés', 'Plus de variabilité, c’est plus de comprimés loin de la cible.'),
      F('Elle devient nulle si la mesure est capable', 'La capabilité concerne la mesure ; elle ne change pas la teneur des comprimés.'),
    ],
    justification: { q: 'Quelle idée permet de conclure ?', options: [
      F('La tolérance s’élargit quand la fabrication est plus dispersée', 'La tolérance est fixée par le client ; elle ne suit pas la machine.'),
      V('On compare la tolérance à la variabilité des produits', 'Plus l’écart-type est grand devant la tolérance, plus la cloche déborde des limites.'),
      F('Seule la moyenne des produits compte pour la conformité', 'Chaque produit est jugé : la dispersion compte autant que la moyenne.'),
    ] } },

  // [BESOIN][CAP] Erreur visée : « l'incertitude cible ne dépend pas de la tolérance ».
  { id: 'tcp-ana-cible', domaine: DOM, titre: 'Un client plus exigeant',
    ...presenter({ contexte: `Un client resserre la tolérance d’un produit : de ± 5 % à ± 2,5 % autour de la cible. ${REL}` }),
    q: 'Que devient l’incertitude élargie maximale acceptable pour la mesure ?', options: [
      F('Elle reste la même : la méthode n’a pas changé', 'L’incertitude cible vient du cahier des charges, pas de la méthode.'),
      F('Elle double, car le client est plus exigeant', 'Une tolérance plus étroite demande une mesure plus fine, pas plus grossière.'),
      V('Elle est divisée par deux', 'U_max = frac(IT|4) : si IT est divisé par 2, U_max aussi.'),
      F('Elle est divisée par quatre, à cause du facteur 4 de la relation', 'Le facteur 4 est le même avant et après : seul IT change, divisé par 2.'),
    ],
    justification: { q: 'Que risque le laboratoire s’il garde sa méthode actuelle ?', options: [
      V('Qu’elle ne soit plus capable : trop de résultats en doute', 'Avec la même U et un IT deux fois plus petit, C_m est divisé par 2.'),
      F('Que ses résultats deviennent faux, même s’ils étaient justes', 'Les résultats ne deviennent pas faux : c’est leur incertitude qui devient trop grande.'),
      F('Rien : un résultat proche de la cible reste toujours conforme', 'Avec une incertitude trop grande, même un résultat proche de la cible peut rester en doute.'),
    ] } },

  // [DEC] Erreur visée : « même résultat, même décision quelle que soit l'incertitude ».
  { id: 'tcp-ana-doute', domaine: DOM, titre: 'Même résultat, incertitude double',
    ...presenter({ contexte: `Tolérance : 475 à 525 mg. Deux laboratoires trouvent le même résultat x = 515 mg ; l’un annonce U = 6 mg, l’autre U = 12 mg. ${REGLE}` }),
    q: 'Quelles décisions prennent-ils ?', options: [
      F('La même pour les deux, car x est le même', 'La décision dépend de tout l’intervalle, donc de U.'),
      F('Non conforme pour les deux, car 515 mg est loin de 500 mg', '515 mg est dans la tolérance : seule la position de l’intervalle compte.'),
      F('Zone de doute pour le premier, conforme pour le second', 'C’est l’inverse : le grand intervalle est celui qui déborde.'),
      V('Conforme pour le premier, zone de doute pour le second', '509-521 mg est dedans ; 503-527 mg déborde de LTS = 525 mg.'),
    ],
    justification: { q: 'Que montre cet exemple ?', options: [
      V('Une incertitude plus grande laisse plus de résultats en doute', 'Près des limites, une mesure peu capable laisse plus de résultats en doute.'),
      F('Le second laboratoire a fait une erreur de calcul sur son résultat x', 'Les deux trouvent 515 mg : la différence vient seulement de U.'),
      F('La tolérance du client dépend du laboratoire choisi', 'La tolérance est la même pour les deux ; la décision diffère à cause de U.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const TCP_VAL = [
  // [DEC] Erreur visée : juger par rapport à la cible au lieu de la tolérance.
  P({ id: 'tcp-val-cible', domaine: DOM, niveau: 1, titre: 'Loin de la cible, donc non conforme ?', plausible: false,
    ...presenter({ contexte: `Spécification : 250 mg ± 10 mg de vitamine C par comprimé. ${REGLE}`,
      liste: [['Résultat', 'x = 256 mg'], ['Incertitude élargie', 'U = 2 mg']],
      suite: 'Un élève conclut : « 256 mg n’est pas égal à 250 mg : le comprimé est non conforme. »' }),
    reperes: [['Tolérance', '240 à 260 mg']],
    estimation: { q: 'Entre quelles valeurs se trouve très probablement la teneur vraie ?', aide: 'Calculez x − U et x + U.', conclusion: 'Entre 254 et 258 mg : tout l’intervalle est dans la tolérance (240 à 260 mg), le comprimé est conforme.', options: [
      F('entre 248 et 252 mg', 'C’est la cible ± U, pas le résultat ± U.'),
      V('entre 254 et 258 mg', 'x − U = 254 mg ; x + U = 258 mg.'),
      F('entre 240,0 et 260,0 mg', 'C’est la tolérance du client, pas l’intervalle du résultat.'),
    ] },
    ver: 'L’intervalle 254-258 mg est entièrement dans la tolérance 240-260 mg : le comprimé est conforme. On ne compare pas le résultat à la cible, mais à la tolérance.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il compare x à la cible au lieu de la tolérance', 'La tolérance définit ce qui est acceptable : 256 mg en fait partie.'),
      F('il aurait dû arrondir le résultat à 250 mg', 'On n’arrondit pas un résultat vers la cible pour décider.'),
      F('il a oublié de doubler l’incertitude élargie avant de conclure', 'U est déjà l’incertitude élargie (k = 2) : on ne la double pas.'),
    ] }),

  // [CAP] Calcul juste.
  P({ id: 'tcp-val-cm-ok', domaine: DOM, niveau: 1, titre: 'Une méthode capable', plausible: true,
    ...presenter({ contexte: `Tolérance d’un titre massique : 12,0 % ± 1,0 %. La méthode a une incertitude-type u = 0,20 %. ${REL}`,
      suite: 'Un élève écrit : « IT = 2,0 % ; U = 0,40 % ; C_m = 1,25 : la méthode est capable. »' }),
    reperes: [['IT', 'LTS − LTI'], ['U', '2 × u']],
    estimation: { q: 'Que vaut 4 × U ?', aide: 'U = 2 × 0,20 % = 0,40 %.', conclusion: '4 × U = 1,6 % < IT = 2,0 % : C_m = IT / (4 × U) = 2,0 / 1,6 = 1,25 ≥ 1, capable.', options: [
      V('1,6 %', '4 × 0,40 % = 1,6 %.'),
      F('0,80 %', 'C’est 4 × u : la relation utilise U.'),
      F('3,2 %', 'C’est 8 × U.'),
    ] },
    ver: 'IT = 13,0 − 11,0 = 2,0 % ; U = 0,40 % ; C_m = frac(2,0|4 × 0,40) = 1,25 ≥ 1 : la méthode est capable. Le calcul et la conclusion sont justes.',
    q2: 'Que signifie C_m ≥ 1 ici ?',
    options: [
      F('que tous les produits fabriqués sont bien dans la tolérance', 'C_m juge la mesure, pas la fabrication.'),
      V('que l’incertitude est assez petite devant la tolérance', 'U ne dépasse pas le quart de IT : peu de résultats resteront en doute.'),
      F('que le résultat du dosage est exactement juste', 'Une mesure capable garde une incertitude ; elle n’est pas exacte.'),
    ] }),

  // [VAR] Erreur visée : soustraire les écarts-types au lieu des variances.
  P({ id: 'tcp-val-soustraire', domaine: DOM, niveau: 2, titre: 'Retirer la mesure de la dispersion totale', plausible: false,
    ...presenter({ contexte: 'Vingt comprimés différents donnent un écart-type de 10,0 mg. Dix dosages d’un même comprimé donnent un écart-type de 6,0 mg (variabilité de la mesure). Fabrication et mesure sont indépendantes : leurs variances (carrés des écarts-types) s’additionnent.',
      suite: 'Un élève écrit : « Écart-type de fabrication : 10,0 − 6,0 = 4,0 mg. »' }),
    reperes: [['Relation', '(total)² = (fabrication)² + (mesure)²']],
    estimation: { q: 'Que vaut (fabrication)² ?', aide: '10,0² − 6,0².', conclusion: '100 − 36 = 64 mg², donc fabrication = 8,0 mg, pas 4,0 mg.', options: [
      F('16 mg²', 'C’est 4,0² : le résultat de l’élève au carré.'),
      V('64 mg²', '100 − 36 = 64.'),
      F('136 mg²', 'C’est la somme des carrés : on retire la mesure, on ne l’ajoute pas.'),
    ] },
    ver: 'Ce sont les variances qui s’additionnent : écart-type de fabrication = √(10,0² − 6,0²) = √64 = 8,0 mg. La soustraction directe des écarts-types (4,0 mg) sous-estime la variabilité de fabrication.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû additionner les deux écarts-types entre eux', '10,0 + 6,0 n’a pas de sens ici : on cherche une partie du total.'),
      V('il a soustrait les écarts-types au lieu de leurs carrés', 'On retire 6,0² de 10,0², puis on prend la racine.'),
      F('il aurait dû diviser 10,0 par 6,0', 'Un rapport d’écarts-types ne donne pas l’écart-type de fabrication.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const TCP_SAPP = [
  {
    id: 'tcp-sapp-capabilite', domaine: DOM, titre: 'Capabilité d’une méthode : choisir les données', noms: ['Indice de capabilité', 'Incertitude élargie maximale'],
    gen: () => ({ c: tire([250, 500, 400]), t: tire([10, 15, 20, 25]), u: tire([2.0, 2.5, 3.0, 4.0, 5.0]), x: tire([248, 503, 395]), n: tire([10, 12]) }),
    build: epure((p, q) => {
      const it = 2 * p.t, U = 2 * p.u;
      const tokens = {
        c: tok(`${p.c} mg`, 'Cible de la spécification', p.c, 'mg'), t: tok(`± ${p.t} mg`, 'Tolérance autour de la cible', p.t, 'mg'),
        u: tok(`${nbf(p.u, 1)} mg`, 'Incertitude-type de la méthode', p.u, 'mg'), k: tok('k = 2', 'Facteur d’élargissement', 2, ''),
        x: tok(`${p.x} mg`, 'Résultat d’un dosage', p.x, 'mg'), n: tok(`${p.n} dosages`, 'Nombre de dosages de répétabilité', p.n, ''), q4: tok('(4 × U)', 'Dénominateur de la relation de capabilité', 4, ''),
      };
      const raisons = { x: 'Un résultat de dosage ne sert pas à juger la capabilité de la méthode.', n: 'Le nombre de dosages a déjà servi à estimer u.', c: 'La cible ne change pas la largeur de la tolérance.' };
      const texte = ['Un produit doit contenir ', T('c'), ' ', T('t'), '. La méthode de dosage a une incertitude-type ', T('u'), ', estimée sur ', T('n'), ' ; on élargit avec ', T('k'), '. Un dosage a donné ', T('x'), '. Convention du laboratoire (relation fournie) : C_m = IT / ', T('q4'), ', avec U = k × u ; la méthode est capable si C_m ≥ 1.'];
      return q === 0
        ? { tokens, derivees: ['C_m = frac(IT|4 × U), avec IT = 2 × tolérance et U = k × u'], texte: [...texte, ' Quel est l’indice de capabilité de la méthode ?'], utiles: ['t', 'u', 'k', 'q4'], raisons,
          cherche: { bonne: 'L’indice de capabilité C_m (sans unité)', faux: ['L’incertitude-type de la méthode', 'La décision sur le dosage', 'L’intervalle de tolérance seul'] }, manque: null, solution: { txt: 'C_m = frac(IT|4 × U)', val: it / (4 * U), u: '' } }
        : { tokens, derivees: ['U_max = frac(IT|4), avec IT = 2 × tolérance'], texte: [...texte, ' Quelle incertitude élargie maximale le cahier des charges accepte-t-il ?'], utiles: ['t', 'q4'], raisons: { ...raisons, u: 'L’incertitude de la méthode ne fixe pas l’incertitude cible : celle-ci vient de la tolérance.', k: 'Le facteur d’élargissement sert à calculer U de la méthode, pas U_max.' },
          cherche: { bonne: 'L’incertitude élargie maximale U_max (en mg)', faux: ['L’incertitude élargie de la méthode', 'L’indice de capabilité', 'La tolérance du client'] }, manque: null, solution: { txt: 'U_max = frac(IT|4)', val: it / 4, u: 'mg' } };
    }),
  },
];
