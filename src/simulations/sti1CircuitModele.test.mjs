import assert from 'node:assert/strict';
import * as M from './sti1CircuitModele.js';
const s = M.etat(5); assert.deepEqual([s.il, s.ibat, s.ppv, s.pl, s.pbat, s.ur, s.pr, s.pled], [1.5, 3.5, 60, 18, 42, 3, 4.5, 13.5]);
assert.equal(M.etat(1.5).ibat, 0); assert.equal(M.etat(0).ibat, -1.5); assert.equal(M.etat(0).pbat, -18);
assert.equal(M.etat(0, 'reduit').il, 0.5); assert.equal(M.etat(2, 'eteint').ibat, 2);
for (const e of Object.keys(M.ECLAIRAGES)) for (let i = 0; i <= 5; i += 0.5) {
  const x = M.etat(i, e); assert.equal(x.ppv, x.pbat + x.pl); assert.equal(x.pl, x.pr + x.pled);
  if (x.il) assert.equal(x.ur + x.uled, M.E);
}
const j = M.journee(); assert.deepEqual([j.pJ, j.pN, j.eJ, j.eN, j.bilan, j.pmoy], [42, -18, 168, -144, 24, 2]);
assert.equal(M.role(3), 'reçoit'); assert.equal(M.role(-3), 'fournit');
for (const g of ['noeud', 'role', 'energie']) for (let i = 0; i < 500; i++) {
  const d = M.tirageDefi(g); assert.ok(g === 'role' ? ['recoit', 'fournit'].includes(d.vrai) : Number.isFinite(d.vrai) && d.vrai !== 0);
}
console.log('sti1CircuitModele : OK');
