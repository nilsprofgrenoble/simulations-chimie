// Exercices ANA, VAL et S'APP de la simulation 442 « Linéarité d'une méthode : écart à la droite et test de Fisher » (BTS Métiers de la chimie, Mesures et fiabilité).
// Préfixe : lin-. Le REA est la famille « lin-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact) :
//   [LIN] « Estimer visuellement ou par un test donné, le domaine de linéarité d’une méthode. »
//   [REP] « Réaliser des essais dans des conditions de répétabilité et de reproductibilité intra-laboratoire. »
//   [ANOVA] (mathématiques) « on présente sur des exemples l’analyse de la variance et le test de Fisher […] décomposition de la variance totale […] test de Fisher, fondé sur leur rapport. »
//   [R2] (mathématiques) coefficient de corrélation linéaire « pour comparer la qualité de deux ajustements » ; [TEST] « Analyser les risques d’erreur de première et de seconde espèce associés à la prise de décision. »
// Le test est toujours donné dans l'énoncé (critère fourni) ; F_table est donné ou lu dans une table.
import { presenter } from './presenter.js';
import { fTable } from './lineariteModele.js';

const DOM = 'Linéarité d’une méthode';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const nbf = (v, d = 2) => Number(v).toFixed(d).replace('.', ',');
const TEST = 'Test donné : F_exp = frac(s_lin²|s_rep²), où s_lin² est la variance associée à l’écart des moyennes de chaque niveau à la droite et s_rep² la variance de répétabilité (fioles d’un même niveau) ; on rejette la linéarité si F_exp dépasse F_table (risque 5 %, ddl₁ = p − 2, ddl₂ = N − p, p niveaux, N fioles en tout).';

// ───────────────────────────── ANA ─────────────────────────────
export const LIN_ANA = [
  // [ANOVA][TEST] Erreur visée : croire que la dispersion n'influe pas sur le test.
  { id: 'lin-ana-dispersion', domaine: DOM, titre: 'Des fioles plus dispersées',
    ...presenter({ contexte: `Deux techniciens préparent la même gamme de 7 niveaux, 3 fioles indépendantes par niveau, avec la même méthode. Les moyennes de chaque niveau s’écartent de la droite de la même façon, mais les fioles du second technicien sont trois fois plus dispersées. ${TEST}` }),
    q: 'Que devient F_exp pour le second technicien ?', options: [
      F('Il reste le même, car la méthode est la même', 'Le dénominateur s_rep² dépend de la dispersion des fioles : il change.'),
      F('Il augmente, car il y a plus d’écart entre les fioles', 'Plus de dispersion augmente le dénominateur : en général F_exp diminue.'),
      V('Il diminue nettement, car s_rep² augmente', 'Une dispersion trois fois plus grande donne une variance de répétabilité environ neuf fois plus grande.'),
      F('Il devient nul', 'F_exp diminue, mais il ne s’annule pas : les moyennes s’écartent toujours de la droite.'),
    ],
    justification: { q: 'Quel risque cela fait-il courir ?', options: [
      V('Ne plus voir une courbure réelle', 'Le test devient moins puissant : une erreur de modèle peut passer inaperçue.'),
      F('Rejeter la linéarité alors qu’elle est vraie', 'C’est le risque inverse : avec un F_exp plus petit, on rejette moins souvent.'),
      F('Aucun risque', 'Il en tient compte en devenant moins sensible, ce qui est justement le risque.'),
    ] } },

  // [REP][ANOVA] Erreur visée : penser que le test se fait sans répétitions.
  { id: 'lin-ana-une-fiole', domaine: DOM, titre: 'Une seule fiole par niveau',
    ...presenter({ contexte: `Pour gagner du temps, un technicien prépare une seule fiole par niveau pour une gamme de 6 niveaux, puis trace la droite des moindres carrés. ${TEST}` }),
    q: 'Que peut-il faire avec ces 6 mesures ?', options: [
      F('Le test de linéarité, comme avec plus de fioles', 'Sans répétition, s_rep² ne peut pas être calculée : ddl₂ = N − p = 0.'),
      V('La droite et les écarts, pas le test', 'La droite et les écarts existent ; rien ne mesure la dispersion du hasard.'),
      F('Rien du tout', 'La droite des moindres carrés se calcule avec un point par niveau.'),
      F('Le test, à condition de prendre un risque de 1 %', 'Le risque ne change rien : il manque la variance de répétabilité.'),
    ],
    justification: { q: 'Que faut-il changer au protocole ?', options: [
      F('Mesurer trois fois chaque fiole déjà préparée', 'Trois mesures d’une même fiole ne contiennent pas l’erreur de préparation : ce ne sont pas des répétitions indépendantes.'),
      F('Ajouter des niveaux, toujours un par concentration', 'Plus de niveaux ne donne toujours aucune mesure de la dispersion.'),
      V('Deux fioles indépendantes par niveau, au moins', 'Chaque fiole a sa propre préparation : leur dispersion mesure la répétabilité.'),
    ] } },

  // [LIN] Erreur visée : ignorer l'effet du domaine sur le test.
  { id: 'lin-ana-niveau-haut', domaine: DOM, titre: 'Retirer le niveau le plus concentré',
    ...presenter({ contexte: `Sur une gamme de 1 à 8 mg/L dosée par spectrophotométrie, les écarts à la droite dessinent une arche et le test rejette la linéarité : la courbe s’infléchit aux fortes absorbances. On refait le test sans le niveau à 8 mg/L. ${TEST}` }),
    q: 'Comment évolue F_exp ?', options: [
      V('Il diminue : le niveau le plus courbé est retiré', 'Sur un domaine plus court, la courbure pèse moins : l’écart des moyennes à la droite diminue.'),
      F('Il augmente : avec moins de niveaux, le test est plus sévère', 'Retirer le niveau le plus courbé réduit l’écart à la droite.'),
      F('Il reste le même : les autres niveaux ne changent pas du tout', 'La droite est recalculée sur les niveaux gardés : tous les écarts changent.'),
      F('Le test devient impossible', 'Avec 7 niveaux et des répétitions, le test reste possible.'),
    ],
    justification: { q: 'À quoi sert cette démarche ?', options: [
      F('À rendre la méthode linéaire jusqu’à 8 mg/L quand même', 'Retirer un niveau ne change pas la méthode : on réduit le domaine.'),
      V('À estimer le domaine de linéarité de la méthode', 'On retire les niveaux du haut tant que le test rejette, puis on dose dans ce domaine.'),
      F('À augmenter R² pour qu’il dépasse enfin la valeur 0,999', 'R² ne juge pas la linéarité.'),
    ] } },

  // [REP][TEST] Erreur visée : confondre répétitions d'une même fiole et fioles indépendantes.
  { id: 'lin-ana-meme-fiole', domaine: DOM, titre: 'Trois mesures d’une même fiole',
    ...presenter({ contexte: `Un laboratoire prépare une fiole par niveau et mesure trois fois chaque fiole au spectrophotomètre. Il fait le test de linéarité en prenant ces trois mesures comme des répétitions. ${TEST}` }),
    q: 'Comment est s_rep², comparée à celle de fioles préparées indépendamment ?', options: [
      F('Plus grande, car on mesure la même fiole plus souvent', 'Mesurer la même fiole répète seulement la lecture : la dispersion est plus petite.'),
      F('Identique, car ce sont toujours trois mesures par niveau', 'Les erreurs de préparation ne sont pas dans ces trois mesures.'),
      F('Nulle, car c’est exactement la même solution', 'La lecture du spectrophotomètre varie un peu : la dispersion est petite, mais pas nulle.'),
      V('Trop petite : l’erreur de préparation n’y est pas', 'Les trois mesures partagent la même préparation : seule la lecture varie.'),
    ],
    justification: { q: 'Quelle conséquence pour la décision ?', options: [
      V('F_exp trop grand : le test peut rejeter à tort', 'Le dénominateur est sous-estimé ; l’écart à la droite paraît trop grand.'),
      F('F_exp trop petit : le test ne voit plus aucune courbure', 'C’est l’inverse : le dénominateur est trop petit.'),
      F('Aucune : le test reste valable dans ce cas aussi', 'L’hypothèse d’indépendance des répétitions n’est pas vérifiée.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const LIN_VAL = [
  // [R2][LIN] Erreur visée : R² proche de 1 donc linéaire.
  P({ id: 'lin-val-r2', domaine: DOM, niveau: 2, titre: 'Un R² supérieur à 0,999', plausible: false,
    ...presenter({ contexte: `Gamme de dosage du fer de 1 à 8 mg/L : 8 niveaux, 3 fioles indépendantes par niveau. Le tableur donne R² = 0,9993, F_exp = 9,2 et F_table = 2,74 (ddl 6 ; 16). ${TEST}`,
      suite: 'Un élève écrit : « R² = 0,9993 dépasse 0,999 : la méthode est linéaire de 1 à 8 mg/L. »' }),
    reperes: [['F_exp', '9,2'], ['F_table', '2,74']],
    estimation: { q: 'Que dit le test donné ?', aide: 'Comparez F_exp à F_table.', conclusion: 'F_exp = 9,2 dépasse F_table = 2,74 : la linéarité est rejetée sur 1 à 8 mg/L, malgré R² = 0,9993.', options: [
      V('Linéarité rejetée : F_exp > F_table', '9,2 est plus grand que 2,74.'),
      F('Pas de rejet', 'On compare F_exp à F_table, pas à 1.'),
      F('Le test ne s’applique pas quand R² > 0,999', 'Le test s’applique toujours, quelle que soit la valeur de R².'),
    ] },
    ver: 'R² mesure l’alignement global ; il reste très proche de 1 même quand les points suivent une légère courbe. Le test donné rejette la linéarité (9,2 > 2,74) : la méthode n’est pas linéaire sur tout le domaine.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Juger la linéarité avec R² au lieu du test donné', 'R² ne distingue pas une courbure d’une dispersion due au hasard.'),
      F('Il aurait dû exiger R² = 1 exactement pour conclure', 'Aucune gamme réelle ne donne R² = 1 : ce n’est pas le critère.'),
      F('Il aurait dû comparer F_exp à 1, et non à F_table', 'Le critère est F_exp > F_table.'),
    ] }),

  // [TEST][LIN] Erreur visée : « pas de rejet » lu comme « linéarité démontrée ».
  P({ id: 'lin-val-non-rejet', domaine: DOM, niveau: 2, titre: 'Pas de rejet avec des fioles très dispersées', plausible: false,
    ...presenter({ contexte: `Gamme de 1 à 8 mg/L, 3 fioles indépendantes par niveau, préparées avec une pipette graduée et des cuves mal rincées : les fioles d’un même niveau sont très dispersées. Les écarts des moyennes à la droite dessinent une arche. Le tableur donne F_exp = 1,7 et F_table = 2,74. ${TEST}`,
      suite: 'Un élève écrit : « F_exp < F_table : la linéarité est démontrée de 1 à 8 mg/L. »' }),
    reperes: [['F_exp', '1,7'], ['F_table', '2,74']],
    estimation: { q: 'Que dit le test donné ?', aide: 'Comparez F_exp à F_table.', conclusion: 'F_exp = 1,7 est inférieur à F_table = 2,74 : pas de rejet de la linéarité.', options: [
      F('Linéarité rejetée sur tout le domaine', '1,7 est plus petit que 2,74 : on ne rejette pas.'),
      V('Pas de rejet de la linéarité', '1,7 est plus petit que 2,74.'),
      F('Le test est impossible sans R²', 'Il y a des répétitions indépendantes : le test est possible.'),
    ] },
    ver: 'Le test ne rejette pas, mais ne démontre rien : la forte dispersion des fioles cache l’écart à la droite, et l’arche des écarts fait soupçonner une courbure. Il faudrait refaire la gamme avec des gestes plus précis (verrerie jaugée, cuves rincées).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il a lu une mauvaise valeur de F_table dans la table', 'ddl 6 ; 16 au risque 5 % donne bien 2,74.'),
      F('Il aurait dû calculer R² pour pouvoir conclure', 'R² ne juge pas la linéarité non plus.'),
      V('Pas de rejet ne démontre pas la linéarité', 'Avec une forte dispersion, le test est peu puissant : une courbure peut passer inaperçue.'),
    ] }),

  // [LIN] Démarche juste : domaine réduit, ddl recalculés.
  P({ id: 'lin-val-domaine-ok', domaine: DOM, niveau: 2, titre: 'Un domaine de linéarité réduit', plausible: true,
    ...presenter({ contexte: `Gamme de 1 à 8 mg/L, 3 fioles indépendantes par niveau. Sur 1 à 8 mg/L : F_exp = 12 et F_table = 2,74 (ddl 6 ; 16). Sur 1 à 6 mg/L : F_exp = 1,9. ${TEST}`,
      suite: 'Un élève écrit : « Sur 1 à 6 mg/L, p = 6 et N = 18 : ddl 4 ; 12, F_table = 3,26 et F_exp = 1,9 < 3,26. La linéarité n’est pas rejetée de 1 à 6 mg/L : je retiens ce domaine et je dilue les échantillons trop concentrés pour y rester. »' }),
    reperes: [['p', '6'], ['N', '18']],
    estimation: { q: 'Quels degrés de liberté pour le domaine 1 à 6 mg/L ?', aide: 'ddl₁ = p − 2 et ddl₂ = N − p.', conclusion: `ddl₁ = 6 − 2 = 4 et ddl₂ = 18 − 6 = 12 : F_table = ${nbf(fTable(4, 12))}.`, options: [
      F('6 ; 18', 'Ce sont p et N : il faut retirer 2 à p et p à N.'),
      V('4 ; 12', '6 − 2 = 4 et 18 − 6 = 12.'),
      F('5 ; 17', 'Ce sont p − 1 et N − 1 : ddl₁ = p − 2 et ddl₂ = N − p.'),
    ] },
    ver: `Les degrés de liberté sont recalculés pour le domaine réduit (4 ; 12) et F_table = ${nbf(fTable(4, 12))}. F_exp = 1,9 ne dépasse pas F_table : pas de rejet sur 1 à 6 mg/L. Doser dans ce domaine, en diluant si besoin, est la bonne démarche.`,
    q2: 'Pourquoi recalculer F_table ?',
    options: [
      V('Le nombre de niveaux et de fioles a changé', 'ddl₁ et ddl₂ dépendent de p et N.'),
      F('Parce que le risque change avec le domaine', 'Le risque reste 5 % : ce sont les degrés de liberté qui changent.'),
      F('Il ne fallait pas le recalculer', 'Avec d’autres p et N, la case de la table change.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const sciTxt = v => { const e = Math.floor(Math.log10(v)); return `${nbf(v / 10 ** e, 1)} × 10${String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`; };

export const LIN_SAPP = [
  {
    id: 'lin-sapp-gamme', domaine: DOM, titre: 'Test de linéarité : choisir les données', noms: ['F_exp du test de linéarité', 'F_table de la table de Fisher'],
    gen: () => ({ p: tire([6, 7, 8]), n: tire([2, 3]), rep: tire([2.5e-5, 3.2e-5, 4.0e-5]), f: tire([0.8, 1.6, 4.5, 9.0]), r2: tire(['0,9991', '0,9995', '0,9998']), lam: tire([510, 520]) }),
    build: epure((p, q) => {
      const lin = Number((p.rep * p.f).toPrecision(2)), N = p.p * p.n, Fexp = lin / p.rep, Ft = fTable(p.p - 2, N - p.p);
      const tokens = {
        p: tok(`${p.p} niveaux`, 'Nombre de niveaux p', p.p, ''), n: tok(`${p.n} fioles indépendantes par niveau`, 'Fioles par niveau', p.n, ''),
        lin: tok(sciTxt(lin), 'Variance de l’écart à la droite s_lin²', lin, ''), rep: tok(sciTxt(p.rep), 'Variance de répétabilité s_rep²', p.rep, ''),
        r2: tok(`R² = ${p.r2}`, 'Coefficient R² de la droite', Number(p.r2.replace(',', '.')), ''), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'),
        a: tok('5 %', 'Risque choisi', 5, '%'),
      };
      const raisons = { r2: 'R² ne sert pas au test de linéarité.', lam: 'La longueur d’onde décrit la mesure, elle n’entre pas dans le test.' };
      const texte = ['Une gamme de dosage par spectrophotométrie à ', T('lam'), ' compte ', T('p'), ', avec ', T('n'), '. Le tableur donne ', T('r2'), ', la variance de l’écart des moyennes à la droite ', T('lin'), ' et la variance de répétabilité ', T('rep'), '. On fait le test de linéarité au risque ', T('a'), '.'];
      return q === 0
        ? { tokens, derivees: ['F_exp = frac(s_lin²|s_rep²)'], texte: [...texte, ' Que vaut F_exp ?'], utiles: ['lin', 'rep'], raisons: { ...raisons, p: 'Le nombre de niveaux sert à lire F_table, pas à calculer F_exp.', n: 'Le nombre de fioles sert à lire F_table, pas à calculer F_exp.', a: 'Le risque sert à lire F_table.' },
          cherche: { bonne: 'Le rapport F_exp (sans unité)', faux: ['La valeur F_table de la table', 'Le coefficient R² de la droite', 'Le domaine de linéarité'] }, manque: null, solution: { txt: 'F_exp = frac(s_lin²|s_rep²)', val: Fexp, u: '' } }
        : { tokens, derivees: ['N = p × n', 'ddl₁ = p − 2', 'ddl₂ = N − p'], texte: [...texte, ' Quelle valeur F_table faut-il lire dans la table de Fisher ?'], utiles: ['p', 'n', 'a'], raisons: { ...raisons, lin: 'Les variances servent à calculer F_exp, pas à lire la table.', rep: 'Les variances servent à calculer F_exp, pas à lire la table.' },
          cherche: { bonne: 'La valeur F_table (sans unité)', faux: ['Le rapport F_exp', 'Le nombre total de fioles N', 'Le risque α'] }, manque: null, solution: { txt: 'F_table lue dans la table de Fisher (risque 5 %)', val: Ft, u: '' } };
    }),
  },
];
