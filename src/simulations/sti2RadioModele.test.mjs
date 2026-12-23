import assert from 'node:assert/strict';
import * as M from './sti2RadioModele.js';

assert.equal(M.activite(800, 0, 110), 800);
assert.equal(M.activite(800, 110, 110), 400);
assert.equal(M.activite(800, 220, 110), 200);
assert.equal(M.comptage(M.CONTROLE.N, M.CONTROLE.duree), 1500);
assert.equal(M.restant(3), 0.125);
assert.equal(M.horloge(0), '8\u00a0h\u00a000');
assert.equal(M.horloge(220), '11\u00a0h\u00a040');
assert.equal(M.passe('a', 'papier'), false);
assert.equal(M.passe('b', 'papier'), true);
assert.equal(M.passe('b', 'alu'), false);
assert.equal(M.passe('g', 'alu'), true);
assert.equal(M.passe('g', 'plomb'), 'attenue');
for (const g of ['comptage', 'restante', 'demivie']) for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefi(g);
  assert.ok(Number.isFinite(d.vrai) && d.vrai > 0, g);
  if (g === 'comptage') assert.equal(d.N / d.duree, d.vrai);
  else if (g === 'restante') assert.ok(Math.abs(M.activite(d.A0, d.t, M.SOURCES[d.s].th) - d.vrai) < 1e-9 * d.A0);
  else assert.ok(Math.abs(d.t / d.n - d.vrai) < 1e-9);
}
console.log('sti2RadioModele : tous les tests passent');
