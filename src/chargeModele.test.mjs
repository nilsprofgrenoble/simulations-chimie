// node src/chargeModele.test.mjs
import assert from 'node:assert/strict';
import * as C from './chargeModele.js';
const arrondi = t => t.map(v => Math.round(v * 1e6) / 1e6);
// sens de la force sur une charge positive, et 1/d²
assert(C.force([{ x: 100, y: 100, s: 1 }], 200, 100)[0] > 0); assert(C.force([{ x: 100, y: 100, s: -1 }], 200, 100)[0] < 0);
const n = d => Math.hypot(...C.force([{ x: 0, y: 0, s: 1 }], d, 0)); assert(Math.abs(n(100) / n(200) - 4) < 1e-9);
// deux charges : les forces s'ajoutent
const q = C.CHARGES[2].charges, somme = q.map(c => C.force([c], 240, 60)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]); C.force(q, 240, 60).forEach((v, i) => assert(Math.abs(v - somme[i]) < 1e-9));
assert(Math.hypot(...C.dessinee([1e6, 0], 30)) <= 30); assert.deepEqual(C.dessinee([0, 0], 30), [0, 0]);
const dans = ([x, y], z) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3];
for (const a of C.CHARGES) {
  assert.match(a.cle, /^[a-z0-9-]{1,110}-doigt$/);
  const zones = C.zonesJustes(a); assert(JSON.stringify(zones).length < (a.pareils ? 20000 : 12000), `${a.cle} ${JSON.stringify(zones).length}`);
  assert(C.reussi(a.charges, a.charges.map(C.arrondir)));
  if (!a.masse) assert(C.juger(a.charges, a.charges.map(c => ({ ...c, s: -c.s }))).every(j => j.code === 'signe'));
  // le serveur (zones) et le site jugent pareil
  let ok = 0;
  for (let i = 0; i < 20000; i++) {
    const r = a.charges.map(c => C.arrondir({ x: C.borner(c.x + (Math.random() - 0.5) * 150, 0, 480), y: C.borner(c.y + (Math.random() - 0.5) * 150, 0, 380), s: a.masse || Math.random() < 0.9 ? c.s : -c.s })).reduce((l, x) => C.poser(l, x, a), []);
    const t = arrondi(C.coderReperes(r, a)); assert.deepEqual(C.decoderReperes(t, a), a.pareils ? r : [...r].sort((x, y) => y.s - x.s));
    const j = C.reussi(a.charges, r); ok += j; assert.equal(zones.some(z => dans(t, z)), j);
  }
  assert(ok > 500);
  const b = C.bilanCharge(a, C.exemplesCharge(a).map(t => C.decoderReperes(t, a))); assert(b.total === 24 && b.reussis > 0 && b.reussis < 24);
}
for (let i = 0; i < 300; i++) for (const a of C.CHARGES) {
  const l = C.boiteAuHasard(a); assert(l.length === a.charges.length && l.every(c => c.x >= 70 && c.x <= 410 && c.y >= 70 && c.y <= 310));
  if (a.masse) assert(l.every(c => c.s === -1)); else if (l.length === 2 && !a.pareils) assert(l[0].s === -l[1].s);
}
console.log('chargeModele : OK');
