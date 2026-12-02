// Exercices ANA, VAL et S'APP de la simulation 353 « Chimie verte : économie d’atomes et choix d’un procédé » (1re STL, SPCL, Chimie et développement durable). Préfixe : cv-.
// Capacités visées (jamais affichées) : appliquer les principes de la chimie verte pour choisir parmi différents procédés de synthèse ; utilisation atomique ; hémisynthèse et agroressources.
import * as M from './chimieVerteModele.js';
const DOM = 'Chimie verte : économie d’atomes et choix d’un procédé';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CV_ANA = [
  { id: 'cv-ana-addition', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Quel type de réaction gaspille le moins d’atomes ?',
    enonce: 'Trois réactions de masses molaires voisines sont envisagées pour fabriquer le même produit voulu : une addition (deux réactifs donnent un seul produit), une substitution (un petit sous-produit se forme) et une élimination (un petit sous-produit se forme aussi).', q: 'Laquelle a, en principe, l’utilisation atomique la plus élevée ?', options: [
      F('la substitution', 'Un sous-produit se forme : une partie des atomes des réactifs n’est pas dans le produit voulu.'),
      V('l’addition', 'Tous les atomes des réactifs se retrouvent dans l’unique produit : UA = 100 %.'),
      F('l’élimination', 'Une petite molécule est éliminée : UA est inférieure à 100 %.'),
      F('les trois sont égales', 'UA dépend de la masse des sous-produits : sans sous-produit, elle est maximale.'),
    ] },
  { id: 'cv-ana-lourd', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Un sous-produit léger ou lourd ?',
    enonce: 'Deux voies fournissent le même ester à partir du même alcool. La voie 1 libère de l’eau (18 g/mol) comme seul sous-produit. La voie 2 libère un acide carboxylique de 88 g/mol.', q: 'Que peut-on dire de leurs utilisations atomiques ?', options: [
      F('elles sont égales car le produit est le même', 'UA dépend aussi des réactifs engagés : un réactif plus lourd fait baisser UA.'),
      F('la voie 2 a la meilleure UA', 'C’est l’inverse : un sous-produit plus lourd signifie davantage d’atomes non utilisés.'),
      V('la voie 1 a la meilleure UA', 'Le sous-produit léger emporte peu de masse : la part des réactifs dans le produit voulu est plus grande.'),
      F('on ne peut pas comparer sans les rendements', 'UA se calcule à partir des équations seules, sans rendement.'),
    ] },
  { id: 'cv-ana-rend', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Améliorer le rendement',
    enonce: 'Un chimiste optimise la durée et la température d’une synthèse : son rendement passe de 60 % à 90 %, avec les mêmes réactifs et la même équation.', q: 'Que devient l’utilisation atomique de la réaction ?', options: [
      F('elle augmente aussi', 'UA ne dépend que de l’équation, pas de l’expérience.'),
      F('elle diminue', 'Aucune raison : l’équation n’a pas changé.'),
      V('elle ne change pas', 'UA se lit sur l’équation : mêmes réactifs et mêmes produits, donc même UA, quel que soit le rendement.'),
      F('elle devient égale à 90 %', 'UA et rendement sont deux grandeurs différentes.'),
    ] },
  { id: 'cv-ana-dechets', schema: { type: 'cvSchema' }, domaine: DOM, titre: 'Des déchets inévitables',
    enonce: 'Une voie de synthèse a une utilisation atomique de 40 %.', q: 'Que peut-on affirmer, même avec un rendement de 100 % ?', options: [
      F('il ne se forme aucun déchet', 'UA de 40 % signifie que 60 % de la masse des réactifs ne finit pas dans le produit voulu.'),
      F('on obtient 40 % de produit en moins', 'Cela confond UA et rendement.'),
      F('le rendement compense l’économie d’atomes', 'Un rendement élevé ne change pas la composition des sous-produits imposés par l’équation.'),
      V('au moins 60 % de la masse des réactifs se retrouve dans des sous-produits', 'UA = 40 % : 60 % de la masse des réactifs n’est pas dans le produit voulu, même sans perte.'),
    ] },
];

export const CV_VAL = [
  P({ id: 'cv-val-ua120', schema: { type: 'cvSchema' }, domaine: DOM, niveau: 2, titre: 'Une utilisation atomique de 115 %', plausible: false,
    enonce: 'Pour une estérification, un élève calcule : « UA = Σ M(réactifs) / M(produit) × 100 = 134,18 / 116,16 × 100 = 115,5 %. »',
    reperes: [['Réactifs', '134,18 g/mol (somme)'], ['Produit voulu', '116,16 g/mol'], ['Valeur trouvée', '115,5 %']],
    ver: 'UA ne peut pas dépasser 100 % : le produit voulu est formé avec une partie des atomes des réactifs. La fraction est inversée : UA = 116,16 / 134,18 × 100 ≈ 86,6 %.',
    q2: 'Où est l’erreur ?',
    options: [
      V('le rapport est inversé', 'Il faut diviser la masse molaire du produit par celle des réactifs.'),
      F('il faut ajouter la masse du catalyseur', 'Le catalyseur n’apparaît pas dans l’équation : il n’intervient pas dans UA.'),
      F('il faut multiplier par le rendement', 'Le rendement n’intervient pas dans UA.'),
    ] }),
  P({ id: 'cv-val-confusion', schema: { type: 'cvSchema' }, domaine: DOM, niveau: 2, titre: 'UA égale à 100 % parce que le rendement est de 100 %', plausible: false,
    enonce: 'Un élève affirme : « Ma synthèse d’ester par estérification directe a un rendement de 100 %, donc son utilisation atomique vaut 100 %. L’eau formée ne compte pas. »',
    reperes: [['Équation', 'acide + alcool → ester + eau'], ['Rendement', '100 %'], ['Affirmation', 'UA = 100 %']],
    ver: 'L’eau est un sous-produit imposé par l’équation : même avec un rendement de 100 %, ses atomes ne sont pas dans l’ester, donc UA < 100 % (≈ 87 % ici). UA et rendement sont deux grandeurs distinctes.',
    q2: 'Que faut-il en conclure ?',
    options: [
      F('que l’élève a raison car l’eau est inoffensive', 'UA compte tous les atomes des réactifs, même ceux d’un sous-produit sans danger.'),
      V('que l’élève confond utilisation atomique et rendement', 'UA se lit sur l’équation (ici, l’eau est perdue) ; le rendement se mesure en pesant.'),
      F('que le rendement ne peut pas valoir 100 %', 'Il le peut : l’écart vient d’une autre grandeur.'),
    ] }),
];

// ---------- S'APP : repérer les données utiles ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = (x, d = 2) => x.toFixed(d).replace('.', ',');
const gen = () => { const v = M.VOIES[tire(['acide', 'chlorure', 'anhydride', 'elim'])], mP = M.masseProduit(v), mR = M.masseReactifs(v), R0 = tire([62, 70, 78, 85, 92]), m0 = tire([5, 8, 12, 15, 20]);
  return { v, mP, mR, UA: mP / mR * 100, R0, m0, sousM: v.sous.reduce((s, [k, n]) => s + n * M.ESPECES[k].M, 0), T0: tire([20, 25, 60, 80]) }; };
const decrit = (p) => `${p.v.reactifs.map(([k]) => M.ESPECES[k].nom).join(' + ')} → ${M.ESPECES[p.v.produit].nom}${p.v.sous.length ? ' + ' + p.v.sous.map(([k]) => M.ESPECES[k].nom).join(' + ') : ''}`;
const tokensCommuns = p => ({
  mR: tok(`${vir(p.mR)} g/mol`, 'Somme des masses molaires des réactifs', p.mR, 'g/mol'), mP: tok(`${vir(p.mP)} g/mol`, `Masse molaire du produit voulu (${M.ESPECES[p.v.produit].nom})`, p.mP, 'g/mol'),
  mS: tok(`${vir(p.sousM)} g/mol`, 'Masse molaire du sous-produit', p.sousM, 'g/mol'), R0: tok(`${p.R0} %`, 'Rendement de la synthèse', p.R0, '%'), T0: tok(`${p.T0} °C`, 'Température de travail', p.T0, '°C'), m0: tok(`${p.m0} g`, 'Masse de produit visée', p.m0, 'g'),
});
export const CV_SAPP = [
  { id: 'cv-sapp-ua', schema: () => ({ type: 'cvSchema' }), domaine: DOM, titre: 'Utilisation atomique d’une voie de synthèse', noms: ['Utilisation atomique', 'Masse de sous-produit'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p);
      const intro = ['On étudie la voie : ', decrit(p), ' (équation ajustée, tous les coefficients valent 1). La somme des masses molaires des réactifs est ', T('mR'), ' ; le produit voulu a pour masse molaire ', T('mP'), ' et le sous-produit ', T('mS'), '. La synthèse est menée à ', T('T0'), ' avec un rendement de ', T('R0'), '. '];
      return q === 0
        ? { tokens, derivees: ['UA = M(produit) / Σ M(réactifs) × 100'], texte: [...intro, 'Quelle est l’utilisation atomique de cette voie ?'], utiles: ['mR', 'mP'], raisons: { mS: 'Le sous-produit n’est pas au dénominateur : seuls les réactifs comptent.', R0: 'Le rendement n’intervient pas dans UA.', T0: 'La température n’intervient pas dans UA.' },
          cherche: { bonne: 'L’utilisation atomique UA', faux: ['Le rendement', 'La masse de sous-produit', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'M(produit) / Σ M(réactifs) × 100', val: p.UA, u: '%' } }
        : { tokens, derivees: ['UA = M(produit) / Σ M(réactifs) × 100', 'part de déchets = 100 − UA'], texte: [...intro, 'Quel pourcentage de la masse des réactifs finit dans les sous-produits, même avec un rendement de 100 % ?'], utiles: ['mR', 'mP'], raisons: { mS: 'On l’obtient aussi par soustraction : 100 % − UA.', R0: 'Un rendement de 100 % est supposé dans la question.', T0: 'La température n’intervient pas.' },
          cherche: { bonne: 'La part de la masse des réactifs qui finit en sous-produits', faux: ['Le rendement', 'L’utilisation atomique', 'La masse molaire du produit'] }, manque: null, solution: { txt: '100 − UA', val: 100 - p.UA, u: '%' } };
    }) },
  { id: 'cv-sapp-masse', schema: () => ({ type: 'cvSchema' }), domaine: DOM, titre: 'Masse de réactifs à engager', noms: ['Masse de réactifs (R = 100 %)', 'Masse de réactifs avec le rendement'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p);
      const intro = ['On veut obtenir ', T('m0'), ' de produit voulu par la voie : ', decrit(p), ' (coefficients tous égaux à 1). Somme des masses molaires des réactifs : ', T('mR'), ' ; masse molaire du produit : ', T('mP'), '. Température de travail : ', T('T0'), '. Le rendement vaut ', T('R0'), ' dans la question 2. '];
      return q === 0
        ? { tokens, derivees: ['m(réactifs) = m(produit) × Σ M(réactifs) / M(produit)'], texte: [...intro, 'Quelle masse totale de réactifs faut-il, si le rendement était de 100 % ?'], utiles: ['m0', 'mR', 'mP'], raisons: { R0: 'Le rendement est supposé égal à 100 % dans cette question.', T0: 'La température n’intervient pas.', mS: 'La masse molaire du sous-produit est inutile ici.' },
          cherche: { bonne: 'La masse de réactifs à engager si R = 100 %', faux: ['La masse de sous-produit', 'L’utilisation atomique', 'Le rendement'] }, manque: null, solution: { txt: 'm × Σ M(réactifs) / M(produit)', val: p.m0 * p.mR / p.mP, u: 'g' } }
        : { tokens, derivees: ['m(réactifs) = m(produit) × Σ M(réactifs) / M(produit) / (R / 100)'], texte: [...intro, 'Quelle masse totale de réactifs faut-il avec ce rendement ?'], utiles: ['m0', 'mR', 'mP', 'R0'], raisons: { T0: 'La température n’intervient pas.', mS: 'La masse molaire du sous-produit est inutile ici.' },
          cherche: { bonne: 'La masse de réactifs à engager avec le rendement', faux: ['La masse de sous-produit', 'L’utilisation atomique', 'La masse de produit obtenue'] }, manque: null, solution: { txt: 'm × Σ M / M(produit) / (R / 100)', val: p.m0 * p.mR / p.mP / (p.R0 / 100), u: 'g' } };
    }) },
];
