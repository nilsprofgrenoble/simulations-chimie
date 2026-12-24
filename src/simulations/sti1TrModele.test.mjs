import assert from 'node:assert';
import * as M from './sti1TrModele.js';
assert.ok(Math.abs(M.utile(0.2) - 1.5696) < 1e-9);
assert.ok(Math.abs(M.duree(0.2, 6) - 3.21) < 0.01);
for (let i = 0; i < 500; i++) { const r = M.mesure(0.2, 6); assert.ok(r.eta > 0.30 && r.eta < 0.38, `${r.eta}`); }
assert.equal(M.chauffe(0.5, 80), 167200);
for (const g of ['elec', 'utile', 'rendement', 'besoin']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti1TrModele');
