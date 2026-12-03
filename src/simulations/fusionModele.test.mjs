import * as M from './fusionModele.js';
import assert from 'node:assert';
assert.deepEqual(M.plage(148, 0), { debut: 147.6, fin: 148 });
const p = M.plage(148, 0.03); assert.ok(Math.abs(p.fin - 145) < 1e-9 && Math.abs(p.debut - 138) < 1e-9);
assert.equal(M.etat(148, 0, 140), 'solide'); assert.equal(M.etat(148, 0, 149), 'liquide'); assert.equal(M.etat(148, 0.03, 142), 'pateux');
assert.ok(M.xT(M.Tx(0.3)) - 0.3 < 1e-12);
for (let i = 0; i < 3000; i++) {
  const d = M.tirageCorrection(); assert.equal(new Set(d.options).size, 4); assert.ok(d.options.includes(d.bonne));
  const c = M.tirageConclusion(); assert.equal(M.jugement(c.lecDebut, c.lecFin, c.b, M.PRODUIT.Tf).k, c.k, JSON.stringify(c));
}
console.log('fusionModele : OK');
