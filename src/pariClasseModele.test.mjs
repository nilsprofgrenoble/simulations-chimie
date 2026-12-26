import assert from 'node:assert/strict';
import { N, analyserPariPH, complet } from './pariModele.js';
import { nettoyer, mediane, bilan, parisExemple } from './pariClasseModele.js';

const plat = v => Array(N).fill(v);
assert.equal(nettoyer(null, 14).length, 0);
assert.equal(nettoyer([plat(1), plat(1).slice(1), [...plat(1).slice(1), null], 'x', plat(1e300)], 14).length, 2);
assert.equal(nettoyer([plat(1e300), plat(-5)], 14)[0][0], 14);
assert.equal(mediane([]), null);
assert.equal(mediane([plat(1), plat(2), plat(14)])[50], 2);
assert.equal(mediane([plat(1), plat(2), plat(4), plat(14)])[0], 3);

const ref = v => 3 + 9 / (1 + Math.exp(-(v - 16) * 3));
const retours = t => analyserPariPH(t, { ref, VE: 16, xMax: 25 }).map(c => ({ cle: c.cle, ok: c.ok, titre: c.cle, txt: c.code }));
const juste = Array.from({ length: N }, (_, i) => ref(i / 4));
const b = bilan([juste, juste, plat(3), plat(3), plat(9)], retours), saut = b.find(x => x.cle === 'saut');
assert.deepEqual([saut.ok, saut.total, saut.frequente.txt, saut.frequente.nb], [2, 5, 'descend', 3]);
assert.equal(bilan([juste], retours).every(x => x.ok === 1 && x.frequente === null), true);

// L'exemple : tracés complets, dans le graphique, variés, toujours les mêmes
const ex = parisExemple(ref, 25, 14);
assert.equal(ex.length, 24);
assert.ok(ex.every(t => complet(t) && t.every(v => v >= 0 && v <= 14)));
assert.deepEqual(ex, parisExemple(ref, 25, 14));
assert.ok(bilan(ex, retours).every(x => x.ok > 0 && x.ok < 24));
console.log('pariClasseModele : OK', bilan(ex, retours).map(x => `${x.cle} ${x.ok}/${x.total}`).join(', '));
