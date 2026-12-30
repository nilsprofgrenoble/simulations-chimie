import assert from 'node:assert/strict';
import * as M from './cristalModele.js';
import * as G from './geode/formes.js';
const cle = p => p.join();
for (const g of ['a', 'b', 'classe-3']) {
  const L = M.glace(g, 700), P = M.glace(g, 100);
  assert.equal(L.length, 700); assert.equal(new Set(L.map(cle)).size, 700, 'aucune place prise deux fois');
  assert.deepEqual(L.slice(0, 100), P, 'le cristal grandit sans changer de forme');
  const S = new Set(M.glace(g, 601).map(cle)); for (const k of S) { const [a, b] = k.split(',').map(Number); assert(S.has(cle([-b, a + b])), 'symétrie d’ordre 6'); }
}
for (const n of [1, 2, 60, 5000]) { assert.equal(M.glace('x', n).length, n); }
assert.notDeepEqual(M.glace('a', 200), M.glace('b', 200), 'une forme par classe');
const nom = c => ({ '2gt-forces': 'Forces', '2gt-transformation-physique': 'Changements d’état' })[c];
const r = M.ranger([{ c: '2gt-forces', n: 3, j: '2026-12-01', s: 1 }, { c: 'palier-doigt', n: 2, j: '2026-12-02', s: 2 }, { c: '', n: 1, j: '2026-12-02', s: 2 }, { c: '2gt-forces', n: 4, j: '2026-12-03', s: 3 }], nom);
assert.deepEqual(r.map(x => x.nom), ['Forces', 'Changements d’état', 'Autres questions', 'Forces']);
assert.equal(r[0].coul, r[3].coul); assert.equal(M.total(r), 10); assert.equal(M.teintes(r).length, 10);
assert.deepEqual(M.legende(r).map(x => x.n), [7, 2, 1]); assert.deepEqual(M.etapes(r).map(x => x.fin), [1, 3, 4]);
assert.deepEqual(M.legende(r, [{ chap: '2gt-forces', nom: 'Forces', e: 9 }, { chap: 'z', nom: 'Z', e: 4 }]).map(x => [x.nom, x.n, x.e]), [['Forces', 7, 9], ['Changements d’état', 2, 0], ['Autres questions', 1, 0], ['Z', 0, 4]]);
assert.equal(M.enDernier(r, 1).at(-1).s, 1);
assert.deepEqual(r.map(x => x.rang), [0, 1, 2, 3]); assert.equal(M.legende(r)[1].pierre, 'Améthyste');
// Géode
assert(Math.abs(G.INCLINAISON * 180 / Math.PI - 51.8) < .1, 'inclinaison des faces du quartz');
for (const g of ['a', 'classe-3']) {
  const mods = G.cristaux(g), l = Array.from({ length: 150 }, (_, i) => ({ n: 1 + i * 7 % 60 })), T = G.touffes(g, l, mods);
  assert(mods.every(m => m.plans.length === 13 && m.volume > 0 && m.pos.length % 9 === 0));
  T.forEach((t, i) => { const v = t.cristaux.reduce((x, c) => x + c.e ** 3 * mods[c.m].volume, 0); assert(Math.abs(v / l[i].n / .064 - 1) < 1e-9, 'volume proportionnel aux bonnes réponses'); assert(t.cristaux.every(c => [c.pos.x, c.pos.y, c.pos.z, c.axe.x].every(Number.isFinite))); });
  assert.equal(JSON.stringify(G.touffes(g, l.slice(0, 20), mods)), JSON.stringify(T.slice(0, 20)), 'la géode grandit sans changer de forme');
}
// Étoiles : la pyrite
const lieux = k => ({ '1:a': ['2gt-forces'], '1:b': ['x', '2gt-transformation-physique', '2gt-forces'], '1:c': ['2gt-transformation-physique'] })[k] || [];
const P = M.parChapitre([{ k: '1:a', e: 5 }, { k: '1:b', e: 3 }, { k: '1:c', e: 90 }, { k: '1:z', e: 1 }, { k: '1:a', e: 0 }], [{ chap: '2gt-forces' }], lieux, nom);
assert.deepEqual(P, [{ chap: '2gt-transformation-physique', nom: 'Changements d’état', e: 90 }, { chap: '2gt-forces', nom: 'Forces', e: 8 }, { chap: '', nom: 'Autres exercices', e: 1 }]); assert.equal(M.totalEtoiles(P), 99);
{ const C = [{ n: 30, chap: 'a' }, { n: 10, chap: 'b' }, { n: 10, chap: 'a' }], mods = G.cristaux('g'), T = G.touffes('g', C, mods);
  for (const f of [1, 400]) { const E = [{ chap: 'a', e: 40 * f }, { chap: 'b', e: 2 * f }, { chap: 'c', e: 7 * f }], K = G.cubes('g', C, E, T), vol = i => K.filter(k => k.i === i).reduce((v, k) => v + k.e ** 3, 0), t = vol(0) + vol(1) + vol(2) + vol(-1);
    for (const [i, e] of [[0, 30], [2, 10], [1, 2], [-1, 7]]) assert(Math.abs(vol(i) / t - e / 49) < 1e-9, 'volume de pyrite proportionnel aux étoiles');
    assert(K.every(k => [k.pos.x, k.pos.y, k.pos.z, k.e].every(Number.isFinite) && k.e < 1), 'cubes de taille raisonnable'); }
  assert.equal(G.cubes('g', [], [{ chap: 'a', e: 3 }], []).length, 1, 'des étoiles sans aucune séance'); }
for (const s of [1, -1]) { const q = G.coquille(s); assert(q.pos.every(Number.isFinite) && Math.max(...q.idx) < q.pos.length / 3); }
console.log('cristalModele : OK');
