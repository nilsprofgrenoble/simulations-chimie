// ====================================================
//  ATELIER « LIRE UN GRAPHIQUE » — BANQUE DE GRAPHIQUES ET DE QUESTIONS
// ====================================================
// Un graphique = un scénario (grandeurs, unités, fonction) + des paramètres tirés au hasard + une échelle (grandes et petites graduations) tirée parmi plusieurs.
// À partir de lui, questions(g) fabrique les questions : axes et unités, valeur d'une graduation, lecture directe et inverse, ordonnée à l'origine,
// conversion d'unité, allure, proportionnalité, coefficient directeur, extrapolation. Aucune dépendance à React : testable seul.

const tire = t => t[Math.floor(Math.random() * t.length)];
export const mulberry32 = a => () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const nb = (x, d = null) => (d == null
  ? Number(x).toLocaleString('fr-FR', { maximumSignificantDigits: 4 })
  : Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }));
export const decimales = s => { const t = String(+Number(s).toFixed(6)); const i = t.indexOf('.'); return i < 0 ? 0 : t.length - i - 1; };
export const fmtAxe = (v, pas) => nb(v, decimales(pas));

function resoudre(f, y, a, b) {                              // f monotone sur [a, b]
  const fa = f(a) - y; let lo = a, hi = b;
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if ((f(m) - y) * fa > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const derivee = (f, x, h) => (f(x + h) - f(x - h)) / (2 * h);

// ── Scénarios ──
// ech : couples [grande graduation, nombre de petits carreaux par grande graduation] possibles pour l'axe.
export const SCENARIOS = [
  { id: 'manometre', domaine: 'Transport des fluides', type: 'droite', prop: true, tend: 'A',
    gen: () => { const rho = tire([800, 1000, 1260]); return { rho, k: rho * 9.81e-4, liq: { 800: 'éthanol', 1000: 'eau', 1260: 'glycérol' }[rho] }; },
    titre: p => `Étalonnage d’un manomètre (liquide : ${p.liq})`,
    axes: () => ({
      x: { nom: 'Hauteur de liquide', sym: 'h', u: 'cm', min: 0, max: 30, ech: [[5, 5], [10, 5], [10, 2]] },
      y: { nom: 'Pression relative', sym: 'P', u: 'hPa', min: 0, max: 40, ech: [[10, 5], [10, 2], [5, 5]] } }),
    f: p => x => p.k * x, penteU: 'hPa·cm⁻¹', penteConv: { fact: 1e4, unit: 'Pa·m⁻¹' }, conv: { axis: 'y', fact: 100, unit: 'Pa' }, xe: 40 },
  { id: 'beer', domaine: 'Chimie', type: 'droite', prop: true, tend: 'A',
    gen: () => { const [eps, l] = tire([[2400, 1], [3000, 1], [1800, 2], [2400, 2]]); return { eps, l, k: eps * l * 1e-6 }; },
    titre: () => 'Droite d’étalonnage de solutions de permanganate',
    axes: p => {
      const ymax = p.k * 300 <= 0.95 ? 1 : 1.5;
      return {
        x: { nom: 'Concentration en ions permanganate', sym: 'c', u: 'µmol·L⁻¹', min: 0, max: 300, ech: [[50, 5], [100, 5], [50, 2]] },
        y: { nom: 'Absorbance', sym: 'A', u: '', min: 0, max: ymax, ech: ymax === 1 ? [[0.2, 4], [0.5, 5], [0.2, 2]] : [[0.5, 5], [0.5, 2], [0.25, 5]] } };
    },
    f: p => x => p.k * x, penteU: 'L·µmol⁻¹', penteConv: { fact: 1e6, unit: 'L·mol⁻¹' }, conv: { axis: 'x', fact: 1e-6, unit: 'mol·L⁻¹' }, xe: 400 },
  { id: 'ressort', domaine: 'Mécanique', type: 'droite', prop: false, tend: 'E',
    gen: () => ({ l0: tire([11, 12, 13]), s: tire([0.04, 0.06, 0.08]) }),
    titre: () => 'Longueur d’un ressort en fonction de la masse accrochée',
    axes: () => ({
      x: { nom: 'Masse accrochée', sym: 'm', u: 'g', min: 0, max: 200, ech: [[50, 5], [50, 2], [20, 4]] },
      y: { nom: 'Longueur du ressort', sym: 'l', u: 'cm', min: 10, max: 30, ech: [[5, 5], [5, 2], [2, 4]] } }),
    f: p => x => p.l0 + p.s * x, penteU: 'cm·g⁻¹', penteConv: { fact: 10, unit: 'm·kg⁻¹' }, conv: { axis: 'x', fact: 0.001, unit: 'kg' }, xe: 260,
    origine: p => ({ texte: 'Quelle est la longueur du ressort à vide (m = 0) ?', val: p.l0 }) },
  { id: 'bouilloire', domaine: 'Transferts thermiques', type: 'courbe', tend: 'C',
    gen: () => ({ Te: tire([18, 20, 22, 24]), T0: tire([90, 95]), tau: tire([25, 35, 45]) }),
    titre: () => 'Refroidissement de l’eau d’une bouilloire',
    axes: () => ({
      x: { nom: 'Durée de refroidissement', sym: 't', u: 'min', min: 0, max: 60, ech: [[10, 5], [10, 2], [5, 5]] },
      y: { nom: 'Température de l’eau', sym: 'θ', u: '°C', min: 10, max: 100, ech: [[10, 5], [10, 2]] } }),
    f: p => x => p.Te + (p.T0 - p.Te) * Math.exp(-x / p.tau), conv: { axis: 'x', fact: 60, unit: 's' },
    origine: p => ({ texte: 'Quelle est la température de l’eau à l’instant initial (t = 0) ?', val: p.T0 }) },
  { id: 'titrage', domaine: 'Chimie', type: 'courbe', tend: 'D',
    gen: () => ({ Ve: tire([10, 12, 15, 18, 20]), w: tire([0.5, 0.8]) }),
    titre: () => 'Titrage d’un acide fort par la soude : suivi pH-métrique',
    axes: () => ({
      x: { nom: 'Volume de soude versé', sym: 'V', u: 'mL', min: 0, max: 30, ech: [[5, 5], [10, 5], [5, 5]] },
      y: { nom: 'Acidité de la solution', sym: 'pH', u: '', min: 0, max: 14, ech: [[2, 4], [2, 2], [1, 2]] } }),
    f: p => x => 7 + 5.8 * Math.tanh((x - p.Ve) / p.w), conv: { axis: 'x', fact: 1e-3, unit: 'L' },
    inverse: p => ({ y: 7, texte: 'Quel volume de soude a-t-on versé à l’équivalence ? (pour cet acide fort, pH = 7 à l’équivalence : milieu du saut de pH)', val: p.Ve }) },
  { id: 'capteur', domaine: 'Transmission de signaux numériques', type: 'courbe', tend: 'B',
    gen: () => ({ Ui: tire([0.5, 1]), Uf: tire([3, 4, 4.5]), tau: tire([1, 1.5, 2]), t0: 1 }),
    titre: () => 'Réponse d’un capteur à un échelon',
    axes: () => ({
      x: { nom: 'Temps', sym: 't', u: 's', min: 0, max: 10, ech: [[1, 5], [2, 4], [1, 2]] },
      y: { nom: 'Tension de sortie du capteur', sym: 'U', u: 'V', min: 0, max: 5, ech: [[1, 5], [1, 4], [0.5, 5]] } }),
    f: p => x => (x < p.t0 ? p.Ui : p.Uf - (p.Uf - p.Ui) * Math.exp(-(x - p.t0) / p.tau)), conv: { axis: 'y', fact: 1000, unit: 'mV' },
    origine: p => ({ texte: 'Quelle est la tension avant l’échelon (à t = 0) ?', val: p.Ui }),
    inverse: p => ({ y: p.Ui + 0.95 * (p.Uf - p.Ui), texte: 'À quel instant la tension a-t-elle atteint 95 % de sa variation totale (de la valeur initiale à la valeur finale) ?', val: p.t0 + p.tau * Math.log(20) }) },
  { id: 'pompe', domaine: 'Transport des fluides', type: 'courbe', tend: 'F',
    gen: () => ({ P0: tire([2.5, 3, 3.5]), Qm: tire([45, 50, 55]) }),
    titre: () => 'Caractéristique d’une pompe centrifuge',
    axes: () => ({
      x: { nom: 'Débit volumique', sym: 'Q', u: 'm³·h⁻¹', min: 0, max: 40, ech: [[10, 5], [10, 2], [5, 5]] },
      y: { nom: 'Pression apportée par la pompe', sym: 'Δp', u: 'bar', min: 0, max: 4, ech: [[1, 5], [1, 2], [0.5, 5]] } }),
    f: p => x => p.P0 * (1 - (x / p.Qm) ** 2), conv: { axis: 'x', fact: 1000 / 3600, unit: 'L·s⁻¹' },
    origine: p => ({ texte: 'Quelle pression la pompe apporte-t-elle à l’eau à débit nul (Q = 0) ?', val: p.P0 }) },
  { id: 'cinetique', domaine: 'Chimie', type: 'courbe', tend: 'C',
    gen: () => ({ c0: tire([12, 16, 18]), th: tire([100, 150, 200]) }),
    titre: () => 'Disparition d’un réactif au cours du temps',
    axes: () => ({
      x: { nom: 'Temps', sym: 't', u: 's', min: 0, max: 600, ech: [[100, 5], [100, 4], [50, 5]] },
      y: { nom: 'Concentration du réactif', sym: 'c', u: 'mmol·L⁻¹', min: 0, max: 20, ech: [[5, 5], [5, 2], [2, 4]] } }),
    f: p => x => p.c0 * Math.exp(-Math.LN2 * x / p.th), conv: { axis: 'x', fact: 1 / 60, unit: 'min' },
    origine: p => ({ texte: 'Quelle est la concentration du réactif à t = 0 ?', val: p.c0 }),
    inverse: p => ({ y: p.c0 / 2, texte: 'Lisez le temps de demi-réaction t½ : durée au bout de laquelle la concentration est divisée par 2.', val: p.th }) },
  { id: 'solubilite', domaine: 'Évaporation et cristallisation', type: 'courbe', tend: 'G',
    gen: () => ({ s0: tire([10, 13, 15]), k: tire([0.032, 0.035, 0.038]) }),
    titre: () => 'Solubilité d’un sel dans l’eau en fonction de la température',
    axes: () => ({
      x: { nom: 'Température de l’eau', sym: 'θ', u: '°C', min: 0, max: 70, ech: [[10, 5], [10, 2], [5, 5]] },
      y: { nom: 'Masse de sel dissoute au maximum pour 100 g d’eau', sym: 's', u: 'g', min: 0, max: 250, ech: [[50, 5], [50, 2], [25, 5]] } }),
    f: p => x => p.s0 * Math.exp(p.k * x), conv: { axis: 'y', fact: 10, unit: 'g·kg⁻¹' },
    origine: p => ({ texte: 'Quelle masse de sel peut-on dissoudre au maximum dans 100 g d’eau à 0 °C ?', val: p.s0 }),
    inverse: p => ({ y: 60, texte: 'À partir de quelle température peut-on dissoudre 60 g de sel dans 100 g d’eau ?', val: Math.log(60 / p.s0) / p.k }) },
  { id: 'tete-colonne', domaine: 'Distillation', type: 'courbe', tend: 'B',
    gen: () => ({ T0: tire([20, 22, 25]), Teb: tire([77, 78, 79]), tau: tire([4, 6, 8]) }),
    titre: () => 'Température en tête de colonne pendant une distillation',
    axes: () => ({
      x: { nom: 'Durée de chauffage', sym: 't', u: 'min', min: 0, max: 40, ech: [[10, 5], [10, 2], [5, 5]] },
      y: { nom: 'Température en tête de colonne', sym: 'θ', u: '°C', min: 0, max: 100, ech: [[20, 4], [10, 5], [10, 2]] } }),
    f: p => x => p.Teb - (p.Teb - p.T0) * Math.exp(-x / p.tau), conv: { axis: 'x', fact: 60, unit: 's' },
    origine: p => ({ texte: 'Quelle est la température en tête de colonne au début du chauffage (t = 0) ?', val: p.T0 }),
    inverse: p => ({ y: p.T0 + 0.95 * (p.Teb - p.T0), texte: 'À quel instant la température a-t-elle atteint 95 % de sa variation totale (de la valeur initiale à la valeur finale) ?', val: p.tau * Math.log(20) }) },
  { id: 'photoresistance', domaine: 'Transmission de signaux numériques', type: 'courbe', tend: 'C', decrire: true,
    gen: () => { const [a, b] = tire([[45, 0.55], [50, 0.546], [60, 0.56], [55, 0.52]]); return { a, b }; },
    titre: () => 'Caractéristique d’une photorésistance',
    axes: () => ({
      x: { nom: 'Éclairement', sym: 'E', u: 'lx', min: 500, max: 3500, ech: [[500, 5], [500, 2], [1000, 5]] },
      y: { nom: 'Résistance de la photorésistance', sym: 'R', u: 'kΩ', min: 0, max: 2.5, ech: [[0.5, 5], [0.5, 2], [0.5, 4]] } }),
    f: p => x => p.a * Math.pow(x, -p.b) },
  { id: 'ctn', domaine: 'Transmission de signaux numériques', type: 'courbe', tend: 'C', decrire: true,
    gen: () => { const [R0, B] = tire([[8, 3300], [10, 3500], [10, 3800], [12, 3400]]); return { R0, B }; },
    titre: () => 'Caractéristique d’une thermistance CTN',
    axes: () => ({
      x: { nom: 'Température', sym: 'θ', u: '°C', min: 0, max: 80, ech: [[10, 5], [20, 4], [10, 2]] },
      y: { nom: 'Résistance de la CTN', sym: 'R', u: 'kΩ', min: 0, max: 40, ech: [[10, 5], [5, 5], [10, 2]] } }),
    f: p => x => p.R0 * Math.exp(p.B * (1 / (x + 273.15) - 1 / 298.15)), conv: { axis: 'y', fact: 1000, unit: 'Ω' },
    origine: p => ({ texte: 'Quelle est la résistance de la CTN à 0 °C ?', val: p.R0 * Math.exp(p.B * (1 / 273.15 - 1 / 298.15)) }) },
  { id: 'cycliste', domaine: 'Mouvement et vitesse', type: 'droite', prop: true, tend: 'A',
    gen: () => { const v = tire([12, 15, 18, 24]); return { v, k: v / 60 }; },
    titre: () => 'Position d’un cycliste au cours de son trajet',
    axes: () => ({
      x: { nom: 'Durée écoulée', sym: 't', u: 'min', min: 0, max: 60, ech: [[10, 5], [10, 2], [5, 5]] },
      y: { nom: 'Distance parcourue', sym: 'd', u: 'km', min: 0, max: 30, ech: [[5, 5], [10, 5], [5, 2]] } }),
    f: p => x => p.k * x, penteU: 'km·min⁻¹', penteConv: { fact: 60, unit: 'km·h⁻¹' }, conv: { axis: 'y', fact: 1000, unit: 'm' }, xe: 80 },
  { id: 'poids-planete', domaine: 'Interactions et champs', type: 'droite', prop: true, tend: 'A',
    gen: () => { const [g, nom] = tire([[1.6, 'la Lune'], [3.7, 'Mars'], [9.8, 'la Terre'], [24.8, 'Jupiter']]); return { g, nom }; },
    titre: p => `Poids d’objets sur un astre (${p.nom})`,
    axes: p => ({
      x: { nom: 'Masse de l’objet', sym: 'm', u: 'kg', min: 0, max: 5, ech: [[1, 5], [1, 2], [0.5, 5]] },
      y: { nom: 'Poids de l’objet', sym: 'P', u: 'N', min: 0, max: p.g > 20 ? 150 : p.g > 9 ? 50 : p.g > 3 ? 20 : 10, ech: p.g > 20 ? [[50, 5], [50, 2], [25, 5]] : p.g > 9 ? [[10, 5], [10, 2], [5, 5]] : p.g > 3 ? [[5, 5], [5, 2], [2, 4]] : [[2, 4], [2, 2], [1, 5]] } }),
    f: p => x => p.g * x, penteU: 'N·kg⁻¹', penteConv: { fact: 1, unit: 'm·s⁻²' }, conv: { axis: 'x', fact: 1000, unit: 'g' }, xe: 7 },
  { id: 'force-champ', domaine: 'Interactions et champs', type: 'droite', prop: true, tend: 'A',
    gen: () => { const E = tire([1000, 2000, 3000, 4000]); return { E, k: E / 1000 }; },
    titre: p => 'Force subie par des charges dans un champ électrique uniforme',
    axes: p => ({
      x: { nom: 'Charge de la boule', sym: 'q', u: 'nC', min: 0, max: 100, ech: [[20, 5], [50, 5], [10, 2]] },
      y: { nom: 'Force électrique', sym: 'F', u: 'µN', min: 0, max: p.k > 2 ? 500 : 200, ech: p.k > 2 ? [[100, 5], [100, 2], [50, 5]] : [[50, 5], [50, 2], [20, 5]] } }),
    f: p => x => p.k * x, penteU: 'µN·nC⁻¹', penteConv: { fact: 1000, unit: 'N·C⁻¹' }, conv: { axis: 'y', fact: 1e-6, unit: 'N' }, xe: 130 },
];

export const COMPETENCES = ['Identifier grandeurs, axes et unités', 'Lire sur le graphique (échelle, valeurs)', 'Interpréter l’allure de la courbe', 'Exploiter (pente, extrapolation)'];

const ALLURES = {
  A: 'y augmente proportionnellement à x (droite passant par l’origine)',
  B: 'y augmente de moins en moins vite, jusqu’à se stabiliser sur une valeur finale',
  C: 'y diminue de moins en moins vite, jusqu’à se stabiliser',
  D: 'y varie peu, puis très brusquement (saut), puis de nouveau peu',
  E: 'y augmente linéairement, mais ne vaut pas 0 quand x vaut 0',
  F: 'y diminue de plus en plus vite',
  G: 'y augmente de plus en plus vite',
};
const melange = (a, rnd) => { const t = a.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

// Construit un graphique ; forceP et forceEch (indices dans ech) servent au parcours guidé
export function nouveauGraphique(id, forceP = null, forceEch = null) {
  const sc = SCENARIOS.find(s => s.id === id), p = forceP || sc.gen();
  const ax = sc.axes(p), choisir = (a, i) => { const [major, div] = a.ech[i ?? Math.floor(Math.random() * a.ech.length)]; return { ...a, major, div, minor: major / div }; };
  const x = choisir(ax.x, forceEch && forceEch[0]), y = choisir(ax.y, forceEch && forceEch[1]);
  const f = sc.f(p), graine = 1 + Math.floor(Math.random() * 99999), rnd = mulberry32(graine);
  let pts = [];
  if (sc.type === 'droite') {                                    // mesures : légèrement dispersées autour de la droite
    const n = 7; for (let i = 0; i < n; i++) { const xi = x.min + (x.max - x.min) * (0.06 + 0.88 * i / (n - 1) ); pts.push({ x: xi, y: f(xi) + (rnd() * 2 - 1) * 0.25 * y.minor }); }
  }
  return { id, sc, p, x, y, f, pts, graine, titre: sc.titre(p) };
}

const arrondiAu = (v, pas) => Math.round(v / pas) * pas;
const pasX = g => (g.x.max - g.x.min);
export const tolLecture = (g, x0) => 0.5 * g.y.minor + 0.1 * Math.abs(derivee(g.f, x0, pasX(g) * 1e-4)) * g.x.minor;
const aff = (v, ndec) => nb(v, ndec);

export function questions(g) {
  const { sc, p, x, y, f } = g, rnd = mulberry32(g.graine + 17), Q = [];
  const lib = a => `${a.nom} ${a.sym}${a.u ? `, en ${a.u}` : ' (sans unité)'}`;
  const dx = decimales(x.minor), dy = decimales(y.minor);
  // 1. grandeurs et unités des axes
  { const ax = rnd() < 0.5 ? x : y, autre = ax === x ? y : x;
    const bonne = lib(ax);
    const faux = [lib(autre), `${ax.nom} ${ax.sym}, en ${autre.u || 'mol·L⁻¹'}`, `${autre.nom} ${autre.sym}, en ${ax.u || 'mol·L⁻¹'}`]
      .filter((v, i, t) => t.indexOf(v) === i && v !== bonne).slice(0, 3);
    const opts = melange([bonne, ...faux], rnd);
    Q.push({ id: 'axe', comp: 0, type: 'qcm', q: `Que représente l’axe ${ax === x ? 'horizontal' : 'vertical'} ?`, options: opts, bonne: opts.indexOf(bonne),
      expl: `Le nom de la grandeur et son unité sont écrits le long de l’axe : ${lib(ax)}.` }); }
  // 2. échelle
  { const ax = rnd() < 0.5 ? x : y;
    Q.push({ id: 'ech', comp: 1, type: 'num', q: `Sur l’axe ${ax === x ? 'horizontal' : 'vertical'}, que vaut un petit carreau (la plus petite graduation) ?`, unite: ax.u, vrai: ax.minor, tol: ax.minor * 0.02,
      pieges: [[ax.major, `C’est l’écart entre deux grandes graduations (${nb(ax.major)}). Combien de petits carreaux y a-t-il entre elles ? (${ax.div})`]],
      aide: 'Repérez deux grandes graduations voisines, puis comptez les petits carreaux qui les séparent.', marques: [],
      expl: `Entre deux grandes graduations (${nb(ax.major)}), il y a ${ax.div} petits carreaux : chacun vaut donc ${nb(ax.minor)}.` }); }
  // Réponse à un échelon : une marche à la fois jusqu’au temps de réponse, sans lectures redondantes
  if (sc.id === 'capteur') return [...Q, ...questionsEchelon(g)];
  // 3. lecture directe
  let xLu;                                                        // abscisse déjà demandée : la lecture avec conversion en prend une autre
  const bornes = (a, lo, hi) => { const n = Math.round((a.max - a.min) / a.minor); return a.min + a.minor * Math.max(1, Math.round(n * (lo + (hi - lo) * rnd()))); };
  { let x0 = bornes(x, 0.2, 0.8);
    for (let essai = 0; essai < 40 && ((sc.id === 'capteur' && x0 < p.t0 + 1) || tolLecture(g, x0) > 0.12 * (y.max - y.min)); essai++) x0 = bornes(x, 0.15, 0.85);   // pas de lecture là où la courbe est presque verticale
    const y0 = f(x0); xLu = x0;
    Q.push({ id: 'lect', comp: 1, type: 'num', q: `Quelle est la valeur de ${y.sym} pour ${x.sym} = ${nb(x0)}${x.u ? ' ' + x.u : ''} ?`, unite: y.u, vrai: y0, tol: tolLecture(g, x0), dec: dy + 1,
      pieges: [], aide: `Placez-vous sur ${x.sym} = ${nb(x0)}, montez jusqu’à la courbe, puis lisez l’axe vertical.`, marques: [{ x: x0, y: y0 }],
      expl: `On part de ${x.sym} = ${nb(x0)} sur l’axe horizontal, on monte jusqu’à la courbe, puis on lit ${y.sym} ≈ ${aff(y0, dy + 1)}${y.u ? ' ' + y.u : ''}.` }); }
  // 4. lecture inverse
  { let y1, x1, texte;
    if (sc.inverse) { const c = sc.inverse(p); y1 = c.y; x1 = c.val; texte = c.texte; }
    else { let yy, essai = 0;
      do { const xa = bornes(x, 0.25, 0.7); yy = arrondiAu(f(xa), y.minor); if (yy <= y.min || yy >= y.max || yy >= Math.max(f(x.min), f(x.max)) - 0.3 * y.minor || yy <= Math.min(f(x.min), f(x.max)) + 0.3 * y.minor) yy = f(xa); x1 = resoudre(f, yy, x.min, x.max); essai++; }
      while (essai < 40 && (Math.abs(derivee(f, x1, pasX(g) * 1e-3)) < 1e-9 || 0.25 * y.minor / Math.abs(derivee(f, x1, pasX(g) * 1e-3)) > 1.5 * x.minor));   // pas de lecture là où la courbe est presque horizontale
      y1 = yy;
      texte = `Pour quelle valeur de ${x.sym} a-t-on ${y.sym} = ${nb(y1, dy)}${y.u ? ' ' + y.u : ''} ?`; }
    const sl = Math.max(Math.abs(derivee(f, x1, pasX(g) * 1e-3)), 1e-9);
    Q.push({ id: 'inv', comp: 1, type: 'num', q: texte, unite: x.u, vrai: x1, tol: 0.55 * x.minor + 0.25 * y.minor / sl, dec: dx + 1,
      pieges: [], aide: `Cette fois on part de l’axe vertical (${y.sym} = ${nb(y1, dy + 1)}), on va jusqu’à la courbe, puis on descend lire l’axe horizontal.`, marques: [{ x: x1, y: y1 }],
      expl: `On part de ${y.sym} = ${nb(y1, dy + 1)} sur l’axe vertical, on rejoint la courbe, puis on descend sur l’axe horizontal : ${x.sym} ≈ ${aff(x1, dx + 1)}${x.u ? ' ' + x.u : ''}.` }); }
  // 5. valeur à l’origine
  if (sc.origine) { const o = sc.origine(p);
    Q.push({ id: 'orig', comp: 1, type: 'num', q: o.texte, unite: y.u, vrai: o.val, tol: 0.55 * y.minor, dec: dy + 1,
      pieges: sc.id === 'ressort' ? [[y.min, `Attention : l’axe vertical ne commence pas à 0 mais à ${nb(y.min)} ${y.u}. Relisez la graduation de la ligne du bas.`]] : [],
      aide: `Regardez où la courbe coupe l’axe vertical (${x.sym} = 0). Attention à la graduation de départ de cet axe${y.min !== 0 ? ` : elle vaut ${nb(y.min)} et non 0` : ''}.`, marques: [{ x: 0, y: o.val }],
      expl: `En ${x.sym} = 0 la courbe est à ${y.sym} = ${nb(o.val)} ${y.u}${y.min !== 0 ? ` (l’axe vertical commence à ${nb(y.min)} et non à 0)` : ''}.` }); }
  // 6. lecture avec une grandeur exprimée dans une autre unité que celle de l’axe (seul « calcul » autorisé : une conversion)
  if (sc.conv) { const c = sc.conv, a = c.axis === 'x' ? x : y;
    const conv = v => (c.axis === 'x' ? Number((v * c.fact).toPrecision(2)) / c.fact : v);   // abscisse réellement demandée
    const mauvaise = v => (sc.id === 'capteur' && v < p.t0 + 1) || tolLecture(g, v) > 0.12 * (y.max - y.min) || Math.abs(conv(v) - xLu) < 2 * x.minor;
    let x0 = bornes(x, 0.2, 0.8);
    for (let essai = 0; essai < 200 && mauvaise(x0); essai++) x0 = bornes(x, 0.15, 0.85);
    let y0;
    if (c.axis === 'x') {
      const xv = Number((x0 * c.fact).toPrecision(2)); x0 = xv / c.fact; y0 = f(x0);   // valeur « ronde » dans l’unité demandée
      Q.push({ id: 'lectAlt', comp: 1, type: 'num', q: `Quelle est la valeur de ${y.sym} pour ${x.sym} = ${nb(xv)} ${c.unit} ?`, unite: y.u, vrai: y0, tol: tolLecture(g, x0), dec: dy + 1,
        pieges: [], aide: `L’axe horizontal est gradué en ${x.u}. Convertissez d’abord ${nb(xv)} ${c.unit} en ${x.u} (1 ${x.u} = ${nb(c.fact)} ${c.unit}), puis lisez la courbe.`, marques: [{ x: x0, y: y0 }],
        expl: `${nb(xv)} ${c.unit} correspond à ${nb(Number(x0.toPrecision(4)))} ${x.u} (car 1 ${x.u} = ${nb(c.fact)} ${c.unit}). On lit ensuite ${y.sym} ≈ ${aff(y0, dy + 1)}${y.u ? ' ' + y.u : ''}.` });
    } else {
      y0 = f(x0);
      Q.push({ id: 'lectAlt', comp: 1, type: 'num', q: `Quelle est la valeur de ${y.sym} pour ${x.sym} = ${nb(x0)}${x.u ? ' ' + x.u : ''} ? Donnez le résultat en ${c.unit}.`, unite: c.unit, vrai: y0 * c.fact, tol: tolLecture(g, x0) * c.fact, dec: dy + 1,
        pieges: [[y0, `Vous avez lu ${y.sym} en ${y.u}, unité de l’axe. Convertissez-le en ${c.unit} (1 ${y.u} = ${nb(c.fact)} ${c.unit}).`]], aide: `Lisez d’abord ${y.sym} en ${y.u} sur l’axe vertical, puis convertissez en ${c.unit} : 1 ${y.u} = ${nb(c.fact)} ${c.unit}.`, marques: [{ x: x0, y: y0 }],
        expl: `On lit ${y.sym} ≈ ${aff(y0, dy + 1)} ${y.u}, soit ${aff(y0, dy + 1)} × ${nb(c.fact)} ≈ ${nb(y0 * c.fact)} ${c.unit}.` });
    } }
  // 8. allure et proportionnalité
  { // les phrases d’allure nomment les grandeurs du graphique (U, t…), pas « y » et « x »
    const nommer = t => t.replace(/(?<![\p{L}])[xy](?![\p{L}’'])/gu, c => (c === 'y' ? y.sym : x.sym));
    const bonne = nommer(ALLURES[sc.tend]), autres = Object.entries(ALLURES).filter(([c]) => c !== sc.tend).map(([, v]) => nommer(v));
    const opts = melange([bonne, ...melange(autres, rnd).slice(0, 3)], rnd);
    Q.push({ id: 'allure', comp: 2, type: 'qcm', q: `Comment la grandeur ${y.sym} évolue-t-elle quand ${x.sym} augmente ?`, options: opts, bonne: opts.indexOf(bonne), expl: `Réponse : ${bonne}.` }); }
  if (sc.decrire) {
    const xs = x.sym, ys = y.sym;
    const bonne = `Plus ${xs} augmente, plus ${ys} diminue ; la diminution est de plus en plus lente (la courbe n’est pas une droite)`;
    const opts = melange([bonne, `Plus ${xs} augmente, plus ${ys} diminue, de façon régulière : la courbe est une droite`, `${ys} est proportionnelle à ${xs} : quand ${xs} double, ${ys} double`,
      `Plus ${xs} augmente, plus ${ys} augmente, de moins en moins vite`], rnd);
    Q.push({ id: 'decrire', comp: 2, type: 'qcm', q: `Quelle phrase décrit correctement l’évolution de ${ys} en fonction de ${xs} ?`, options: opts, bonne: opts.indexOf(bonne),
      expl: `La courbe descend : quand ${xs} augmente, ${ys} diminue. Elle est plus raide pour les faibles valeurs de ${xs} (la grandeur chute vite) puis s’aplatit (elle varie de moins en moins) : ce n’est donc ni une droite, ni une proportionnalité. À retenir pour rédiger : « plus ${xs} augmente, plus ${ys} diminue ».` }); }
  if (sc.type === 'droite') {
    const O = ['Oui : c’est une droite qui passe par le point (0 ; 0)', 'Non : la droite ne passe pas par le point (0 ; 0)', 'Oui : toute droite représente une proportionnalité', 'Impossible à dire sans calculer'];
    Q.push({ id: 'prop', comp: 2, type: 'qcm', q: `La grandeur ${y.sym} est-elle proportionnelle à ${x.sym} ?`, options: O, bonne: sc.prop ? 0 : 1,
      expl: sc.prop ? 'Oui : la droite passe par l’origine (0 ; 0). Une droite qui ne passe pas par l’origine n’est pas une proportionnalité.'
        : `Non : pour ${x.sym} = 0, ${y.sym} ne vaut pas 0 (et l’axe vertical ne commence pas à 0 : regardez la graduation du bas). Une droite qui ne passe pas par l’origine n’est pas une proportionnalité.` }); }
  return Q;
}

function questionsEchelon(g) {
  const { p, x, y, f } = g, dx = decimales(x.minor), dy = decimales(y.minor);
  const t1 = p.t0 + p.tau * Math.log(20), u95 = p.Ui + 0.95 * (p.Uf - p.Ui);
  const tolT = 0.55 * x.minor + 0.25 * y.minor / (0.05 * (p.Uf - p.Ui) / p.tau);
  const q = (id, texte, unite, vrai, tol, aide, expl, marques = [], pieges = [], dec = dy + 1) => ({ id, comp: 1, type: 'num', q: texte, unite, vrai, tol, dec, aide, expl, marques, pieges });
  return [
    q('orig', 'Quelle est la tension initiale, avant l’échelon (à t = 0) ?', y.u, p.Ui, 0.55 * y.minor,
      'Regardez où la courbe coupe l’axe vertical.', `Avant l’échelon, la courbe est horizontale à U = ${nb(p.Ui)} V.`, [{ x: 0, y: p.Ui }]),
    q('t0', 'À quel instant t0 la tension commence-t-elle à monter ?', x.u, p.t0, 0.55 * x.minor,
      'Cherchez le point où la courbe quitte son palier de départ.', `La courbe quitte son palier à t0 = ${nb(p.t0)} s : c’est l’instant de l’échelon.`, [{ x: p.t0, y: p.Ui }], [], dx + 1),
    q('fin', 'Vers quelle tension finale la courbe tend-elle ?', y.u, p.Uf, 0.55 * y.minor,
      'Regardez le palier à droite du graphique.', `La courbe se stabilise vers U = ${nb(p.Uf)} V.`, [{ x: x.max, y: f(x.max) }]),
    q('u95', 'Calculez la tension atteinte à 95 % de la variation totale.', y.u, u95, 0.015,
      'Variation totale = tension finale − tension initiale. Ajoutez 95 % de cette variation à la tension initiale.',
      `U95 = U initiale + 0,95 × (U finale − U initiale) = ${nb(p.Ui)} + 0,95 × (${nb(p.Uf)} − ${nb(p.Ui)}) = ${nb(u95)} V.`, [],
      [[0.95 * p.Uf, 'Vous avez pris 95 % de la valeur finale. Les 95 % portent sur la variation, à partir de la valeur initiale.'], [0.95 * (p.Uf - p.Ui), 'C’est 95 % de la variation : ajoutez la tension initiale.']], 3),
    q('inv', `À quel instant t1 la tension atteint-elle cette valeur (U = ${nb(u95)} V) ?`, x.u, t1, tolT,
      'Partez de l’axe vertical, rejoignez la courbe, puis descendez lire l’instant.', `On lit t1 ≈ ${nb(t1, dx + 1)} s.`, [{ x: t1, y: u95 }], [], dx + 1),
    q('tr', 'Quel est le temps de réponse à 95 % du capteur ?', x.u, t1 - p.t0, tolT,
      'Le temps de réponse se compte à partir de l’échelon, pas à partir de t = 0.', `Temps de réponse = t1 − t0 ≈ ${nb(t1, dx + 1)} − ${nb(p.t0)} = ${nb(t1 - p.t0, dx + 1)} s.`, [], [[t1, 'C’est l’instant t1. Retranchez l’instant t0 de l’échelon.']], dx + 1),
  ];
}

// Vérifie une réponse numérique : { ok, msg }
export function verifierNum(q, x) {
  if (!isFinite(x)) return { ok: false, msg: 'Entrez une valeur numérique (virgule ou point).' };
  if (Math.abs(x - q.vrai) <= q.tol) return { ok: true, msg: '' };
  const pg = (q.pieges || []).find(([v]) => Math.abs(x - v) <= Math.max(q.tol, Math.abs(v) * 0.03));
  if (pg) return { ok: false, msg: pg[1] };
  if (q.vrai && x !== 0) { const r = Math.log10(Math.abs(x / q.vrai)); if (Math.abs(r - Math.round(r)) < 0.03 && Math.round(r) !== 0) return { ok: false, msg: 'Problème de puissance de 10 : vérifiez les unités.' }; }
  if (Math.abs(x - q.vrai) <= 3 * q.tol) return { ok: false, msg: x > q.vrai ? 'Presque, mais un peu trop grand : relisez plus précisément les graduations.' : 'Presque, mais un peu trop petit : relisez plus précisément les graduations.' };
  return { ok: false, msg: '' };
}
