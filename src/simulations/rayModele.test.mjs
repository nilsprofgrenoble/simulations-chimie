import * as M from './rayModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1e-300, Math.abs(b));
// Wien : λmax = B / T ; le maximum de la courbe de Planck est bien à cette longueur d’onde
for (const T of [300, 600, 1000, 1500, 3000, 5800]) {
  const lm = M.lambdaMax(T) * 1e6; ok(pres(lm * 1e-6 * T, M.B_WIEN), 'Wien');
  ok(M.planckNorm(lm, T) > 0.9999 && M.planckNorm(lm, T) < 1.0001, 'maximum = 1');
  ok(M.planckNorm(lm * 0.8, T) < 1 && M.planckNorm(lm * 1.25, T) < 1, 'courbe plus basse de part et d’autre');
  let imax = 0, vmax = 0; for (let i = 1; i <= 4000; i++) { const x = lm * (0.3 + 2.4 * i / 4000), v = M.planckNorm(x, T); if (v > vmax) { vmax = v; imax = x; } }
  ok(Math.abs(imax / lm - 1) < 0.01, `position du maximum à ${T} K`);
}
ok(pres(M.lambdaMax(5800) * 1e6, 0.4997, 2e-3) && pres(M.lambdaMax(300) * 1e6, 9.66, 2e-3), 'valeurs de référence');
// Stefan : P = εσST⁴, ×16 quand T double, proportionnel à S et à ε
ok(pres(M.puissance(1, 1, 1000), 5.67e-8 * 1e12) && pres(M.puissance(0.2, 0.9, 600), 0.9 * 5.67e-8 * 0.2 * 600 ** 4), 'Stefan');
ok(pres(M.puissance(1, 1, 600) / M.puissance(1, 1, 300), 16) && pres(M.puissance(2, 0.5, 500) / M.puissance(1, 1, 500), 1), 'facteur 16 ; S et ε');
ok(M.enKelvin(727) === 1000 && M.enKelvin(-273) === 0, 'conversion');
// Domaines et fraction visible
ok(M.domaine(0.3) === 'ultraviolet' && M.domaine(0.6) === 'visible' && M.domaine(1.9) === 'infrarouge' && M.domaine(0.4) === 'visible', 'domaines');
let prec = -1; for (const T of [300, 600, 1000, 2000, 3000, 5800, 6000]) { const f = M.fractionVisible(T); ok(f >= 0 && f < 1 && f > prec, `fraction visible croissante ${T}`); prec = f; }
ok(M.fractionVisible(300) < 1e-10 && M.fractionVisible(1000) < 1e-3 && M.fractionVisible(5800) > 0.3 && M.fractionVisible(5800) < 0.5, 'ordres de grandeur de la fraction visible');
// Éclat croissant avec T, nul à froid
prec = -1; for (const T of [300, 700, 1000, 1500, 3000, 6000]) { const e = M.eclat(T); ok(e >= 0 && e <= 1 && e >= prec, `éclat ${T}`); prec = e; }
ok(M.eclat(300) === 0 && M.eclat(6000) > 0.8, 'éclat extrêmes');
// Couleur : rouge à 1 500 K, blanc vers 6 000 K, plus bleue au-delà
const [r1, g1, b1] = M.couleur(1500), [r2, g2, b2] = M.couleur(6000);
ok(r1 === 255 && g1 < 170 && b1 < 100 && r2 > 240 && g2 > 230 && b2 > 230, 'couleurs');
ok(M.couleurLambda(0.45) && M.couleurLambda(1.5) === null && M.couleurLambda(0.3) === null, 'couleur d’une longueur d’onde');
// Quantiles : croissants, dans la grille, médiane cohérente avec la position du maximum
for (const T of [300, 1000, 5800]) { const q = M.quantiles(T, 40); ok(q.every((v, i) => i === 0 || v >= q[i - 1]) && q[0] > 0.05 && q[39] < 100, `quantiles ${T}`); ok(q[20] > M.lambdaMax(T) * 1e6 * 0.8 && q[20] < M.lambdaMax(T) * 1e6 * 2.6, `médiane ${T}`); }
// Défi 1
for (const lam of M.LAMBDAS_DEFI) { const T = M.temperatureWien(lam * 1e-6); ok(T >= M.T_MIN && T <= M.T_MAX, `T du défi dans la plage (${lam})`); ok(M.diagTemperature({ lam }, T).ok && M.diagTemperature({ lam }, T * 1.05).ok && !M.diagTemperature({ lam }, T * 1.2).ok && !M.diagTemperature({ lam }, T * 0.8).ok, 'tolérance défi 1'); }
for (let i = 0; i < 300; i++) { const d = M.tirageTemperature(); ok(M.diagTemperature(d, d.T).ok && d.T % 10 === 0, 'tirage défi 1'); }
ok(M.diagTemperature({ lam: 1.5 }, 1932 * 1.2).msg.includes('trop chaud') && M.diagTemperature({ lam: 1.5 }, 1932 * 0.8).msg.includes('pas assez chaud'), 'sens de l’erreur');
// Défi 2
for (const lam of M.LAMBDAS_SPECTRE) { const T = M.temperatureWien(lam * 1e-6); ok(T >= 500 && T <= 3000, 'plage'); const d = { lam, T }; ok(M.diagLecture(d, String(T)).ok && M.diagLecture(d, String(T * 1.06).replace('.', ',')).ok && !M.diagLecture(d, String(T * 1.3)).ok && !M.diagLecture(d, 'abc').ok, 'diagLecture');
  if (T < 2000) ok(/Celsius/.test(M.diagLecture(d, String(T - 273)).msg), 'diagnostic Celsius'); ok(/longueur d’onde du maximum/.test(M.diagLecture(d, String(lam)).msg), 'diagnostic λ'); }
for (let i = 0; i < 300; i++) { const d = M.tirageSpectre(); ok(pres(d.T * d.lam * 1e-6, M.B_WIEN), 'tirage défi 2'); }
console.log(`rayModele OK (${n} vérifications)`);
