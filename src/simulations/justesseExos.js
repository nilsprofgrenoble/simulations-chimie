// Exercices ANA, VAL et S'APP de la simulation 433 « Justesse et valeurs aberrantes (tests de Student et de Dixon) » (BTS Métiers de la chimie, Mesures et fiabilité).
// Préfixe : jvt-. Le REA est la famille « jvt-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact) :
//   [JUS]  « Valider la justesse d’une méthode selon un critère fourni. »
//   [SYS]  « Associer l’erreur systématique à la justesse d’une mesure. » ; [ALE] « Associer l’erreur aléatoire à la fidélité d’une mesure. »
//   [MR]   « Utiliser un matériau de référence (interne ou certifié) et prendre en compte ses caractéristiques métrologiques pour réaliser un contrôle ou pour qualifier un appareillage. »
//   [TEST] (mathématiques, tests d’hypothèse) « Déterminer la région de rejet de l’hypothèse nulle et énoncer la règle de décision. » ; « Analyser les risques d’erreur de première et de seconde espèce associés à la prise de décision. »
//   [STU]  (mathématiques) « Le test de Student est présenté sur des exemples en insistant sur son importance pour des échantillons de faibles effectifs. »
//   [DIX]  (mathématiques) « valeurs aberrantes (test de Dixon simple avec soit valeur supérieure soit valeur inférieure aberrante) ».
// Les valeurs critiques sont toujours données dans l'énoncé ou lues dans la table affichée ; le critère de justesse (test de Student) est donné.
import { presenter } from './presenter.js';
import { tCrit } from './justesseModele.js';

const DOM = 'Justesse et valeurs aberrantes';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const CRITERE = 'Critère fourni : on calcule l’écart e = |x̄ − x_ref|, puis t = frac(e|u) avec u = frac(s|√n) l’incertitude-type de la moyenne ; on compare t à la valeur critique t_c de la table de Student (ν = n − 1 degrés de liberté, risque choisi) ; si t > t_c, l’écart est significatif.';

// ───────────────────────────── ANA ─────────────────────────────
export const JVT_ANA = [
  // [SYS] Erreur visée : confondre « résultats groupés » et « résultats justes ».
  { id: 'jvt-ana-systematique', domaine: DOM, titre: 'Des résultats groupés mais décalés',
    ...presenter({ contexte: 'Un laboratoire dose 10 fois un matériau de référence certifié à 50,0 mg/L. Tous les résultats sont compris entre 53,0 et 53,4 mg/L.' }),
    q: 'Que peut-on conclure ?', options: [
      V('Erreur systématique : défaut de justesse de la méthode', 'Les résultats sont groupés, mais décalés de la valeur de référence.'),
      F('Erreur aléatoire importante : la fidélité est mauvaise', 'Les résultats sont très proches les uns des autres : la dispersion est faible.'),
      F('La méthode est juste, car les résultats sont groupés', 'Être proches entre eux ne suffit pas : on compare aussi la moyenne à la valeur de référence.'),
      F('On ne peut rien dire sans calculer l’écart-type de la série', 'Le décalage d’environ 3 mg/L par rapport à la référence est déjà visible.'),
    ],
    justification: { q: 'Quelle grandeur chiffre ce défaut de justesse ?', options: [
      V('L’écart entre moyenne et référence', 'La justesse est estimée par l’écart entre la moyenne de la série et la valeur du matériau de référence.'),
      F('L’écart-type de la série de mesures faites', 'L’écart-type décrit la dispersion (fidélité), pas le décalage.'),
      F('Le nombre de mesures réalisées', 'Ce nombre ne dit rien du décalage.'),
    ] } },

  // [STU] Erreur visée : croire que t ne dépend pas de n.
  { id: 'jvt-ana-effectif', domaine: DOM, titre: 'Plus de mesures, mêmes résultats moyens',
    ...presenter({ contexte: `Un laboratoire compare sa moyenne à la valeur d’un matériau de référence. La moyenne x̄ (différente de la référence) et l’écart-type s sont les mêmes avec 4 mesures qu’avec 25 mesures. ${CRITERE}` }),
    q: 'Que devient la statistique t en passant de 4 à 25 mesures ?', options: [
      F('Elle reste la même, car x̄ et s ne changent pas', 'Le dénominateur u de t diminue quand n augmente : t change.'),
      F('Elle diminue, car il y a davantage de mesures', 'C’est l’inverse : une incertitude-type plus petite rend t plus grand.'),
      V('Elle augmente : le dénominateur u diminue', 'Le dénominateur u = frac(s|√n) diminue quand n augmente : t = frac(e|u) augmente.'),
      F('Elle devient nulle quand n est grand', 'Elle ne s’annule que si x̄ = x_ref.'),
    ],
    justification: { q: 'Que devient la valeur critique t_c ?', options: [
      F('Elle augmente quand n augmente aussi', 'La table de Student montre l’inverse : t_c baisse quand ν augmente.'),
      V('Elle diminue quand ν augmente', 'Plus on a de mesures, moins le test exige un grand écart pour rejeter.'),
      F('Elle ne dépend pas de n', 'Elle dépend de ν = n − 1 : c’est tout l’intérêt de la loi de Student pour les petits effectifs.'),
    ] } },

  // [TEST] Erreur visée : un risque plus petit rend le test « meilleur » dans tous les sens.
  { id: 'jvt-ana-risque', domaine: DOM, titre: 'Passer de 5 % à 1 %',
    ...presenter({ contexte: 'Un laboratoire teste la justesse de sa méthode avec une même série de mesures, d’abord au risque α = 5 %, puis au risque α = 1 %.' }),
    q: 'Qu’est-ce qui change en passant à 1 % ?', options: [
      V('Moins de rejets à tort, mais plus de biais non vus', 'La valeur critique augmente : il faut un plus grand écart pour rejeter.'),
      F('Il décèle mieux un petit biais, car le test est plus sévère', 'Un test plus « sévère » sur le risque rejette moins : un petit biais passe plus facilement.'),
      F('Rien : seule la série de mesures décide du résultat', 'Le risque choisi fixe la valeur critique, donc la décision.'),
      F('La méthode devient plus juste', 'Changer le risque ne change pas la méthode.'),
    ],
    justification: { q: 'Comment appelle-t-on l’erreur de rejeter à tort une méthode juste ?', options: [
      V('Première espèce : de probabilité α, le risque', 'Rejeter l’hypothèse « méthode juste » alors qu’elle est vraie.'),
      F('Seconde espèce : sa probabilité est 1 − α', 'La seconde espèce est de ne pas détecter un biais réel.'),
      F('Erreur systématique, due à la méthode elle-même', 'L’erreur systématique est un défaut de la méthode ; ici il s’agit d’une erreur de décision du test.'),
    ] } },

  // [DIX] Erreur visée : écarter une valeur ne change rien, ou le test suffit à la justifier.
  { id: 'jvt-ana-dixon', domaine: DOM, titre: 'Écarter une valeur aberrante',
    ...presenter({ contexte: 'Sur 7 dosages d’un même échantillon, le test de Dixon désigne la valeur la plus élevée comme aberrante au risque de 5 %. Elle est très éloignée des 6 autres, qui sont proches entre elles.' }),
    q: 'Si on l’écarte, que deviennent la moyenne et l’écart-type ?', options: [
      V('L’écart-type diminue nettement, la moyenne baisse', 'La valeur la plus haute disparaît : la série est plus resserrée et la moyenne baisse.'),
      F('Ils restent identiques : une valeur sur sept pèse peu', 'Une valeur très éloignée pèse beaucoup sur l’écart-type.'),
      F('La moyenne baisse mais l’écart-type reste identique', 'L’écart-type baisse aussi, nettement.'),
      F('Les deux augmentent, car il y a moins de valeurs', 'La dispersion diminue quand on retire la valeur la plus éloignée.'),
    ],
    justification: { q: 'Que faut-il faire avant de l’écarter ?', options: [
      F('Rien : le résultat du test suffit à justifier l’exclusion', 'Un test signale une valeur suspecte ; il ne dit pas pourquoi elle est éloignée.'),
      V('Chercher une cause, puis la noter dans le dossier', 'Erreur de manipulation, contamination, transcription : on garde la trace de la décision.'),
      F('Refaire le test jusqu’à ce que la valeur passe', 'Refaire un test jusqu’à obtenir le résultat voulu n’a pas de sens.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const JVT_VAL = [
  // [JUS][TEST] Erreur visée : « pas de rejet » lu comme « justesse démontrée ».
  P({ id: 'jvt-val-non-rejet', domaine: DOM, niveau: 2, titre: 'Pas de rejet, donc méthode juste ?', plausible: false,
    ...presenter({ contexte: `Un matériau de référence est certifié à 20,0 mg/L. Un laboratoire le dose 4 fois : x̄ = 20,6 mg/L et s = 0,50 mg/L. Risque choisi : 5 %, valeur critique t_c = 3,182 (ν = 3). ${CRITERE}`,
      suite: 'Un élève écrit : « t = 2,4 est inférieur à 3,182 : la justesse de la méthode est démontrée. »' }),
    reperes: [['n', '4'], ['t_c', '3,182']],
    estimation: { q: 'Que vaut l’incertitude-type de la moyenne u ?', aide: 'Divisez s par la racine carrée de n = 4.', conclusion: 'u = frac(0,50|√4) = 0,25 mg/L ; t = frac(0,6|0,25) = 2,4 : on ne rejette pas, mais avec 4 mesures le test est peu puissant.', options: [
      V('0,25 mg/L', '0,50 divisé par √4 = 2 donne 0,25.'),
      F('0,5 mg/L', 'C’est s : il faut le diviser par √n.'),
      F('0,125 mg/L', 'C’est s divisé par n = 4 : il faut diviser par la racine de n.'),
    ] },
    ver: 't = frac(0,6|0,25) = 2,4 < 3,182 : on ne rejette pas l’hypothèse de justesse. Mais ne pas rejeter ne démontre pas la justesse : avec 4 mesures, un petit biais peut passer inaperçu.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Ne pas rejeter ne démontre pas la justesse de la méthode', 'Le test dit seulement qu’aucun écart significatif n’est mis en évidence.'),
      F('Il aurait dû comparer t à la valeur 1,96 de la loi normale', 'Avec 4 mesures, la valeur critique vient de la table de Student : 3,182.'),
      F('Il aurait dû rejeter, car t = 2,4 est supérieur à 1', 'Le critère est t > t_c, pas t > 1.'),
    ] }),

  // [JUS] Erreur visée : oublier la racine de n.
  P({ id: 'jvt-val-sans-racine', domaine: DOM, niveau: 2, titre: 'Un écart divisé par s seul', plausible: false,
    ...presenter({ contexte: `Matériau de référence certifié à 50,0 mg/L ; 9 dosages : x̄ = 50,8 mg/L, s = 0,90 mg/L. Risque 5 %, t_c = 2,306 (ν = 8). ${CRITERE}`,
      suite: 'Un élève écrit : « t = frac(0,8|0,90) = 0,89 < 2,306 : aucun biais. »' }),
    reperes: [['n', '9'], ['t_c', '2,306']],
    estimation: { q: 'Que vaut l’incertitude-type de la moyenne u ?', aide: '√9 = 3.', conclusion: 'u = frac(0,90|√9) = 0,30 mg/L ; t = frac(0,8|0,30) = 2,7 > 2,306 : l’écart est significatif.', options: [
      F('0,1 mg/L', 'C’est s divisé par 9 : il faut diviser par √9 = 3.'),
      V('0,30 mg/L', '0,90 divisé par 3.'),
      F('0,900 mg/L', 'C’est s lui-même : le dénominateur du critère est u = frac(s|√n).'),
    ] },
    ver: 'Le dénominateur est u = frac(0,90|√9) = 0,30 mg/L, pas s. t = frac(0,8|0,30) = 2,7 > 2,306 : l’écart est significatif au risque 5 %. L’élève a oublié de diviser s par √n.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il a divisé par s au lieu de u', 'Avec 9 mesures, l’incertitude-type de la moyenne est trois fois plus petite que s.'),
      F('Il a lu t_c pour un mauvais nombre de degrés de liberté', 'ν = 8 est bien celui de 9 mesures : l’erreur est dans t.'),
      F('Il aurait dû comparer t à 1,96', 'Avec 9 mesures, on utilise la table de Student : 2,306.'),
    ] }),

  // [DIX] Calcul et conclusion justes.
  P({ id: 'jvt-val-dixon-ok', domaine: DOM, niveau: 2, titre: 'Une valeur suspecte détectée', plausible: true,
    ...presenter({ contexte: 'Six dosages d’un même échantillon (mg/L) : 10,2 ; 10,4 ; 10,5 ; 10,5 ; 10,7 ; 12,1. Test de Dixon simple au risque 5 % : r = frac(écart entre la valeur suspecte et sa voisine|étendue de la série) ; pour n = 6, Q_c = 0,625.',
      suite: 'Un élève écrit : « r = frac(1,4|1,9) = 0,74 > 0,625 : 12,1 mg/L est suspecte ; je cherche une cause avant de l’écarter. »' }),
    reperes: [['n', '6'], ['Q_c', '0,625']],
    estimation: { q: 'Que vaut l’étendue de la série ?', aide: 'Plus grande valeur moins plus petite valeur.', conclusion: 'Étendue = 12,1 − 10,2 = 1,9 mg/L ; écart = 12,1 − 10,7 = 1,4 mg/L ; r = 0,74.', options: [
      F('1,4 mg/L', 'C’est l’écart entre la valeur suspecte et sa voisine, pas l’étendue.'),
      F('0,200 mg/L', 'C’est l’écart entre les deux plus petites valeurs.'),
      V('1,90 mg/L', '12,1 − 10,2 = 1,9.'),
    ] },
    ver: 'Étendue 1,9 mg/L, écart 1,4 mg/L : r = frac(1,4|1,9) = 0,74 > Q_c = 0,625. La valeur est suspecte au risque 5 %. Le test la signale ; il faut chercher une cause avant de l’écarter. Le calcul et la conclusion sont justes.',
    q2: 'Que signifie r > Q_c ?',
    options: [
      F('La valeur est certainement fausse', 'Le test signale une valeur suspecte, avec un risque de se tromper.'),
      V('La valeur est suspecte au risque choisi', 'On cherche ensuite une cause avant toute exclusion.'),
      F('La moyenne de la série est certainement biaisée', 'Le test de Dixon ne parle pas de justesse.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const JVT_SAPP = [
  {
    id: 'jvt-sapp-student', domaine: DOM, titre: 'Justesse d’une méthode : choisir les données', noms: ['Statistique t du test de Student', 'Valeur critique de la table'],
    gen: () => ({ ref: tire([20.0, 50.0, 80.0]), d: tire([0.4, 0.6, 0.8, 1.0]), s: tire([0.3, 0.4, 0.5, 0.6]), n: tire([4, 5, 6, 9]) }),
    build: epure((p, q) => {
      const m = p.ref + p.d, t = p.d / (p.s / Math.sqrt(p.n)), tc = tCrit(0.05, p.n - 1);
      const xMax = m + Math.round(1.2 * p.s * 10) / 10;   // plus grande valeur possible pour cette moyenne et cet écart-type (≤ (n − 1)/√n × s au-dessus de la moyenne)
      const tokens = {
        ref: tok(`${nbf(p.ref, 1)} mg/L`, 'Valeur certifiée du matériau de référence', p.ref, 'mg/L'), m: tok(`${nbf(m, 1)} mg/L`, 'Moyenne des mesures', m, 'mg/L'),
        s: tok(`${nbf(p.s, 1)} mg/L`, 'Écart-type de la série', p.s, 'mg/L'), n: tok(`${p.n} mesures`, 'Nombre de mesures', p.n, ''),
        a: tok('5 %', 'Risque choisi', 5, '%'), x1: tok(`${nbf(xMax, 1)} mg/L`, 'Une mesure isolée de la série', xMax, 'mg/L'),
      };
      const raisons = { x1: 'Une mesure isolée n’entre pas dans le calcul : on utilise la moyenne et l’écart-type de la série.' };
      const texte = ['Un matériau de référence est certifié à ', T('ref'), '. Le laboratoire le dose ', T('n'), ' : moyenne ', T('m'), ', écart-type ', T('s'), '. La plus grande valeur est ', T('x1'), '. On teste la justesse au risque de ', T('a'), ' avec t = frac(e|u), comparé à la valeur critique de la table de Student (ν = n − 1).'];
      return q === 0
        ? { tokens, derivees: ['t = frac(e|u), avec e = |x̄ − x_ref| et u = frac(s|√n)'], texte: [...texte, ' Quelle est la statistique t ?'], utiles: ['ref', 'm', 's', 'n'], raisons: { ...raisons, a: 'Le risque sert à lire la valeur critique, pas à calculer t.' },
          cherche: { bonne: 'La statistique t (sans unité)', faux: ['La valeur critique t_c', 'L’écart entre la moyenne et la référence seul', 'La justesse de la méthode, prouvée'] }, manque: null, solution: { txt: 't = frac(e|u)', val: t, u: '' } }
        : { tokens, derivees: ['ν = n − 1 degrés de liberté'], texte: [...texte, ' Quelle valeur critique t_c lit-on dans la table de Student ?'], utiles: ['n', 'a'], raisons: { ...raisons, ref: 'Les valeurs mesurées ne servent pas à lire la table.', m: 'Les valeurs mesurées ne servent pas à lire la table.', s: 'Les valeurs mesurées ne servent pas à lire la table.' },
          cherche: { bonne: 'La valeur critique t_c de la table (sans unité)', faux: ['La statistique t de la série', 'Le nombre de degrés de liberté ν', 'Le risque α'] }, manque: null, solution: { txt: 't_c lue à ν = n − 1, risque 5 %', val: tc, u: '' } };
    }),
  },
];
