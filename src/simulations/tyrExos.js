// Exercices ANA, VAL et S'APP de la simulation 354 « Quel type de réaction, et où ça réagit ? » (1re STL, SPCL). Préfixe : tyr-.
// Capacités visées (jamais affichées) : déterminer le type d’une réaction à partir des structures ; identifier les sites nucléophiles et électrophiles ; écrire l’équation d’une hydrogénation.
import * as M from './typeReactionModele.js';
const DOM = 'Quel type de réaction, et où ça réagit ?';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const TYR_ANA = [
  { id: 'tyr-ana-elim', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Un alcool qui perd de l’eau',
    enonce: 'Chauffé en milieu acide, le cyclohexanol C₆H₁₁OH se transforme en cyclohexène C₆H₁₀ et en eau.', q: 'De quel type de réaction s’agit-il ?', options: [
      F('une addition', 'Il y a deux produits : une addition n’en donne qu’un.'),
      V('une élimination', 'Une petite molécule (H₂O) est éliminée et une liaison double C=C apparaît.'),
      F('une substitution', 'Aucun groupe n’en remplace un autre : il n’y a pas de second réactif.'),
      F('une réaction acide-base', 'On ne transfère pas un simple ion H⁺ : l’eau est formée à partir de H et de OH de deux carbones voisins.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un groupe d’atomes de la chaîne est remplacé par un autre groupe', 'C’est la définition d’une substitution : ici, aucun nouveau groupe ne se fixe sur la chaîne.'),
      V('un seul réactif donne un alcène (liaison C=C) et une petite molécule, l’eau', 'Le réactif perd H₂O : c’est la signature d’une élimination.'),
      F('un ion H⁺ passe d’une espèce à une autre en solution', 'Le milieu acide apporte H⁺ comme catalyseur : il est régénéré, il n’est pas transféré d’un réactif à un produit.'),
    ] } },
  { id: 'tyr-ana-nuc', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Qui est le nucléophile ?',
    enonce: 'On ajoute de l’iodure de sodium (qui libère des ions iodure I⁻) à du 1-bromopropane CH₃CH₂CH₂Br. Le brome est plus électronégatif que le carbone.', q: 'Quelle espèce prévoit-on comme nucléophile, c’est-à-dire comme donneur de doublet d’électrons ?', options: [
      F('le 1-bromopropane en entier', 'Le 1-bromopropane est pauvre en électrons sur un de ses carbones : il est électrophile.'),
      F('l’atome de brome du 1-bromopropane', 'Le brome porte une charge partielle négative mais n’attaque pas : il quitte la molécule.'),
      V('l’ion iodure I⁻', 'I⁻ est chargé négativement et porte des doublets non liants : il est riche en électrons.'),
      F('le carbone lié au brome', 'Ce carbone est δ+ : c’est le site électrophile, attaqué par le nucléophile.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('I⁻ est chargé négativement et a des doublets non liants : il peut en donner un', 'L’électronégativité rend le brome δ− dans la molécule : il attire les électrons, il ne les donne pas.'),
      F('le 1-bromopropane est la plus grosse espèce du mélange, donc c’est lui qui attaque', 'La taille n’intervient pas : un nucléophile se reconnaît à sa richesse en électrons.'),
      V('I⁻ est chargé négativement et possède des doublets non liants : il peut donner un doublet', 'Un nucléophile est riche en électrons : il attaque le site pauvre en électrons, ici le carbone lié au brome.'),
    ] } },
  { id: 'tyr-ana-h2', schema: { type: 'tyrSchema' }, domaine: DOM, titre: 'Quel dihydrogène pour une double hydrogénation ?',
    enonce: 'Une molécule contient une liaison double C=C et une liaison double C=O. On prévoit de l’hydrogéner complètement avec du dihydrogène et un catalyseur Pd/C.', q: 'Pour hydrogéner 1,0 mol de ce composé, quelle quantité de H₂ faut-il au minimum ?', options: [
      F('1,0 mol', 'Il y a deux liaisons doubles : chacune consomme un H₂.'),
      V('2,0 mol', 'Chaque liaison double (C=C et C=O) s’additionne un H₂ : 1 + 1 = 2.'),
      F('4,0 mol', 'Chaque liaison double consomme un seul H₂, pas deux.'),
      F('aucune : le catalyseur suffit', 'Le catalyseur accélère la réaction mais n’est pas un réactif : il faut H₂.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('chacun des quatre atomes engagés dans les liaisons doubles fixe son propre H₂', 'Un H₂ apporte un atome H sur chacun des deux atomes d’une liaison double : un H₂ par liaison, pas par atome.'),
      V('chaque liaison double C=C ou C=O fixe une molécule de H₂ et devient simple', 'Deux liaisons doubles : 2 mol de H₂ par mole de composé.'),
      F('le catalyseur Pd/C fournit l’hydrogène nécessaire', 'Le catalyseur n’est pas consommé : l’hydrogène vient du dihydrogène.'),
    ] } },
  // ex-ANA tyr-ana-addition supprimé (même erreur que VAL tyr-val-subst).
];

export const TYR_VAL = [
  P({ id: 'tyr-val-subst', schema: { type: 'tyrSchema' }, domaine: DOM, niveau: 2, titre: 'Hydrogénation du propène : « une substitution »', plausible: false,
    enonce: 'Un élève écrit : « CH₃CH=CH₂ + H₂ → CH₃CH₂CH₃ (1 mol de propène + 1 mol de dihydrogène donnent 1 mol de propane) est une substitution, car des atomes d’hydrogène sont ajoutés. »',
    reperes: [['Composition du propène', 'C₃H₆'], ['Composition du propane', 'C₃H₈']],
    estimation: { q: 'Compte les atomes avant et après la réaction : que devient chaque atome des réactifs ?', aide: 'Réactifs : C₃H₆ et H₂. Produit : C₃H₈. Y a-t-il un atome ou un groupe qui quitte la molécule ?', conclusion: 'Tous les atomes des réactifs se retrouvent dans un produit unique, et rien n’est remplacé : ce n’est pas une substitution. L’affirmation de l’élève n’est pas plausible.', options: [
      V('tous les atomes se retrouvent dans un seul produit, C₃H₈ : rien n’est perdu ni remplacé', 'C₃H₆ + H₂ = C₃H₈ : 3 C et 8 H de chaque côté, un seul produit.'),
      F('un atome H est remplacé par un autre atome, et un petit fragment quitte alors la molécule', 'On ne trouve qu’un seul produit : aucun fragment ne quitte la molécule.'),
      F('deux produits se forment, le propane et de l’hydrogène', 'Un seul produit se forme : tout le H₂ est consommé dans C₃H₈.'),
    ] },
    ver: 'Deux réactifs donnent un seul produit et la liaison C=C devient simple : c’est une addition. Dans une substitution, un groupe est remplacé et deux produits se forment.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il prend une addition pour une substitution : un seul produit se forme', 'H₂ s’ajoute sur la liaison double C=C sans rien remplacer : c’est une addition.'),
      F('il oublie qu’une petite molécule est libérée : c’est une élimination', 'Aucune petite molécule n’est libérée : une élimination donnerait un alcène en plus d’une molécule comme H₂O.'),
      F('il n’a pas d’erreur : des atomes H sont ajoutés, donc une substitution, ici', 'Ajouter des atomes n’est pas remplacer un groupe : aucun groupe ne quitte la molécule.'),
    ] }),
  P({ id: 'tyr-val-site', schema: { type: 'tyrSchema' }, domaine: DOM, niveau: 2, titre: 'Le brome comme site électrophile', plausible: false,
    enonce: 'Dans le 1-bromopropane CH₃CH₂CH₂Br, un élève affirme : « L’atome de brome est le site électrophile, car il est plus gros que le carbone. »',
    reperes: [['Électronégativité de Pauling', 'C : 2,55 ; Br : 2,96']],
    estimation: { q: 'Dans la liaison C–Br, de quel côté les électrons sont-ils attirés, et quelle charge partielle attend-on sur le carbone ?', aide: 'Comparez les électronégativités : l’atome le plus électronégatif attire à lui le doublet de la liaison.', conclusion: 'Le brome attire les électrons : le carbone est δ+ et c’est lui le site électrophile. L’affirmation de l’élève n’est pas plausible.', options: [
      V('vers le brome : le carbone porte une charge partielle δ+', 'Br est plus électronégatif que C : il attire le doublet de la liaison, le carbone est appauvri en électrons.'),
      F('vers le carbone : le carbone porte une charge partielle δ−', 'Ce serait vrai si C était plus électronégatif que Br : ce n’est pas le cas.'),
      F('aucun côté : la liaison C–Br n’est pas polarisée', 'Les électronégativités de C et de Br diffèrent : la liaison est polarisée.'),
    ] },
    ver: 'Le brome, plus électronégatif, attire les électrons : il porte δ−. C’est le carbone lié au brome (δ+) qui est le site électrophile ; la taille de l’atome n’intervient pas.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il juge d’après la taille des atomes au lieu de l’électronégativité', 'Le site électrophile est le carbone lié au brome (δ+) : le brome, δ−, est plutôt le groupe partant.'),
      F('il croit que le carbone lié au brome porte aussi une charge partielle δ−', 'Le brome attire les électrons : c’est le carbone qui est δ+, ce n’est pas l’erreur commise ici.'),
      F('il confond le site électrophile avec les hydrogènes du groupe CH₃', 'Ces hydrogènes ne sont pas notablement polarisés : l’élève ne parle pas d’eux.'),
    ] }),
];

// ---------- S'APP : repérer les données utiles ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const vir = (x, d = 2) => x.toFixed(d).replace('.', ',');
const arr = x => Math.round(x * 100) / 100;
// Température et volume molaire cohérents (gaz à la pression atmosphérique) : 20 °C, 25 °C, 30 °C.
const VM_T = { 20: 24.0, 25: 24.5, 30: 25.0 };
const gen = () => { const r = tire(['a1', 'a2', 'a3']), R = M.REACTIONS[r], a = R.reactifs[0], b = R.produits[0]; const Ma = arr(M.masseM(a)), Mb = arr(M.masseM(b)); const T0 = tire([20, 25, 30]);
  return { r, a, b, Ma, Mb, m0: tire([2.1, 4.2, 8.4, 12.6, 21.0].map(x => (r === 'a1' ? x : r === 'a2' ? x * 1.05 : x * 2.1)).map(x => arr(x))), R0: tire([70, 75, 80, 85, 90, 95]), T0, Vm: VM_T[T0], pd: tire([0.5, 1, 2]) }; };
const tokensCommuns = p => ({
  m0: tok(`${vir(p.m0)} g`, `Masse de ${M.MOLS[p.a].nom} à hydrogéner`, p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, `Masse molaire de ${M.MOLS[p.a].nom}`, p.Ma, 'g/mol'), Mb: tok(`${vir(p.Mb)} g/mol`, `Masse molaire du produit (${M.MOLS[p.b].nom})`, p.Mb, 'g/mol'),
  R0: tok(`${p.R0} %`, 'Rendement de la synthèse', p.R0, '%'), Vm: tok(`${vir(p.Vm, 1)} L/mol`, 'Volume molaire du gaz', p.Vm, 'L/mol'), T0: tok(`${p.T0} °C`, 'Température du milieu', p.T0, '°C'), pd: tok(`${vir(p.pd, 1)} g`, 'Masse de catalyseur Pd/C', p.pd, 'g'),
});
const intro = p => ['On hydrogène ', T('m0'), ' de ', M.MOLS[p.a].nom, ' (M = ', T('Ma'), ') : ', M.equation(p.r), ' (1 mol de H₂ par mole de réactif). Catalyseur Pd/C : ', T('pd'), '. Température : ', T('T0'), '. '];
export const TYR_SAPP = [
  { id: 'tyr-sapp-h2', schema: () => ({ type: 'tyrSchema' }), domaine: DOM, titre: 'Quantité et volume de dihydrogène à engager', noms: ['Quantité de H₂', 'Volume de H₂'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p), n = p.m0 / p.Ma;
      return q === 0
        ? { tokens, derivees: ['n(H₂) = n(réactif) = frac(m|M)'], texte: [...intro(p), 'Quelle quantité de dihydrogène faut-il, en mol ?'], utiles: ['m0', 'Ma'], raisons: { pd: 'Le catalyseur n’apparaît pas dans l’équation : il ne change pas la quantité de H₂.', T0: 'La température n’intervient pas dans une quantité de matière.' },
          cherche: { bonne: 'La quantité de H₂ à engager (en mol)', faux: ['La masse de produit (en g)', 'Le rendement (en %)', 'Le volume de H₂ (en L)'] }, manque: null, solution: { txt: 'n(H₂) = frac(m|M)', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(H₂) = frac(m|M)', 'V = n × Vm'], texte: [...intro(p), 'Quel volume de dihydrogène gazeux faut-il, avec un volume molaire Vm = ', T('Vm'), ' ?'], utiles: ['m0', 'Ma', 'Vm'], raisons: { pd: 'Le catalyseur n’apparaît pas dans l’équation : il ne change pas la quantité de H₂.', T0: 'La température est déjà prise en compte dans la valeur du volume molaire Vm.' },
          cherche: { bonne: 'Le volume de H₂ à engager (en L)', faux: ['La masse de produit (en g)', 'La quantité de produit (en mol)', 'Le rendement (en %)'] }, manque: null, solution: { txt: 'V = frac(m|M) × Vm', val: n * p.Vm, u: 'L' } };
    }) },
  { id: 'tyr-sapp-produit', schema: () => ({ type: 'tyrSchema' }), domaine: DOM, titre: 'Masse de produit obtenue avec un rendement', noms: ['Masse de produit (R = 100 %)', 'Masse de produit avec le rendement'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p), th = p.m0 / p.Ma * p.Mb;
      const intro2 = ['On hydrogène ', T('m0'), ' de ', M.MOLS[p.a].nom, ' (M = ', T('Ma'), ') en ', M.MOLS[p.b].nom, ' (M = ', T('Mb'), ') : ', M.equation(p.r), ' (coefficients égaux à 1). Catalyseur Pd/C : ', T('pd'), '. Température : ', T('T0'), '. '];
      return q === 0
        ? { tokens, derivees: ['n = frac(m|M)', 'm(produit) = n × M(produit)'], texte: [...intro2, 'Quelle masse de produit obtient-on si le rendement vaut 100 % ?'], utiles: ['m0', 'Ma', 'Mb'], raisons: { pd: 'Le catalyseur n’est pas un réactif : il ne change pas la masse de produit.', T0: 'La température n’intervient pas dans le calcul de la masse.' },
          cherche: { bonne: 'La masse de produit si R = 100 % (en g)', faux: ['Le rendement (en %)', 'La quantité de H₂ (en mol)', 'La masse de catalyseur (en g)'] }, manque: null, solution: { txt: 'm × frac(M(produit)|M(réactif))', val: th, u: 'g' } }
        : { tokens, derivees: ['m(produit) = m × frac(M(produit)|M(réactif))', 'm obtenue = m théorique × frac(R|100)'], texte: [...intro2, 'Le rendement est de ', T('R0'), '. Quelle masse de produit obtient-on ?'], utiles: ['m0', 'Ma', 'Mb', 'R0'], raisons: { pd: 'Le catalyseur n’est pas un réactif : il ne change pas la masse de produit.', T0: 'La température n’intervient pas dans le calcul de la masse.' },
          cherche: { bonne: 'La masse de produit obtenue avec le rendement (en g)', faux: ['La masse de réactif (en g)', 'La quantité de H₂ (en mol)', 'Le rendement (en %)'] }, manque: null, solution: { txt: 'm théorique × frac(R|100)', val: th * p.R0 / 100, u: 'g' } };
    }) },
];
