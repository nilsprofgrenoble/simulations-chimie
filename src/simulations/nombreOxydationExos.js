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
  { id: 'nox-ana-soufre', domaine: DOM, titre: 'Le soufre dans deux ions',
    enonce: 'On compare l’ion sulfate SO₄²⁻ et l’ion sulfite SO₃²⁻, qui portent tous les deux la charge −2.', q: 'Dans quel ion le soufre est-il le plus oxydé ?', options: [
      V('dans SO₄²⁻, où il est à +VI', 'n.o(S) + 4 × (−2) = −2 donne +VI dans SO₄²⁻ ; n.o(S) + 3 × (−2) = −2 donne +IV dans SO₃²⁻. Le n.o le plus élevé correspond à l’état le plus oxydé.'),
      F('dans SO₃²⁻, car il a moins d’oxygène', 'Moins d’atomes O à −II : le soufre y a un n.o plus faible (+IV), il est moins oxydé.'),
      F('autant dans les deux, ils ont la même charge', 'La charge est la même, mais le nombre d’atomes O diffère : les n.o de S ne sont pas égaux.'),
      F('on ne peut pas comparer deux ions', 'Le n.o permet justement de comparer l’état d’oxydation d’un même élément dans différentes espèces.'),
    ] },
  { id: 'nox-ana-oxydant', domaine: DOM, titre: 'L’oxydant du couple du brome',
    enonce: 'Le couple BrO₃⁻ / Br⁻ réunit l’ion bromate et l’ion bromure.', q: 'L’oxydant du couple est :', options: [
      V('BrO₃⁻, où le brome est à +V', 'n.o(Br) + 3 × (−2) = −1 donne +V dans BrO₃⁻, contre −I dans Br⁻. L’oxydant contient l’élément au n.o le plus élevé : il peut gagner des électrons.'),
      F('Br⁻, car il porte une charge négative', 'Une charge négative ne fait pas de Br⁻ un oxydant : son n.o (−I) est le plus bas, c’est le réducteur.'),
      F('les deux, selon le milieu', 'Dans un couple, les rôles sont fixés : l’espèce au n.o le plus élevé est l’oxydant.'),
      F('aucun, l’oxygène n’échange rien', 'C’est le brome qui change de n.o (+V → −I) ; l’oxygène reste à −II.'),
    ] },
  { id: 'nox-ana-chrome', domaine: DOM, titre: 'Électrons gagnés par le chrome',
    enonce: 'En milieu basique, l’ion chromate CrO₄²⁻ peut être réduit en composé du chrome(III). On s’intéresse au passage du chrome de CrO₄²⁻ à un ion Cr³⁺.', q: 'Combien d’électrons un atome de chrome gagne-t-il ?', options: [
      V('3', 'n.o(Cr) + 4 × (−2) = −2 donne +VI dans CrO₄²⁻ ; il passe à +III dans Cr³⁺ : une variation de 3, donc 3 électrons gagnés.'),
      F('6, la valeur du n.o de départ', 'Le chrome ne finit pas à 0 : il passe de +VI à +III, il gagne 3 électrons.'),
      F('2, la charge de l’ion chromate', 'La charge de l’ion n’est pas la variation du n.o de Cr.'),
      F('1, un par ion', 'Le nombre d’électrons est égal à la variation du n.o, ici 6 − 3.'),
    ] },
  { id: 'nox-ana-reduit', domaine: DOM, titre: 'Qui est réduit ?',
    enonce: 'Les ions fer(III) réagissent avec les ions iodure selon : 2 Fe³⁺ + 2 I⁻ → 2 Fe²⁺ + I₂.', q: 'L’espèce réduite au cours de cette réaction est :', options: [
      V('Fe³⁺, dont le n.o passe de +III à +II', 'Une réduction est un gain d’électrons : le n.o diminue. C’est le cas du fer ; l’iode passe de −I à 0, I⁻ est oxydé.'),
      F('I⁻, car il perd sa charge', 'Le n.o de l’iode augmente (−I → 0) : I⁻ perd des électrons, il est oxydé.'),
      F('I₂, le produit formé', 'I₂ est formé par oxydation de I⁻ ; ce n’est pas l’espèce réduite.'),
      F('aucune, les charges totales sont égales', 'L’égalité des charges traduit la conservation, pas l’absence de transfert d’électrons.'),
    ] },
];

export const NOX_VAL = [
  P({ id: 'nox-val-no2', domaine: DOM, niveau: 1, titre: 'L’azote du dioxyde d’azote', plausible: false,
    enonce: 'Un élève calcule le n.o de l’azote dans le dioxyde d’azote NO₂, une molécule neutre : « n.o(N) + (−2) = 0, donc n.o(N) = +II. »',
    reperes: [['n.o de l’oxygène', '−II'], ['Charge de NO₂', '0']],
    ver: 'Le résultat n’est pas plausible : la molécule contient DEUX atomes d’oxygène. n.o(N) + 2 × (−2) = 0 donne n.o(N) = +IV. Le n.o +II est celui de l’azote dans le monoxyde d’azote NO.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a oublié l’indice 2 de NO₂', 'L’indice 2 de NO₂ multiplie la contribution de l’oxygène : 2 × (−2) = −4.'),
      F('il a pris O à −II au lieu de +II', 'L’oxygène est bien à −II dans les composés (sauf peroxydes).'),
      F('il aurait dû égaler la somme à −1', 'NO₂ est une molécule neutre : la somme des n.o vaut 0.'),
    ] }),
  P({ id: 'nox-val-clo4', domaine: DOM, niveau: 2, titre: 'Un chlore à +VII', plausible: true,
    enonce: 'Un élève trouve que le chlore est à +VII dans l’ion perchlorate ClO₄⁻ et s’en étonne : « un ion qui porterait la charge +7, c’est impossible ».',
    reperes: [['n.o de l’oxygène', '−II'], ['Charge de ClO₄⁻', '−1']],
    ver: 'Le calcul est juste : n.o(Cl) + 4 × (−2) = −1 donne +VII. Ce nombre n’est pas une charge réelle portée par l’atome de chlore : dans un composé, le n.o est une charge fictive obtenue en attribuant les électrons de chaque liaison à l’atome le plus électronégatif (ici l’oxygène).',
    q2: 'Pourquoi le chlore peut-il être à +VII sans porter réellement la charge +7 ?',
    options: [
      V('le n.o est une charge fictive dans un composé', 'On attribue tous les électrons des liaisons Cl–O à l’oxygène, plus électronégatif : c’est un décompte, pas une charge mesurée.'),
      F('parce que le chlore perd réellement 7 électrons', 'Dans l’ion, les électrons sont partagés dans des liaisons ; ils ne sont pas réellement arrachés.'),
      F('parce que la charge totale de l’ion est +7', 'L’ion perchlorate porte la charge −1, pas +7.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const sg = q => q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0';

// familles acide / base : le n.o de l'élément central ne change pas lors d'une réaction acido-basique
const FAMILLES = [
  { el: 'P', nomEl: 'du phosphore', a: { f: 'H₂PO₄⁻', nom: 'ion dihydrogénophosphate', h: 2, o: 4, q: -1 }, b: { f: 'HPO₄²⁻', nom: 'ion hydrogénophosphate', h: 1, o: 4, q: -2 }, M: 97.0, pKa: 7.2 },
  { el: 'S', nomEl: 'du soufre', a: { f: 'HSO₃⁻', nom: 'ion hydrogénosulfite', h: 1, o: 3, q: -1 }, b: { f: 'SO₃²⁻', nom: 'ion sulfite', h: 0, o: 3, q: -2 }, M: 81.1, pKa: 7.2 },
];
const noCentral = s => s.q - s.h * 1 - s.o * (-2);

export const NOX_SAPP = [
  {
    id: 'nox-sapp-tampon', domaine: DOM, titre: 'Un élément dans un couple acide / base', noms: ['n.o dans l’acide', 'n.o dans la base'],
    gen: () => ({ fam: tire([0, 1]), c: tire([0.050, 0.10, 0.20]), pH: tire([6.8, 7.0, 7.4]), V: tire([100, 250]) }),
    build: epure((p, q) => {
      const F_ = FAMILLES[p.fam], A = F_.a, B = F_.b;
      const tokens = {
        nH: tok('+I', 'n.o de l’hydrogène dans un composé', 1, ''), nO: tok('−II', 'n.o de l’oxygène dans un composé', -2, ''),
        qa: tok(sg(A.q), `Charge de l’ion ${A.f}`, A.q, ''), qb: tok(sg(B.q), `Charge de l’ion ${B.f}`, B.q, ''),
        c: tok(`${fr(p.c.toFixed(p.c < 0.1 ? 3 : 2))} mol/L`, 'Concentration apportée', p.c, 'mol/L'), pH: tok(fr(p.pH.toFixed(1)), 'pH de la solution', p.pH, ''),
        pKa: tok(fr(F_.pKa.toFixed(1)), 'pKa du couple', F_.pKa, ''), M: tok(`${fr(F_.M.toFixed(1))} g/mol`, `Masse molaire de ${A.f}`, F_.M, 'g/mol'), V: tok(`${p.V} mL`, 'Volume de la solution', p.V, 'mL'),
      };
      const texte = ['On prépare ', T('V'), ` d’une solution tampon de concentration apportée `, T('c'), `, de pH `, T('pH'), `, qui contient l’${A.nom} ${A.f} (charge `, T('qa'), `, masse molaire `, T('M'), `) et sa base conjuguée, l’${B.nom} ${B.f} (charge `, T('qb'), `), couple de pKa `, T('pKa'), `. Dans un composé, l’hydrogène est à `, T('nH'), ` et l’oxygène à `, T('nO'), '. '];
      if (q === 0) return { tokens, derivees: [`n.o(${F_.el}) = charge − (n.o des H et des O)`], texte: [...texte, `Quel est le n.o ${F_.nomEl} dans ${A.f} ? (répondre par un nombre entier, par exemple 3 pour +III)`], utiles: ['nH', 'nO', 'qa'],
        raisons: { qb: `C’est la charge de ${B.f}, pas celle de ${A.f}.`, c: 'Une concentration ne change pas le n.o d’un élément.', pH: 'Le pH ne sert pas à calculer un n.o.', pKa: 'Le pKa concerne l’échange de H⁺, pas le n.o.', M: 'La masse molaire ne sert pas au calcul du n.o.', V: 'Le volume ne sert pas au calcul du n.o.' },
        cherche: { bonne: `Le n.o ${F_.nomEl} dans ${A.f}`, faux: [`La charge de l’ion ${A.f}`, 'Le nombre d’électrons échangés', `Le n.o ${F_.nomEl} dans ${B.f}`] },
        manque: null, solution: { txt: `n.o(${F_.el}) + ${A.h ? `${A.h} × (+1) + ` : ''}${A.o} × (−2) = ${sg(A.q)}`, val: noCentral(A), u: '' } };
      return { tokens, derivees: [`n.o(${F_.el}) = charge − (n.o des H et des O)`], texte: [...texte, `Quel est le n.o ${F_.nomEl} dans ${B.f} ? (répondre par un nombre entier)`], utiles: B.h ? ['nH', 'nO', 'qb'] : ['nO', 'qb'],
        raisons: { qa: `C’est la charge de ${A.f}, pas celle de ${B.f}.`, c: 'Une concentration ne change pas le n.o d’un élément.', pH: 'Le pH ne sert pas à calculer un n.o.', pKa: 'Le pKa concerne l’échange de H⁺ : il ne change pas le n.o.', M: 'La masse molaire ne sert pas au calcul du n.o.', V: 'Le volume ne sert pas au calcul du n.o.', ...(B.h ? {} : { nH: `${B.f} ne contient pas d’hydrogène.` }) },
        cherche: { bonne: `Le n.o ${F_.nomEl} dans ${B.f}`, faux: [`La charge de l’ion ${B.f}`, 'Le nombre d’électrons échangés', `Le n.o ${F_.nomEl} dans ${A.f}`] },
        manque: null, solution: { txt: `n.o(${F_.el}) + ${B.h ? `${B.h} × (+1) + ` : ''}${B.o} × (−2) = ${sg(B.q)} : même n.o que dans l’acide, une réaction acido-basique n’est pas une oxydo-réduction`, val: noCentral(B), u: '' } };
    }),
  },
  {
    id: 'nox-sapp-fer', domaine: DOM, titre: 'Électrons cédés par des ions fer(II)', noms: ['Électrons échangés', 'Quantité d’oxydant consommée'],
    gen: () => ({ c: tire([0.020, 0.050, 0.10]), V: tire([10.0, 20.0, 25.0]), ox: tire([0, 1]), cOx: tire([0.50, 1.0]), T: tire([20, 25]) }),
    build: epure((p, q) => {
      const OX = [{ f: 'NO₃⁻', nom: 'ions nitrate', prod: 'monoxyde d’azote NO', e: 3, eq: 'NO₃⁻ + 3 Fe²⁺ + 4 H⁺ → NO + 3 Fe³⁺ + 2 H₂O' },
        { f: 'BrO₃⁻', nom: 'ions bromate', prod: 'ions bromure Br⁻', e: 6, eq: 'BrO₃⁻ + 6 Fe²⁺ + 6 H⁺ → Br⁻ + 6 Fe³⁺ + 3 H₂O' }][p.ox];
      const n = p.c * p.V * 1e-3;
      const tokens = {
        c: tok(`${fr(p.c.toFixed(p.c < 0.1 ? 3 : 2))} mol/L`, 'Concentration en ions Fe²⁺', p.c, 'mol/L'), V: tok(`${fr(p.V.toFixed(1))} mL`, 'Volume de solution d’ions Fe²⁺', p.V, 'mL'),
        cOx: tok(`${fr(p.cOx.toFixed(p.cOx < 1 ? 2 : 1))} mol/L`, `Concentration en ${OX.nom}`, p.cOx, 'mol/L'), T: tok(`${p.T} °C`, 'Température', p.T, '°C'),
      };
      const texte = ['Dans ', T('V'), ' d’une solution d’ions fer(II) Fe²⁺ de concentration ', T('c'), `, on verse en excès une solution acide de ${OX.nom} ${OX.f} de concentration `, T('cOx'), `, à `, T('T'), `. Tous les ions Fe²⁺ sont oxydés en ions Fe³⁺ ; les ${OX.nom} sont réduits en ${OX.prod}. Équation : ${NBSP(OX.eq)}. `];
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
