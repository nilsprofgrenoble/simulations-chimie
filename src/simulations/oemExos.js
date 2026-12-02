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
      F('les photons de A sont plus énergétiques, car leur longueur d’onde est plus grande', 'E = frac(hc|λ) : à longueur d’onde plus grande, l’énergie du photon est plus petite.'),
      F('les photons de A et de B ont la même énergie, car ils se propagent à la même célérité c', 'Même célérité ne signifie pas même énergie : l’énergie dépend de la fréquence, donc de la longueur d’onde.'),
      V('les photons de B sont plus énergétiques, car leur fréquence est plus élevée', 'f = frac(c|λ) : λ plus petite donne f plus grande, donc E = h f plus grande.'),
      F('les photons de B sont moins énergétiques, car leurs oscillations sont plus rapprochées dans l’espace', 'Des oscillations plus rapprochées correspondent à une fréquence plus grande, donc à une énergie plus grande.'),
    ] },
  { id: 'oem-ana-domaines', schema: { type: 'oemSchema', type2: 'spectre' }, domaine: DOM, titre: 'De l’infrarouge à l’ultraviolet',
    enonce: 'On compare un rayonnement infrarouge, un rayonnement visible et un rayonnement ultraviolet, tous dans le vide, en passant de l’infrarouge vers l’ultraviolet.', q: 'Comment évoluent la longueur d’onde, la fréquence et l’énergie des photons ?', options: [
      V('la longueur d’onde diminue ; la fréquence et l’énergie augmentent', 'Dans le vide, f = frac(c|λ) augmente quand λ diminue, et E = h f augmente avec f.'),
      F('la longueur d’onde augmente ; la fréquence et l’énergie des photons augmentent aussi', 'Si λ augmentait, f = frac(c|λ) diminuerait.'),
      F('la longueur d’onde et la fréquence diminuent, tandis que l’énergie des photons augmente', 'Dans le vide, f varie en sens inverse de λ : elle augmente quand λ diminue.'),
      F('la fréquence diminue ; la longueur d’onde et l’énergie des photons augmentent', 'E = h f : l’énergie varie comme la fréquence, qui augmente quand λ diminue.'),
    ] },
  { id: 'oem-ana-indice', schema: { type: 'oemSchema', type2: 'milieu' }, domaine: DOM, titre: 'Une lumière entre dans l’eau',
    enonce: 'Un faisceau de lumière passe de l’air (assimilé au vide) dans de l’eau, milieu transparent d’indice n supérieur à 1.', q: 'Que deviennent sa fréquence, sa célérité et sa longueur d’onde ?', options: [
      F('la fréquence diminue ; la célérité et la longueur d’onde diminuent aussi', 'La fréquence est fixée par la source : elle ne change pas à la traversée d’un milieu.'),
      F('la fréquence augmente ; la célérité diminue et la longueur d’onde est inchangée', 'La fréquence est inchangée, et la longueur d’onde varie : λ = frac(λ0|n).'),
      F('la fréquence et la longueur d’onde sont inchangées ; la célérité augmente', 'v = frac(c|n) est plus petite que c, et λ = frac(v|f) diminue avec v.'),
      V('la fréquence est inchangée ; la célérité et la longueur d’onde diminuent', 'v = frac(c|n) et λ = frac(λ0|n) diminuent, alors que f ne change pas.'),
    ] },
  { id: 'oem-ana-milieu', schema: { type: 'oemSchema', type2: 'milieu' }, domaine: DOM, titre: 'Verre ou diamant',
    enonce: 'Une même lumière monochromatique traverse successivement du verre (indice 1,5) puis du diamant (indice 2,4). Sa fréquence est la même dans les deux milieux.', q: 'Dans quel milieu la longueur d’onde est-elle la plus petite ?', options: [
      F('dans le verre, où la lumière se propage le plus vite', 'Dans le verre, la lumière va plus vite que dans le diamant, donc sa longueur d’onde est plus grande.'),
      V('dans le diamant, dont l’indice est plus grand', 'λ = frac(λ0|n) : plus n est grand, plus λ est petite.'),
      F('elle est la même dans les deux, puisque la fréquence est la même', 'Même fréquence, mais des célérités différentes : λ = frac(v|f) n’est pas la même.'),
      F('on ne peut pas comparer sans connaître la fréquence exacte', 'La comparaison ne demande que les indices : λ = frac(λ0|n), avec λ0 la même pour les deux.'),
    ] },
];

export const OEM_VAL = [
  P({ id: 'oem-val-ev', schema: { type: 'oemSchema', type2: 'photon' }, domaine: DOM, niveau: 2, titre: 'Photon vert : énergie en joules ou en eV', plausible: false,
    enonce: 'Un élève calcule l’énergie d’un photon de lumière verte, de longueur d’onde 550 nm dans le vide, avec h = 6,63×10⁻³⁴ J·s et c = 3,00×10⁸ m/s. Il trouve 3,6×10⁻¹⁹ et écrit : « E = 3,6×10⁻¹⁹ eV ».',
    reperes: [['Longueur d’onde', '550 nm'], ['Résultat annoncé', '3,6×10⁻¹⁹ eV']],
    ver: 'Avec h en J·s, le calcul donne une énergie en joules : 3,6×10⁻¹⁹ J, soit environ 2,3 eV. Écrite en eV, la valeur annoncée serait un milliard de milliards de fois trop petite : un photon visible a une énergie de l’ordre de l’électronvolt.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a donné en eV un résultat obtenu en joules', 'Le calcul avec h en J·s donne des joules ; il faut diviser par 1,60×10⁻¹⁹ pour obtenir des eV.'),
      F('il a utilisé la fréquence au lieu de la longueur d’onde', 'La formule E = frac(hc|λ) est correcte ; le problème est l’unité du résultat.'),
      F('il aurait dû multiplier par la longueur d’onde', 'E = frac(hc|λ) se calcule en divisant par la longueur d’onde.'),
    ] }),
  P({ id: 'oem-val-lambda', schema: { type: 'oemSchema', type2: 'milieu' }, domaine: DOM, niveau: 2, titre: 'Longueur d’onde dans le verre', plausible: false,
    enonce: 'Une lumière de longueur d’onde 500 nm dans le vide entre dans un verre d’indice n = 1,5. Un élève écrit : « λ = 500 × 1,5 = 750 nm ».',
    reperes: [['Longueur d’onde dans le vide', '500 nm'], ['Indice du verre', '1,5'], ['Résultat annoncé', '750 nm']],
    ver: 'Dans un milieu d’indice n > 1, la longueur d’onde est plus petite que dans le vide : λ = frac(λ0|n) = frac(500 nm|1,5) ≈ 333 nm. Le résultat de l’élève est plus grand que λ0 : c’est impossible.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié que la fréquence change dans le verre', 'La fréquence ne change pas : c’est la longueur d’onde qui varie.'),
      F('il a utilisé l’indice de l’eau au lieu de celui du verre', 'L’indice donné, 1,5, est bien celui du verre : l’erreur est dans l’opération.'),
      V('il a multiplié par n au lieu de diviser', 'λ = frac(λ0|n) : la longueur d’onde diminue dans un milieu d’indice n > 1.'),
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
    id: 'oem-sapp-photon', schema: () => ({ type: 'oemSchema', type2: 'photon' }), domaine: DOM, titre: 'Fréquence et énergie d’un photon', noms: ['Fréquence d’un rayonnement', 'Énergie d’un photon en électronvolts'],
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
    id: 'oem-sapp-indice', schema: () => ({ type: 'oemSchema', type2: 'milieu' }), domaine: DOM, titre: 'Lumière dans un milieu transparent', noms: ['Longueur d’onde dans le milieu', 'Indice du milieu'],
    gen: () => { const [nom, n] = tire(MILS), l0 = tire([450, 500, 580, 650, 700]); return { nom, n, l0, f: Math.round(3.00e5 / l0) }; },
    build: epure((p, q) => {
      const vAff = Math.round(300 / p.n) / 100;
      const tokens = {
        n: tok(`n = ${nf(p.n, 2)}`, 'Indice du milieu', p.n, ''), l0: tok(`${p.l0} nm`, 'Longueur d’onde dans le vide', p.l0, 'nm'),
        v: tok(`${nf(vAff, 2)}×10⁸ m/s`, 'Célérité de la lumière dans le milieu', vAff * 1e8, 'm/s'), f: tok(`${p.f} THz`, 'Fréquence de la lumière', p.f, 'THz'),
      };
      return q === 0
        ? { tokens, derivees: ['λ = frac(λ0|n)'], texte: ['Une lumière de longueur d’onde ', T('l0'), ' dans le vide, de fréquence ', T('f'), ', traverse ', p.nom, ', milieu transparent d’indice ', T('n'), '. Quelle est sa longueur d’onde dans ce milieu ?'], utiles: ['n', 'l0'],
          raisons: { f: 'La fréquence ne change pas dans le milieu et ne sert pas ici : on connaît λ0 et n.' }, cherche: { bonne: 'La longueur d’onde dans le milieu', faux: ['La célérité de la lumière dans le milieu', 'La fréquence de la lumière dans le milieu', 'L’indice du milieu'] }, manque: null, solution: { txt: 'frac(λ0|n)', val: p.l0 / p.n, u: 'nm' } }
        : { tokens, derivees: ['n = frac(c|v)'], texte: ['Dans ', p.nom, ', la lumière se propage à la célérité ', T('v'), '. Sa longueur d’onde dans le vide est ', T('l0'), '. Donnée : c = 3,00×10⁸ m/s. Quel est l’indice de ce milieu ?'], utiles: ['v'],
          raisons: { l0: 'La longueur d’onde dans le vide ne sert pas pour trouver l’indice à partir de la célérité.' }, cherche: { bonne: 'L’indice du milieu', faux: ['La longueur d’onde dans le milieu', 'La fréquence de la lumière', 'La célérité de la lumière dans le vide'] }, manque: null, solution: { txt: 'frac(c|v)', val: 3.00 / vAff, u: '' } };
    }),
  },
];
