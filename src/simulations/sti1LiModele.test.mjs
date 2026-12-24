import assert from 'node:assert';
import * as M from './sti1LiModele.js';
const e = M.etat(12, 20, 22);
assert.ok(Math.abs(e.I - 0.5) < 1e-9 && Math.abs(e.P1 - 6) < 1e-9 && Math.abs(e.P2 - 5.5) < 1e-9 && Math.abs(e.pertes - 0.5) < 1e-9);
assert.equal(M.energie(5.5, 600), 3300);
let s = 0; for (let i = 0; i < 1000; i++) s += M.pInst(5.5, i / 1000); assert.ok(Math.abs(s / 1000 - 5.5) < 1e-6);
for (let i = 0; i < 300; i++) { const r = M.mesure(12, 20, 22); assert.ok(Math.abs(r.eta - 0.917) < 0.01); }
for (const g of ['puissance', 'pertes', 'rendement', 'energie']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti1LiModele');
