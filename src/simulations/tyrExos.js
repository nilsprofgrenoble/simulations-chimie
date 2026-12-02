// Exercices ANA, VAL et S'APP de la simulation 354 « Quel type de réaction, et où ça réagit ? » (1re STL, SPCL). Préfixe : tyr-.
// Capacités visées (jamais affichées) : déterminer le type d’une réaction à partir des structures ; identifier les sites nucléophiles et électrophiles ; écrire l’équation d’une hydrogénation.
import * as M from './typeReactionModele.js';
const DOM = 'Quel type de réaction, et où ça réagit ?';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const TYR_ANA = [
  { id: 'tyr-ana-addition', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Deux réactifs, un seul produit',
    enonce: 'Dans une réaction, deux réactifs donnent un seul produit, qui contient tous leurs atomes. Une liaison double C=C du premier réactif est devenue simple.', q: 'De quel type de réaction s’agit-il ?', options: [
      F('une élimination', 'Une élimination libère une petite molécule : ici il n’y a qu’un seul produit.'),
      F('une substitution', 'Une substitution donne deux produits, car un groupe est remplacé par un autre.'),
      V('une addition', 'Deux réactifs s’additionnent en un seul produit : c’est la signature d’une addition.'),
      F('une réaction acide-base', 'Dans une réaction acide-base, c’est un ion H⁺ qui est transféré, et il y a deux produits.'),
    ] },
  { id: 'tyr-ana-elim', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Un alcool qui perd de l’eau',
    enonce: 'Chauffé en milieu acide, le cyclohexanol C₆H₁₁OH se transforme en cyclohexène C₆H₁₀ et en eau.', q: 'De quel type de réaction s’agit-il ?', options: [
      F('une addition', 'Il y a deux produits : une addition n’en donne qu’un.'),
      V('une élimination', 'Une petite molécule (H₂O) est éliminée et une liaison double C=C apparaît.'),
      F('une substitution', 'Aucun groupe n’en remplace un autre : il n’y a pas de second réactif.'),
      F('une réaction acide-base', 'On ne transfère pas un simple ion H⁺ : l’eau est formée à partir de H et de OH de deux carbones voisins.'),
    ] },
  { id: 'tyr-ana-nuc', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Qui est le nucléophile ?',
    enonce: 'L’ion iodure I⁻ réagit avec le 1-bromopropane CH₃CH₂CH₂Br. Le brome est plus électronégatif que le carbone.', q: 'Quelle espèce joue le rôle de nucléophile ?', options: [
      F('le 1-bromopropane en entier', 'Le 1-bromopropane est pauvre en électrons sur un de ses carbones : il est électrophile.'),
      F('l’atome de brome du 1-bromopropane', 'Le brome porte une charge partielle négative mais n’attaque pas : il quitte la molécule.'),
      V('l’ion iodure I⁻', 'I⁻ est chargé négativement et porte des doublets non liants : il est riche en électrons.'),
      F('le carbone lié au brome', 'Ce carbone est δ+ : c’est le site électrophile, attaqué par le nucléophile.'),
    ] },
  { id: 'tyr-ana-h2', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Combien de dihydrogène ?',
    enonce: 'Une molécule contient une liaison double C=C et une liaison double C=O. On l’hydrogène complètement avec un catalyseur Pd/C.', q: 'Combien de molécules de H₂ s’ajoutent à une molécule de ce composé ?', options: [
      F('une seule', 'Il y a deux liaisons doubles : chacune consomme un H₂.'),
      V('deux', 'Chaque liaison double (C=C et C=O) s’additionne un H₂ : 1 + 1 = 2.'),
      F('quatre', 'Chaque liaison double consomme un seul H₂, pas deux.'),
      F('aucune : le catalyseur suffit', 'Le catalyseur accélère la réaction mais n’est pas un réactif : il faut H₂.'),
    ] },
];

export const TYR_VAL = [
  P({ id: 'tyr-val-subst', schema: { type: 'tyrSchema' }, domaine: DOM, niveau: 2, titre: 'Hydrogénation du propène : « une substitution »', plausible: false,
    enonce: 'Un élève écrit : « CH₃CH=CH₂ + H₂ → CH₃CH₂CH₃ est une substitution, car des atomes d’hydrogène sont ajoutés. »',
    reperes: [['Réactifs', 'propène et dihydrogène'], ['Produit', 'propane (un seul)'], ['Affirmation', 'substitution']],
    ver: 'Deux réactifs donnent un seul produit et la liaison C=C devient simple : c’est une addition. Dans une substitution, un groupe est remplacé et deux produits se forment.',
    q2: 'Quelle est la bonne analyse ?',
    options: [
      V('c’est une addition', 'Un seul produit, double liaison devenue simple.'),
      F('c’est une élimination', 'Une élimination libère une petite molécule : ce n’est pas le cas.'),
      F('c’est bien une substitution', 'Un groupe n’est pas remplacé : H₂ s’ajoute simplement.'),
    ] }),
  P({ id: 'tyr-val-site', schema: { type: 'tyrSchema' }, domaine: DOM, niveau: 2, titre: 'Le brome comme site électrophile', plausible: false,
    enonce: 'Dans CH₃CH₂CH₂Br, un élève affirme : « L’atome de brome est le site électrophile, car il est plus gros que le carbone. »',
    reperes: [['Électronégativité', 'Br > C'], ['Charges partielles', 'δ− sur Br, δ+ sur C'], ['Affirmation', 'Br est électrophile']],
    ver: 'Le brome, plus électronégatif, attire les électrons : il porte δ−. C’est le carbone lié au brome (δ+) qui est le site électrophile ; la taille de l’atome n’intervient pas.',
    q2: 'Quel est le site électrophile ?',
    options: [
      V('le carbone lié au brome', 'Il est appauvri en électrons (δ+).'),
      F('l’atome de brome', 'Il porte δ− : il est plutôt le groupe partant.'),
      F('les hydrogènes du CH₃', 'Ils ne sont pas polarisés par le brome de façon notable.'),
    ] }),
];

// ---------- S'APP : repérer les données utiles ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = (x, d = 2) => x.toFixed(d).replace('.', ',');
const arr = x => Math.round(x * 100) / 100;
const gen = () => { const r = tire(['a1', 'a2', 'a3']), R = M.REACTIONS[r], a = R.reactifs[0], b = R.produits[0]; const Ma = arr(M.masseM(a)), Mb = arr(M.masseM(b));
  return { r, a, b, Ma, Mb, m0: tire([2.1, 4.2, 8.4, 12.6, 21.0].map(x => (r === 'a1' ? x : r === 'a2' ? x * 1.05 : x * 2.1)).map(x => arr(x))), R0: tire([70, 75, 80, 85, 90, 95]), Vm: tire([24.0, 24.5, 25.0]), T0: tire([25, 40, 60]), pd: tire([0.5, 1, 2]) }; };
const tokensCommuns = p => ({
  m0: tok(`${vir(p.m0)} g`, `Masse de ${M.MOLS[p.a].nom} à hydrogéner`, p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, `Masse molaire de ${M.MOLS[p.a].nom}`, p.Ma, 'g/mol'), Mb: tok(`${vir(p.Mb)} g/mol`, `Masse molaire du produit (${M.MOLS[p.b].nom})`, p.Mb, 'g/mol'),
  R0: tok(`${p.R0} %`, 'Rendement de la synthèse', p.R0, '%'), Vm: tok(`${vir(p.Vm, 1)} L/mol`, 'Volume molaire du gaz', p.Vm, 'L/mol'), T0: tok(`${p.T0} °C`, 'Température du milieu', p.T0, '°C'), pd: tok(`${vir(p.pd, 1)} g`, 'Masse de catalyseur Pd/C', p.pd, 'g'),
});
const intro = p => ['On hydrogène ', M.MOLS[p.a].nom, ' (', M.MOLS[p.a].sd, ') en ', M.MOLS[p.b].nom, ' : ', M.equation(p.r), ' (une mole de H₂ par mole de réactif). On part de ', T('m0'), ' ; M = ', T('Ma'), '. Le catalyseur Pd/C pèse ', T('pd'), ' et la réaction est menée à ', T('T0'), '. '];
export const TYR_SAPP = [
  { id: 'tyr-sapp-h2', schema: () => ({ type: 'tyrSchema' }), domaine: DOM, titre: 'Quantité et volume de dihydrogène à engager', noms: ['Quantité de H₂', 'Volume de H₂'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p), n = p.m0 / p.Ma;
      return q === 0
        ? { tokens, derivees: ['n(réactif) = m / M', 'n(H₂) = n(réactif)'], texte: [...intro(p), 'Quelle quantité de dihydrogène faut-il, en mol ?'], utiles: ['m0', 'Ma'], raisons: { pd: 'Le catalyseur n’intervient pas dans l’équation.', T0: 'La température n’intervient pas.', Vm: 'Le volume molaire sert à convertir en volume, pas ici.' },
          cherche: { bonne: 'La quantité de H₂ à engager', faux: ['La masse de produit', 'Le rendement', 'Le volume de H₂'] }, manque: null, solution: { txt: 'n(H₂) = m / M', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(H₂) = m / M', 'V = n × Vm'], texte: [...intro(p), 'Quel volume de dihydrogène gazeux faut-il, avec V = n × Vm et Vm = ', T('Vm'), ' ?'], utiles: ['m0', 'Ma', 'Vm'], raisons: { pd: 'Le catalyseur n’intervient pas dans l’équation.', T0: 'La température est déjà prise en compte dans Vm.' },
          cherche: { bonne: 'Le volume de H₂ à engager', faux: ['La masse de produit', 'La quantité de produit', 'Le rendement'] }, manque: null, solution: { txt: 'V = m / M × Vm', val: n * p.Vm, u: 'L' } };
    }) },
  { id: 'tyr-sapp-produit', schema: () => ({ type: 'tyrSchema' }), domaine: DOM, titre: 'Masse de produit obtenue avec un rendement', noms: ['Masse de produit (R = 100 %)', 'Masse de produit avec le rendement'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p), th = p.m0 / p.Ma * p.Mb;
      const intro2 = [...intro(p), 'Masse molaire du produit : ', T('Mb'), '. Rendement dans la question 2 : ', T('R0'), '. '];
      return q === 0
        ? { tokens, derivees: ['n = m / M', 'm(produit) = n × M(produit)'], texte: [...intro2, 'Quelle masse de produit obtient-on si le rendement vaut 100 % ?'], utiles: ['m0', 'Ma', 'Mb'], raisons: { R0: 'Le rendement est supposé égal à 100 % dans cette question.', pd: 'Le catalyseur n’intervient pas.', T0: 'La température n’intervient pas.' },
          cherche: { bonne: 'La masse de produit si R = 100 %', faux: ['Le rendement', 'La quantité de H₂', 'La masse de catalyseur'] }, manque: null, solution: { txt: 'm × M(produit) / M(réactif)', val: th, u: 'g' } }
        : { tokens, derivees: ['m(produit) = m × M(produit) / M(réactif)', 'm obtenue = m théorique × R / 100'], texte: [...intro2, 'Quelle masse de produit obtient-on avec ce rendement ?'], utiles: ['m0', 'Ma', 'Mb', 'R0'], raisons: { pd: 'Le catalyseur n’intervient pas.', T0: 'La température n’intervient pas.' },
          cherche: { bonne: 'La masse de produit obtenue avec le rendement', faux: ['La masse de réactif', 'La quantité de H₂', 'Le rendement'] }, manque: null, solution: { txt: 'm théorique × R / 100', val: th * p.R0 / 100, u: 'g' } };
    }) },
];
