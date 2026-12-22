// node src/simulations/acideStlModele.test.mjs
import assert from 'node:assert/strict';
import * as A from './acideStlModele.js';
const pres = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const x1 = (C, K) => (-K + Math.sqrt(K * K + 4 * K * C)) / 2;           // calcul indépendant : h² + K·h − K·C = 0 (eau négligée)

pres(A.phAcide(1e-2, null), 2, 0.001); pres(A.phAcide(1e-3, null), 3, 0.001); pres(A.phSoude(1e-2), 12, 0.001);
for (const [C, p] of [[1e-2, 4.8], [1e-3, 4.8], [1e-4, 4.8], [1e-2, 3.8], [1e-1, 3.8]]) {
  pres(A.phAcide(C, p), -Math.log10(x1(C, 10 ** -p)), 0.002); pres(A.alpha(C, p), x1(C, 10 ** -p) / C, 0.001);
}
// Valeurs écrites dans le parcours
assert.deepEqual([[1e-2, 'etha'], [1e-3, 'etha'], [1e-4, 'etha'], [1e-2, 'form']].map(([C, i]) => A.lirePh(A.phAcide(C, A.ACIDES[i].pKa))), [3.41, 3.93, 4.49, 2.93]);
assert.deepEqual([1e-2, 1e-3, 1e-4].map(C => Math.round(100 * A.alphaMesure(C, 4.8))), [4, 12, 32]);
assert.equal(Math.round(100 * A.alphaMesure(1e-2, 3.8)), 12);
assert.equal(A.dissociees(A.alpha(1e-2, 4.8)), 1); assert.equal(A.dissociees(A.alpha(1e-2, 3.8)), 3); assert.equal(A.dissociees(A.alpha(1e-4, 4.8)), 8); assert.equal(A.dissociees(1), 25);
assert.equal(A.sci(3.89e-4), '3,9 × 10⁻⁴'); assert.equal(A.sci(9.97e-3), '1,0 × 10⁻²'); assert.equal(A.sci(0.1), '1,0 × 10⁻¹');
// α augmente quand on dilue et quand le pKa diminue
for (const p of [3.8, 4.8, 7.5]) for (let i = 1; i < A.CONCS.length; i++) assert.ok(A.alpha(A.CONCS[i], p) > A.alpha(A.CONCS[i - 1], p));
// Défis : fort et faible toujours nettement séparés, valeurs dans les bornes
for (let i = 0; i < 4000; i++) for (const t of ['nature', 'alpha']) {
  const d = A.nouveauDefiAcide(t), a = A.alphaDefi(d);
  if (d.fort) assert.ok(Math.abs(a - 100) < 1.5, JSON.stringify(d)); else assert.ok(a > 1.5 && a < 57, `${a} ${JSON.stringify(d)}`);
  if (t === 'alpha') pres(a / (100 * A.alpha(d.C, d.pKa)), 1, 0.013);
}
console.log('acideStlModele : tous les tests passent');
