// Exercices ANA, VAL et S'APP de la simulation 356 « Hydrogène labile et acidité » (1re STL, SPCL). Préfixe : aci-.
// Capacités visées (jamais affichées) : identifier l’hydrogène labile des alcools et des acides carboxyliques ; comparer leurs acidités par la mésomérie ; flèches courbes d’une réaction acide-base.
import * as M from './aciditeModele.js';
const DOM = 'Hydrogène labile et acidité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ACI_ANA = [
  { id: 'aci-ana-labile', schema: { type: 'aciSchema' }, domaine: DOM, titre: 'Quel hydrogène est labile ?',
    enonce: 'Le butan-1-ol CH₃CH₂CH₂CH₂OH est un alcool. Sa molécule contient 10 atomes d’hydrogène : 9 sont liés à des atomes de carbone, 1 est lié à l’atome d’oxygène.', q: 'Quel est l’atome d’hydrogène labile ?', options: [
      F('un des atomes H du groupe CH₃', 'Une liaison C–H est très peu polarisée : l’atome H n’est pas facilement cédé.'),
      F('tous les atomes H de la molécule', 'Seul l’atome H lié à un atome très électronégatif est labile.'),
      V('l’atome H lié à l’oxygène', 'La liaison O–H est polarisée (H δ+) : cet atome peut être cédé sous forme H⁺.'),
      F('un des atomes H du groupe CH₂ voisin de O', 'Même voisin de l’oxygène, un H lié à C n’est pas labile.'),
    ] },
  { id: 'aci-ana-compare', schema: { type: 'aciSchema' }, domaine: DOM, titre: 'Alcool ou acide carboxylique ?',
    enonce: 'On compare l’éthanol CH₃CH₂OH (pKa voisin de 16) et l’acide éthanoïque CH₃COOH (pKa voisin de 5). Dans les deux cas, l’atome H labile est celui du groupe O–H.', q: 'Pourquoi l’acide éthanoïque est-il plus acide que l’éthanol ?', options: [
      F('parce que sa molécule est plus petite', 'La taille de la molécule n’explique pas l’acidité.'),
      F('parce qu’il contient deux atomes de carbone', 'L’éthanol aussi contient deux atomes de carbone.'),
      V('parce que sa base conjuguée est stabilisée par mésomérie', 'La charge de l’ion éthanoate est répartie sur deux atomes d’oxygène, alors que celle de l’ion éthanolate reste sur un seul.'),
      F('parce que sa liaison C–H est plus polarisée', 'L’acidité vient du H du groupe O–H, pas d’une liaison C–H.'),
    ] },
  { id: 'aci-ana-meso', schema: { type: 'aciSchema' }, domaine: DOM, titre: 'Formes mésomères d’un carboxylate',
    enonce: 'Dans l’ion éthanoate CH₃COO⁻, l’atome de carbone du groupe carboxylate est lié à deux atomes d’oxygène : l’un par une liaison double, l’autre par une liaison simple, qui porte la charge négative.', q: 'Combien de formes mésomères de cet ion peut-on écrire ?', options: [
      F('une seule', 'On peut échanger les rôles des deux oxygènes : il y a deux formes.'),
      V('deux', 'La liaison double peut être placée sur l’un ou l’autre des deux oxygènes : deux formes mésomères, une seule espèce réelle.'),
      F('quatre', 'Il n’y a que deux atomes d’oxygène à permuter.'),
      F('autant que d’atomes d’hydrogène', 'Les atomes H du CH₃ ne participent pas à la mésomérie.'),
    ] },
  { id: 'aci-ana-base', schema: { type: 'aciSchema' }, domaine: DOM, titre: 'Quelle base choisir ?',
    enonce: 'On veut transformer presque totalement l’acide éthanoïque (pKa voisin de 5) en ion éthanoate. Un acide réagit presque totalement avec une base dont l’acide conjugué a un pKa nettement plus grand que le sien.', q: 'Quelle espèce convient comme base ?', options: [
      F('l’ion chlorure Cl⁻ (pKa de HCl : −6)', 'Son acide conjugué est très fort (pKa négatif) : Cl⁻ ne capte pas H⁺.'),
      F('l’ion nitrate NO₃⁻ (pKa de HNO₃ : −1,4)', 'Son acide conjugué est fort : NO₃⁻ ne capte pas H⁺.'),
      V('l’ion hydroxyde HO⁻ (pKa de H₂O : 14)', 'Son acide conjugué H₂O a un pKa de 14, bien supérieur à 5 : la réaction est quasi totale.'),
      F('l’eau H₂O (pKa de H₃O⁺ : 0)', 'Son acide conjugué H₃O⁺ a un pKa de 0, inférieur à 5 : l’eau capte très peu H⁺.'),
    ] },
];

export const ACI_VAL = [
  P({ id: 'aci-val-labile', schema: { type: 'aciSchema' }, domaine: DOM, niveau: 2, titre: 'Les quatre H de l’acide éthanoïque', plausible: false,
    enonce: 'Un élève écrit : « Dans l’acide éthanoïque CH₃COOH, les quatre atomes d’hydrogène sont labiles, donc l’acide peut céder jusqu’à quatre ions H⁺. »',
    reperes: [['Formule', 'CH₃COOH : 3 H sur C, 1 H sur O'], ['Affirmation', '4 H labiles'], ['Critère', 'H lié à un atome très électronégatif']],
    ver: 'Seul l’atome H du groupe O–H, lié à l’oxygène, est labile. Les trois H du CH₃ sont liés au carbone : leurs liaisons sont peu polarisées. L’acide éthanoïque est un monoacide.',
    q2: 'Combien d’atomes H labiles contient CH₃COOH ?',
    options: [
      V('un seul', 'Celui du groupe O–H.'),
      F('quatre', 'Les H du CH₃ sont liés à un carbone : ils ne sont pas labiles.'),
      F('trois', 'Ce sont justement les H du CH₃, qui ne sont pas labiles.'),
    ] }),
  P({ id: 'aci-val-meso', schema: { type: 'aciSchema' }, domaine: DOM, niveau: 2, titre: 'Pourquoi l’éthanol est moins acide', plausible: false,
    enonce: 'Un élève affirme : « L’éthanol est plus acide que l’acide éthanoïque, car son ion éthanolate est stabilisé par mésomérie. »',
    reperes: [['pKa', 'éthanol ≈ 16 ; acide éthanoïque ≈ 5'], ['Ion éthanolate', 'charge sur un seul O'], ['Affirmation', 'éthanolate stabilisé par mésomérie']],
    ver: 'C’est l’inverse : l’ion éthanoate a deux formes mésomères (charge répartie sur deux O) ; l’ion éthanolate n’en a qu’une, sa charge reste sur un seul O. L’acide éthanoïque est donc le plus acide (pKa plus petit).',
    q2: 'Quelle est la bonne analyse ?',
    options: [
      V('l’acide éthanoïque est plus acide : son ion est stabilisé par mésomérie', 'Deux formes mésomères, charge répartie sur deux O.'),
      F('l’éthanol est plus acide, car son ion est plus petit', 'La taille n’est pas le critère ; le pKa de l’éthanol est le plus grand.'),
      F('les deux sont aussi acides l’un que l’autre', 'Leurs pKa diffèrent d’environ 11 unités.'),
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
export const ACI_SAPP = [
  { id: 'aci-sapp-soude', schema: () => ({ type: 'aciSchema' }), domaine: DOM, titre: 'Volume de solution d’ions hydroxyde pour neutraliser un acide', noms: ['Quantité d’acide', 'Volume de solution'],
    gen: () => { const Ma = arr(M.masseM('propac')), n0 = tire([0.02, 0.03, 0.04, 0.05, 0.06]); return { Ma, m0: arr(n0 * Ma), C0: tire([0.25, 0.50, 1.00]), pk: 4.9, T0: tire([20, 25, 30]), Vw: tire([50, 100, 150]) }; },
    build: epure((p, q) => {
      const tokens = { m0: tok(`${vir(p.m0)} g`, 'Masse d’acide propanoïque', p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, 'Masse molaire de l’acide propanoïque', p.Ma, 'g/mol'), C0: tok(`${vir(p.C0)} mol/L`, 'Concentration de la solution d’ions hydroxyde', p.C0, 'mol/L'),
        pk: tok(`${vir(p.pk, 1)}`, 'pKa de l’acide propanoïque', p.pk, ''), T0: tok(`${p.T0} °C`, 'Température du milieu', p.T0, '°C'), Vw: tok(`${p.Vw} mL`, 'Volume d’eau du bécher', p.Vw, 'mL') };
      const intro = ['On dissout ', T('m0'), ' d’acide propanoïque (M = ', T('Ma'), ', pKa = ', T('pk'), ') dans ', T('Vw'), ' d’eau à ', T('T0'), '. On le neutralise par une solution d’ions hydroxyde de concentration ', T('C0'), ' : CH₃CH₂COOH + HO⁻ → CH₃CH₂COO⁻ + H₂O (coefficients égaux à 1). '];
      const n = p.m0 / p.Ma, rais = { pk: 'Le pKa indique que la réaction est quasi totale ; il n’intervient pas dans le calcul.', T0: 'La température n’intervient pas dans le calcul.', Vw: 'Le volume d’eau du bécher ne fixe pas la quantité d’ions hydroxyde à verser.' };
      return q === 0
        ? { tokens, derivees: ['n(acide) = m / M'], texte: [...intro, 'Quelle quantité d’acide a-t-on dissoute, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...rais, C0: 'La concentration de la solution basique sert pour le volume, pas pour la quantité d’acide.' },
          cherche: { bonne: 'La quantité d’acide', faux: ['Le volume de solution basique', 'La masse d’eau formée', 'Le pH final'] }, manque: null, solution: { txt: 'n = m / M', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(acide) = m / M', 'n(HO⁻) = n(acide)', 'V = n / C'], texte: [...intro, 'Quel volume de solution d’ions hydroxyde faut-il verser pour neutraliser tout l’acide, en mL ?'], utiles: ['m0', 'Ma', 'C0'], raisons: rais,
          cherche: { bonne: 'Le volume de solution basique à verser', faux: ['La quantité d’acide', 'La masse de sel formée', 'Le pH final'] }, manque: null, solution: { txt: 'V = m / (M × C)', val: n / p.C0 * 1000, u: 'mL' } };
    }) },
  { id: 'aci-sapp-alcoolate', schema: () => ({ type: 'aciSchema' }), domaine: DOM, titre: 'Éthanol formé par un ion éthanolate', noms: ['Quantité d’acide', 'Masse d’éthanol formé'],
    gen: () => { const Ma = arr(M.masseM('ethac')), Me = arr(M.masseM('ethanolH')), n0 = tire([0.02, 0.04, 0.05, 0.08, 0.10]); return { Ma, Me, m0: arr(n0 * Ma), pk: 4.8, pe: 16, t0: tire([10, 20, 30]) }; },
    build: epure((p, q) => {
      const tokens = { m0: tok(`${vir(p.m0)} g`, 'Masse d’acide éthanoïque', p.m0, 'g'), Ma: tok(`${vir(p.Ma)} g/mol`, 'Masse molaire de l’acide éthanoïque', p.Ma, 'g/mol'), Me: tok(`${vir(p.Me)} g/mol`, 'Masse molaire de l’éthanol', p.Me, 'g/mol'),
        pk: tok(`${vir(p.pk, 1)}`, 'pKa de l’acide éthanoïque', p.pk, ''), pe: tok(`${p.pe}`, 'pKa de l’éthanol', p.pe, ''), t0: tok(`${p.t0} min`, 'Durée d’agitation', p.t0, 'min') };
      const intro = ['On fait réagir ', T('m0'), ' d’acide éthanoïque (M = ', T('Ma'), ', pKa = ', T('pk'), ') avec des ions éthanolate en excès (acide conjugué : éthanol, pKa = ', T('pe'), ') pendant ', T('t0'), ' : CH₃COOH + CH₃CH₂O⁻ → CH₃COO⁻ + CH₃CH₂OH. L’éthanol a pour masse molaire ', T('Me'), '. '];
      const n = p.m0 / p.Ma, rais = { pk: 'Le pKa explique pourquoi la réaction est totale ; il n’intervient pas dans le calcul.', pe: 'Le pKa de l’éthanol n’intervient pas dans le calcul.', t0: 'La durée n’intervient pas dans le calcul.' };
      return q === 0
        ? { tokens, derivees: ['n(acide) = m / M'], texte: [...intro, 'Quelle quantité d’acide éthanoïque a-t-on mise en jeu, en mol ?'], utiles: ['m0', 'Ma'], raisons: { ...rais, Me: 'La masse molaire de l’éthanol sert plus loin.' },
          cherche: { bonne: 'La quantité d’acide', faux: ['La masse d’éthanol', 'La quantité d’éthanolate', 'Le pH final'] }, manque: null, solution: { txt: 'n = m / M', val: n, u: 'mol' } }
        : { tokens, derivees: ['n(acide) = m / M', 'm(éthanol) = n × M(éthanol)'], texte: [...intro, 'Quelle masse d’éthanol se forme, en g, la réaction étant totale ?'], utiles: ['m0', 'Ma', 'Me'], raisons: rais,
          cherche: { bonne: 'La masse d’éthanol formé', faux: ['La masse d’acide', 'La quantité d’éthanolate', 'Le pH final'] }, manque: null, solution: { txt: 'm = m(acide) × M(éthanol) / M(acide)', val: n * p.Me, u: 'g' } };
    }) },
];
