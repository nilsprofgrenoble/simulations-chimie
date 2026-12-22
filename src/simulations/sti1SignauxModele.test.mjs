import assert from 'node:assert/strict';
import * as M from './sti1SignauxModele.js';
const pres = (a, b, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
// Intégration numérique (point milieu) sur une période, comparée aux formules
const integre = s => { const n = 40000; let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = M.u(s, (i + 0.5) * s.T / n); a += v; b += v * v; } a /= n; b /= n; return { dc: a, ac: Math.sqrt(b - a * a), acdc: Math.sqrt(b) }; };
// Les quatre lignes du tableau du prompt, à l'arrondi affiché
for (const [s, dc, ac, acdc] of [[M.RETRO, 3, 5.2, 6], [M.RETRO_FORT, 9, 5.2, 10.4], [M.continu(12), 12, 0, 12], [M.SECTEUR, 0, 230, 230]]) {
  const m = M.mesures(s), d = acdc > 100 ? 0 : 1;
  assert.deepEqual([m.dc, m.ac, m.acdc].map(v => Number(Math.abs(v).toFixed(d))), [dc, ac, acdc]);
}
const divers = [M.RETRO, M.RETRO_FORT, M.SECTEUR, M.ONDULE, M.continu(5), M.triangle(12, 0, 0.002), M.triangle(9, -4, 0.004), M.creneau(8, 0.0007, 0.002, -5)];
for (const s of divers) {
  const m = M.mesures(s), n = integre(s); for (const k of ['dc', 'ac', 'acdc']) pres(m[k], n[k]);
  pres(m.dc ** 2 + m.ac ** 2, m.acdc ** 2);
  for (const tmax of [s.T * 2.5, s.T * 0.6, s.T * 4]) {              // le tracé suit u(t) et s'arrête à tmax
    const p = M.trace(s, tmax); pres(p.at(-1)[0], tmax, 1e-9); assert.ok(p.every(([t], i) => !i || t >= p[i - 1][0] - 1e-12));
    let aire = 0; for (let i = 1; i < p.length; i++) aire += (p[i][0] - p[i - 1][0]) * (p[i][1] + p[i - 1][1]) / 2;
    if (Number.isInteger(tmax / s.T)) pres(aire / tmax, m.dc, 5e-3);
  }
}
pres(M.mesures(M.ONDULE).dc, 6); pres(M.pmoy(M.RETRO), 6); pres(M.puissance(12), 24); pres(M.puissance(3), 1.5); pres(M.puissance(6), 6); pres(M.mesures(M.RETRO).f, 500);
assert.equal(M.affiche(5.196), '5,20'); assert.equal(M.affiche(0), '0'); assert.equal(M.affiche(229.8), '230'); assert.equal(M.affiche(10.39), '10,4');
for (const g of ['frequence', 'moyenne', 'reglage']) for (let i = 0; i < 2000; i++) {
  const d = M.tirageDefi(g); if (g === 'reglage') { assert.ok(M.REGLAGES[d.vrai]); continue; }
  assert.ok(d.vrai > 0 && Number.isFinite(d.vrai)); assert.ok(d.s.T / d.base <= 5.001 && d.s.haut / d.cal <= 3.001);
  if (g === 'moyenne') pres(M.mesures(d.s).dc, d.vrai);
}
console.log('sti1SignauxModele : OK');
