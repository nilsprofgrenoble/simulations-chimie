import test from 'node:test';
import assert from 'node:assert/strict';
import { methodeTangentes, ecartPenteB } from './methodeTangentes.js';

// courbe symétrique autour de V = 10 : pH = 7 + 3·tanh((V-10)/1.2)
const V = Array.from({ length: 41 }, (_, k) => k * 0.5);
const pH = V.map(v => 7 + 3 * Math.tanh((v - 10) / 1.2));
test('équivalence trouvée au milieu d\'une courbe symétrique', () => {
  const iA = V.indexOf(7), iB = V.indexOf(13);
  const r = methodeTangentes(V, pH, iA, iB);
  assert.ok(r && r.eq);
  assert.ok(Math.abs(r.eq.x - 10) < 0.15, 'V_eq ' + r.eq.x);
  assert.ok(Math.abs(r.eq.y - 7) < 0.2);
});
test('sans B : seulement la première tangente', () => {
  const r = methodeTangentes(V, pH, 10, null);
  assert.ok(r && r.B === null && r.eq === null && isFinite(r.p));
});
test('B identique à A ou tangentes confondues : pas d\'équivalence', () => {
  assert.equal(methodeTangentes(V, pH, 10, 10).eq, null);
  const droite = V.map(v => 2 * v + 1);
  assert.equal(methodeTangentes(V, droite, 5, 20).eq, null);
});
test('données invalides', () => {
  assert.equal(methodeTangentes(V, pH, null, null), null);
  assert.equal(methodeTangentes([1], [1], 0, null), null);
});
test('ordre indifférent et points non triés', () => {
  const idx = V.map((_, k) => k).reverse();
  const x = idx.map(k => V[k]), y = idx.map(k => pH[k]);
  const r = methodeTangentes(x, y, x.indexOf(13), x.indexOf(7));
  assert.ok(r.eq && Math.abs(r.eq.x - 10) < 0.2);
});
test('écart de pente en B', () => {
  const r = methodeTangentes(V, pH, V.indexOf(7), V.indexOf(13));
  assert.ok(ecartPenteB(r) < 0.35);
  const loin = methodeTangentes(V, pH, V.indexOf(7), V.indexOf(10));
  assert.ok(ecartPenteB(loin) > 0.35);
});
import { construireTangentes, indexProche } from './methodeTangentes.js';
test('construction enregistrée par abscisses', () => {
  const r = construireTangentes(V, pH, { xa: 7.1, xb: 12.9 });
  assert.ok(r && r.eq && Math.abs(r.eq.x - 10) < 0.2);
  assert.equal(indexProche(V, 7.1), V.indexOf(7));
  assert.equal(construireTangentes(V, pH, null), null);
  assert.equal(construireTangentes(V, pH, { xa: 7, xb: null }).B, null);
});
