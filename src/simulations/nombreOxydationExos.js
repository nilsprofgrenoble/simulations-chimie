// Exercices ANA, VAL et S'APP de la simulation 378 « Nombre d'oxydation : oxydant, réducteur et électrons échangés » (TSTL, PCM, séquence 3). Préfixe : nox-.
// Capacités visées (jamais affichées) : déterminer le nombre d'oxydation d'un élément dans une espèce inorganique ; identifier l'oxydant et le réducteur
// d'une réaction à l'aide du n.o ; relier le nombre d'électrons échangés à la variation du n.o ; écrire une équation d'oxydo-réduction en milieu acide.
// Situations originales (aucune espèce, valeur ni situation des documents du cours).
const DOM = 'Oxydo-réduction : nombre d’oxydation';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const NOX_ANA = [
  { id: 'nox-ana-soufre', domaine: DOM, titre: 'Du sulfite au sulfate',
    enonce: 'L’ion sulfite SO₃²⁻ est transformé en ion sulfate SO₄²⁻ par un oxydant. Les deux ions portent la même charge, −2.', q: 'Au cours de cette transformation, le nombre d’oxydation du soufre augmente, diminue ou ne change pas ?', options: [
      F('il diminue, car SO₄²⁻ contient plus d’oxygène', 'Un oxygène de plus à −II fait augmenter le n.o du soufre, qui compense : il passe de +IV à +VI.'),
      F('il ne change pas, car la charge est la même', 'La charge de l’ion est la même, mais le nombre d’atomes O diffère : le n.o de S n’est pas le même.'),
      V('il augmente : le soufre est oxydé', 'n.o(S) vaut +IV dans SO₃²⁻ et +VI dans SO₄²⁻ : le soufre perd des électrons.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('deux ions de même charge ont forcément le même n.o pour leur élément central', 'Seule la somme des n.o est égale à la charge : avec 3 ou 4 atomes O à −II, le n.o de S diffère.'),
      V('n.o(S) + 3 × (−2) = −2 donne +IV ; n.o(S) + 4 × (−2) = −2 donne +VI', 'La somme des n.o des atomes est égale à la charge de l’ion ; l’oxygène est à −II.'),
      F('un atome d’oxygène de plus signifie un électron gagné par le soufre', 'Un oxygène de plus fait croître le n.o du soufre, signe d’un départ d’électrons.'),
    ] } },
  { id: 'nox-ana-chrome', domaine: DOM, titre: 'Chromate ou dichromate ?',
    enonce: 'En milieu acide, l’ion chromate CrO₄²⁻ est réduit en ions Cr³⁺ ; l’ion dichromate Cr₂O₇²⁻, qui contient deux atomes de chrome, est lui aussi réduit en ions Cr³⁺ (deux par ion dichromate).', q: 'Comparé à un ion chromate, un ion dichromate gagne-t-il plus, autant ou moins d’électrons ?', options: [
      F('autant, car les deux ions portent la charge −2', 'La charge de l’ion ne donne pas le nombre d’électrons échangés : il faut regarder les n.o du chrome.'),
      V('deux fois plus', 'Chaque atome de chrome gagne 3 électrons : l’ion dichromate en contient deux, soit 6 électrons contre 3.'),
      F('moins, car il a une charge négative par atome de chrome plus faible', 'Le nombre d’électrons gagnés se déduit de la variation du n.o de chaque chrome, multipliée par leur nombre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le nombre d’électrons gagnés est égal au n.o de départ du chrome, +VI dans les deux ions', 'Le chrome ne finit pas à 0 : il passe de +VI à +III, soit 3 électrons gagnés par atome.'),
      F('les deux ions portent la même charge, donc ils échangent le même nombre d’électrons', 'Le nombre d’électrons dépend de la variation de n.o et du nombre d’atomes de chrome, pas de la charge.'),
      V('chaque Cr passe de +VI à +III (3 électrons) et l’ion dichromate contient 2 atomes de chrome', 'n.o(Cr) = +VI dans CrO₄²⁻ et dans Cr₂O₇²⁻ ; chaque Cr devient +III dans Cr³⁺.'),
    ] } },
];

export const NOX_VAL = [
  P({ id: 'nox-val-no2', domaine: DOM, niveau: 1, titre: 'L’azote du dioxyde d’azote', plausible: false,
    enonce: 'Un élève calcule le n.o de l’azote dans le dioxyde d’azote NO₂, une molécule neutre : « n.o(N) + (−2) = 0, donc n.o(N) = +II. »',
    reperes: [['Électronégativité', 'l’oxygène est plus électronégatif que l’azote'], ['Autre oxyde d’azote', 'N₂O₅ : azote à +V']],
    estimation: { q: 'NO₂ contient deux atomes d’oxygène, chacun à −II, et la molécule est neutre. Quel n.o attend-on pour l’azote ?', aide: 'Additionnez la contribution des deux atomes d’oxygène : l’azote doit la compenser.', conclusion: 'Deux atomes d’oxygène représentent −IV : l’azote est à +IV. Le résultat +II n’est pas plausible.', options: [
      F('+II', 'Cela ne tient compte que d’un seul atome d’oxygène.'),
      F('+VIII', 'Cela suppose quatre atomes d’oxygène : NO₂ n’en contient que deux.'),
      V('+IV', '2 × (−2) = −4 : l’azote compense avec +IV pour une molécule neutre.'),
    ] },
    ver: 'Le résultat n’est pas plausible : la molécule contient DEUX atomes d’oxygène. n.o(N) + 2 × (−2) = 0 donne n.o(N) = +IV. Le n.o +II est celui de l’azote dans le monoxyde d’azote NO.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a pris O à +II au lieu de −II', 'L’oxygène est bien à −II dans les composés (sauf peroxydes).'),
      V('il a oublié l’indice 2 de NO₂', 'L’indice 2 de NO₂ multiplie la contribution de l’oxygène : 2 × (−2) = −4.'),
      F('il aurait dû égaler la somme à −1', 'NO₂ est une molécule neutre : la somme des n.o vaut 0.'),
    ] }),
  P({ id: 'nox-val-clo4', domaine: DOM, niveau: 2, titre: 'Un chlore à +VII', plausible: true,
    enonce: 'Un élève trouve que le chlore est à +VII dans l’ion perchlorate ClO₄⁻ et s’en étonne : « un ion qui porterait la charge +7, c’est impossible ».',
    reperes: [['Électronégativité', 'l’oxygène est plus électronégatif que le chlore'], ['Autre ion du chlore', 'ClO⁻ : chlore à +I']],
    estimation: { q: 'ClO₄⁻ contient quatre atomes d’oxygène à −II et porte la charge −1. Quel n.o attend-on pour le chlore ?', aide: 'La somme des n.o doit valoir la charge de l’ion : −1.', conclusion: 'Le chlore est à +VII : la valeur trouvée est correcte, il reste à comprendre qu’elle n’est pas une charge réelle.', options: [
      F('+VIII', 'Cela oublie la charge −1 de l’ion : la somme des n.o doit valoir −1, et non 0.'),
      V('+VII', '4 × (−2) = −8 ; avec une charge totale de −1, le chlore est à +VII.'),
      F('+VI', 'Cela suppose une charge totale de −2 au lieu de −1.'),
    ] },
    ver: 'Le calcul est juste : n.o(Cl) + 4 × (−2) = −1 donne +VII. Ce nombre n’est pas une charge réelle portée par l’atome de chlore : dans un composé, le n.o est une charge fictive obtenue en attribuant les électrons de chaque liaison à l’atome le plus électronégatif (ici l’oxygène).',
    q2: 'Pourquoi le chlore peut-il être à +VII sans porter réellement la charge +7 ?',
    options: [
      F('parce que le chlore perd réellement 7 électrons', 'Dans l’ion, les électrons sont partagés dans des liaisons ; ils ne sont pas réellement arrachés.'),
      F('parce que la charge totale de l’ion est +7', 'L’ion perchlorate porte la charge −1, pas +7.'),
      V('parce que le n.o est une charge fictive dans un composé', 'On attribue tous les électrons des liaisons Cl–O à l’oxygène, plus électronégatif : c’est un décompte.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
export const NOX_SAPP = [
  {
    id: 'nox-sapp-fer', masquees: [0, 1], domaine: DOM, titre: 'Électrons cédés par des ions fer(II)', noms: ['Électrons échangés', 'Quantité d’oxydant consommée'],
    gen: () => ({ c: tire([0.020, 0.050, 0.10]), V: tire([10.0, 20.0, 25.0]), ox: tire([0, 1]), cOx: tire([0.50, 1.0]), T: tire([20, 25]) }),
    build: epure((p, q) => {
      const OX = [{ f: 'NO₃⁻', nom: 'ions nitrate', prod: 'monoxyde d’azote NO', e: 3, eq: 'NO₃⁻ + 3 Fe²⁺ + 4 H⁺ → NO + 3 Fe³⁺ + 2 H₂O' },
        { f: 'BrO₃⁻', nom: 'ions bromate', prod: 'ions bromure Br⁻', e: 6, eq: 'BrO₃⁻ + 6 Fe²⁺ + 6 H⁺ → Br⁻ + 6 Fe³⁺ + 3 H₂O' }][p.ox];
      const n = p.c * p.V * 1e-3;
      const tokens = {
        c: tok(`${fr(p.c.toFixed(p.c < 0.1 ? 3 : 2))} mol/L`, 'Concentration en ions Fe²⁺', p.c, 'mol/L'), V: tok(`${fr(p.V.toFixed(1))} mL`, 'Volume de solution d’ions Fe²⁺', p.V, 'mL'),
        cOx: tok(`${fr(p.cOx.toFixed(p.cOx < 1 ? 2 : 1))} mol/L`, `Concentration en ${OX.nom}`, p.cOx, 'mol/L'), T: tok(`${p.T} °C`, 'Température', p.T, '°C'),
      };
      const texte = ['On verse en excès une solution acide ', `d’${OX.nom} ${OX.f} à `, T('cOx'), ', à ', T('T'), `, dans `, T('V'), ' de solution d’ions Fe²⁺ à ', T('c'), `. Équation : ${NBSP(OX.eq)}. Tous les ions Fe²⁺ sont oxydés. `];
      if (q === 0) return { tokens, derivees: ['n(e⁻) = n(Fe²⁺) = c × V'], texte: [...texte, 'Quelle quantité d’électrons les ions fer(II) ont-ils cédée ?'], utiles: ['c', 'V'],
        raisons: { cOx: 'L’oxydant est en excès : sa concentration ne fixe pas la quantité d’électrons.', T: 'La température ne sert pas au calcul.' },
        cherche: { bonne: 'La quantité d’électrons cédée par les ions fer(II)', faux: [`La quantité de ${OX.f} consommée`, 'La quantité d’ions Fe³⁺ restante', 'La concentration en ions Fe³⁺'] },
        manque: null, solution: { txt: 'n(e⁻) = c × V (Fe : +II → +III, 1 électron par ion)', val: n, u: 'mol' } };
      return { tokens, derivees: ['n(e⁻) = c × V', `n(${OX.f}) = frac(n(e⁻)|${OX.e})`], texte: [...texte, `Quelle quantité de ${OX.f} a été consommée ?`], utiles: ['c', 'V'],
        raisons: { cOx: 'L’oxydant est en excès : ce n’est pas lui qui limite la quantité consommée.', T: 'La température ne sert pas au calcul.' },
        cherche: { bonne: `La quantité de ${OX.f} consommée`, faux: ['La quantité d’électrons cédée par les ions fer(II)', `La quantité de ${OX.f} introduite`, 'La quantité d’ions Fe³⁺ formée'] },
        manque: null, solution: { txt: `n(${OX.f}) = frac(c × V|${OX.e}) (${OX.e} Fe²⁺ pour un ${OX.f})`, val: n / OX.e, u: 'mol' } };
    }),
  },
];
