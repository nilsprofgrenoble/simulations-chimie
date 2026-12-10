// Exercices ANA, VAL et S'APP de la simulation 356 « Hydrogène labile et acidité » (1re STL, SPCL). Préfixe : aci-.
// Capacités visées (jamais affichées) : identifier l’hydrogène labile des alcools et des acides carboxyliques ; comparer leurs acidités par la mésomérie ; flèches courbes d’une réaction acide-base.
import * as M from './aciditeModele.js';
const DOM = 'Hydrogène labile et acidité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ACI_ANA = [
  // ex-ANA aci-ana-labile (même erreur que VAL aci-val-labile) et aci-ana-meso (comptage de formes mésomères, question de cours) supprimés.
  { id: 'aci-ana-compare', schema: { type: 'aciSchema' }, domaine: DOM, titre: 'Alcool ou acide carboxylique ?',
    enonce: 'On mesure le pH d’une solution aqueuse d’éthanol CH₃CH₂OH (pKa du couple voisin de 16), puis on remplace l’éthanol par de l’acide éthanoïque CH₃COOH (pKa voisin de 5), à la même concentration. Dans les deux molécules, l’atome H labile est celui du groupe O–H.', q: 'Que prévoit-on pour le pH de la solution ?', options: [
      F('il augmente, car le groupe O–H de l’acide éthanoïque est plus petit', 'La taille du groupe n’explique pas l’acidité, et l’acide éthanoïque est plus acide que l’éthanol : le pH ne peut pas augmenter.'),
      F('il ne change pas, car chaque molécule possède un groupe O–H', 'Avoir un groupe O–H ne suffit pas : l’aptitude à céder H⁺ dépend de la stabilité de la base conjuguée. Les pKa diffèrent d’environ 11 unités.'),
      V('il diminue : l’acide éthanoïque est plus acide', 'Le pKa de l’acide éthanoïque est le plus petit : il cède H⁺ bien plus facilement que l’éthanol, la solution est plus acide.'),
      F('on ne peut pas savoir sans connaître la masse molaire de chaque espèce', 'La comparaison des pKa suffit à prévoir quelle solution est la plus acide.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la molécule d’acide éthanoïque est plus petite que celle de l’éthanol, donc plus mobile', 'Les deux molécules ont deux atomes de carbone : la taille n’explique pas la différence d’acidité.'),
      F('la liaison C–H de l’acide éthanoïque est plus polarisée que celle de l’éthanol', 'L’acidité vient du H du groupe O–H, pas d’une liaison C–H.'),
      V('l’ion éthanoate est stabilisé par mésomérie : charge répartie sur deux atomes d’oxygène', 'Dans l’ion éthanolate, la charge reste sur un seul atome d’oxygène : cette base est moins stable.'),
    ] } },
  { id: 'aci-ana-base', schema: { type: 'aciSchema' }, domaine: DOM, titre: 'Quelle base choisir ?',
    enonce: 'On ajoute, en quantité suffisante, l’une des espèces ci-dessous à une solution d’acide éthanoïque CH₃COOH (pKa du couple CH₃COOH/CH₃COO⁻ : 4,8).', q: 'Quelle espèce transforme presque totalement l’acide éthanoïque en ion éthanoate ?', options: [
      F('l’ion chlorure Cl⁻ (pKa du couple HCl/Cl⁻ : −6)', 'Cl⁻ est la base conjuguée d’un acide très fort : elle ne capte pratiquement pas H⁺.'),
      F('l’ion nitrate NO₃⁻ (pKa du couple HNO₃/NO₃⁻ : −1,4)', 'NO₃⁻ est la base conjuguée d’un acide fort : il ne capte pas H⁺.'),
      V('l’ion hydroxyde HO⁻ (pKa du couple H₂O/HO⁻ : 14)', 'L’acide conjugué H₂O a un pKa de 14, bien supérieur à 4,8 : la réaction avec CH₃COOH est quasi totale.'),
      F('l’eau H₂O (pKa du couple H₃O⁺/H₂O : 0)', 'L’acide conjugué H₃O⁺ a un pKa de 0, inférieur à 4,8 : l’eau capte très peu H⁺ à l’acide éthanoïque.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('plus le pKa du couple de la base est petit, plus la base est forte', 'C’est l’inverse : une base est d’autant plus forte que le pKa de son couple est grand.'),
      F('toutes les espèces chargées négativement captent H⁺ avec la même facilité', 'Cl⁻ et NO₃⁻ portent une charge négative mais ne captent pas H⁺ : tout dépend du pKa du couple.'),
      V('le pKa de la base (14) est bien plus grand que celui de l’acide (4,8)', 'La base est assez forte pour prendre H⁺ à l’acide : l’équilibre est fortement déplacé vers les produits.'),
    ] } },
];

export const ACI_VAL = [
  P({ id: 'aci-val-labile', schema: { type: 'aciSchema' }, domaine: DOM, niveau: 2, titre: 'L’acide éthanoïque, un monoacide', plausible: true,
    enonce: 'Un élève écrit : « L’acide éthanoïque CH₃COOH contient 4 atomes d’hydrogène, mais un seul est labile : il ne peut céder qu’un ion H⁺, c’est un monoacide. »',
    reperes: [['Structure', 'CH₃–C(=O)–OH'], ['Électronégativité de Pauling', 'H : 2,20 ; C : 2,55 ; O : 3,44']],
    estimation: { q: 'Parmi les 4 atomes H de CH₃COOH, combien sont liés à l’atome d’oxygène ?', aide: 'Écris la structure CH₃–C(=O)–OH et regarde à quel atome chacun des H est lié.', conclusion: 'Un seul H est lié à l’oxygène (O–H) : un seul atome H peut être labile. L’affirmation de l’élève est plausible.', options: [
      V('un seul : celui du groupe O–H', 'Les trois autres H sont liés à l’atome de carbone du groupe CH₃.'),
      F('trois : ceux du groupe CH₃ (3 H)', 'Les H du CH₃ sont liés à un carbone, pas à l’oxygène.'),
      F('les quatre : tous les H de la molécule', 'Seul le H du groupe –OH est lié à l’oxygène.'),
    ] },
    ver: 'Seul l’atome H du groupe O–H, lié à l’oxygène, est labile. Les trois H du CH₃ sont liés au carbone : leurs liaisons sont peu polarisées. L’acide éthanoïque est un monoacide.',
    q2: 'Pourquoi les H du groupe CH₃ ne sont-ils pas labiles ?',
    options: [
      V('leur liaison C–H est très peu polarisée, contrairement à O–H', 'Ils ne partent pas facilement sous forme de H⁺ : la liaison O–H est beaucoup plus polarisée, c’est elle qui libère H⁺.'),
      F('parce qu’ils sont trop nombreux pour partir tous ensemble en solution', 'Le nombre de H n’intervient pas : c’est la polarisation de la liaison qui compte.'),
      F('parce que le carbone du CH₃ est lié à un atome d’oxygène', 'Le carbone du CH₃ n’est lié à aucun oxygène : seul l’autre carbone l’est.'),
    ] }),
  P({ id: 'aci-val-meso', schema: { type: 'aciSchema' }, domaine: DOM, niveau: 2, titre: 'Pourquoi l’éthanol est moins acide', plausible: false,
    enonce: 'Un élève affirme : « L’éthanol (pKa ≈ 16) est plus acide que l’acide éthanoïque (pKa ≈ 5), car son ion éthanolate est stabilisé par mésomérie. »',
    reperes: [['Acide conjugué de l’ion éthanolate', 'CH₃CH₂OH'], ['Acide conjugué de l’ion éthanoate', 'CH₃COOH']],
    estimation: { q: 'Pour chacun des deux ions, éthanolate CH₃CH₂O⁻ et éthanoate CH₃COO⁻, combien de formes mésomères peut-on écrire ?', aide: 'Cherche, dans chaque ion, un doublet de liaison qui pourrait « basculer » pour déplacer la charge – sur un autre atome.', conclusion: 'Seul l’ion éthanoate a plusieurs formes mésomères : c’est lui qui est stabilisé, donc l’acide éthanoïque est le plus acide. L’affirmation de l’élève n’est pas plausible.', options: [
      V('une pour l’éthanolate, deux pour l’éthanoate', 'Dans l’éthanoate, la double liaison peut être placée sur l’un ou l’autre des deux O ; dans l’éthanolate, la charge reste sur l’unique O.'),
      F('deux pour chacun des deux ions, par symétrie', 'L’éthanolate n’a pas de double liaison C=O voisine pour délocaliser la charge : une seule forme.'),
      F('une seule pour chacun des deux ions, sans mésomérie', 'L’ion éthanoate a deux atomes O équivalents : la charge peut être placée sur l’un ou sur l’autre.'),
    ] },
    ver: 'C’est l’inverse : l’ion éthanoate a deux formes mésomères (charge répartie sur deux O) ; l’ion éthanolate n’en a qu’une, sa charge reste sur un seul O. L’acide éthanoïque est donc le plus acide (pKa plus petit).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il attribue la mésomérie à l’ion éthanolate au lieu de l’ion éthanoate', 'C’est la base conjuguée de l’acide éthanoïque qui est stabilisée par mésomérie : l’acide éthanoïque est le plus acide.'),
      F('il pense que l’éthanol est plus acide parce que son ion est plus petit', 'La taille de l’ion n’est pas le critère, et l’élève invoque la mésomérie, pas la taille.'),
      F('il croit que les deux acides ont la même acidité', 'Leurs pKa diffèrent d’environ 11 unités, et l’élève ne dit pas qu’ils sont égaux.'),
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
export const ACI_SAPP = [
  { id: 'aci-sapp-soude', schema: () => ({ type: 'aciSchema' }), domaine: DOM, titre: 'Volume de solution d’ions hydroxyde pour neutraliser un acide', noms: ['Quantité d’acide', 'Volume de solution'],
    gen: () => { const Ma = arr(M.masseM('propac')), n0 = tire([0.02, 0.03, 0.04, 0.05, 0.06]); return { Ma, m0: arr(n0 * Ma), C0: tire([0.50, 1.00, 2.00]), pk: 4.9, T0: tire([20, 25, 30]), Vw: tire([50, 100, 150]) }; },
    build: epure((p, q) => {
      const tokens = { m0: tok(`${vir(p.m0)} g`, 'Masse d’acide propanoïque', p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, 'Masse molaire de l’acide propanoïque', p.Ma, 'g/mol'), C0: tok(`${vir(p.C0)} mol/L`, 'Concentration de la solution d’ions hydroxyde', p.C0, 'mol/L'),
        pk: tok(`${vir(p.pk, 1)}`, 'pKa de l’acide propanoïque', p.pk, ''), T0: tok(`${p.T0} °C`, 'Température du milieu', p.T0, '°C'), Vw: tok(`${p.Vw} mL`, 'Volume d’eau du bécher', p.Vw, 'mL') };
      const intro = ['On dissout ', T('m0'), ' d’acide propanoïque (M = ', T('Ma'), ', pKa = ', T('pk'), ') dans ', T('Vw'), ' d’eau à ', T('T0'), '. On le neutralise par une solution d’ions hydroxyde de concentration ', T('C0'), ' : CH₃CH₂COOH + HO⁻ → CH₃CH₂COO⁻ + H₂O (coefficients égaux à 1). '];
      const n = p.m0 / p.Ma, rais = { pk: 'Le pKa indique que la réaction est quasi totale ; il n’intervient pas dans le calcul.', T0: 'La température n’intervient pas dans le calcul.', Vw: 'Le volume d’eau du bécher ne fixe pas la quantité d’ions hydroxyde à verser.' };
      return q === 0
        ? { tokens, derivees: ['n(acide) = frac(m|M)'], texte: [...intro, 'Quelle quantité d’acide a-t-on dissoute, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...rais, C0: 'La concentration de la solution basique sert pour le volume, pas pour la quantité d’acide.' },
          cherche: { bonne: 'La quantité d’acide (en mol)', faux: ['Le volume de solution basique (en mL)', 'La masse d’eau formée (en g)', 'Le pH final'] }, manque: null, solution: { txt: 'n = frac(m|M)', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(acide) = frac(m|M)', 'n(HO⁻) = n(acide)', 'V = frac(n|C)'], texte: [...intro, 'Quel volume de solution d’ions hydroxyde faut-il verser pour neutraliser tout l’acide, en mL ?'], utiles: ['m0', 'Ma', 'C0'], raisons: rais,
          cherche: { bonne: 'Le volume de solution basique à verser (en mL)', faux: ['La quantité d’acide (en mol)', 'La masse de sel formée (en g)', 'Le pH final'] }, manque: null, solution: { txt: 'V = frac(m|M × C)', val: n / p.C0 * 1000, u: 'mL' } };
    }) },
  { id: 'aci-sapp-alcoolate', schema: () => ({ type: 'aciSchema' }), domaine: DOM, titre: 'Éthanol formé par un ion éthanolate', noms: ['Quantité d’acide', 'Masse d’éthanol formé'],
    gen: () => { const Ma = arr(M.masseM('ethac')), Me = arr(M.masseM('ethanolH')), n0 = tire([0.02, 0.04, 0.05, 0.08, 0.10]); return { Ma, Me, m0: arr(n0 * Ma), pk: 4.8, pe: 16, t0: tire([10, 20, 30]) }; },
    build: epure((p, q) => {
      const tokens = { m0: tok(`${vir(p.m0)} g`, 'Masse d’acide éthanoïque', p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, 'Masse molaire de l’acide éthanoïque', p.Ma, 'g/mol'), Me: tok(`${vir(p.Me)} g/mol`, 'Masse molaire de l’éthanol', p.Me, 'g/mol'),
        pk: tok(`${vir(p.pk, 1)}`, 'pKa de l’acide éthanoïque', p.pk, ''), pe: tok(`${p.pe}`, 'pKa de l’éthanol', p.pe, ''), t0: tok(`${p.t0} min`, 'Durée d’agitation', p.t0, 'min') };
      const intro = ['On fait réagir ', T('m0'), ' d’acide éthanoïque (M = ', T('Ma'), ', pKa = ', T('pk'), ') avec des ions éthanolate en excès (acide conjugué : éthanol, pKa = ', T('pe'), ') pendant ', T('t0'), ' : CH₃COOH + CH₃CH₂O⁻ → CH₃COO⁻ + CH₃CH₂OH. M(éthanol) = ', T('Me'), '. '];
      const n = p.m0 / p.Ma, rais = { pk: 'Le pKa explique pourquoi la réaction est totale ; il n’intervient pas dans le calcul.', pe: 'Le pKa de l’éthanol n’intervient pas dans le calcul.', t0: 'La durée n’intervient pas dans le calcul.' };
      return q === 0
        ? { tokens, derivees: ['n(acide) = frac(m|M)'], texte: [...intro, 'Quelle quantité d’acide éthanoïque a-t-on mise en jeu, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...rais, Me: 'La masse molaire de l’éthanol sert plus loin, pas pour la quantité d’acide.' },
          cherche: { bonne: 'La quantité d’acide (en mol)', faux: ['La masse d’éthanol (en g)', 'La quantité d’éthanolate (en mol)', 'Le pH final'] }, manque: null, solution: { txt: 'n = frac(m|M)', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(acide) = frac(m|M)', 'm(éthanol) = n × M(éthanol)'], texte: [...intro, 'Quelle masse d’éthanol se forme, en g, la réaction étant totale ?'], utiles: ['m0', 'Ma', 'Me'], raisons: rais,
          cherche: { bonne: 'La masse d’éthanol formé (en g)', faux: ['La masse d’acide (en g)', 'La quantité d’éthanolate (en mol)', 'Le pH final'] }, manque: null, solution: { txt: 'm = m(acide) × frac(M(éthanol)|M(acide))', val: n * p.Me, u: 'g' } };
    }) },
];
