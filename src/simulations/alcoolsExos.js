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
      F('C₅H₁₀', 'Ce serait l’alcène d’un alcool non cyclique en C₅ : on soustrait H₂O à C₅H₁₀O, on ne s’appuie pas sur la chaîne.'),
      V('C₅H₈', 'Alcène = alcool − H₂O : C₅H₁₀O − H₂O = C₅H₈ (le cycle est conservé).'),
      F('C₅H₁₂', 'Ce serait un alcane : il n’y aurait pas de liaison double C=C.'),
      F('C₅H₁₀O₂', 'On n’ajoute pas d’oxygène : l’alcool perd son atome d’oxygène sous forme d’eau.'),
    ] },
  { id: 'alc-ana-cbeta', schema: { type: 'alSchema' }, domaine: DOM, titre: 'Deux carbones voisins différents',
    enonce: 'Le pentan-2-ol CH₃CH(OH)CH₂CH₂CH₃ est déshydraté en milieu acide. Le carbone qui porte OH a deux carbones voisins : un CH₃ et un CH₂. On ne distingue pas les stéréoisomères Z et E.', q: 'Combien d’alcènes de constitutions différentes peut-on obtenir ?', options: [
      F('un seul', 'Les deux voisins ne sont pas équivalents : l’un est un CH₃, l’autre un CH₂.'),
      V('deux', 'Le H peut partir du CH₃ (pent-1-ène) ou du CH₂ (pent-2-ène) : deux alcènes possibles.'),
      F('trois', 'Il n’y a que deux carbones voisins du carbone qui porte OH : au plus deux alcènes.'),
      F('aucun', 'Un alcool déshydraté en milieu acide donne bien un alcène.'),
    ] },
  { id: 'alc-ana-cat', schema: { type: 'alSchema' }, domaine: DOM, titre: 'Repérer le catalyseur',
    enonce: 'On écrit : CH₃CH(OH)CH₃ → CH₃CH=CH₂ + H₂O, avec la mention « H₂SO₄ » au-dessus de la flèche. Le bilan ne contient pas H₂SO₄.', q: 'Quelle espèce joue le rôle de catalyseur ?', options: [
      F('l’eau H₂O', 'L’eau est un produit : elle apparaît à droite de la flèche.'),
      F('le propène', 'Le propène est le produit organique de la réaction.'),
      V('l’acide sulfurique H₂SO₄', 'Il est écrit au-dessus de la flèche et absent du bilan : il accélère la réaction sans être consommé.'),
      F('le propan-2-ol', 'C’est le réactif : il disparaît.'),
    ] },
  { id: 'alc-ana-hbr', schema: { type: 'alSchema' }, domaine: DOM, titre: 'HBr est-il un catalyseur ?',
    enonce: 'Un alcool tertiaire R–OH réagit avec le bromure d’hydrogène : R–OH + HBr → R–Br + H₂O. Le mécanisme commence par le transfert de H⁺ de HBr à l’alcool.', q: 'Pourquoi HBr n’est-il pas un catalyseur ici ?', options: [
      F('parce qu’il est un acide', 'Un acide peut très bien être un catalyseur (H⁺ en déshydratation) : ce n’est pas le critère.'),
      V('parce qu’il est consommé : Br se retrouve dans le produit R–Br', 'Un catalyseur est régénéré. Ici H va dans l’eau et Br dans R–Br : HBr est un réactif.'),
      F('parce qu’il est gazeux', 'L’état physique n’intervient pas dans le rôle d’une espèce.'),
      F('parce qu’il est en excès', 'Être en excès ne fait pas d’un réactif un catalyseur.'),
    ] },
];

export const ALC_VAL = [
  P({ id: 'alc-val-formule', schema: { type: 'alSchema' }, domaine: DOM, niveau: 2, titre: 'Déshydratation du propan-2-ol', plausible: false,
    enonce: 'Un élève écrit : « La déshydratation du propan-2-ol C₃H₈O donne du propane C₃H₈ et de l’eau. »',
    reperes: [['Réactif', 'propan-2-ol C₃H₈O'], ['Produits annoncés', 'C₃H₈ + H₂O'], ['Affirmation', 'équation équilibrée']],
    ver: 'C₃H₈O − H₂O = C₃H₆ : on obtient le propène, un alcène. Avec C₃H₈ + H₂O, il resterait deux atomes H et un O en trop de chaque côté : l’équation n’est pas équilibrée.',
    q2: 'Quelle est la bonne équation ?',
    options: [
      V('C₃H₈O → C₃H₆ + H₂O', 'Alcool − H₂O = alcène C₃H₆.'),
      F('C₃H₈O → C₃H₈ + H₂O', 'Cette équation n’est pas équilibrée : les atomes H et O ne se conservent pas.'),
      F('C₃H₈O → C₃H₄ + 2 H₂O', 'Un seul H₂O est éliminé, pas deux.'),
    ] }),
  P({ id: 'alc-val-intermediaire', schema: { type: 'alSchema' }, domaine: DOM, niveau: 2, titre: 'Le carbocation, un catalyseur ?', plausible: false,
    enonce: 'Dans le mécanisme de déshydratation d’un alcool tertiaire, un élève affirme : « Le carbocation est un catalyseur, car il participe à deux étapes. »',
    reperes: [['Mécanisme', 'protonation, départ de l’eau, perte de H⁺'], ['Carbocation', 'formé à l’étape 2, consommé à l’étape 3'], ['Affirmation', 'carbocation = catalyseur']],
    ver: 'Le carbocation n’existe ni au début ni à la fin : il est formé puis consommé, c’est un intermédiaire. Le catalyseur, ici H⁺, est présent au début, consommé à l’étape 1 puis régénéré à l’étape 3.',
    q2: 'Quelle est la bonne analyse ?',
    options: [
      V('le carbocation est un intermédiaire, H⁺ est le catalyseur', 'Un intermédiaire est formé puis consommé ; un catalyseur est consommé puis régénéré.'),
      F('le carbocation est un produit', 'Il n’apparaît pas dans le bilan : il est consommé à l’étape 3.'),
      F('le carbocation est bien un catalyseur', 'Un catalyseur est présent au début de la réaction : le carbocation, lui, n’existe pas encore.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = (x, d = 2) => x.toFixed(d).replace('.', ',');
const arr = x => Math.round(x * 100) / 100;
const ALC = { propan2ol: 'propene', pentanol: 'pent2ene', cyclohexanol: 'cyclohexene', mbuoh: 'mbut2ene' };
const gen = () => { const a = tire(Object.keys(ALC)), b = ALC[a], Ma = arr(M.masseM(a)), Mb = arr(M.masseM(b)); const n0 = tire([0.05, 0.08, 0.10, 0.15, 0.20]);
  return { a, b, Ma, Mb, m0: arr(n0 * Ma), R0: tire([60, 65, 70, 75, 80]), T0: tire([140, 160, 180]), mc: tire([0.5, 1, 2]), Vh: tire([5, 10, 15]) }; };
const tokensCommuns = p => ({
  m0: tok(`${vir(p.m0)} g`, `Masse de ${M.MOLS[p.a].nom} déshydraté`, p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, `Masse molaire de ${M.MOLS[p.a].nom}`, p.Ma, 'g/mol'), Mb: tok(`${vir(p.Mb)} g/mol`, `Masse molaire de l’alcène (${M.MOLS[p.b].nom})`, p.Mb, 'g/mol'),
  R0: tok(`${p.R0} %`, 'Rendement de la synthèse', p.R0, '%'), T0: tok(`${p.T0} °C`, 'Température du chauffage', p.T0, '°C'), mc: tok(`${vir(p.mc, 1)} g`, 'Masse d’acide sulfurique (catalyseur)', p.mc, 'g'), Vh: tok(`${p.Vh} mL`, 'Volume d’eau recueilli à la distillation', p.Vh, 'mL'),
});
const intro = p => ['On déshydrate ', T('m0'), ' de ', M.MOLS[p.a].nom, ' (', M.MOLS[p.a].sd, ', M = ', T('Ma'), ') en ', M.MOLS[p.b].nom, ' (M = ', T('Mb'), ') : alcool → alcène + H₂O, avec de l’acide sulfurique (', T('mc'), ') comme catalyseur, vers ', T('T0'), '. On recueille ', T('Vh'), ' d’eau. '];
const raisonsComm = { mc: 'Le catalyseur n’apparaît pas dans l’équation : il ne change pas les quantités.', T0: 'La température n’intervient pas dans le calcul.', Vh: 'Le volume d’eau recueilli ne sert pas à calculer la quantité d’alcool.' };
export const ALC_SAPP = [
  { id: 'alc-sapp-alcene', schema: () => ({ type: 'alSchema' }), domaine: DOM, titre: 'Quantité d’alcool et masse d’alcène obtenue', noms: ['Quantité d’alcool', 'Masse d’alcène avec le rendement'], gen,
    build: epure((p, q) => {
      const tokens = tokensCommuns(p), n = p.m0 / p.Ma, th = n * p.Mb;
      return q === 0
        ? { tokens, derivees: ['n(alcool) = m / M'], texte: [...intro(p), 'Quelle quantité d’alcool met-on en jeu, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...raisonsComm, Mb: 'La masse molaire de l’alcène sert plus loin, pas pour la quantité d’alcool.', R0: 'Le rendement n’intervient pas ici.' },
          cherche: { bonne: 'La quantité d’alcool', faux: ['La masse d’alcène', 'Le rendement', 'La quantité d’eau'] }, manque: null, solution: { txt: 'n = m / M', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(alcool) = m / M', 'm(alcène) = n × M(alcène) × R / 100'], texte: [...intro(p), 'Le rendement est de ', T('R0'), '. Quelle masse d’alcène obtient-on ?'], utiles: ['m0', 'Ma', 'Mb', 'R0'], raisons: raisonsComm,
          cherche: { bonne: 'La masse d’alcène obtenue avec le rendement', faux: ['La masse d’alcool', 'La quantité d’eau', 'Le rendement'] }, manque: null, solution: { txt: 'n × M(alcène) × R / 100', val: th * p.R0 / 100, u: 'g' } };
    }) },
  { id: 'alc-sapp-hbr', schema: () => ({ type: 'alSchema' }), domaine: DOM, titre: 'Synthèse d’un bromoalcane à partir d’un alcool', noms: ['Quantité d’alcool', 'Masse de bromoalcane théorique'],
    gen: () => { const Ma = arr(M.masseM('mbuoh')), Mb = arr(M.masseM('mbubr')), n0 = tire([0.05, 0.08, 0.10, 0.15]); return { Ma, Mb, m0: arr(n0 * Ma), Vh: tire([20, 30, 40]), T0: tire([20, 25, 30]), t0: tire([15, 30, 45]) }; },
    build: epure((p, q) => {
      const tokens = { m0: tok(`${vir(p.m0)} g`, 'Masse de 2-méthylbutan-2-ol', p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, 'Masse molaire de l’alcool', p.Ma, 'g/mol'), Mb: tok(`${vir(p.Mb)} g/mol`, 'Masse molaire du 2-bromo-2-méthylbutane', p.Mb, 'g/mol'),
        Vh: tok(`${p.Vh} mL`, 'Volume de solution de HBr en excès', p.Vh, 'mL'), T0: tok(`${p.T0} °C`, 'Température du milieu', p.T0, '°C'), t0: tok(`${p.t0} min`, 'Durée d’agitation', p.t0, 'min') };
      const intro2 = ['On fait réagir ', T('m0'), ' de 2-méthylbutan-2-ol (M = ', T('Ma'), ') avec ', T('Vh'), ' de solution de HBr, en excès, à ', T('T0'), ' pendant ', T('t0'), ' : alcool + HBr → bromoalcane + H₂O. Le bromoalcane, le 2-bromo-2-méthylbutane, a pour masse molaire ', T('Mb'), '. '];
      const n = p.m0 / p.Ma; const rais = { Vh: 'HBr est en excès : l’alcool est le réactif limitant, ce volume ne sert pas.', T0: 'La température n’intervient pas dans le calcul.', t0: 'La durée n’intervient pas dans le calcul.' };
      return q === 0
        ? { tokens, derivees: ['n(alcool) = m / M'], texte: [...intro2, 'Quelle quantité d’alcool met-on en jeu, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...rais, Mb: 'La masse molaire du bromoalcane sert plus loin.' },
          cherche: { bonne: 'La quantité d’alcool', faux: ['La masse de bromoalcane', 'La quantité de HBr', 'Le rendement'] }, manque: null, solution: { txt: 'n = m / M', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(alcool) = m / M', 'm(bromoalcane) = n × M(bromoalcane)'], texte: [...intro2, 'Quelle masse de bromoalcane obtient-on au maximum, en supposant la transformation totale ?'], utiles: ['m0', 'Ma', 'Mb'], raisons: rais,
          cherche: { bonne: 'La masse maximale de bromoalcane', faux: ['La masse d’alcool', 'La quantité de HBr', 'Le volume d’eau'] }, manque: null, solution: { txt: 'n × M(bromoalcane)', val: n * p.Mb, u: 'g' } };
    }) },
];
