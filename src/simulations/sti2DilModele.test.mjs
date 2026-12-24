import assert from 'node:assert';
import * as M from './sti2DilModele.js';
assert.ok(Math.abs(M.pH(0.01) - 2) < 1e-3 && Math.abs(M.pH(0.001) - 3) < 1e-3);
assert.ok(Math.abs(M.pH(0.01, false) - 12) < 1e-3);
assert.ok(M.pH(1e-9) < 7 && M.pH(1e-9) > 6.9);
assert.equal(M.aPrelever(100, 10), 10);
for (let i = 0; i < 300; i++) assert.ok(Math.abs(M.mesurePh(0.01, true) - 2) < 0.03);
for (const g of ['conc', 'volume', 'facteur', 'phdil']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti2DilModele');
