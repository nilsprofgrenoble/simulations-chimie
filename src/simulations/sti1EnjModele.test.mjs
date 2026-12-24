import assert from 'node:assert';
import * as M from './sti1EnjModele.js';
assert.strictEqual(M.energieWh(2000, 3), 6000);
assert.strictEqual(M.duree(500, 250), 2);
assert.strictEqual(M.enJoules(1000), 3.6e6);
assert.ok(Math.abs(M.chaine(0.9, 0.8) - 0.72) < 1e-12);
assert.strictEqual(M.rendement(200, 1000), 0.2);
for (const k of Object.keys(M.CONVERTISSEURS)) { const b = M.bilan(k, 1000); assert.ok(b.utile > 0 && b.pertes > 0 && Math.abs(b.utile + b.pertes - 1000) < 1e-9); assert.ok(M.TYPES.includes(M.CONVERTISSEURS[k].type)); }
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const g of ['energie', 'rendement', 'conversion', 'ordre']) { let d; for (let i = 0; i < 300; i++) { const e = M.tirageDefi(g, d, rnd); assert.ok(JSON.stringify(e) !== JSON.stringify(d)); d = e; if (g === 'rendement') { assert.ok(e.utile < e.recue && Math.abs(e.utile / e.recue * 100 - e.vrai) < 0.3); } if (g === 'ordre') assert.ok(M.ORDRES.includes(e.vrai)); } }
console.log('OK sti1EnjModele');
