import assert from 'node:assert';
import * as M from './sti2ProtModele.js';
assert.strictEqual(M.effet(0.2), 'rien de perceptible'); assert.strictEqual(M.effet(10), 'on ne peut plus lâcher prise'); assert.strictEqual(M.effet(45), 'fibrillation du cœur (après 5 s)');
assert.strictEqual(M.coupure(['bouilloire', 'radiateur']), 'disjoncteur'); assert.strictEqual(M.coupure(['lampe'], 40), 'differentiel'); assert.strictEqual(M.coupure(['lampe', 'bouilloire']), null);
assert.ok(Math.abs(M.courant(['bouilloire', 'radiateur']) - 18.7) < 1e-9);
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const g of ['total', 'fuite', 'qui', 'seuil']) { let d; for (let i = 0; i < 300; i++) { const e = M.tirageDefi(g, d, rnd); assert.ok(e && JSON.stringify(e) !== JSON.stringify(d)); d = e; if (g === 'fuite') assert.ok(Math.abs((e.aller - e.retour) * 1000 - e.vrai) < 0.01); } }
console.log('OK sti2ProtModele');
