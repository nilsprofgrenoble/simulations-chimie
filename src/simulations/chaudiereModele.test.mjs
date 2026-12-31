import assert from 'node:assert/strict';
import { chaudiere, COMBUSTIBLES } from './chaudiereModele.js';
const proche = (a, b, t = 0.005) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} ≠ ${b}`);
const v = chaudiere({ qmh: 500, te: 20, vapeur: true, eta: 0.9, comb: 'gaz' });
proche(v.qm, 0.1389); proche(v.P1, 46440); proche(v.P2, 313900); proche(v.P, 360300); proche(v.Pcomb, 400400); proche(v.qh, 40.04);
const e = chaudiere({ qmh: 1800, te: 20, ts: 80, vapeur: false, eta: 0.9, comb: 'fioul' });
proche(e.P, 125400); assert.equal(e.P2, 0); proche(e.qh, 125400 / 0.9 / 42.6e6 * 3600);
proche(e.Pcomb, e.P + e.pertes, 1e-9);
for (const comb of Object.keys(COMBUSTIBLES)) for (const qmh of [100, 3000]) for (const eta of [0.7, 0.95]) for (const vapeur of [true, false]) {
  const r = chaudiere({ qmh, te: 60, ts: 65, vapeur, eta, comb });
  assert.ok(r.qh > 0 && Number.isFinite(r.qh) && r.Pcomb > r.P);
}
console.log('chaudiereModele : OK');
