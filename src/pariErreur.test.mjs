import assert from 'node:assert/strict';
import { juger, lireParis, ecrirePari } from './pariErreur.js';
const q = { type: 'qcm', choix: ['a', 'b', 'c', 'd'], bonne: 0 };
const r = l => l.map(choix => ({ choix }));
assert.deepEqual(juger(q, 1, r([0, 1, 1, 2])), { vu: true, k: 2, n: 4, top: 1 });
assert.deepEqual(juger(q, 3, r([0, 1, 1, 2])), { vu: false, k: 2, n: 4, top: 1 });
assert.equal(juger(q, 2, r([1, 2])).vu, true);           // ex æquo
assert.equal(juger(q, 1, r([0, 0])).top, null);          // personne ne s'est trompé
const m = new Map(), st = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
ecrirePari('x', 2, st); assert.deepEqual(lireParis(st), { x: 2 });
ecrirePari('x', null, st); assert.deepEqual(lireParis(st), {});
console.log('OK : pari du professeur');
