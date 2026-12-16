// Exercices ANA, VAL et S'APP de la simulation 434 « Rectification et bilan de matière » (BTS Métiers de la chimie, Synthèse : purification).
// Préfixe : rect-. Le REA est la famille « rect-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact, module « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? ») :
//   [RECT] « Effectuer un bilan de matière sur un procédé de rectification. »
//   [ADAPT] « Adapter un protocole de purification d’une espèce chimique par distillation afin de proposer une opération de rectification discontinue ou continue à l’échelle industrielle. »
//   notions : « Changement d’échelle : rectification discontinue ou continue » ; « Taux de reflux ».
import { presenter } from './presenter.js';

const DOM = 'Rectification et bilan de matière';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const COLONNE = 'Une colonne de rectification continue sépare un mélange de deux constituants, en régime permanent, avec un condenseur total. On note F, D et W les débits molaires d’alimentation, de distillat et de résidu ; z_F, x_D et x_W les fractions molaires du constituant le plus volatil dans ces trois courants.';

// ───────────────────────────── ANA ─────────────────────────────
export const RECT_ANA = [
  // [RECT] Erreur visée : un distillat « plus riche » serait obtenu en plus grande quantité.
  { id: 'rect-ana-purete', domaine: DOM, titre: 'Un distillat plus pur',
    ...presenter({ contexte: `${COLONNE} On fixe F, z_F et x_W. On demande ensuite un distillat plus pur : x_D passe de 0,90 à 0,98.` }),
    q: 'Que devient le débit de distillat D ?', options: [
      F('Il augmente, car le distillat est plus riche en volatil', 'Le volatil disponible est limité : un distillat plus pur en contient davantage par kilomole, donc on peut en soutirer moins.'),
      V('Il diminue : il y a moins de distillat, plus pur', 'Le débit de volatil entrant est le même ; chaque kilomole de distillat en contient plus, donc il y en a moins.'),
      F('Il reste le même, car F ne change pas', 'F est fixé, mais la répartition entre D et W dépend de x_D.'),
      F('Il devient égal à F, car tout est récupéré', 'W reste positif : une partie sort toujours en pied.'),
    ],
    justification: { q: 'Quelle écriture le montre ?', options: [
      F('F = D + W seul, qui ne dépend pas de x_D, donc D est inchangé', 'Ce bilan seul ne donne pas D : il faut aussi le bilan sur le volatil.'),
      V('D = F·frac(z_F − x_W|x_D − x_W) : le dénominateur augmente', 'Quand x_D augmente, le quotient diminue : D diminue.'),
      F('R = frac(L|D), car le reflux fixe D', 'Le taux de reflux ne fixe pas D : D vient des bilans.'),
    ] } },

  // [ADAPT] Erreur visée : confondre le reflux et le distillat.
  { id: 'rect-ana-reflux', domaine: DOM, titre: 'Augmenter le reflux',
    ...presenter({ contexte: `${COLONNE} Le distillat est soutiré au débit D, constant. On augmente le taux de reflux R = frac(L|D), où L est le débit de liquide renvoyé en tête.` }),
    q: 'Que devient le débit de vapeur V en tête de colonne ?', options: [
      F('Il reste constant, car D ne change pas', 'V = L + D : si L augmente, V augmente aussi.'),
      F('Il diminue, car plus de liquide revient dans la colonne', 'Le liquide renvoyé vient de la vapeur condensée : plus de reflux demande plus de vapeur.'),
      V('Il augmente, car il faut vaporiser davantage', 'V = L + D = (R + 1)·D : à D constant, V croît avec R.'),
      F('Il devient égal à D', 'Ce serait le cas sans reflux ; avec reflux, V est plus grand que D.'),
    ],
    justification: { q: 'Que devient l’énergie à fournir au bouilleur ?', options: [
      V('Elle augmente, car V est plus grand', 'Il faut vaporiser un débit de liquide plus grand.'),
      F('Elle diminue, car la séparation est meilleure', 'Une meilleure séparation se paie en énergie : plus de vapeur à produire.'),
      F('Elle ne change pas, car D est constant', 'Elle suit le débit de vapeur V, qui a augmenté.'),
    ] } },

  // [RECT] Erreur visée : croire que changer F modifie les compositions.
  { id: 'rect-ana-alimentation', domaine: DOM, titre: 'Doubler l’alimentation',
    ...presenter({ contexte: `${COLONNE} On double le débit d’alimentation F, sans changer z_F, x_D ni x_W.` }),
    q: 'Que deviennent les débits D et W ?', options: [
      F('D double et W reste le même', 'F = D + W : si F double, les deux sorties ne peuvent pas rester dans ces proportions avec un seul qui double.'),
      F('Ils restent les mêmes, car les compositions sont fixées', 'Les compositions sont fixées, pas les débits : ils suivent F.'),
      F('Ils sont multipliés par 4', 'Rien ne justifie un carré : les bilans sont proportionnels à F.'),
      V('Ils doublent tous les deux, en mêmes proportions', 'Les bilans sont proportionnels à F : D = F·frac(z_F − x_W|x_D − x_W) double, W = F − D aussi.'),
    ],
    justification: { q: 'Que devient la part du volatil récupérée en tête, τ = frac(D·x_D|F·z_F) ?', options: [
      V('Elle reste la même', 'D et F doublent, les compositions ne changent pas : le quotient est inchangé.'),
      F('Elle double', 'Le numérateur et le dénominateur doublent : le quotient ne change pas.'),
      F('Elle est divisée par 2', 'Les deux débits doublent dans la même proportion.'),
    ] } },

  // [RECT] Erreur visée : une alimentation plus riche augmenterait W.
  { id: 'rect-ana-richesse', domaine: DOM, titre: 'Une alimentation plus riche',
    ...presenter({ contexte: `${COLONNE} On garde F, x_D et x_W. L’alimentation devient plus riche en constituant volatil : z_F augmente.` }),
    q: 'Que devient le débit de résidu W ?', options: [
      F('Il augmente, car l’alimentation est plus riche', 'Plus de volatil entre : il se retrouve surtout en tête, donc W diminue.'),
      F('Il reste le même, car x_W est fixé', 'x_W est fixé, mais pas W : la répartition entre D et W dépend de z_F.'),
      V('Il diminue, car D augmente', 'Plus de volatil à soutirer en tête : D augmente, donc W = F − D diminue.'),
      F('Il devient nul', 'Tant que z_F < x_D, du résidu sort toujours en pied.'),
    ],
    justification: { q: 'Que devient D ?', options: [
      F('Il diminue', 'D = F·frac(z_F − x_W|x_D − x_W) : le numérateur augmente avec z_F.'),
      V('Il augmente', 'Le numérateur z_F − x_W augmente, le dénominateur ne change pas.'),
      F('Il ne change pas', 'D dépend de z_F par le bilan sur le volatil.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const RECT_VAL = [
  // [RECT] Erreur visée : écarts inversés dans D.
  P({ id: 'rect-val-ecarts', domaine: DOM, niveau: 2, titre: 'Un distillat qui contient plus de volatil qu’il n’en entre', plausible: false,
    ...presenter({ contexte: `${COLONNE} F = 200 kmol/h ; z_F = 0,40 ; x_D = 0,90 ; x_W = 0,10.`,
      suite: 'Un élève écrit : « D = 200 × frac(0,40 − 0,10|0,90 − 0,40) = 120 kmol/h, donc W = 80 kmol/h. »' }),
    reperes: [['F', '200 kmol/h'], ['z_F', '0,40']],
    estimation: { q: 'Quel débit de volatil entre avec l’alimentation ?', aide: 'Débit total × fraction molaire.', conclusion: 'F·z_F = 200 × 0,40 = 80 kmol/h. Le distillat annoncé contiendrait 120 × 0,90 = 108 kmol/h de volatil, plus qu’il n’en entre.', options: [
      F('200 kmol/h', 'C’est F : le volatil n’est qu’une partie.'),
      V('80 kmol/h', '200 × 0,40 = 80.'),
      F('0,4 kmol/h', 'C’est la fraction molaire, sans le débit.'),
    ] },
    ver: 'Le volatil entrant vaut 80 kmol/h. Avec D = 120 kmol/h à 0,90, il en sortirait 108 kmol/h en tête : impossible. Le bon calcul est D = 200 × frac(0,30|0,80) = 75 kmol/h, donc W = 125 kmol/h.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il aurait dû calculer W d’abord, puis en déduire D', 'Les deux se calculent avec les mêmes bilans ; l’ordre ne change pas le résultat.'),
      V('Les écarts du quotient sont inversés', 'Au numérateur : z_F − x_W ; au dénominateur : x_D − x_W.'),
      F('Il a oublié le taux de reflux', 'Les bilans de matière n’en dépendent pas.'),
    ] }),

  // [RECT] Calcul et contrôle justes.
  P({ id: 'rect-val-ferme', domaine: DOM, niveau: 2, titre: 'Le contrôle du bilan sur le volatil', plausible: true,
    ...presenter({ contexte: `${COLONNE} F = 150 kmol/h ; z_F = 0,30 ; x_D = 0,95 ; x_W = 0,05.`,
      suite: 'Un élève écrit : « D = 150 × frac(0,25|0,90) = 41,7 kmol/h ; W = 108,3 kmol/h. Contrôle : 41,7 × 0,95 + 108,3 × 0,05 = 39,6 + 5,4 = 45,0 kmol/h, soit F·z_F. »' }),
    reperes: [['F', '150 kmol/h'], ['z_F', '0,30']],
    estimation: { q: 'Quel débit de volatil entre avec l’alimentation ?', aide: 'Débit total × fraction molaire.', conclusion: 'F·z_F = 150 × 0,30 = 45 kmol/h ; D·x_D + W·x_W = 45,0 kmol/h.', options: [
      F('4,5 kmol/h', 'Il y a un facteur 10 de trop : 150 × 0,30 = 45.'),
      V('45 kmol/h', '150 × 0,30 = 45.'),
      F('150 kmol/h', 'C’est F : le volatil n’est qu’une partie.'),
    ] },
    ver: 'D = 150 × frac(0,25|0,90) = 41,7 kmol/h, W = 150 − 41,7 = 108,3 kmol/h. Le volatil qui sort, 39,6 + 5,4 = 45,0 kmol/h, est égal à celui qui entre, 45 kmol/h : le bilan est fermé. Le calcul est juste.',
    q2: 'Que montre ce contrôle ?',
    options: [
      F('Que le taux de reflux choisi est le bon', 'Le contrôle porte sur les bilans de matière, pas sur le reflux.'),
      F('Que la colonne a assez de plateaux', 'Les bilans ne renseignent pas sur le nombre de plateaux.'),
      V('Que D et W respectent les deux bilans', 'Le volatil et le débit total sont conservés.'),
    ] }),

  // [ADAPT] Erreur visée : V = R·D (oubli du distillat).
  P({ id: 'rect-val-vapeur', domaine: DOM, niveau: 2, titre: 'Le débit de vapeur en tête', plausible: false,
    ...presenter({ contexte: `${COLONNE} Le distillat est soutiré à D = 60 kmol/h et le taux de reflux est R = 2,5.`,
      suite: 'Un élève écrit : « V = R × D = 2,5 × 60 = 150 kmol/h. »' }),
    reperes: [['D', '60 kmol/h'], ['R', '2,5']],
    estimation: { q: 'Que vaut le débit de liquide renvoyé L ?', aide: 'R = frac(L|D) : L = R·D.', conclusion: 'L = 2,5 × 60 = 150 kmol/h : ce que l’élève a calculé est L, pas V.', options: [
      F('24 kmol/h', 'Vous avez divisé D par R : L = R·D.'),
      F('210 kmol/h, soit V', 'C’est V = L + D, pas L.'),
      V('150 kmol/h', '2,5 × 60 = 150.'),
    ] },
    ver: '2,5 × 60 = 150 kmol/h est le débit de liquide renvoyé L. Toute la vapeur est condensée, donc V = L + D = 150 + 60 = 210 kmol/h.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il a oublié d’ajouter le distillat : V = L + D', 'Le condenseur reçoit à la fois le reflux et le distillat.'),
      F('Il a multiplié au lieu de diviser, ce qui change le résultat', 'L = R·D est bien un produit ; l’oubli est ailleurs.'),
      F('R devrait valoir 3,5', 'R est une donnée de l’énoncé.'),
    ] }),

  // [RECT] Erreur visée : une part récupérée supérieure à 100 %.
  P({ id: 'rect-val-taux', domaine: DOM, niveau: 2, titre: 'Une part de volatil récupérée supérieure à 100 %', plausible: false,
    ...presenter({ contexte: `${COLONNE} F = 100 kmol/h ; z_F = 0,30 ; x_D = 0,90 ; x_W = 0,10. La part de volatil récupérée en tête est τ = frac(D·x_D|F·z_F).`,
      suite: 'Un élève écrit : « D = 100 × frac(0,30|0,90 − 0,10) = 37,5 kmol/h ; τ = frac(37,5 × 0,90|100 × 0,30) = 112,5 %. »' }),
    reperes: [['F', '100 kmol/h'], ['z_F', '0,30']],
    estimation: { q: 'Peut-on récupérer en tête plus de volatil qu’il n’en entre ?', aide: 'Pensez à la conservation en régime permanent.', conclusion: 'Non : τ ne peut pas dépasser 100 %. Un résultat de 112,5 % montre une erreur dans D.', options: [
      F('Oui, si la colonne est très efficace', 'L’efficacité ne crée pas de matière : le bilan est strict.'),
      V('Non, τ est au plus égal à 100 %', 'On ne peut pas récupérer plus de volatil qu’il n’en entre.'),
      F('Oui, grâce au reflux', 'Le reflux recycle de la matière dans la colonne, il n’en ajoute pas au bilan.'),
    ] },
    ver: 'Plus de 100 % est impossible. L’erreur est dans D : le numérateur doit être z_F − x_W = 0,20, non z_F. D = 100 × frac(0,20|0,80) = 25 kmol/h ; τ = frac(25 × 0,90|100 × 0,30) = 75 %.',
    q2: 'Où est l’erreur ?',
    options: [
      F('Dans la définition de τ, qui est mal posée', 'La définition de τ est correcte.'),
      F('Dans le calcul de F·z_F, qui est mal fait', 'F·z_F = 30 kmol/h est juste.'),
      V('Au numérateur de D : il manque − x_W', 'Il faut z_F − x_W = 0,20 au numérateur.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const RECT_SAPP = [
  {
    id: 'rect-sapp-bilan', domaine: DOM, titre: 'Rectification : choisir les données du bilan', noms: ['Débit de distillat D', 'Débit de liquide renvoyé L'],
    gen: () => ({ F: tire([100, 150, 200, 250]), zF: tire([0.3, 0.4, 0.5]), xD: tire([0.9, 0.95, 0.98]), xW: tire([0.02, 0.05, 0.1]), R: tire([2, 3, 4]), T: tire([69, 98, 56]), P: tire([1.0, 1.2]) }),
    build: epure((p, q) => {
      const D = p.F * (p.zF - p.xW) / (p.xD - p.xW), L = p.R * D;
      const tokens = {
        F: tok(`${nbf(p.F, 0)} kmol/h`, 'Débit d’alimentation', p.F, 'kmol/h'), zF: tok(nbf(p.zF, 2), 'Fraction molaire du volatil dans l’alimentation', p.zF, ''),
        xD: tok(nbf(p.xD, 2), 'Fraction molaire du volatil dans le distillat visée', p.xD, ''), xW: tok(nbf(p.xW, 2), 'Fraction molaire du volatil dans le résidu visée', p.xW, ''),
        R: tok(nbf(p.R, 1), 'Taux de reflux choisi', p.R, ''), T: tok(`${p.T} °C`, 'Température d’ébullition du volatil', p.T, '°C'), P: tok(`${nbf(p.P, 1)} bar`, 'Pression en tête de colonne', p.P, 'bar'),
      };
      const raisons = { T: 'La température d’ébullition ne sert pas à écrire un bilan de matière.', P: 'La pression ne sert pas à écrire un bilan de matière.' };
      const texte = ['Une colonne de rectification continue, en régime permanent, avec un condenseur total, traite un mélange binaire avec un débit d’alimentation ', T('F'), ' ; fraction molaire du volatil dans l’alimentation : ', T('zF'), '. On vise ', T('xD'), ' dans le distillat et ', T('xW'), ' dans le résidu, avec un taux de reflux ', T('R'), '. Le volatil bout à ', T('T'), ' sous ', T('P'), '.'];
      return q === 0
        ? { tokens, derivees: ['D = F·frac(z_F − x_W|x_D − x_W)'], texte: [...texte, ' Quel est le débit de distillat D ?'], utiles: ['F', 'zF', 'xD', 'xW'], raisons: { ...raisons, R: 'Le taux de reflux n’intervient pas dans les bilans qui donnent D.' },
          cherche: { bonne: 'Le débit de distillat D (kmol/h)', faux: ['Le débit de vapeur V', 'La fraction molaire x_D', 'Le débit de résidu W'] }, manque: null, solution: { txt: 'D = F·frac(z_F − x_W|x_D − x_W)', val: D, u: 'kmol/h' } }
        : { tokens, derivees: ['D = F·frac(z_F − x_W|x_D − x_W)', 'L = R·D'], texte: [...texte, ' Quel est le débit de liquide renvoyé en tête L ?'], utiles: ['F', 'zF', 'xD', 'xW', 'R'], raisons,
          cherche: { bonne: 'Le débit de liquide renvoyé L (kmol/h)', faux: ['Le débit de vapeur V', 'Le débit de distillat D', 'Le taux de reflux R'] }, manque: null, solution: { txt: 'L = R·D, avec D = F·frac(z_F − x_W|x_D − x_W)', val: L, u: 'kmol/h' } };
    }),
  },
];
