// Modèle pur de la simulation 330 « Rayonnement d’un corps : température, loi de Wien et loi de Stefan » (TSTL, SPCL, Ondes, séquence 6).
// Un corps chauffé à la température T (en kelvins) émet un rayonnement thermique de spectre continu.
//  - Loi de Wien : λmax · T = B_WIEN (B = 2,898×10⁻³ m·K) ; λmax = longueur d’onde du maximum d’émission.
//  - Loi de Stefan : puissance rayonnée P = ε · σ · S · T⁴ (ε émissivité entre 0 et 1, S surface, σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴).
//  - Forme de la courbe (tracé seulement, loi de Planck non exigible) : M_λ ∝ 1 / (λ⁵ · (exp(hc/(λ k T)) − 1)), M_λ = exitance spectrale.
// Hypothèses : corps opaque, émissivité indépendante de la longueur d’onde (corps « gris ») ; rayonnement émis seulement (pas de réflexion ni de milieu ambiant).
export const B_WIEN = 2.898e-3, SIGMA = 5.67e-8, H = 6.626e-34, C = 2.998e8, KB = 1.381e-23;
export const T_MIN = 300, T_MAX = 6000, LAM_VIS = [0.4, 0.8]; // longueurs d’onde du visible, en µm
export const enKelvin = theta => theta + 273;
export const lambdaMax = T => B_WIEN / T; // m
export const temperatureWien = lam => B_WIEN / lam; // lam en m → T en K
export const puissance = (S, eps, T) => eps * SIGMA * S * Math.pow(T, 4);
export const exitance = (eps, T) => eps * SIGMA * Math.pow(T, 4); // W/m²
// Forme de la courbe (lam en µm), normalisée à 1 au maximum
export function planck(lamUm, T) { const l = lamUm * 1e-6, x = H * C / (l * KB * T); return 1 / (Math.pow(l, 5) * (Math.exp(x) - 1)); }
export const planckNorm = (lamUm, T) => planck(lamUm, T) / planck(lambdaMax(T) * 1e6, T);
export function domaine(lamUm) { return lamUm < LAM_VIS[0] ? 'ultraviolet' : lamUm <= LAM_VIS[1] ? 'visible' : 'infrarouge'; }
// Grille logarithmique 0,05 µm → 100 µm, pour fractions et quantiles
const GRILLE = (() => { const g = []; const n = 600, a = Math.log(0.05), b = Math.log(100); for (let i = 0; i <= n; i++) g.push(Math.exp(a + (b - a) * i / n)); return g; })();
function cumul(T) {
  const c = [0]; for (let i = 1; i < GRILLE.length; i++) { const a = GRILLE[i - 1], b = GRILLE[i]; c.push(c[i - 1] + 0.5 * (planck(a, T) + planck(b, T)) * (b - a)); } return c;
}
export function fractionVisible(T) {
  const c = cumul(T), tot = c[c.length - 1], ix = v => GRILLE.findIndex(g => g >= v);
  const i0 = ix(LAM_VIS[0]), i1 = ix(LAM_VIS[1]); return (c[i1] - c[i0]) / tot;
}
// n longueurs d’onde (µm) réparties selon la répartition de l’énergie émise (quantiles de la courbe)
export function quantiles(T, n) {
  const c = cumul(T), tot = c[c.length - 1], res = []; let j = 0;
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n * tot; while (j < c.length - 2 && c[j + 1] < u) j++; const f = (u - c[j]) / Math.max(1e-300, c[j + 1] - c[j]); res.push(GRILLE[j] + f * (GRILLE[j + 1] - GRILLE[j])); }
  return res;
}
// Éclat visible (0 à 1) : échelle logarithmique de l’exitance visible (W/m²) de 10⁻² à 10⁷
export function eclat(T) { const mv = SIGMA * Math.pow(T, 4) * fractionVisible(T); return Math.max(0, Math.min(1, (Math.log10(Math.max(mv, 1e-12)) + 2) / 9)); }
// Couleur apparente d’un corps noir (approximation classique de la température de couleur, valable de 1 000 K à 40 000 K ; au-dessous, rouge sombre)
export function couleur(T) {
  const t = Math.max(1000, Math.min(40000, T)) / 100, cl = x => Math.max(0, Math.min(255, Math.round(x)));
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return [cl(r), cl(g), cl(b)];
}
// Couleur d’une longueur d’onde du visible (µm), approximation ; hors visible : null
export function couleurLambda(lam) {
  const l = lam * 1000; if (l < 400 || l > 800) return null; let r = 0, g = 0, b = 0;
  if (l < 440) { r = (440 - l) / 40; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else { r = 1; }
  const f = l < 420 ? 0.4 + 0.6 * (l - 400) / 20 : l > 700 ? 0.4 + 0.6 * (800 - l) / 100 : 1;
  return [Math.round(255 * r * f), Math.round(255 * g * f), Math.round(255 * b * f)];
}
// Défi 1 : régler la température pour que le maximum d’émission soit à une longueur d’onde donnée
export const LAMBDAS_DEFI = [0.6, 0.8, 1.0, 1.2, 1.5, 2.0, 2.5, 4.0, 6.0]; // µm
export const TOL_TEMP = 0.08;
export function tirageTemperature() { const lam = LAMBDAS_DEFI[Math.floor(Math.random() * LAMBDAS_DEFI.length)]; return { lam, T: Math.round(temperatureWien(lam * 1e-6) / 10) * 10, cle: Math.random() }; }
export function diagTemperature(d, T) {
  const bon = temperatureWien(d.lam * 1e-6), r = T / bon;
  if (Math.abs(r - 1) <= TOL_TEMP) return { ok: true, msg: '' };
  if (bon - 273 >= T_MIN && Math.abs(T / (bon - 273) - 1) <= 0.06) return { ok: false, msg: 'Vous avez retiré 273 : la loi de Wien donne déjà la température en kelvins, qui est l’unité du curseur.' };
  return { ok: false, msg: r > 1 ? 'Le corps est trop chaud : son maximum d’émission est à une longueur d’onde plus courte que celle demandée. Refroidissez-le.' : 'Le corps n’est pas assez chaud : son maximum d’émission est à une longueur d’onde plus grande que celle demandée. Chauffez-le.' };
}
// Défi 2 : lire λmax sur un spectre et en déduire la température
export const LAMBDAS_SPECTRE = [1.0, 1.2, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0]; // µm
export const TOL_LECTURE = 0.1;
export function tirageSpectre() { const lam = LAMBDAS_SPECTRE[Math.floor(Math.random() * LAMBDAS_SPECTRE.length)]; return { lam, T: temperatureWien(lam * 1e-6), cle: Math.random() }; }
export function diagLecture(d, saisie) {
  const x = parseFloat(String(saisie).replace(',', '.').replace(/\s/g, ''));
  if (!isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez la température du corps, en kelvins.' };
  if (Math.abs(x / d.T - 1) <= TOL_LECTURE) return { ok: true, msg: '' };
  if (Math.abs((x + 273) / d.T - 1) <= 0.06) return { ok: false, msg: 'Votre résultat est en degrés Celsius ? La loi de Wien donne T en kelvins : c’est la température demandée.' };
  if (Math.abs(x / d.lam - 1) <= 0.15) return { ok: false, msg: 'Vous avez donné la longueur d’onde du maximum : utilisez la loi de Wien pour en déduire la température.' };
  if (x < 1) return { ok: false, msg: 'La température attendue est de l’ordre de plusieurs centaines de kelvins : vérifiez la conversion du micromètre en mètre (1 µm = 10⁻⁶ m).' };
  return { ok: false, msg: 'Lisez la position du maximum de la courbe (en µm), puis T = frac(B|λmax) avec B = 2,898×10⁻³ m·K et λmax en mètres.' };
}
