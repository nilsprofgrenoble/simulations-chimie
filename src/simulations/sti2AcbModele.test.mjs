import assert from 'node:assert';
import * as M from './sti2AcbModele.js';
assert.ok(Math.abs(M.concH(4.2) - 6.31e-5) < 1e-7);
assert.ok(Math.abs(M.pHde(1e-5) - 5) < 1e-9);
for (const pH of [2.3, 4.2, 5.6, 8.1, 11.5, 13]) {
  assert.ok(Math.abs(M.pHDilue(pH, 1) - pH) < 1e-6, `F=1 ${pH}`);
  let avant = pH;
  for (let n = 1; n <= 9; n++) { const p = M.pHDilue(pH, 10 ** n); assert.ok(pH < 7 ? p > avant - 1e-9 && p < 7 : p < avant + 1e-9 && p > 7, `${pH} ${n} ${p}`); avant = p; }
  assert.ok(Math.abs(avant - 7) < 0.02);
}
assert.ok(Math.abs(M.pHDilue(4.2, 10) - 5.2) < 0.01);
assert.equal(M.equation('h3o', 'hco3'), 'H₃O⁺ + CO₃²⁻ → H₂O + HCO₃⁻');
assert.equal(M.equation('no3', 'h3o'), 'HNO₃ + H₂O → NO₃⁻ + H₃O⁺');
assert.equal(M.equation('h3o', 'nh4'), 'H₃O⁺ + NH₃ → H₂O + NH₄⁺');
for (let i = 0; i < 3000; i++) for (const g of ['conc', 'ph', 'role']) { const d = M.tirageDefi(g); if (g !== 'role') assert.ok(Number.isFinite(d.vrai) && d.vrai > 0); else assert.ok(d.vrai); }
console.log('OK', M.sci(M.concH(4.2)), M.pHDilue(4.2, 10).toFixed(2), M.pHDilue(4.2, 1000).toFixed(2), M.pHDilue(12, 100).toFixed(2));
