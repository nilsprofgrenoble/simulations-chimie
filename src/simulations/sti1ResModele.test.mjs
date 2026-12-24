import assert from 'node:assert';
import * as M from './sti1ResModele.js';
assert.equal(M.force(200, 0.1), 20); assert.ok(Math.abs(M.epe(200, 0.1) - 1) < 1e-12);
assert.ok(Math.abs(M.vCapteur(200, 0.1, 0.5) - 2) < 1e-12);
assert.ok(Math.abs(M.duree(2) - 0.025) < 1e-12);
assert.ok(Math.abs(M.vCapteur(200, 0.1, 0.5, 0.4) - Math.sqrt(3.2)) < 1e-12);
assert.equal(M.vCapteur(100, 0.02, 0.5, 0.4), 0);
for (const f of [0, 0.4]) { const t = M.trajet(200, 0.1, 0.5, f), p = t.find(q => q.s >= M.D); assert.ok(Math.abs(p.v - M.vCapteur(200, 0.1, 0.5, f)) < 0.03, `${p.v}`); }
const court = M.trajet(100, 0.02, 0.5, 0.4); assert.ok(court.at(-1).s < M.D);
const b = M.bilan(200, 0.1, 0.5, 0.4, 0.5, Math.sqrt(3.2)); assert.ok(Math.abs(b.ec + b.perdue - 1) < 1e-9);
for (const g of ['force', 'epe', 'vitesse', 'lancer']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti1ResModele');
