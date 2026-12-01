// Modèle pur de la simulation 328 « Corde vibrante : modes propres » (TSTL, SPCL, Ondes, séquence 5).
// Corde tendue de longueur L, fixée à ses deux extrémités (sillet à gauche, chevalet mobile à droite), de célérité v = √(T/μ) (relation DONNÉE, au-delà du programme).
//  - Modes propres : f_n = n·v/(2L) = n·f₁, λ_n = 2L/n (n fuseaux, n + 1 nœuds dont les deux extrémités).
//  - Corde excitée à la résonance : on réutilise l’onde stationnaire de la simulation 327 (ostModele.js), vue à l’échelle réelle des fréquences (images ralenties).
//  - Corde pincée en un point (fraction p de la longueur) : y(x, 0) triangulaire, y(x, t) = Σ b_n sin(nπx/L) cos(2π n f₁ t), b_n = 2h·sin(nπp) / (n²π²·p·(1 − p)).
import * as O from './ostModele.js';
export const CORDES = [{ id: 'fine', nom: 'Corde fine', mu: 0.5 }, { id: 'moyenne', nom: 'Corde moyenne', mu: 1 }, { id: 'grosse', nom: 'Corde grosse', mu: 4 }];   // masse linéique en g/m
export const REGLAGES = { L: 0.6, T: 90, mu: 1, Lmin: 0.2, Lmax: 0.8, Tmin: 40, Tmax: 160, h: 2 };
export const celerite = (T, mu) => Math.sqrt(T / (mu / 1000));                     // m/s, T en N, μ en g/m
export const f1De = (L, v) => v / (2 * L);
export const fMode = (n, L, v) => n * v / (2 * L);
export const lambdaMode = (n, L) => 2 * L / n;
export const noeuds = O.noeuds, ventres = O.ventres;
// Spectre de la corde pincée : amplitude relative de l’harmonique n par rapport à h (cm), n de 1 à nmax.
export function coeffsPincee(p, nmax = 12) { return Array.from({ length: nmax }, (_, i) => { const n = i + 1; return 2 * Math.sin(n * Math.PI * p) / (n * n * Math.PI * Math.PI * p * (1 - p)); }); }
// Forme de la corde pincée à l’instant t (s), amplitude de pincement h (cm)
export function pincee(x, t, { L, v, p = 0.5, h = REGLAGES.h }, nmax = 12) {
  const b = coeffsPincee(p, nmax), f1 = f1De(L, v); let y = 0;
  for (let i = 0; i < nmax; i++) { const n = i + 1; y += b[i] * Math.sin(n * Math.PI * x / L) * Math.cos(2 * Math.PI * n * f1 * t); }
  return h * y;
}
export const spectre = (p, nmax = 8) => coeffsPincee(p, nmax).map(Math.abs);
// Défi 1 : placer le chevalet pour obtenir un son fondamental donné. Défi 2 : compter les fuseaux puis calculer f₁.
export const COMBOS_CHEVALET = [{ v: 300, f: 250 }, { v: 300, f: 300 }, { v: 300, f: 400 }, { v: 300, f: 500 }, { v: 200, f: 200 }, { v: 200, f: 250 }, { v: 200, f: 400 }, { v: 400, f: 300 }, { v: 400, f: 400 }, { v: 400, f: 500 }];
export const TOL_CHEVALET = 0.06;
export function tirageChevalet() { const c = COMBOS_CHEVALET[Math.floor(Math.random() * COMBOS_CHEVALET.length)]; return { ...c, Lcm: Math.round(100 * c.v / (2 * c.f)), cle: Math.random() }; }
export function diagChevalet(d, Lcm) {
  const bon = 100 * d.v / (2 * d.f), r = Lcm / bon;
  if (Math.abs(r - 1) <= TOL_CHEVALET) return { ok: true, msg: '' };
  if (Math.abs(Lcm / (100 * d.v / d.f) - 1) <= 0.1) return { ok: false, msg: 'Votre chevalet donne la longueur d’onde entière : pour le mode fondamental, la corde mesure la moitié de la longueur d’onde (L = frac(v|2 × f₁)).' };
  return { ok: false, msg: r > 1 ? 'Votre corde est trop longue : la fréquence du fondamental est trop basse. Raccourcissez-la.' : 'Votre corde est trop courte : la fréquence du fondamental est trop haute. Allongez-la.' };
}
export const F1_FUSEAUX = [150, 200, 220, 250, 300, 330, 400];
export const L_FUSEAUX = [0.4, 0.5, 0.6, 0.7];
export const TOL_F1 = 0.03;
export function tirageFuseaux() { const f1 = F1_FUSEAUX[Math.floor(Math.random() * F1_FUSEAUX.length)], L = L_FUSEAUX[Math.floor(Math.random() * L_FUSEAUX.length)], n = [2, 3, 4, 5][Math.floor(Math.random() * 4)]; return { f1, L, n, f: n * f1, v: 2 * L * f1, cle: Math.random() }; }
export function diagF1(d, saisie) {
  const x = parseFloat(String(saisie).replace(',', '.').replace(/\s/g, ''));
  if (!isFinite(x)) return { ok: false, msg: 'Écrivez la fréquence fondamentale f₁ en hertz.' };
  if (Math.abs(x / d.f1 - 1) <= TOL_F1) return { ok: true, msg: '' };
  if (Math.abs(x / d.f - 1) <= TOL_F1) return { ok: false, msg: 'Vous avez donné la fréquence du vibreur. Elle vaut n × f₁ : divisez-la par le nombre de fuseaux.' };
  if (Math.abs(x / (d.f * d.n) - 1) <= TOL_F1) return { ok: false, msg: 'Vous avez multiplié : f = n × f₁, donc f₁ = frac(f|n).' };
  return { ok: false, msg: 'Comptez les fuseaux (entre deux nœuds consécutifs) : leur nombre n donne f₁ = frac(f|n).' };
}
