import assert from 'node:assert';
import * as P from './pariModele.js';
import * as M from './simulations/titragePhModele.js';
const X = 25, tr = f => Array.from({ length: P.N }, (_, i) => f(i / (P.N - 1) * X));
// peindre : dans les deux sens, repasser remplace, une colonne seule
let t = P.peindre(P.traceVide(), [0, 2], [25, 12], X);
assert(P.complet(t)); assert.equal(t[0], 2); assert.equal(t[100], 12); assert.equal(t[50], 7);
assert.deepEqual(P.peindre(P.traceVide(), [25, 12], [0, 2], X), t);
t = P.peindre(t, [10, 1], [10, 9], X); assert.equal(t[40], 9); assert.equal(t[39], 5.9);
// combler et trous
let u = P.peindre(P.traceVide(), [0.75, 3], [10, 3], X); assert.equal(u[0], null); u = P.combler(u); assert.equal(u[0], 3); assert.equal(u[60], null);
assert.deepEqual(P.trous(u, X), [[10, 25]]); assert(P.vide(P.combler(P.traceVide()))); assert(!P.complet(u));
assert(P.traceValide(u) && !P.traceValide([1]) && !P.traceValide(null));
// analyse
const p = { acide: 'etha', C0: 0.080, V0: 20, Cb: 0.100 }, o = { ref: v => M.pHa(p, v), VE: M.volumeEq(p), xMax: X };
const codes = f => P.analyserPariPH(tr(f), o).map(c => c.code).join(',');
assert.equal(codes(o.ref), 'juste,juste,juste');
assert.equal(codes(v => 3 + v * 0.38), 'juste,aucun,juste');
assert.equal(codes(v => (v < 8 ? 3 : 12)), 'juste,tot,juste');
assert.equal(codes(v => (v < 21 ? 3 : 12)), 'juste,tard,juste');
assert.equal(codes(v => 12 - v * 0.3), 'pas-acide,descend,bas');
assert.equal(codes(v => (v < 16 ? 1 : 14)), 'bas,juste,haut');
assert.equal(codes(() => 7), 'pas-acide,descend,bas');
for (const x of [15, 16, 17]) assert.equal(codes(v => (v < x ? 3 : 12)), 'juste,juste,juste');
console.log('pariModele : OK');
