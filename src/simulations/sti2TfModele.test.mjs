import assert from 'node:assert';
import * as M from './sti2TfModele.js';
assert.ok(Math.abs(M.secondaire(1) - 11.4) < 1e-9 && Math.abs(M.P1(1) - 12.5) < 1e-9);
assert.ok(Math.abs(M.rendement(1) - 0.912) < 1e-3 && M.rendement(2) < M.rendement(1) && M.rendement(0.25) < M.rendement(1));
for (const g of ['rapport', 'tension', 'rendement', 'type']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai);
console.log('OK sti2TfModele');
