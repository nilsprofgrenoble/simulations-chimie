// Exercices ANA, VAL et S'APP de la simulation 333 « Spectre électromagnétique : domaines, indice, photon et effets du rayonnement » (terminale STL, SPCL, Ondes, séquence 6). Préfixe : oem-.
// Capacités visées (jamais affichées) : repérer les domaines du spectre ; relier fréquence, longueur d’onde et énergie du photon ; caractériser une onde lumineuse dans un milieu transparent par son indice ; identifier des effets d’un rayonnement.
const DOM = 'Spectre électromagnétique et rayonnement';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OEM_ANA = [
  { id: 'oem-ana-photon', schema: { type: 'oemSchema', type2: 'photon' }, domaine: DOM, titre: 'Deux photons, deux énergies',
    enonce: 'Deux ondes électromagnétiques A et B se propagent dans le vide. La longueur d’onde de A est environ trois fois plus grande que celle de B.', q: 'Que dire de l’énergie des photons associés ?', options: [
      F('les photons de A sont plus énergétiques, car leur longueur d’onde est plus grande', 'Erreur : croire qu’une grande longueur d’onde signifie une grande énergie. Quelle grandeur, de λ ou de f, est proportionnelle à l’énergie ?'),
      F('les photons de A et de B ont la même énergie, car ils se propagent à la même célérité c', 'Erreur : confondre célérité et énergie. La célérité est la même, mais l’énergie dépend de la fréquence.'),
      V('les photons de B sont plus énergétiques, car λ est plus petite', 'f = frac(c|λ) : λ plus petite donne f plus grande, donc E = h f plus grande.'),
      F('les photons de B sont moins énergétiques, car leurs oscillations sont plus rapprochées dans l’espace', 'Erreur : mal relier l’aspect de l’onde et sa fréquence. Des oscillations plus rapprochées dans l’espace correspondent à une fréquence plus grande.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('dans le vide, f = frac(c|λ) : λ 3 fois plus petite donne f 3 fois plus grande, donc E = h f aussi', 'E = h f = frac(hc|λ) : l’énergie varie en sens inverse de λ.'),
      F('l’énergie d’un photon est proportionnelle à sa longueur d’onde : plus λ est grande, plus E l’est', 'Erreur : E est inversement proportionnelle à λ.'),
      F('l’énergie d’un photon dépend de la célérité de l’onde, qui est la même ici : même énergie', 'Erreur : E = h f ne contient pas la célérité ; la célérité intervient seulement pour passer de λ à f.'),
    ] } },
  { id: 'oem-ana-domaines', schema: { type: 'oemSchema', type2: 'spectre' }, domaine: DOM, titre: 'Une onde radio et une lumière verte',
    enonce: 'Dans le vide, on passe d’une onde radio de fréquence 100 MHz à une lumière verte de fréquence 5×10¹⁴ Hz.', q: 'Comment change la longueur d’onde, et que dire de la célérité ?', options: [
      V('même célérité ; λ diminue fortement, car f augmente', 'λ = frac(c|f) : environ 3 m pour l’onde radio, environ 600 nm pour la lumière verte : la longueur d’onde diminue.'),
      F('même célérité ; la longueur d’onde ne change pas', 'Erreur : oublier que λ dépend de f. Une fréquence des millions de fois plus faible donne une longueur d’onde des millions de fois plus grande.'),
      F('la célérité augmente avec la fréquence : la lumière verte va plus vite', 'Erreur : croire que la célérité dépend de la fréquence. Dans le vide, qu’est-ce qui est commun à toutes les ondes électromagnétiques ?'),
      F('la longueur d’onde augmente, car la lumière verte est plus énergétique', 'Erreur : confondre énergie du photon et longueur d’onde. Plus d’énergie signifie une fréquence plus grande, donc une longueur d’onde plus petite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('toutes les ondes électromagnétiques ont la même célérité c dans le vide, et λ = frac(c|f)', 'À c fixée, une fréquence plus faible donne une longueur d’onde plus grande.'),
      F('une onde de fréquence plus grande se propage plus vite, donc sa longueur d’onde augmente', 'Erreur : dans le vide, la célérité ne dépend pas de la fréquence.'),
      F('la longueur d’onde est la même pour toutes les ondes de même nature, quelle que soit f', 'Erreur : la nature (électromagnétique) est la même, mais λ varie avec la fréquence sur plus de dix ordres de grandeur.'),
    ] } },
  { id: 'oem-ana-indice', schema: { type: 'oemSchema', type2: 'milieu' }, domaine: DOM, titre: 'Une lumière entre dans l’eau',
    enonce: 'Un faisceau de lumière passe de l’air (assimilé au vide) dans de l’eau, milieu transparent d’indice n supérieur à 1.', q: 'Que deviennent sa fréquence, sa célérité et sa longueur d’onde ?', options: [
      F('la fréquence diminue ; la célérité et la longueur d’onde diminuent aussi', 'Erreur : croire que la fréquence change dans le milieu. Qui impose la fréquence : la source ou le milieu ?'),
      F('la fréquence augmente ; la célérité diminue et la longueur d’onde est inchangée', 'Erreur : croire que la longueur d’onde ne change pas alors que la célérité change.'),
      F('la fréquence et la longueur d’onde sont inchangées ; la célérité augmente', 'Erreur : prévoir une célérité plus grande que c. Une lumière ne va jamais plus vite dans un milieu que dans le vide.'),
      V('la fréquence est inchangée ; la célérité et la longueur d’onde diminuent', 'v = frac(c|n) et λ = frac(λ0|n) diminuent, alors que f ne change pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la fréquence est imposée par la source ; v = frac(c|n) diminue, donc λ = frac(v|f) aussi', 'f ne change pas, v diminue, λ = frac(v|f) diminue.'),
      F('la lumière est freinée, donc ses oscillations se font moins souvent dans le milieu', 'Erreur : confondre célérité (qui diminue) et fréquence (qui reste celle de la source).'),
      F('l’indice du milieu augmente la fréquence de la lumière qui le traverse', 'Erreur : l’indice agit sur la célérité et la longueur d’onde, pas sur la fréquence.'),
    ] } },
];

export const OEM_VAL = [
  P({ id: 'oem-val-ev', schema: { type: 'oemSchema', type2: 'photon' }, domaine: DOM, niveau: 2, titre: 'Photon vert : énergie en joules ou en eV', plausible: false,
    enonce: 'Un élève calcule l’énergie d’un photon de lumière verte, de longueur d’onde 550 nm dans le vide, avec h = 6,63×10⁻³⁴ J·s et c = 3,00×10⁸ m/s. Il trouve 3,6×10⁻¹⁹ et écrit : « E = 3,6×10⁻¹⁹ eV ».',
    reperes: [['Énergie d’ionisation de l’atome d’hydrogène', '13,6 eV'], ['Un électronvolt', '1,60×10⁻¹⁹ J']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’énergie d’un photon de lumière visible, en eV ?', aide: 'Comparez avec l’énergie qu’il faut pour arracher l’électron de l’atome d’hydrogène.', conclusion: 'Le résultat annoncé (3,6×10⁻¹⁹ eV) est environ 10¹⁸ fois plus petit que l’ordre de grandeur attendu (1 à 3 eV) : il n’est pas plausible.', options: [
      V('de l’ordre de 1 à 3 eV', 'Un photon visible a une énergie de quelques eV : moins que l’énergie d’ionisation de l’hydrogène, mais du même ordre de grandeur.'),
      F('de l’ordre de 10⁻¹⁹ eV', 'Cette valeur est celle d’une énergie exprimée en joules, pas en électronvolts.'),
      F('de l’ordre de 10 keV', 'C’est l’ordre de grandeur des rayons X, des milliers de fois plus énergétiques que la lumière visible.'),
    ] },
    ver: 'Avec h en J·s, le calcul donne une énergie en joules : 3,6×10⁻¹⁹ J, soit environ 2,3 eV. Écrite en eV, la valeur annoncée serait un milliard de milliards de fois trop petite.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a donné en eV un résultat obtenu en joules', 'Le calcul avec h en J·s donne des joules ; il faut diviser par 1,60×10⁻¹⁹ pour obtenir des eV.'),
      F('il a utilisé la fréquence au lieu de la longueur d’onde', 'La formule E = frac(hc|λ) est correcte ; le problème est l’unité du résultat.'),
      F('il aurait dû multiplier par la longueur d’onde', 'E = frac(hc|λ) se calcule en divisant par la longueur d’onde.'),
    ] }),
  P({ id: 'oem-val-lambda', schema: { type: 'oemSchema', type2: 'milieu' }, domaine: DOM, niveau: 2, titre: 'Longueur d’onde dans le verre', plausible: true,
    enonce: 'Une lumière de longueur d’onde 500 nm dans le vide entre dans un verre d’indice n = 1,5. Un élève écrit : « λ = frac(500|1,5) = 333 nm ».',
    reperes: [['Célérité de la lumière dans le vide', '3,00×10⁸ m·s⁻¹'], ['Indice de l’eau', '1,33']],
    estimation: { q: 'Dans le verre, la longueur d’onde sera-t-elle plus grande ou plus petite que 500 nm ?', aide: 'Dans un milieu d’indice supérieur à 1, la lumière va moins vite que dans le vide, alors que sa fréquence reste la même.', conclusion: 'La valeur annoncée (333 nm) est plus petite que 500 nm, comme attendu : elle est plausible.', options: [
      V('plus petite, de l’ordre de 300 à 350 nm', 'La célérité diminue (v = frac(c|n)) à fréquence constante : λ diminue dans le même rapport.'),
      F('plus grande, de l’ordre de 750 nm', 'Une lumière plus lente à fréquence constante a une longueur d’onde plus courte, pas plus longue.'),
      F('inchangée, car la fréquence ne change pas', 'La fréquence ne change pas, mais la célérité si : λ = frac(v|f) change.'),
    ] },
    ver: 'Dans un milieu d’indice n > 1, la longueur d’onde est plus petite que dans le vide : λ = frac(λ0|n) = frac(500 nm|1,5) ≈ 333 nm. Le résultat de l’élève est correct.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : λ = frac(λ0|n) est plus petite que λ0 quand n > 1', 'La longueur d’onde est divisée par l’indice : 500 nm divisés par 1,5.'),
      F('faux : il faut multiplier par n, ce qui donne 750 nm', 'Erreur : multiplier par n au lieu de diviser. Le résultat serait supérieur à la longueur d’onde dans le vide, ce qui est impossible.'),
      F('faux : la longueur d’onde ne change pas, seule la fréquence change', 'Erreur : c’est la fréquence qui ne change pas ; la longueur d’onde varie avec la célérité.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
const LAMS = [120, 250, 300, 450, 550, 700, 1000, 1500, 10000];
const MILS = [['l’eau', 1.33], ['le verre', 1.5], ['le saphir', 1.77], ['le diamant', 2.42]];
export const OEM_SAPP = [
  {
    id: 'oem-sapp-photon', masquees: [0, 1], schema: () => ({ type: 'oemSchema', type2: 'photon' }), domaine: DOM, titre: 'Fréquence et énergie d’un photon', noms: ['Fréquence d’un rayonnement', 'Énergie d’un photon en électronvolts'],
    gen: () => ({ lam: tire(LAMS), P: tire([5, 20, 50, 100]), dt: tire([2, 10, 30, 60]) }),
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde dans le vide', p.lam, 'nm'), P: tok(`${p.P} mW`, 'Puissance du faisceau', p.P, 'mW'), dt: tok(`${p.dt} s`, 'Durée d’exposition', p.dt, 's'),
      };
      return q === 0
        ? { tokens, derivees: ['f = frac(c|λ)'], texte: ['Un faisceau de puissance ', T('P'), ' est émis pendant ', T('dt'), '. Son rayonnement a une longueur d’onde dans le vide de ', T('lam'), '. Donnée : c = 3,00×10⁸ m/s. Quelle est sa fréquence, en térahertz ?'], utiles: ['lam'],
          raisons: { P: 'La puissance du faisceau n’intervient pas dans la fréquence.', dt: 'La durée d’exposition n’intervient pas dans la fréquence.' }, cherche: { bonne: 'La fréquence du rayonnement', faux: ['L’énergie d’un photon', 'La célérité du rayonnement', 'L’énergie reçue pendant la durée d’exposition'] }, manque: null, solution: { txt: 'frac(c|λ)', val: 3.00e8 / (p.lam * 1e-9) / 1e12, u: 'THz' } }
        : { tokens, derivees: ['E = frac(h c|λ)', 'E (eV) = frac(E (J)|1,60×10⁻¹⁹)'], texte: ['Un faisceau de puissance ', T('P'), ' est émis pendant ', T('dt'), '. Son rayonnement a une longueur d’onde dans le vide de ', T('lam'), '. Données : h = 6,63×10⁻³⁴ J·s ; c = 3,00×10⁸ m/s ; 1 eV = 1,60×10⁻¹⁹ J. Quelle est l’énergie d’un photon, en électronvolts ?'], utiles: ['lam'],
          raisons: { P: 'La puissance du faisceau donne le nombre de photons émis, pas l’énergie d’un photon.', dt: 'La durée d’exposition donne l’énergie totale reçue, pas l’énergie d’un seul photon.' }, cherche: { bonne: 'L’énergie d’un photon, en électronvolts', faux: ['L’énergie totale reçue pendant la durée d’exposition', 'La fréquence du rayonnement', 'Le nombre de photons émis'] }, manque: null, solution: { txt: 'frac(h c|λ)', val: 6.63e-34 * 3.00e8 / (p.lam * 1e-9) / 1.60e-19, u: 'eV' } };
    }),
  },
  {
    id: 'oem-sapp-indice', masquees: [0, 1], schema: () => ({ type: 'oemSchema', type2: 'milieu' }), domaine: DOM, titre: 'Lumière dans un milieu transparent', noms: ['Longueur d’onde dans le milieu', 'Indice du milieu'],
    gen: () => { const [nom, n] = tire(MILS), l0 = tire([450, 500, 580, 650, 700]); return { nom, n, l0, f: Math.round(3.00e5 / l0), e: tire([2, 5, 10]) }; },
    build: epure((p, q) => {
      const vAff = Math.round(300 / p.n) / 100;
      const tokens = {
        n: tok(`n = ${nf(p.n, 2)}`, 'Indice du milieu', p.n, ''), l0: tok(`${p.l0} nm`, 'Longueur d’onde dans le vide', p.l0, 'nm'),
        v: tok(`${nf(vAff, 2)}×10⁸ m/s`, 'Célérité de la lumière dans le milieu', vAff * 1e8, 'm/s'), f: tok(`${p.f} THz`, 'Fréquence de la lumière', p.f, 'THz'), e: tok(`${p.e} mm`, 'Épaisseur de la lame', p.e, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['λ = frac(λ0|n)'], texte: ['Une lumière de longueur d’onde ', T('l0'), ' dans le vide, de fréquence ', T('f'), ', traverse une lame de ', T('e'), ' d’épaisseur, faite de ', p.nom, ', milieu transparent d’indice ', T('n'), '. Quelle est sa longueur d’onde dans ce milieu ?'], utiles: ['n', 'l0'],
          raisons: { f: 'La fréquence ne change pas dans le milieu et ne sert pas ici : on connaît λ0 et n.', e: 'L’épaisseur de la lame n’intervient pas dans la longueur d’onde.' }, cherche: { bonne: 'La longueur d’onde dans le milieu', faux: ['La célérité de la lumière dans le milieu', 'La fréquence de la lumière dans le milieu', 'L’indice du milieu'] }, manque: null, solution: { txt: 'frac(λ0|n)', val: p.l0 / p.n, u: 'nm' } }
        : { tokens, derivees: ['n = frac(c|v)'], texte: ['Dans ', p.nom, ', la lumière se propage à la célérité ', T('v'), ' dans une lame de ', T('e'), ' d’épaisseur. Sa longueur d’onde dans le vide est ', T('l0'), ' et sa fréquence ', T('f'), '. Donnée : c = 3,00×10⁸ m/s. Quel est l’indice de ce milieu ?'], utiles: ['v'],
          raisons: { l0: 'La longueur d’onde dans le vide ne sert pas pour trouver l’indice à partir de la célérité.', f: 'La fréquence ne sert pas : l’indice se déduit de la seule célérité.', e: 'L’épaisseur de la lame n’intervient pas dans l’indice.' }, cherche: { bonne: 'L’indice du milieu', faux: ['La longueur d’onde dans le milieu', 'La fréquence de la lumière', 'La célérité de la lumière dans le vide'] }, manque: null, solution: { txt: 'frac(c|v)', val: 3.00 / vAff, u: '' } };
    }),
  },
];
