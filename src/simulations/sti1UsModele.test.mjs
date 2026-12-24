import assert from 'node:assert';
import * as M from './sti1UsModele.js';
assert.ok(Math.abs(M.delaiMs(68) - 2) < 1e-9);
assert.ok(Math.abs(M.lambdaMm - 8.5) < 1e-9);
for (const o of Object.keys(M.OBSTACLES)) assert.ok(M.OBSTACLES[o].r + M.OBSTACLES[o].t <= 100 && M.absorbe(o) >= 0);
assert.equal(M.dominant(90, 2), 'réflexion');
assert.equal(M.dominant(10, 12), 'absorption');
assert.ok(M.recu(100, true) > M.recu(100, false));
for (const g of ['delai', 'lambda', 'echo', 'obstacle']) for (let i = 0; i < 300; i++) { const d = M.tirageDefi(g); assert.ok(d.vrai); if (g === 'lambda') assert.ok(Math.abs(d.vrai - 340) < 6 || Math.abs(d.vrai - 345) < 6, JSON.stringify(d)); }
console.log('OK sti1UsModele');
