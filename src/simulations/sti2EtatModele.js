// Modèle de la simulation 501 « Changer d’état » (terminale STI2D, Propriétés des matériaux et organisation de la matière).
// Capacités : changement d’état de l’eau et liaisons hydrogène ; diagramme d’état (P, T) ; bilan d’énergie établi par l’expérience ; énergie massique de changement d’état et capacités thermiques massiques.
export const NB = '\u00a0';
export const nbf = (x, d = 1) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const C_GLACE = 2100, C_EAU = 4180, C_VAPEUR = 2000;   // J·kg⁻¹·°C⁻¹
export const L_FUS = 334000, L_VAP = 2260000;                 // J·kg⁻¹
export const ETATS = { solide: 'solide', liquide: 'liquide', gaz: 'gaz' };

// Frontières du diagramme de l’eau : (°C, bar), interpolation de ln p en fonction de l’inverse de la température absolue.
export const SUBLIMATION = [[-40, 0.000128], [-20, 0.00103], [0.01, 0.00612]];
export const EBULLITION = [[0.01, 0.00612], [20, 0.0234], [60, 0.199], [100, 1.013], [120, 1.99], [150, 4.76], [200, 15.5]];
export const P_TRIPLE = 0.00612;
const inv = t => 1 / (t + 273.15);
export function pLimite(t) {
  const L = t <= 0.01 ? SUBLIMATION : EBULLITION;
  let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++;
  const [a, pa] = L[i], [b, pb] = L[i + 1], f = (inv(t) - inv(a)) / (inv(b) - inv(a));
  return Math.exp(Math.log(pa) + f * Math.log(pb / pa));
}
export function etat(t, p) {
  if (t < 0 && p >= P_TRIPLE) return p >= pLimite(t) ? 'solide' : 'gaz';
  if (p >= P_TRIPLE) return p > pLimite(t) ? 'liquide' : 'gaz';
  return t < 0.01 && p > pLimite(t) ? 'solide' : 'gaz';
}

// Chauffage, sous 1 bar, d’une masse m de glace prise à −20 °C jusqu’à la vapeur à 140 °C.
export const paliers = m => [m * C_GLACE * 20, m * L_FUS, m * C_EAU * 100, m * L_VAP, m * C_VAPEUR * 40];
export const total = m => paliers(m).reduce((s, x) => s + x, 0);
export function chauffe(m, E) {
  const [a, b, c, d, e] = paliers(m); let r = Math.max(0, E);
  if (r <= a) return { t: -20 + 20 * r / a, etat: 'solide', phase: 'La glace se réchauffe', part: 0 };
  r -= a; if (r < b) return { t: 0, etat: 'liquide', phase: 'La glace fond', part: r / b };
  r -= b; if (r <= c) return { t: 100 * r / c, etat: 'liquide', phase: 'L’eau se réchauffe', part: 1 };
  r -= c; if (r < d) return { t: 100, etat: 'gaz', phase: 'L’eau bout', part: r / d };
  r -= d; return { t: 100 + 40 * Math.min(1, r / e), etat: 'gaz', phase: 'La vapeur se réchauffe', part: 1 };
}

// Calorimètre : des glaçons à 0 °C versés dans de l’eau. Résultat : température finale, ou 0 °C s’il reste de la glace.
export function calorimetre(me, te, mg) {
  const t = (me * C_EAU * te - mg * L_FUS) / (C_EAU * (me + mg));
  return t > 0 ? { t, fondue: mg } : { t: 0, fondue: Math.min(mg, me * C_EAU * te / L_FUS) };
}
export const energieSensible = (m, c, dt) => m * c * dt;
export const energieEtat = (m, L) => m * L;

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
// Points éloignés des frontières
export const CAS_ETAT = [[-20, 1], [-30, 5], [-5, 1], [20, 1], [60, 1], [90, 2], [110, 2], [140, 5], [180, 15], [30, 0.01], [80, 0.1], [150, 1], [190, 2], [-35, 0.00005], [-10, 0.0002], [50, 10]];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'etat') { const [t, p] = choisir(CAS_ETAT, rnd); d = { genre, t, p, vrai: etat(t, p) }; }
    else if (genre === 'sensible') { const m = choisir([0.2, 0.5, 1.5, 2, 5], rnd), dt = choisir([10, 25, 40, 60, 80], rnd); d = { genre, m, dt, vrai: energieSensible(m, C_EAU, dt) }; }
    else if (genre === 'changement') { const m = choisir([0.1, 0.25, 0.5, 2, 3], rnd), sens = choisir(['fusion', 'vaporisation'], rnd); d = { genre, m, sens, vrai: energieEtat(m, sens === 'fusion' ? L_FUS : L_VAP) }; }
    else { const m = choisir([0.1, 0.2, 0.5, 1, 2], rnd), t = choisir([10, 20, 40, 50], rnd); d = { genre: 'total', m, t, vrai: energieEtat(m, L_FUS) + energieSensible(m, C_EAU, t) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
