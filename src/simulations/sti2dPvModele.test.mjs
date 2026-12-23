import assert from 'node:assert/strict';
import * as M from './sti2dPvModele.js';
const pr = (a, b, t = 1e-3) => assert.ok(Math.abs(a - b) <= t * Math.abs(b), `${a} au lieu de ${b}`);
pr(M.energiePhoton(6.5e14), 4.31e-19, 0.002); pr(M.courant(1000, 0), 9); pr(M.tensionVide(1000), 37);
pr(M.point(800, 2).P, 104, 0.01); pr(M.pointMax(800).P, 210, 0.015);
const best = Math.max(...M.RES.map(R => M.point(800, R).P)); assert.ok(best >= 0.98 * M.pointMax(800).P);
assert.ok(M.tensionVide(400) > 0.95 * M.tensionVide(800));
for (const R of M.RES.filter(Number.isFinite)) { const q = M.point(800, R); if (R) pr(q.I, M.courant(800, q.U), 1e-4); }
pr(M.puissanceUtile(150, 20, 14400), 870.8, 0.002); pr(M.rendement(870.8, 1600), 0.544, 0.002);
for (const g of ['photon', 'point', 'thermique']) for (let i = 0; i < 3000; i++) { const d = M.tirageDefi(g); assert.ok(d && d.genre === g && d.vrai > 0); if (g === 'point') assert.ok(d.vrai > 0.13 && d.vrai < 0.21); if (g === 'thermique') assert.ok(d.vrai >= 0.3 && d.vrai <= 0.75); }
console.log('sti2dPvModele : OK', M.point(800, 2), M.pointMax(800), M.tensionVide(800));
