// Exercices ANA, VAL et S'APP de la simulation 353 « Chimie verte : économie d’atomes et choix d’un procédé » (1re STL, SPCL, Chimie et développement durable). Préfixe : cv-.
// Capacités visées (jamais affichées) : appliquer les principes de la chimie verte pour choisir parmi différents procédés de synthèse ; utilisation atomique ; hémisynthèse et agroressources.
import * as M from './chimieVerteModele.js';
const DOM = 'Chimie verte : économie d’atomes et choix d’un procédé';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CV_ANA = [
  { id: 'cv-ana-addition', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Quelle synthèse gaspille le moins d’atomes ?',
    enonce: 'On compare trois synthèses dont les réactifs ont des masses molaires voisines. Dans la A (une addition), deux réactifs donnent un seul produit. Dans la B (une substitution) et la C (une élimination), un petit sous-produit se forme en plus du produit voulu.', q: 'Laquelle gaspille, en principe, le moins d’atomes des réactifs ?', options: [
      F('la synthèse B, la substitution', 'Un sous-produit se forme : une partie des atomes des réactifs n’est pas dans le produit voulu.'),
      V('la synthèse A, l’addition', 'Tous les atomes des réactifs se retrouvent dans l’unique produit : l’utilisation atomique vaut 100 %.'),
      F('la synthèse C, l’élimination', 'Une petite molécule est éliminée : l’utilisation atomique est inférieure à 100 %.'),
      F('les trois, car les masses molaires sont voisines', 'Ce qui compte, c’est la masse des sous-produits formés : sans sous-produit, aucun atome des réactifs n’est perdu.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une addition a toujours un meilleur rendement, quelle que soit la réaction', 'Le rendement se mesure en pesant le produit obtenu ; il n’est pas lié au type de réaction. On parle ici d’utilisation atomique, qui se lit sur l’équation.'),
      V('une addition ne forme aucun sous-produit : tous les atomes des réactifs sont dans le produit', 'Sans sous-produit, la masse du produit voulu est égale à celle des réactifs : UA = 100 %.'),
      F('les petits sous-produits ne comptent pas dans le calcul de l’utilisation atomique', 'Tout ce qui n’est pas le produit voulu compte comme perdu, même une petite molécule comme l’eau.'),
    ] } },
  { id: 'cv-ana-lourd', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Un sous-produit plus lourd',
    enonce: 'Deux voies fournissent le même ester (M = 116 g/mol) à partir du même alcool, avec le même rendement. La voie 1 libère de l’eau (18 g/mol) comme seul sous-produit. La voie 2 libère un acide carboxylique de 88 g/mol. Tous les coefficients valent 1.', q: 'Si l’on remplace la voie 1 par la voie 2, que devient l’utilisation atomique ?', options: [
      F('elle ne change pas, car le produit voulu est le même', 'L’utilisation atomique dépend aussi de la masse des sous-produits : un sous-produit plus lourd fait baisser UA.'),
      F('elle augmente, car davantage de matière est transformée', 'Plus de matière transformée en sous-produit, c’est plus de matière perdue : UA baisse.'),
      V('elle diminue', 'La masse de produit voulu ne change pas, mais la masse des réactifs augmente avec le sous-produit : UA passe d’environ 87 % (frac(116|116 + 18)) à environ 57 % (frac(116|116 + 88)).'),
      F('on ne peut pas répondre sans comparer les rendements', 'UA se calcule à partir de l’équation seule, sans rendement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la masse de produit voulu est la même, mais la masse des réactifs est plus grande', 'UA = frac(M(produit)|Σ M(réactifs)) : le numérateur ne change pas, le dénominateur augmente.'),
      F('le rendement est le même, donc l’utilisation atomique l’est forcément aussi', 'Le rendement et l’utilisation atomique sont deux grandeurs différentes : l’égalité des rendements ne dit rien sur UA.'),
      F('seule la nature du produit voulu compte, pas celle des autres produits formés', 'La masse des réactifs, donc des sous-produits, compte aussi.'),
    ] } },
  { id: 'cv-ana-rend', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Améliorer le rendement',
    enonce: 'Un chimiste optimise la durée et la température d’une synthèse : son rendement passe de 60 % à 90 %, avec les mêmes réactifs et la même équation.', q: 'Que devient l’utilisation atomique de la réaction ?', options: [
      F('elle augmente aussi', 'UA ne dépend que de l’équation, pas de l’expérience.'),
      F('elle diminue', 'Aucune raison : l’équation n’a pas changé.'),
      V('elle ne change pas', 'UA se lit sur l’équation : mêmes réactifs et mêmes produits, donc même UA, quel que soit le rendement.'),
      F('elle devient égale à 90 %', 'UA et rendement sont deux grandeurs différentes.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un meilleur rendement signifie moins de sous-produits dans l’équation de la réaction', 'L’optimisation agit sur la quantité de produit obtenue, pas sur les sous-produits que l’équation impose.'),
      F('le rendement et l’utilisation atomique mesurent la même chose', 'Le rendement compare des masses pesées (obtenue et théorique) ; UA compare des masses molaires de l’équation.'),
      V('l’utilisation atomique se calcule avec l’équation ajustée, qui n’a pas changé', 'Mêmes réactifs, mêmes produits, mêmes coefficients : même UA.'),
    ] } },
];

export const CV_VAL = [
  P({ id: 'cv-val-ua120', schema: { type: 'cvSchema' }, domaine: DOM, niveau: 2, titre: 'Une utilisation atomique de 115 %', plausible: false,
    enonce: 'Pour l’estérification « acide butanoïque + éthanol → butanoate d’éthyle + eau », un élève calcule : « UA = frac(Σ M(réactifs)|M(produit)) × 100 = frac(134,18|116,16) × 100 = 115,5 %. »',
    reperes: [['Masse molaire de l’eau', '18 g/mol'], ['Équation de l’estérification', 'acide + alcool → ester + eau']],
    estimation: { q: 'Quelle valeur d’utilisation atomique attend-on pour cette estérification ?', aide: 'Le produit voulu ne contient qu’une partie des atomes des réactifs : l’eau formée emporte le reste. Évaluez la part de masse que représente l’eau.', conclusion: 'L’élève annonce plus de 100 % : l’utilisation atomique d’une synthèse ne peut pas dépasser 100 %. Le résultat n’est pas plausible.', options: [
      V('un peu moins de 100 % (de l’ordre de 90 %)', 'Seule l’eau (18 g/mol sur environ 134 g/mol de réactifs, soit un huitième) n’est pas dans l’ester : UA est de l’ordre de 87 %.'),
      F('plus de 100 %, car l’ester est un gros produit', 'Impossible : le produit voulu est fabriqué avec une partie des atomes des réactifs, sa masse ne peut pas dépasser celle des réactifs.'),
      F('de l’ordre de 13 %', '13 % est la part de la masse qui part dans l’eau, c’est-à-dire la part perdue, pas l’utilisation atomique.'),
    ] },
    ver: 'UA ne peut pas dépasser 100 % : le produit voulu est formé avec une partie des atomes des réactifs. La fraction est inversée : UA = frac(116,16|134,18) × 100 ≈ 86,6 %.',
    q2: 'Où est l’erreur de l’élève ?',
    options: [
      V('le rapport est inversé : produit au numérateur, réactifs au dénominateur', 'UA est la part de la masse des réactifs qui est dans le produit voulu : produit au numérateur, réactifs au dénominateur.'),
      F('il faut ajouter au dénominateur la masse du catalyseur utilisé dans la synthèse', 'Le catalyseur n’apparaît pas dans l’équation : il n’intervient pas dans UA.'),
      F('il faut encore multiplier le résultat obtenu par le rendement de la synthèse', 'Le rendement n’intervient pas dans UA.'),
    ] }),
  P({ id: 'cv-val-confusion', schema: { type: 'cvSchema' }, domaine: DOM, niveau: 2, titre: 'UA égale à 100 % parce que le rendement est de 100 %', plausible: false,
    enonce: 'Un élève affirme : « Ma synthèse d’ester par estérification directe (acide + alcool → ester + eau) a un rendement de 100 %, donc son utilisation atomique vaut 100 %. L’eau formée ne compte pas. »',
    reperes: [['Masse molaire de l’ester', '116 g/mol'], ['Masse molaire de l’eau', '18 g/mol'], ['Somme des masses molaires des réactifs', '134 g/mol']],
    estimation: { q: 'Quelle valeur d’utilisation atomique attend-on pour cette estérification, même si le rendement est de 100 % ?', aide: 'Comparez la masse du produit voulu à la masse de tous les réactifs : que devient la masse qui part dans l’eau ?', conclusion: 'L’élève annonce 100 % : l’attendu est de l’ordre de 90 %, car l’eau emporte une partie de la masse des réactifs. L’affirmation n’est pas plausible.', options: [
      V('de l’ordre de 90 % : l’eau emporte environ un huitième de la masse des réactifs', 'Environ 116 g/mol d’ester pour 134 g/mol de réactifs, soit environ 87 % : l’eau est perdue même avec un rendement de 100 %.'),
      F('exactement 100 %, car un rendement de 100 % veut dire « rien de perdu » dans la synthèse', 'Le rendement parle de la quantité de produit réellement obtenue ; il ne dit rien des atomes que l’équation envoie dans les sous-produits.'),
      F('de l’ordre de 50 %', 'Seule la masse de l’eau (18 g/mol sur 134 g/mol) est perdue : l’ordre de grandeur est bien plus proche de 90 % que de 50 %.'),
    ] },
    ver: 'L’eau est un sous-produit imposé par l’équation : même avec un rendement de 100 %, ses atomes ne sont pas dans l’ester, donc UA < 100 % (≈ 87 % ici). UA et rendement sont deux grandeurs distinctes.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il pense que l’eau est inoffensive, donc qu’elle ne compte pas du tout dans le calcul', 'UA compte tous les atomes des réactifs, même ceux d’un sous-produit sans danger.'),
      V('il confond utilisation atomique (lue sur l’équation) et rendement (mesuré en pesant)', 'Avec un rendement de 100 %, l’eau est quand même formée : ses atomes sont perdus pour l’ester.'),
      F('il pense qu’un rendement de 100 % est impossible à atteindre en pratique, quelle que soit la réaction', 'Un rendement de 100 % est possible : l’erreur vient de l’autre grandeur.'),
    ] }),
];

// ---------- S'APP : repérer les données utiles ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const vir = (x, d = 2) => x.toFixed(d).replace('.', ',');
const gen = () => { const v = M.VOIES[tire(['acide', 'chlorure', 'anhydride', 'elim'])], mP = M.masseProduit(v), mR = M.masseReactifs(v), R0 = tire([62, 70, 78, 85, 92]), m0 = tire([5, 8, 12, 15, 20]);
  return { v, mP, mR, UA: mP / mR * 100, R0, m0, sousM: v.sous.reduce((s, [k, n]) => s + n * M.ESPECES[k].M, 0), T0: tire([20, 25, 60, 80]) }; };
const decrit = (p) => `${p.v.reactifs.map(([k]) => M.ESPECES[k].nom).join(' + ')} → ${M.ESPECES[p.v.produit].nom}${p.v.sous.length ? ' + ' + p.v.sous.map(([k]) => M.ESPECES[k].nom).join(' + ') : ''}`;
const tokensCommuns = p => ({
  mR: tok(`${vir(p.mR)} g/mol`, 'Somme des masses molaires des réactifs', p.mR, 'g/mol'), mP: tok(`${vir(p.mP)} g/mol`, `Masse molaire du produit voulu (${M.ESPECES[p.v.produit].nom})`, p.mP, 'g/mol'),
  mS: tok(`${vir(p.sousM)} g/mol`, 'Masse molaire du sous-produit', p.sousM, 'g/mol'), R0: tok(`${p.R0} %`, 'Rendement de la synthèse', p.R0, '%'), T0: tok(`${p.T0} °C`, 'Température de travail', p.T0, '°C'), m0: tok(`${p.m0} g`, 'Masse de produit visée', p.m0, 'g'),
});
export const CV_SAPP = [
  { id: 'cv-sapp-masse', schema: () => ({ type: 'cvSchema' }), domaine: DOM, titre: 'Masse de réactifs à engager', noms: ['Masse de réactifs (R = 100 %)', 'Masse de réactifs avec le rendement'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p);
      const intro = ['On veut obtenir ', T('m0'), ' de produit voulu : ', decrit(p), ' (coefficients égaux à 1). Σ M(réactifs) = ', T('mR'), ' ; M(produit) = ', T('mP'), ' ; M(sous-produit) = ', T('mS'), '. Température : ', T('T0'), '. '];
      return q === 0
        ? { tokens, derivees: ['m(réactifs) = m(produit) × frac(Σ M(réactifs)|M(produit))'], texte: [...intro, 'Quelle masse totale de réactifs faut-il, si le rendement était de 100 % ?'], utiles: ['m0', 'mR', 'mP'], raisons: { mS: 'La masse molaire du sous-produit ne sert pas : la masse de réactifs se déduit de celle du produit voulu.', T0: 'La température n’intervient pas dans le calcul des masses.' },
          cherche: { bonne: 'La masse de réactifs à engager si R = 100 % (en g)', faux: ['La masse de sous-produit formée (en g)', 'L’utilisation atomique (en %)', 'Le rendement (en %)'] }, manque: null, solution: { txt: 'm × frac(Σ M(réactifs)|M(produit))', val: p.m0 * p.mR / p.mP, u: 'g' } }
        : { tokens, derivees: ['m(réactifs) = m(produit) × frac(Σ M(réactifs)|M(produit)) × frac(100|R)'], texte: [...intro, 'Le rendement est de ', T('R0'), '. Quelle masse totale de réactifs faut-il ?'], utiles: ['m0', 'mR', 'mP', 'R0'], raisons: { mS: 'La masse molaire du sous-produit ne sert pas : on part du produit voulu.', T0: 'La température n’intervient pas dans le calcul des masses.' },
          cherche: { bonne: 'La masse de réactifs à engager avec ce rendement (en g)', faux: ['La masse de sous-produit formée (en g)', 'L’utilisation atomique (en %)', 'La masse de produit obtenue (en g)'] }, manque: null, solution: { txt: 'm × frac(Σ M(réactifs)|M(produit)) × frac(100|R)', val: p.m0 * p.mR / p.mP / (p.R0 / 100), u: 'g' } };
    }) },
];
