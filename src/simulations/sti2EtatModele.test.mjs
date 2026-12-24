import assert from 'node:assert';
import * as M from './sti2EtatModele.js';
for (const [t, p] of M.EBULLITION) assert.ok(Math.abs(M.pLimite(t) / p - 1) < 1e-9);
assert.equal(M.etat(20, 1), 'liquide'); assert.equal(M.etat(-5, 1), 'solide'); assert.equal(M.etat(120, 1), 'gaz');
assert.equal(M.etat(110, 2), 'liquide'); assert.equal(M.etat(20, 0.01), 'gaz'); assert.equal(M.etat(-35, 0.00005), 'gaz'); assert.equal(M.etat(-10, 0.01), 'solide');
assert.deepEqual(M.paliers(0.2).map(Math.round), [8400, 66800, 83600, 452000, 16000]);
assert.equal(M.chauffe(0.2, 8400 + 33400).part, 0.5); assert.equal(M.chauffe(0.2, M.total(0.2)).t, 140); assert.equal(M.chauffe(0.2, 0).t, -20);
assert.ok(Math.abs(M.calorimetre(0.2, 40, 0.04).t - 20) < 0.05);
assert.equal(M.calorimetre(0.1, 10, 0.1).t, 0);
for (const g of ['etat', 'sensible', 'changement', 'total']) for (let i = 0; i < 500; i++) { const d = M.tirageDefi(g); assert.ok(typeof d.vrai === 'string' || d.vrai > 0); }
for (const [t, p] of M.CAS_ETAT) { assert.equal(M.etat(t + 2, p), M.etat(t - 2, p)); assert.equal(M.etat(t, p * 1.2), M.etat(t, p / 1.2)); }
console.log('OK sti2EtatModele');
