import assert from 'node:assert/strict';
import * as M from './ohm2gtModele.js';
const pr = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
pr(M.intensite(100, 6), 60); pr(M.intensite('lampe', 6), 100); pr(M.intensite('lampe', 0), 0); pr(M.intensite(220, 6), 27.27, 0.01);
// la résistance de la lampe augmente avec U
let av = 0; for (let u = 0.5; u <= 6; u += 0.5) { const r = u / M.intensite('lampe', u); assert.ok(r > av); av = r; pr(M.uDip('lampe', M.intensite('lampe', u)), u, 1e-9); }
// point de fonctionnement : les deux relations sont vérifiées
for (const ug of [4, 5, 6]) for (const R of [47, 68, 100]) for (const d of ['lampe', 100]) { const f = M.fonctionnement(ug, R, d); pr(f.U, M.uDispo(ug, R, f.I), 1e-6); assert.ok(f.U > 0 && f.U < ug); }
pr(M.fonctionnement(6, 100, 100).I, 30, 1e-6);
pr(M.rCtn(25), 10, 1e-9); pr(M.thDe(M.rCtn(50)), 50, 1e-6); pr(M.rCtn(50), 3.59, 0.01); pr(M.lux(10), 1000); assert.ok(M.rLdr(1000) < M.rLdr(40));
const pts = [1, 2, 3, 4, 5].map(u => [M.intensite(100, u), u]);
pr(M.modeliser(pts, 'lin').a, 100); pr(M.modeliser(pts, 'aff').b, 0); assert.equal(M.modeliser([[0, 0]], 'lin'), null); assert.equal(M.modeliser([[10, 1], [10, 1]], 'aff'), null);
assert.ok(!/NaN|undefined/.test(M.codePython(pts, 'lin') + M.codePython([], 'aff')));
pr(M.borneU(7), 6); pr(M.borneU(-1), 0); pr(M.borneU(2.3), 2.5);
for (let k = 0; k < 2000; k++) for (const t of ['res', 'courant', 'fonct', 'capteur']) { const d = M.tirageDefi(t); assert.ok(Number.isFinite(d.vrai) && d.vrai > 0);
  if (t === 'res') assert.ok(Math.abs(d.vrai - d.R) / d.R < 0.01); if (t === 'capteur') assert.ok(d.vrai > 13 && d.vrai < 47); }
console.log('ohm2gtModele : OK');
