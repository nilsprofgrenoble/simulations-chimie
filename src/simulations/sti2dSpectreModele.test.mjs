import assert from 'node:assert';
import * as M from './sti2dSpectreModele.js';
const pres = (a, b, t = 0.006) => assert(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
let e = M.extremes(M.NOTE_DC); pres(e.min, 0.34); pres(e.max, 3.66);
e = M.extremes({ ...M.NOTE_DECALEE, dc: 2 }); pres(e.min, 0.82); pres(e.max, 3.28);
// deux formes différentes, même spectre
for (const s of [M.NOTE_DC, { ...M.NOTE_DECALEE, dc: 2 }]) { const x = M.analyser(s); pres(x.dc, 2, 1e-9); x.a.forEach((v, i) => pres(v, M.AMP[i], 1e-9)); }
assert(Math.max(...M.trace(M.NOTE, 0.004).map(([t, v]) => Math.abs(v - M.u(M.NOTE_DECALEE, t)))) > 0.5);
pres(M.analyser(M.son(250, [1], -2)).dc, 2, 1e-9);                                    // valeur absolue
pres(M.u(M.NOTE, 0.0007), M.u(M.NOTE, 0.0047), 1e-9); pres(M.u(M.TIMBRE_B, 0.0011), M.u(M.TIMBRE_B, 0.0051), 1e-9);
assert.deepEqual(M.intervalle(M.NOTE_DC), [250, 1250]);
assert.deepEqual(M.raies(M.transmettre(M.NOTE_DC, ...M.TELEPHONE)).map(r => r.f), [500, 750, 1000, 1250]);
assert.equal(M.transmettre(M.NOTE_DC, 300, 3400).dc, 0); assert(M.estPur(M.PUR) && !M.estPur(M.NOTE));
assert.equal(M.frequence(M.transmettre(M.NOTE, 300, 3400)), 250); assert.equal(M.frequence(M.son(250, [0, 1, 0, 0.5])), 500); assert.equal(M.frequence(M.son(250, [0])), null);
for (const g of ['frequence', 'spectre', 'associer']) for (let i = 0; i < 5000; i++) {
  const d = M.tirageDefi(g); assert(Number.isFinite(d.vrai));
  if (g === 'frequence') pres(M.u(d.s, 0.0003), M.u(d.s, 0.0003 + 1 / d.vrai), 1e-9);
  if (g === 'associer') { assert.equal(d.choix.length, 3); assert.equal(d.choix[d.vrai].k, d.bon); const sp = d.choix.map(c => JSON.stringify([c.s.dc, M.raies(c.s)])); assert.equal(new Set(sp).size, 3); }
}
console.log('sti2dSpectreModele : OK');
