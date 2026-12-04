// Exercices ANA, VAL et S'APP de la simulation 355 « Réactivité des alcools » (1re STL, SPCL). Préfixe : alc-.
// Capacités visées (jamais affichées) : déterminer la formule des produits de la déshydratation d’un alcool ; interpréter un mécanisme fourni et écrire l’équation ; repérer un catalyseur.
import * as M from './alcoolsModele.js';
const DOM = 'Réactivité des alcools';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ALC_ANA = [
  { id: 'alc-ana-formule', schema: { type: 'alSchema' }, domaine: DOM, titre: 'Un alcool cyclique qui perd de l’eau',
    enonce: 'Le cyclopentanol, de formule brute C₅H₁₀O, est chauffé en milieu acide. Il perd une molécule d’eau et donne un alcène cyclique.', q: 'Quelle est la formule brute de l’alcène formé ?', options: [
      F('C₅H₁₀', 'Ce serait la formule d’un alcène à chaîne ouverte (un pentène) : ici le cycle est conservé et compte déjà pour une insaturation.'),
      V('C₅H₈', 'Alcène = alcool − H₂O : C₅H₁₀O − H₂O = C₅H₈ (le cycle est conservé).'),
      F('C₅H₁₂', 'Ce serait un alcane : il n’y aurait pas de liaison double C=C.'),
      F('C₅H₁₀O₂', 'On n’ajoute pas d’oxygène : l’alcool perd son atome d’oxygène sous forme d’eau.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le cycle s’ouvre pendant la réaction, donc l’alcène a deux atomes H de plus', 'Le texte précise que l’alcène est cyclique : le cycle est conservé.'),
      F('on ajoute H₂ à l’alcool pour obtenir l’alcène', 'Une déshydratation retire de l’eau ; elle n’ajoute pas de dihydrogène.'),
      V('on retire H₂O à la formule de l’alcool : deux H et l’O disparaissent', 'La déshydratation enlève une molécule d’eau : C₅H₁₀O devient C₅H₈.'),
    ] } },
  { id: 'alc-ana-cbeta', schema: { type: 'alSchema' }, domaine: DOM, titre: 'Deux carbones voisins différents',
    enonce: 'Le pentan-2-ol CH₃CH(OH)CH₂CH₂CH₃ est chauffé en milieu acide et se déshydrate. Le carbone qui porte OH a deux carbones voisins : un CH₃ et un CH₂. On ne distingue pas les stéréoisomères Z et E.', q: 'Quel nombre d’alcènes de constitutions différentes prévoit-on dans le mélange obtenu ?', options: [
      F('un seul', 'Les deux voisins ne sont pas équivalents : l’un est un CH₃, l’autre un CH₂.'),
      V('deux', 'Le H peut partir du CH₃ (pent-1-ène) ou du CH₂ (pent-2-ène) : deux alcènes possibles.'),
      F('trois', 'Il n’y a que deux carbones voisins du carbone qui porte OH : au plus deux alcènes.'),
      F('aucun', 'Un alcool déshydraté en milieu acide donne bien un alcène.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('seul le carbone qui porte OH peut former la liaison double, donc un seul alcène', 'La double liaison se forme entre le carbone qui porte OH et un carbone voisin qui perd un H : le choix du voisin compte.'),
      V('le H peut partir de l’un ou de l’autre des deux carbones voisins, qui sont différents', 'Un H du CH₃ donne le pent-1-ène, un H du CH₂ donne le pent-2-ène.'),
      F('chaque atome H du carbone voisin donne un alcène différent', 'Les H d’un même carbone sont équivalents : ils donnent le même alcène.'),
    ] } },
  { id: 'alc-ana-hbr', schema: { type: 'alSchema' }, domaine: DOM, titre: 'HBr est-il un catalyseur ?',
    enonce: 'On ajoute seulement 0,01 mol de bromure d’hydrogène à 0,10 mol d’un alcool tertiaire R–OH : R–OH + HBr → R–Br + H₂O. Le mécanisme commence par le transfert de H⁺ de HBr à l’alcool. La transformation est menée jusqu’à son terme.', q: 'Quelle quantité de bromoalcane R–Br prévoit-on au maximum ?', options: [
      V('0,01 mol', 'Le brome de HBr se retrouve dans R–Br : HBr est un réactif consommé, il limite la quantité de produit.'),
      F('0,10 mol', 'Ce serait vrai si HBr était régénéré, comme un catalyseur : or il est consommé.'),
      F('aucune, car 0,01 mol de HBr est trop peu pour réagir', 'Une petite quantité de réactif réagit tout de même : elle limite simplement la quantité de produit.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('HBr est un acide, donc il joue le rôle de catalyseur et n’est pas consommé', 'Un acide peut être un catalyseur (H⁺ en déshydratation), mais ce n’est pas le critère : ici Br⁻ finit dans le produit.'),
      V('l’atome Br de HBr se retrouve dans R–Br : HBr est consommé comme un réactif', 'Un catalyseur est régénéré. Ici H va dans l’eau et Br dans R–Br : HBr ne revient pas.'),
      F('H⁺ est régénéré à la dernière étape, donc HBr l’est aussi', 'H va dans l’eau et Br dans R–Br : HBr n’est pas reformé.'),
    ] } },
  // ex-ANA alc-ana-cat supprimé (reconnaissance d’un catalyseur écrit au-dessus de la flèche : redondant avec alc-ana-hbr et alc-val-intermediaire).
];

export const ALC_VAL = [
  P({ id: 'alc-val-formule', schema: { type: 'alSchema' }, domaine: DOM, niveau: 2, titre: 'Déshydratation du propan-2-ol', plausible: true,
    enonce: 'Un élève écrit : « La déshydratation du propan-2-ol, de formule brute C₃H₈O, donne du propène C₃H₆ et de l’eau : C₃H₈O → C₃H₆ + H₂O. »',
    reperes: [['Composition de l’eau', 'H₂O'], ['Un alcène, composition générale', 'CₙH₂ₙ (une seule liaison double C=C)']],
    estimation: { q: 'Compte les atomes de chaque côté de la flèche : l’équation C₃H₈O → C₃H₆ + H₂O est-elle ajustée ?', aide: 'À gauche : C₃H₈O. À droite : C₃H₆ puis H₂O. Additionne les C, les H et les O de chaque côté.', conclusion: 'Les atomes se conservent (3 C, 8 H, 1 O de chaque côté) : l’équation est ajustée, le bilan de l’élève est plausible.', options: [
      V('oui : 3 C, 8 H et 1 O de chaque côté', 'À droite : 3 C, 6 + 2 = 8 H et 1 O. Tous les atomes sont conservés.'),
      F('non : il manque 2 atomes H à droite', 'À droite, C₃H₆ apporte 6 H et H₂O en apporte 2 : le total est bien 8.'),
      F('non : il y a un atome d’oxygène de trop à droite', 'Le seul O du côté gauche se retrouve dans H₂O : il n’y en a qu’un de chaque côté.'),
    ] },
    ver: 'C₃H₈O − H₂O = C₃H₆ : on obtient le propène, un alcène. Le bilan est ajusté.',
    q2: 'Quelle propriété de ce bilan reconnaît-on ?',
    options: [
      V('une élimination d’eau : une liaison double C=C apparaît', 'L’alcool perd H₂O, et la liaison double C=C se forme entre les deux carbones qui ont perdu OH et H.'),
      F('une substitution : le groupe OH est remplacé par un atome H', 'Il n’y a pas de second réactif et le OH part sous forme d’eau avec un H : c’est une élimination.'),
      F('une addition d’eau sur l’alcool', 'L’eau est un produit ici, pas un réactif.'),
    ] }),
  P({ id: 'alc-val-intermediaire', schema: { type: 'alSchema' }, domaine: DOM, niveau: 2, titre: 'Le carbocation, un catalyseur ?', plausible: false,
    enonce: 'Dans le mécanisme de déshydratation d’un alcool tertiaire en 3 étapes (protonation de OH, départ de l’eau, perte de H⁺), un élève affirme : « Le carbocation est un catalyseur, car il participe à deux étapes. »',
    reperes: [['Étape 1', 'l’alcool capte H⁺'], ['Étape 3', 'le carbocation perd H⁺']],
    estimation: { q: 'Fais le bilan sur les 3 étapes : que devient le carbocation, et que devient H⁺ ?', aide: 'Le carbocation apparaît à l’étape 2 et disparaît à l’étape 3. H⁺ est consommé à l’étape 1 et formé à l’étape 3. Un catalyseur est présent avant et après la réaction.', conclusion: 'Le carbocation n’existe ni au début ni à la fin : c’est un intermédiaire. H⁺, consommé puis régénéré, est le catalyseur. L’affirmation n’est pas plausible.', options: [
      V('le carbocation est formé puis consommé ; H⁺ est consommé puis régénéré', 'Le carbocation n’est pas présent au début ni à la fin ; H⁺ est présent avant et après.'),
      F('le carbocation est présent au début et à la fin ; H⁺ est consommé', 'Au début, le carbocation n’existe pas encore : il ne se forme qu’à l’étape 2.'),
      F('le carbocation et H⁺ sont tous deux formés puis consommés', 'H⁺ est consommé à l’étape 1 mais régénéré à l’étape 3 : il se retrouve en fin de réaction.'),
    ] },
    ver: 'Le carbocation n’existe ni au début ni à la fin : il est formé puis consommé, c’est un intermédiaire. Le catalyseur, ici H⁺, est présent au début, consommé à l’étape 1 puis régénéré à l’étape 3.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il prend un intermédiaire pour un catalyseur', 'Un catalyseur est présent avant la réaction et régénéré après ; le carbocation est un intermédiaire.'),
      F('il croit que le carbocation est un produit de la réaction et reste présent à la fin', 'Le carbocation n’apparaît pas dans le bilan : l’élève ne le présente pas comme un produit.'),
      F('il compte mal les étapes où intervient le carbocation', 'Le carbocation est formé à l’étape 2 et consommé à l’étape 3 : il intervient bien dans deux étapes, l’élève a raison sur ce point.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const vir = (x, d = 2) => x.toFixed(d).replace('.', ',');
const arr = x => Math.round(x * 100) / 100;
const ALC = { propan2ol: 'propene', pentanol: 'pent2ene', cyclohexanol: 'cyclohexene', mbuoh: 'mbut2ene' };
const gen = () => { const a = tire(Object.keys(ALC)), b = ALC[a], Ma = arr(M.masseM(a)), Mb = arr(M.masseM(b)); const n0 = tire([0.05, 0.08, 0.10, 0.15, 0.20]);
  return { a, b, Ma, Mb, m0: arr(n0 * Ma), R0: tire([60, 65, 70, 75, 80]), T0: tire([100, 120, 140]), mc: tire([0.5, 1, 2]), t0: tire([30, 45, 60]) }; };
const tokensCommuns = p => ({
  m0: tok(`${vir(p.m0)} g`, `Masse de ${M.MOLS[p.a].nom} déshydraté`, p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, `Masse molaire de ${M.MOLS[p.a].nom}`, p.Ma, 'g/mol'), Mb: tok(`${vir(p.Mb)} g/mol`, `Masse molaire de l’alcène (${M.MOLS[p.b].nom})`, p.Mb, 'g/mol'),
  R0: tok(`${p.R0} %`, 'Rendement de la synthèse', p.R0, '%'), T0: tok(`${p.T0} °C`, 'Température du chauffage', p.T0, '°C'), mc: tok(`${vir(p.mc, 1)} g`, 'Masse d’acide sulfurique (catalyseur)', p.mc, 'g'), t0: tok(`${p.t0} min`, 'Durée du chauffage', p.t0, 'min'),
});
const intro = p => ['On déshydrate ', T('m0'), ' de ', M.MOLS[p.a].nom, ' (M = ', T('Ma'), ') : alcool → alcène + H₂O. Catalyseur H₂SO₄ : ', T('mc'), '. Chauffage à ', T('T0'), ' pendant ', T('t0'), '. M(alcène) = ', T('Mb'), '. '];
const raisonsComm = { mc: 'Le catalyseur n’apparaît pas dans l’équation : il ne change pas les quantités.', T0: 'La température n’intervient pas dans le calcul.', t0: 'La durée du chauffage n’intervient pas dans le calcul.' };
export const ALC_SAPP = [
  { id: 'alc-sapp-alcene', schema: () => ({ type: 'alSchema' }), domaine: DOM, titre: 'Quantité d’alcool et masse d’alcène obtenue', noms: ['Quantité d’alcool', 'Masse d’alcène avec le rendement'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p), n = p.m0 / p.Ma, th = n * p.Mb;
      return q === 0
        ? { tokens, derivees: ['n(alcool) = frac(m|M)'], texte: [...intro(p), 'Quelle quantité d’alcool met-on en jeu, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...raisonsComm, Mb: 'La masse molaire de l’alcène sert plus loin, pas pour la quantité d’alcool.' },
          cherche: { bonne: 'La quantité d’alcool (en mol)', faux: ['La masse d’alcène (en g)', 'Le rendement (en %)', 'La quantité d’eau formée (en mol)'] }, manque: null, solution: { txt: 'n = frac(m|M)', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(alcool) = frac(m|M)', 'm(alcène) = n × M(alcène) × frac(R|100)'], texte: [...intro(p), 'Le rendement est de ', T('R0'), '. Quelle masse d’alcène obtient-on ?'], utiles: ['m0', 'Ma', 'Mb', 'R0'], raisons: raisonsComm,
          cherche: { bonne: 'La masse d’alcène obtenue avec le rendement (en g)', faux: ['La masse d’alcool (en g)', 'La quantité d’eau formée (en mol)', 'Le rendement (en %)'] }, manque: null, solution: { txt: 'n × M(alcène) × frac(R|100)', val: th * p.R0 / 100, u: 'g' } };
    }) },
  { id: 'alc-sapp-hbr', schema: () => ({ type: 'alSchema' }), domaine: DOM, titre: 'Synthèse d’un bromoalcane à partir d’un alcool', noms: ['Quantité d’alcool', 'Masse de bromoalcane théorique'],
    gen: () => { const Ma = arr(M.masseM('mbuoh')), Mb = arr(M.masseM('mbubr')), n0 = tire([0.05, 0.08, 0.10, 0.15]); return { Ma, Mb, m0: arr(n0 * Ma), Vh: tire([20, 30, 40]), T0: tire([20, 25, 30]), t0: tire([15, 30, 45]) }; },
    build: epure((p, q) => {
      const tokens = { m0: tok(`${vir(p.m0)} g`, 'Masse de 2-méthylbutan-2-ol', p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, 'Masse molaire de l’alcool', p.Ma, 'g/mol'), Mb: tok(`${vir(p.Mb)} g/mol`, 'Masse molaire du bromoalcane', p.Mb, 'g/mol'),
        Vh: tok(`${p.Vh} mL`, 'Volume de solution de HBr en excès', p.Vh, 'mL'), T0: tok(`${p.T0} °C`, 'Température du milieu', p.T0, '°C'), t0: tok(`${p.t0} min`, 'Durée d’agitation', p.t0, 'min') };
      const intro2 = ['On fait réagir ', T('m0'), ' de 2-méthylbutan-2-ol (M = ', T('Ma'), ') avec ', T('Vh'), ' de solution de HBr, en excès, à ', T('T0'), ' pendant ', T('t0'), ' : alcool + HBr → bromoalcane + H₂O. M(bromoalcane) = ', T('Mb'), '. '];
      const n = p.m0 / p.Ma; const rais = { Vh: 'HBr est en excès : l’alcool est le réactif limitant, ce volume ne sert pas.', T0: 'La température n’intervient pas dans le calcul.', t0: 'La durée n’intervient pas dans le calcul.' };
      return q === 0
        ? { tokens, derivees: ['n(alcool) = frac(m|M)'], texte: [...intro2, 'Quelle quantité d’alcool met-on en jeu, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...rais, Mb: 'La masse molaire du bromoalcane sert plus loin, pas pour la quantité d’alcool.' },
          cherche: { bonne: 'La quantité d’alcool (en mol)', faux: ['La masse de bromoalcane (en g)', 'La quantité de HBr (en mol)', 'Le rendement (en %)'] }, manque: null, solution: { txt: 'n = frac(m|M)', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(alcool) = frac(m|M)', 'm(bromoalcane) = n × M(bromoalcane)'], texte: [...intro2, 'Quelle masse de bromoalcane obtient-on au maximum, en supposant la transformation totale ?'], utiles: ['m0', 'Ma', 'Mb'], raisons: rais,
          cherche: { bonne: 'La masse maximale de bromoalcane (en g)', faux: ['La masse d’alcool (en g)', 'La quantité de HBr (en mol)', 'Le volume d’eau formé (en mL)'] }, manque: null, solution: { txt: 'n × M(bromoalcane)', val: n * p.Mb, u: 'g' } };
    }) },
];
