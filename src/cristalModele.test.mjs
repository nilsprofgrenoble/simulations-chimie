import assert from 'node:assert/strict';
import * as M from './cristalModele.js';
const cle = p => p.join();
for (const g of ['a', 'b', 'classe-3']) {
  const L = M.glace(g, 700), P = M.glace(g, 100);
  assert.equal(L.length, 700); assert.equal(new Set(L.map(cle)).size, 700, 'aucune place prise deux fois');
  assert.deepEqual(L.slice(0, 100), P, 'le cristal grandit sans changer de forme');
  const S = new Set(M.glace(g, 601).map(cle)); for (const k of S) { const [a, b] = k.split(',').map(Number); assert(S.has(cle([-b, a + b])), 'symétrie d’ordre 6'); }
  const C = M.sel(g, 1500); assert.equal(new Set(C.map(cle)).size, 1500);
  assert.equal(M.estSodium(C[0]) !== M.estSodium([C[0][0] + 1, C[0][1], C[0][2]]), true, 'deux voisins sont des ions de signes contraires');
}
for (const n of [1, 2, 60, 5000]) { assert.equal(M.glace('x', n).length, n); assert.equal(M.sel('x', n).length, n); }
assert.deepEqual(M.sel('x', 300).slice(0, 50), M.sel('x', 50).slice(0, 50), 'le sel non plus ne change pas de forme');
assert.notDeepEqual(M.glace('a', 200), M.glace('b', 200), 'une forme par classe');
const nom = c => ({ '2gt-forces': 'Forces', '2gt-transformation-physique': 'Changements d’état' })[c];
const r = M.ranger([{ c: '2gt-forces', n: 3, j: '2026-12-01', s: 1 }, { c: 'palier-doigt', n: 2, j: '2026-12-02', s: 2 }, { c: '', n: 1, j: '2026-12-02', s: 2 }, { c: '2gt-forces', n: 4, j: '2026-12-03', s: 3 }], nom);
assert.deepEqual(r.map(x => x.nom), ['Forces', 'Changements d’état', 'Autres questions', 'Forces']);
assert.equal(r[0].coul, r[3].coul); assert.equal(M.total(r), 10); assert.equal(M.teintes(r).length, 10);
assert.deepEqual(M.legende(r).map(x => x.n), [7, 2, 1]); assert.deepEqual(M.etapes(r).map(x => x.fin), [1, 3, 4]);
assert.equal(M.enDernier(r, 1).at(-1).s, 1);
console.log('cristalModele : OK');
