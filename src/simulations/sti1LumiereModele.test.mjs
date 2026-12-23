import assert from 'node:assert/strict';
import * as M from './sti1LumiereModele.js';
const pr = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t * Math.abs(b), `${a} au lieu de ${b}`);
pr(M.recue(M.PANNEAU.E, M.PANNEAU.S), M.PANNEAU.P); pr(M.rendement(M.PANNEAU.Pelec, M.PANNEAU.P), 0.2);
pr(M.incidence(40, 50), 1); pr(M.incidence(40, 0), Math.sin(40 * Math.PI / 180)); assert.equal(M.incidence(90, 95), 0);
pr(M.aire(M.D_MIN), 0.0201, 0.002); pr(M.irradiance(1000, M.aire(M.D_MIN)), 5e10, 0.01); pr(M.DECOUPE.P / M.DECOUPE.S, M.DECOUPE.E); pr(M.irradiance(1e-3, 1), 1000);
assert.ok(M.irradiance(1000, M.aire(M.diametre(100))) > M.SEUIL_COUPE); assert.ok(M.irradiance(1000, M.aire(M.diametre(90))) < M.SEUIL_COUPE);
assert.equal(M.echelon(1e7), 6); assert.equal(M.echelon(1.1e7), 7); assert.equal(M.echelon(100), 1); assert.equal(M.echelon(1e12), null);
assert.equal(M.sci(5e10).replace(/\u00a0/g, ' '), '5,0 × 10¹⁰'); assert.equal(M.sci(1e7, 1, true), '10⁷'); assert.equal(M.sci(9.96e6).replace(/\u00a0/g, ' '), '1,0 × 10⁷');
for (const g of ['puissance', 'rendement', 'laser']) for (let i = 0; i < 3000; i++) { const d = M.tirageDefi(g); assert.ok(d && d.genre === g && d.vrai > 0); if (g === 'rendement') assert.ok(d.vrai > 14 && d.vrai < 23); if (g === 'laser') assert.ok(d.vrai >= 4 && d.vrai <= 8 && d.E <= M.limiteLB(d.vrai) * 1.001 && d.E > M.limiteLB(d.vrai - 1)); }
console.log('sti1LumiereModele : OK');
