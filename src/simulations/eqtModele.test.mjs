// Tests du modèle de la simulation 441 : node src/simulations/eqtModele.test.mjs
import assert from 'node:assert/strict';
import { reaction, REACTIONS, deltaH, deltaS, deltaG, Kdeg, Tinversion, equilibreMethanol, QrMethanol, sens, tirageTables, tirageK, mulberry32 } from './eqtModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const pres = (a, b, t = 1e-9) => ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const m = reaction('methanol');
pres(deltaH(m), -90.5, 1e-9); pres(deltaS(m), -219.3, 1e-9);
pres(deltaG(-90.5, -219.3, 298), -25.1486, 1e-4); ok(Math.abs(Kdeg(deltaG(-90.5, -219.3, 298), 298) - 2.56e4) < 0.03e4, 'K°(298) ≈ 2,6 × 10⁴');
pres(deltaG(-90.5, -219.3, 523), 24.1939, 1e-4); ok(Math.abs(Kdeg(deltaG(-90.5, -219.3, 523), 523) - 3.82e-3) < 0.05e-3, 'K°(523) ≈ 3,8 × 10⁻³');
pres(Tinversion(-90.5, -219.3), 412.68, 0.01);
pres(deltaH(reaction('ammoniac')), -91.8, 1e-9); pres(deltaS(reaction('ammoniac')), -198.1, 1e-9);
pres(deltaH(reaction('so3')), -197.8, 1e-9); pres(deltaS(reaction('so3')), -188.0, 1e-9);
pres(deltaH(reaction('gaz-eau')), -41.2, 1e-9); pres(deltaS(reaction('gaz-eau')), -42.0, 1e-9);
pres(deltaH(reaction('vaporeformage')), 205.9, 1e-9); pres(deltaS(reaction('vaporeformage')), 214.7, 1e-9);
pres(deltaH(reaction('calcaire')), 179.2, 1e-9); pres(deltaS(reaction('calcaire')), 160.2, 1e-9);
// Δn gaz cohérent avec ν
const gaz = { CaCO3: 0, CaO: 0 }; for (const r of REACTIONS) pres(Object.entries(r.nu).reduce((a, [k, v]) => a + (k in gaz ? 0 : v), 0), r.dng);
// équilibre du méthanol : K° vérifié, rendement qui baisse avec T et monte avec P
for (const T of [300, 400, 500, 523, 600, 700]) for (const P of [1, 10, 50, 100, 200]) {
  const e = equilibreMethanol(T, P); ok(e.xi > 0 && e.xi < 1 && Number.isFinite(e.xi), 'ξ dans ]0 ; 1[');
  pres(QrMethanol(e.yM, e.yCO, e.yH2, P) / e.K, 1, 1e-6); pres(e.yM + e.yCO + e.yH2, 1, 1e-12);
  ok(equilibreMethanol(T + 20, P).xi < e.xi, 'T plus haute : moins de méthanol (exothermique)'); ok(equilibreMethanol(T, P * 2).xi > e.xi, 'P plus haute : plus de méthanol');
}
ok(sens(4e-4, 3.8e-3) === 'direct' && sens(1e-2, 3.8e-3) === 'inverse' && sens(3.8e-3, 3.8e-3) === 'equilibre', 'sens d’évolution');
pres(QrMethanol(0.25, 0.25, 0.5, 100), 4e-4, 1e-15);
// défis
const r = mulberry32(441); const c = { H: 0, S: 0, G: 0 };
for (let i = 0; i < 3000; i++) {
  const t = tirageTables(r); ok(Number.isFinite(t.vrai) && Math.abs(t.vrai) >= 3, 'défi 1 fini'); c[t.cible]++;
  ok(t.pieges.every(p => Math.abs(p - t.vrai) >= 0.05 * Math.abs(t.vrai)), 'défi 1 : pièges distincts');
  const u = tirageK(r); ok(u.K > 1e-6 && u.K < 1e6, 'défi 2 borné'); ok(u.pieges.every(p => !Number.isFinite(p) || Math.abs(p - u.K) > 0.05 * u.K), 'défi 2 : pièges distincts');
}
ok(Object.values(c).every(x => x > 800), JSON.stringify(c));
console.log(`${n} vérifications OK`);
