// Tests du modèle de la simulation 434 : node src/simulations/rectifModele.test.mjs
import assert from 'node:assert/strict';
import { bilan, reflux, refluxDepuis, specsValides, tirageBilan, tirageReflux, mulberry32 } from './rectifModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const pres = (a, b, t = 1e-9) => ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
// parcours guidé : F = 200 kmol/h, zF = 0,40, xD = 0,90, xW = 0,10
const b = bilan({ F: 200, zF: 0.4, xD: 0.9, xW: 0.1 });
pres(b.D, 75); pres(b.W, 125); pres(b.leger, 80); pres(b.legerD, 67.5); pres(b.legerW, 12.5); pres(b.tau, 0.84375);
const r = reflux({ D: 75, R: 3, F: 200 }); pres(r.L, 225); pres(r.V, 300); pres(r.Lbas, 425); pres(r.W, 125); pres(reflux({ D: 75, R: 4 }).V, 375); pres(refluxDepuis({ D: 75, V: 300 }), 3);
ok(bilan({ F: 200, zF: 0.9, xD: 0.9, xW: 0.1 }) === null && bilan({ F: 200, zF: 0.05, xD: 0.9, xW: 0.1 }) === null && bilan({ F: 0, zF: 0.4, xD: 0.9, xW: 0.1 }) === null, 'cahier des charges impossible refusé');
// propriétés sur de nombreux tirages : bilans fermés, D diminue quand xD augmente, V − L = D, W = L' − V'
const rnd = mulberry32(433);
for (let i = 0; i < 4000; i++) {
  const F = 50 + rnd() * 450, xW = rnd() * 0.15, xD = 0.8 + rnd() * 0.2, zF = xW + 0.05 + rnd() * (xD - xW - 0.1);
  if (!specsValides({ zF, xD, xW })) continue; const q = bilan({ F, zF, xD, xW });
  pres(q.D + q.W, F, 1e-9 * F); pres(q.legerD + q.legerW, q.leger, 1e-9 * F); ok(q.D > 0 && q.W > 0 && q.tau > 0 && q.tau <= 1 + 1e-12, 'D, W > 0 et 0 < τ ≤ 1');
  const q2 = bilan({ F, zF, xD: Math.min(1, xD + 0.01), xW }); if (q2 && xD + 0.01 <= 1) ok(q2.D <= q.D + 1e-12, 'D diminue quand xD augmente');
  const R = rnd() * 6, f = reflux({ D: q.D, R, F }); pres(f.V - f.L, q.D, 1e-9 * F); pres(f.W, q.W, 1e-9 * F); pres(refluxDepuis({ D: q.D, V: f.V }), R, 1e-9);
}
// défis : 3000 tirages de chaque, vrai arrondi cohérent, pièges toujours distincts de la bonne valeur
let cD = 0, cW = 0, cL = 0, cV = 0;
const rd = mulberry32(7);
for (let i = 0; i < 3000; i++) {
  const t = tirageBilan(rd); ok(t.vrai > 0 && Number.isFinite(t.vrai), 'défi 1 fini'); pres(t.D + t.W, t.F, 1e-9 * t.F);
  const piege1 = t.F * (t.zF - t.xW) / (t.xD - t.zF), piege2 = t.F * t.zF / t.xD; ok([piege1, piege2, t.F * t.zF].every(p => Math.abs(p - t.vrai) > 0.04 * t.vrai), 'pièges ≠ D'); t.cible === 'D' ? cD++ : cW++;
  const u = tirageReflux(rd); pres(u.V - u.L, u.D); ok(Math.abs(u.R * u.D - u.V) > 0.02 * u.V, 'oubli du +1 distinct'); u.cible === 'L' ? cL++ : cV++;
}
ok(cD > 800 && cW > 800 && cL > 800 && cV > 800, `les deux cibles sont tirées (${cD}/${cW}, ${cL}/${cV})`);
console.log(`${n} vérifications OK`);
