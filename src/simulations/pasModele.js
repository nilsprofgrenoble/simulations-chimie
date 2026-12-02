// Modèle pur de la simulation 348 « Pas d’un disque : le disque comme réseau » (TSTL, SPCL, Ondes, séquence 17).
//  Les pistes d’un disque forment un réseau de pas p. Un laser (λ, dans le vide) arrive perpendiculairement ; sur un écran perpendiculaire placé à la distance D du disque, on voit des taches : sin θm = m λ / p.
//  Les deux taches d’ordre ±1 sont séparées de d : tan θ = (d / 2) / D, d’où p = λ / sin θ = λ √(1 + 4 D² / d²). Valeurs fictives (aucun disque réel).
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const LAMBDAS = [450, 500, 600, 700];      // nm
export const PAS = [1.4, 1.5, 1.6, 1.8];          // µm
export const DISTS = [10, 15, 20, 25];            // cm
export const sinOrdre = (m, lam, p) => m * lam / 1000 / p;                       // lam en nm, p en µm
export const ordresMax = (lam, p) => { let m = 0; while (sinOrdre(m + 1, lam, p) < 1 - 1e-9) m++; return m; };
export const theta = (m, lam, p) => Math.asin(sinOrdre(m, lam, p)) * 180 / Math.PI;           // degrés
export const yOrdre = (m, lam, p, D) => { const s = sinOrdre(m, lam, p); return D * s / Math.sqrt(1 - s * s); };   // cm, position de l’ordre m sur l’écran
export const espacement = (lam, p, D) => 2 * yOrdre(1, lam, p, D);               // d entre les ordres +1 et −1, en cm
export const pasDepuis = (lam, D, d) => lam / 1000 * Math.sqrt(1 + 4 * D * D / (d * d));   // µm
export const nbTaches = (lam, p) => 2 * ordresMax(lam, p) + 1;
export const TOL = 0.03;
export function tirageDefiPas() { for (;;) { const lam = LAMBDAS[Math.floor(Math.random() * 4)], p = PAS[Math.floor(Math.random() * 4)], D = DISTS[Math.floor(Math.random() * 4)], d = Math.round(espacement(lam, p, D) * 2) / 2; if (d >= 6 && d <= 40) return { lam, D, d, rep: pasDepuis(lam, D, d), cle: Math.random() }; } }
export function diagDefiPas(x, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le pas du disque, en micromètres.' };
  if (ok(rep, x.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, x.rep * 1000, TOL)) return { ok: false, msg: 'Vérifiez l’unité : le pas est demandé en micromètres (µm), pas en nanomètres.' };
  if (ok(rep, x.lam / 1000 * x.D / (x.d / 2) , 0.05)) return { ok: false, msg: 'Avec tan θ = (d / 2) / D, il faut passer par sin θ : p = λ / sin θ.' };
  if (ok(rep, x.lam / 1000 / Math.sin(Math.atan(x.d / x.D)), 0.04)) return { ok: false, msg: 'L’angle θ correspond à la moitié de l’écart d : tan θ = (d / 2) / D.' };
  return { ok: false, msg: 'Calculez tan θ = (d / 2) / D, puis θ, puis p = λ / sin θ (λ converti en µm).' };
}
export function tirageDefiD() { for (;;) { const lam = LAMBDAS[Math.floor(Math.random() * 4)], p = PAS[Math.floor(Math.random() * 4)], D = DISTS[Math.floor(Math.random() * 4)], d = espacement(lam, p, D); if (d >= 6 && d <= 40) return { lam, p, D, rep: d, cle: Math.random() }; } }
export function diagDefiD(x, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez l’écart d entre les deux taches d’ordre ±1, en centimètres.' };
  if (ok(rep, x.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, x.rep / 2, TOL)) return { ok: false, msg: 'Vous avez donné la distance d’une tache au centre ; d sépare les deux taches ±1 : il faut doubler.' };
  if (ok(rep, 2 * x.D * x.lam / 1000 / x.p, 0.05)) return { ok: false, msg: 'tan θ n’est pas égal à sin θ : calculez θ avec sin θ = λ / p, puis y = D tan θ.' };
  return { ok: false, msg: 'sin θ = λ / p (λ en µm), puis y = D tan θ, et d = 2 y.' };
}
