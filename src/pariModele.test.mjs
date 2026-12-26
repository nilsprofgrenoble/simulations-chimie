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
// concentration inconnue : la place du saut n'est pas jugée
assert.equal(P.analyserPariPH(tr(v => (v < 6 ? 3 : 12)), { ...o, VE: null }).map(c => c.code).join(','), 'juste,juste,juste');
assert.equal(P.analyserPariPH(tr(v => 3 + v * 0.38), { ...o, VE: null }).map(c => c.code)[1], 'aucun');

// conductimétrie (précipitation)
const C = await import('./simulations/conductimetrieTstlModele.js');
const ref = v => C.sigma({ cation: 'Na', cA: 0.040, VB: v }), so = { ref, VE: C.volumeEquivalent(0.040), xMax: 25, yMax: 100 };
const cs = f => P.analyserPariSigma(tr(f), so).map(c => c.code).join(',');
assert.equal(so.VE, 16); assert.equal(cs(ref), 'juste,juste,juste');
assert(Math.abs(P.coude(tr(v => (v < 9 ? 50 : 50 + 6 * (v - 9))), 25) - 9) < 0.5);
assert.equal(cs(v => (v < 8 ? 50 : 50 + 4 * (v - 8))), 'juste,monte,tot');
assert.equal(cs(v => (v < 21 ? 50 : 50 + 12 * (v - 21))), 'juste,juste,tard');
assert.equal(cs(() => 50), 'juste,juste,plat');
assert.equal(cs(v => 2 + v), 'nul,monte,plat');
assert.equal(cs(v => 120 - 4 * v), 'haut,descend,descend');
assert.equal(cs(v => (v < 16 ? 50 - 2.5 * v : 10 + 6 * (v - 16))), 'juste,descend,juste');

// potentiométrie
const T = await import('./simulations/tptModele.js');
const sit = T.situation(T.SIT_GUIDE), E = v => T.etat(sit, v).E, po = { ref: E, xMax: 25 };
const cp = f => P.analyserPariPot(tr(f), po).map(c => c.code).join(',');
assert.equal(cp(E), 'juste,juste,juste');
assert.equal(cp(v => (v < 5 ? 0.6 : 1.4)), 'juste,juste,juste');
assert.equal(cp(v => 0.6 + v * 0.03), 'juste,aucun,juste');
assert.equal(cp(v => 1.4 - v * 0.03), 'haut,descend,bas');
assert.equal(cp(() => 0.1), 'bas,aucun,bas');
console.log('pariModele : OK');
