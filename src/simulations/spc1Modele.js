// Modèle de la simulation 412 « Spectroscopies UV-visible et IR, dosage par étalonnage » (première STL, SPCL).
// Spectres UV-visible : somme de bandes gaussiennes en longueur d'onde (coefficients d'absorption molaire approchés, cuve de 1 cm).
// Mesure : A = log(I₀/I) ; Beer-Lambert A = k × C, avec k = ε × ℓ (ε dépend de l'espèce, du solvant et de la longueur d'onde).
// Limite de l'appareil : lumière parasite s (fraction de I₀ qui atteint le détecteur sans traverser l'échantillon) → courbure aux grandes absorbances.
export const NB = ' ';
export const nbf = (v, d) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const LMIN = 250, LMAX = 800;
export const PARASITE = 0.003;

// Colorants alimentaires (ε en L·mol⁻¹·cm⁻¹, ordres de grandeur des tables, arrondis)
export const COLORANTS = [
  { id: 'e133', nom: 'bleu brillant (E133)', court: 'E133', M: 792.9, bandes: [[630, 1.30e5, 40], [410, 1.2e4, 30], [310, 1.0e4, 25]] },
  { id: 'e102', nom: 'tartrazine (E102)', court: 'E102', M: 534.4, bandes: [[427, 2.7e4, 42], [258, 1.6e4, 22]] },
  { id: 'e129', nom: 'rouge allura (E129)', court: 'E129', M: 496.4, bandes: [[504, 2.5e4, 42], [300, 0.9e4, 28]] },
];
export const colorant = id => COLORANTS.find(c => c.id === id) || COLORANTS[0];

// coefficient d'absorption molaire ε(λ)
export function epsilon(c, lam) { const C = typeof c === 'string' ? colorant(c) : c; return C.bandes.reduce((s, [l0, e, w]) => s + e * Math.exp(-0.5 * ((lam - l0) / w) ** 2), 0); }
export const lambdaMax = c => { const C = typeof c === 'string' ? colorant(c) : c; let best = 400, eb = -1; for (let l = 400; l <= 800; l += 1) { const e = epsilon(C, l); if (e > eb) { eb = e; best = l; } } return best; };
// Absorbance vraie (loi de Beer-Lambert) : C en mol/L, ell en cm
export const absorbanceVraie = (c, C, lam, ell = 1) => epsilon(c, lam) * ell * C;
// Absorbance lue par l'appareil (lumière parasite) : A = log(I₀/I) avec I = I₀ × (10^(−A vraie) + s) / (1 + s)
export function absorbanceLue(Avraie, s = PARASITE) { const T = (10 ** -Avraie + s) / (1 + s); return -Math.log10(T); }
export const transmis = A => 10 ** -A; // I/I₀

// Couleur perçue d'une solution éclairée en lumière blanche : moyenne de la transmission dans trois bandes (modèle R, V, B simplifié)
export function couleurPercue(c, C, ell = 1) {
  const moy = (a, b) => { let s = 0, n = 0; for (let l = a; l <= b; l += 5) { s += 10 ** -absorbanceVraie(c, C, l, ell); n++; } return s / n; };
  const r = moy(600, 700), g = moy(500, 590), b = moy(420, 500);
  const f = x => Math.round(255 * Math.pow(Math.max(0, Math.min(1, x)), 0.6));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
// Couleur d'une radiation visible (pour l'arc-en-ciel des axes)
export function couleurLambda(l) {
  const st = [[380, [120, 0, 160]], [440, [60, 0, 255]], [490, [0, 160, 255]], [520, [0, 220, 60]], [570, [220, 230, 0]], [600, [255, 150, 0]], [650, [255, 20, 0]], [780, [150, 0, 0]]];
  if (l <= 380 || l >= 780) return '#cbd5e1';
  for (let i = 1; i < st.length; i++) if (l <= st[i][0]) { const [a, ca] = st[i - 1], [b, cb] = st[i], k = (l - a) / (b - a); return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`; }
  return '#cbd5e1';
}
// Domaine d'une longueur d'onde (nm)
export const domaine = l => (l < 400 ? 'UV' : l <= 800 ? 'visible' : 'IR');
// Couleur absorbée et couleur perçue (cercle chromatique simplifié du site, bornes arrondies)
export const CERCLE = [
  [400, 435, 'violet', 'jaune-vert'], [435, 490, 'bleu', 'jaune-orangé'], [490, 560, 'vert', 'rouge-magenta'], [560, 590, 'jaune', 'bleu-violet'], [590, 640, 'orange-rouge', 'bleu'], [640, 750, 'rouge', 'bleu-vert'],
];
export const complementaire = l => { const z = CERCLE.find(([a, b]) => l >= a && l < b); return z ? { absorbee: z[2], percue: z[3] } : null; };

// ---------- infrarouge ----------
// Table de données (nombres d'onde en cm⁻¹) : valeurs usuelles des tables
export const TABLE_IR = [
  { l: 'O–H (alcool)', a: 3200, b: 3400, allure: 'forte, large' },
  { l: 'O–H (acide carboxylique)', a: 2500, b: 3200, allure: 'forte, très large' },
  { l: 'N–H', a: 3100, b: 3500, allure: 'moyenne' },
  { l: 'C–H', a: 2800, b: 3000, allure: 'forte' },
  { l: 'C=O', a: 1650, b: 1750, allure: 'forte, fine' },
  { l: 'C=C', a: 1620, b: 1680, allure: 'moyenne' },
  { l: 'C–O', a: 1050, b: 1300, allure: 'forte' },
];
// Molécules et bandes [σ0, profondeur (0-1), demi-largeur] ; empreinte digitale : petites bandes sous 1500 cm⁻¹
export const MOLECULES_IR = [
  { id: 'ethanol', nom: 'éthanol', f: 'CH₃–CH₂–OH', famille: 'alcool', bandes: [[3340, 0.75, 110], [2975, 0.6, 25], [2900, 0.4, 20], [1450, 0.3, 15], [1380, 0.25, 12], [1090, 0.55, 18], [1050, 0.8, 16], [880, 0.45, 12]] },
  { id: 'propanone', nom: 'propanone', f: 'CH₃–CO–CH₃', famille: 'cétone', bandes: [[3005, 0.3, 18], [2925, 0.25, 15], [1715, 0.9, 16], [1420, 0.45, 14], [1360, 0.6, 14], [1220, 0.65, 16], [530, 0.3, 14]] },
  { id: 'propanoique', nom: 'acide propanoïque', f: 'CH₃–CH₂–COOH', famille: 'acide carboxylique', bandes: [[2950, 0.8, 330], [2650, 0.35, 60], [1715, 0.9, 18], [1465, 0.3, 14], [1420, 0.4, 14], [1240, 0.6, 20], [935, 0.45, 18]] },
  { id: 'propanoate', nom: 'propanoate de méthyle', f: 'CH₃–CH₂–COO–CH₃', famille: 'ester', bandes: [[2985, 0.4, 20], [2955, 0.35, 18], [1742, 0.92, 14], [1440, 0.4, 14], [1360, 0.3, 12], [1200, 0.8, 24], [1080, 0.5, 16], [810, 0.25, 12]] },
  { id: 'propylamine', nom: 'propan-1-amine', f: 'CH₃–CH₂–CH₂–NH₂', famille: 'amine', bandes: [[3370, 0.35, 22], [3290, 0.32, 22], [2960, 0.65, 22], [2875, 0.5, 18], [1610, 0.35, 20], [1460, 0.35, 14], [1070, 0.3, 16], [800, 0.55, 30]] },
];
export const moleculeIR = id => MOLECULES_IR.find(m => m.id === id) || MOLECULES_IR[0];
// Transmittance (%) au nombre d'onde σ (cm⁻¹)
export function transmittanceIR(m, s) { const M = typeof m === 'string' ? moleculeIR(m) : m; let T = 1; for (const [s0, p, w] of M.bandes) T *= 1 - p * Math.exp(-0.5 * ((s - s0) / w) ** 2); return 100 * T * 0.96 + 2; }
export const nombreOnde = lamMicro => 1e4 / lamMicro; // λ en µm → σ en cm⁻¹

// ---------- gamme d'étalonnage du parcours (E133, cuve de 1 cm) ----------
// petites erreurs de préparation et de mesure, figées (reproductibles)
export const GAMME = [1.0, 2.0, 4.0, 6.0, 8.0]; // µmol/L
const ECARTS = [0.006, -0.004, 0.005, -0.007, 0.004];
export const mesureGamme = (c = 'e133', lam = 630, ell = 1) => GAMME.map((C, i) => [C, Math.max(0, absorbanceLue(absorbanceVraie(c, C * 1e-6, lam, ell)) + ECARTS[i] * absorbanceVraie(c, C * 1e-6, lam, ell))]);
// Droite passant par l'origine (moindres carrés) : pente a = Σxy / Σx²
export const penteOrigine = pts => pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0);

// Défi : colorant et concentration inconnus
export function tirageDefi(r = Math.random) {
  const c = COLORANTS[Math.floor(r() * COLORANTS.length)];
  const lm = lambdaMax(c), eps = epsilon(c, lm);
  // absorbance au maximum entre 0,25 et 1,1
  const A = 0.25 + r() * 0.75, C = A / eps; // mol/L
  const Cmu = Math.round(C * 1e6 * 10) / 10;
  const gamme = (eps > 5e4 ? [1, 2, 4, 6, 8] : [5, 10, 20, 30, 40]);
  return { c: c.id, Cmu, gamme };
}
