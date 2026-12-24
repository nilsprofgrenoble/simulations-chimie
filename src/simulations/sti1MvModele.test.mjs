import assert from 'node:assert';
import * as M from './sti1MvModele.js';
const x = M.positions('piste inclinée');
assert.deepEqual(x, [0, 2, 8, 18, 32, 50]);
assert.ok(Math.abs(M.vitesse(x, 2) - 0.4) < 1e-9 && Math.abs(M.vitesse(x, 4) - 0.8) < 1e-9);
assert.deepEqual(M.positions('piste horizontale'), [0, 10, 20, 30, 40, 50]);
for (const c of Object.keys(M.CAS)) { const p = M.positions(c); for (let i = 1; i < p.length; i++) assert.ok(p[i] > p[i - 1], c); assert.ok(p[5] <= 100); }
for (const g of ['vitesse', 'accel', 'distance', 'nature']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai);
console.log('OK sti1MvModele');
