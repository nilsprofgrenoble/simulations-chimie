// ====================================================
//  Modèle de la simulation 377 « Suivi cinétique : déterminer l'ordre et la constante de vitesse » (TSTL, PCM, séquence 5).
//  Suivi spectrophotométrique de la DISPARITION d'une espèce colorée (loi de Beer-Lambert A = ε ℓ c) et exploitation des mesures :
//    méthode 1 : [A] = f(t) est-elle une droite ? (ordre 0, k = − pente, en mol·L⁻¹·min⁻¹)
//    méthode 2 : ln([A]/[A]₀) = f(t) est-elle une droite passant par l'origine ? (ordre 1, k = − pente, en min⁻¹)
//    méthode 3 : t½ proportionnel à [A]₀ (ordre 0) ou indépendant de [A]₀ (ordre 1).
//  Réutilise SANS le modifier loiVitesseModele.js (sim 376) pour les lois [A](t).
//  Situations : bleu patenté décoloré par l'eau de Javel en excès (ordre 1 ; λmax = 638 nm, ε ≈ 1,1 × 10⁵ L·mol⁻¹·cm⁻¹ d'après la monographie
//  JECFA « absorptivité 0,200 L·mg⁻¹·cm⁻¹ », arrondi) ; substrat coloré FICTIF « S » hydrolysé par une enzyme saturée (ordre 0, valeurs inventées).
//  Bruit de mesure : gaussien, indépendant d'un point à l'autre, écart-type σ_A sur l'absorbance (annoncé dans les hypothèses).
// ====================================================
import { conc, demiVie, LN2, prng } from './loiVitesseModele.js';
export { conc, demiVie, LN2, prng };

export const ELL = 1.0;                                   // longueur de cuve (cm)
export const REACTIONS = {
  col: { nom: 'bleu patenté + eau de Javel', espece: 'bleu patenté', ordre: 1, lam: 638, eps: 1.1e5, c0: 1.0e-5, k: 0.040, couleur: '#2563eb' },
  S: { nom: 'substrat S + enzyme saturée (fictif)', espece: 'substrat S', ordre: 0, lam: 420, eps: 2.0e4, c0: 4.0e-5, k: 1.0e-6, couleur: '#ca8a04' },
};
export const SIGMA_A = 0.006;                              // écart-type du bruit sur l'absorbance
export const A_MIN = 0.03;                                 // en dessous, la mesure est trop proche du bruit : on n'exploite pas ln

export const absorbance = (eps, c, ell = ELL) => eps * ell * c;
export const concDeA = (A, eps, ell = ELL) => A / (eps * ell);

// Bruit gaussien (Box-Muller) reproductible
export function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// Série de mesures toutes les dt minutes de 0 à tMax : { t, A, c } (A arrondie au millième comme un spectrophotomètre)
export function serie({ ordre, c0, k, eps, tMax, dt, sigma = SIGMA_A, graine = 1 }) {
  const r = prng(graine), pts = [];
  for (let t = 0; t <= tMax + 1e-9; t += dt) {
    const vrai = absorbance(eps, conc(ordre, c0, k, t));
    const A = Math.round(Math.max(0, vrai + sigma * gauss(r)) * 1000) / 1000;
    pts.push({ t: Math.round(t * 100) / 100, A, c: concDeA(A, eps) });
  }
  return pts;
}

// Ajustement par une droite (moindres carrés) ; parOrigine : droite passant par l'origine
export function droite(xs, ys, parOrigine = false) {
  const n = xs.length; if (n < 2) return null;
  if (parOrigine) { let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += xs[i] * ys[i]; sxx += xs[i] * xs[i]; } return { a: sxy / sxx, b: 0 }; }
  const mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  const a = sxy / sxx; return { a, b: my - a * mx };
}
// Écart moyen des points à la droite, rapporté à l'étendue des y (sert à dire « alignés » ou « courbés »)
export function ecartRelatif(xs, ys, d) {
  const etendue = Math.max(...ys) - Math.min(...ys) || 1;
  return xs.reduce((s, x, i) => s + Math.abs(ys[i] - (d.a * x + d.b)), 0) / xs.length / etendue;
}
// Points exploitables pour ln([A]/[A]₀) : absorbance assez grande devant le bruit
export const pointsLn = pts => { const A0 = pts[0].A; return pts.filter(p => p.A >= A_MIN && p.A > 0).map(p => ({ t: p.t, y: Math.log(p.A / A0) })); };

// Temps de demi-réaction lu sur une série (interpolation linéaire entre les deux mesures qui encadrent A₀/2)
export function demiVieLue(pts) {
  const cible = pts[0].A / 2;
  for (let i = 1; i < pts.length; i++) if (pts[i].A <= cible) { const p = pts[i - 1], q = pts[i]; return p.t + (q.t - p.t) * (p.A - cible) / (p.A - q.A); }
  return null;
}

// ---------- valeurs du parcours guidé (graine fixe : mesures identiques pour tous les élèves) ----------
export const GUIDE = (() => {
  const R = REACTIONS.col, pts = serie({ ordre: 1, c0: R.c0, k: R.k, eps: R.eps, tMax: 60, dt: 5, graine: 377 });
  const S = REACTIONS.S, ptsS = serie({ ordre: 0, c0: S.c0, k: S.k, eps: S.eps, tMax: 35, dt: 5, graine: 41 });
  const pts2 = serie({ ordre: 1, c0: R.c0 / 2, k: R.k, eps: R.eps, tMax: 60, dt: 5, graine: 12 });
  const court = serie({ ordre: 1, c0: R.c0, k: R.k, eps: R.eps, tMax: 5, dt: 1, graine: 9 });
  const p10 = pts.find(p => p.t === 10), p30 = pts.find(p => p.t === 30);
  const ln = pointsLn(pts), dLn = droite(ln.map(p => p.t), ln.map(p => p.y), true);
  const dS = droite(ptsS.map(p => p.t), ptsS.map(p => p.c));
  return { pts, ptsS, pts2, court, p10, c10: concDeA(p10.A, R.eps), p30, ln30: Math.log(p30.A / pts[0].A), k30: -Math.log(p30.A / pts[0].A) / 30,
    kLn: -dLn.a, thLu: demiVieLue(pts), thLu2: demiVieLue(pts2), kS: -dS.a };
})();

// ---------- défis ----------
const tire = (t, r = Math.random) => t[Math.floor(r() * t.length)];
export const tolDefi = { k: 0.10, th: 0.10 };
// Une réaction « mystère » : ordre tiré au hasard, mesures bruitées ; l'élève donne l'ordre et k.
export function tirageDefiOrdre(r = Math.random) {
  for (;;) {
    const ordre = tire([0, 1], r);
    const eps = tire([1.5e4, 2.0e4, 5.0e4], r), A0 = tire([0.80, 1.00, 1.20], r), c0 = A0 / eps;
    const th = tire([8, 10, 12, 15, 20], r);
    const k = ordre === 0 ? c0 / (2 * th) : LN2 / th;
    const dt = th <= 10 ? 2 : 4, tMax = Math.min(ordre === 0 ? 1.8 * th : 3.2 * th, 12 * dt);
    const pts = serie({ ordre, c0, k, eps, tMax, dt, graine: Math.floor(r() * 1e6) + 1 });
    if (pts.length < 7) continue;
    // valeur de référence du corrigé : celle que donnent LES MESURES affichées (droite ajustée), pas la valeur cachée du modèle
    let kData;
    if (ordre === 0) kData = -droite(pts.map(p => p.t), pts.map(p => p.c)).a;
    else { const l = pointsLn(pts); kData = -droite(l.map(p => p.t), l.map(p => p.y), true).a; }
    return { ordre, eps, c0, k, kData, th, dt, pts };
  }
}
// Mesures d'une réaction d'ordre 1 : l'élève donne t½ lu et k (k = ln 2 / t½).
export function tirageDefiDemi(r = Math.random) {
  const eps = tire([1.1e5, 5.0e4], r), A0 = tire([0.90, 1.10, 1.30], r), c0 = A0 / eps;
  const th = tire([6, 9, 12, 14, 18], r), k = LN2 / th, dt = th < 10 ? 2 : 3;
  const pts = serie({ ordre: 1, c0, k, eps, tMax: 12 * dt, dt, graine: Math.floor(r() * 1e6) + 1 });
  const thLu = demiVieLue(pts);            // corrigé fondé sur les mesures affichées
  return { eps, c0, k, th, dt, pts, thLu, kLu: LN2 / thLu };
}
