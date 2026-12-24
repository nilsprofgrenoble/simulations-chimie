import assert from 'node:assert';
import * as M from './sti1PcModele.js';
assert.ok(Math.abs(M.theta('ethanol', 'paravent', 0.2, 1.13) - 38.9) < 0.2);
assert.equal(M.chaleur(0.2, 20), 16720);
assert.ok(Math.abs(M.pcMesure(16720, 1.13) - 14796) < 1);
assert.equal(M.theta('butane', 'couvercle', 0.05, 5), 100);
for (let i = 0; i < 500; i++) { const r = M.mesure('ethanol', 'paravent', 0.2, 1.1); assert.ok(r.pc > 13500 && r.pc < 16000, `${r.pc}`); }
assert.equal(M.mesure('ethanol', 'nu', 0.2, 0), null);
for (const g of ['masse', 'chaleur', 'pc', 'besoin']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti1PcModele');
