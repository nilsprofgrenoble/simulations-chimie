// node src/encoreModele.test.mjs
import assert from 'node:assert/strict';
import * as E from './encoreModele.js';

const arrondi = p => p.map(v => Math.round(v * 1e6) / 1e6);
for (const a of E.ENCORE) {
  assert.equal(a.items.length, 8, a.cle);
  assert.equal(a.items.filter(x => x.v).length, 4, `${a.cle} : l’idée marche une fois sur deux`);
  for (let n = 0; n < 256; n++) {
    const rep = a.items.map((_, i) => !!(n >> i & 1));
    assert.deepEqual(E.decoderEncore(a, arrondi(E.coderEncore(a, rep))), rep);
  }
  const b = E.bilanEncore(a, [E.coderEncore(a, a.items.map(x => x.v)), E.coderEncore(a, a.items.map(() => true))]);
  assert.equal(b.total, 2); assert.equal(b.sansFaute, 1); assert.equal(b.items.filter(x => x.justes === 2).length, 4);
}
assert.equal(E.BILANS.length, 4);
for (const a of E.BILANS) {
  assert.equal(a.sujets.length, 5);
  for (const s of a.sujets) assert(s.avant.q !== s.apres.q && s.avant.ok !== s.avant.idee && s.apres.ok !== s.apres.idee);
  for (let n = 0; n < 243; n++) {
    const rep = a.sujets.map((_, i) => Math.floor(n / 3 ** i) % 3);
    assert.deepEqual(E.decoderBilan(a, arrondi(E.coderBilan(a, rep))), rep);
  }
  const b = E.bilanBilan(a, E.exemplesBilan(a));
  assert.equal(b.total, 24);
  for (const s of b.sujets) assert.equal(s.juste + s.idee + s.nsp, 24);
}
const boite = new Map(), st = { getItem: k => boite.get(k) ?? null, setItem: (k, v) => boite.set(k, v) };
E.garderBilan({ memo: 'a', chap: 'forces', classe: '2de 3', total: 30, idees: [17, 1, 2, 3, 4], date: 1 }, st);
E.garderBilan({ memo: 'a', chap: 'forces', classe: '2de 3', total: 31, idees: [18, 1, 2, 3, 4], date: 2 }, st);
E.garderBilan({ memo: 'b', chap: 'forces', classe: '2de 4', total: 20, idees: [9, 1, 2, 3, 4], date: 3 }, st);
assert.equal(E.lireBilans(st).length, 2);
assert.equal(E.avantDe('forces', '2de 3', st).total, 31);
assert.equal(E.avantDe('circuits', '2de 3', st), null);
assert.ok(E.avantsDe('forces', '2de 3', st).length >= 1);
console.log('encoreModele : OK');
