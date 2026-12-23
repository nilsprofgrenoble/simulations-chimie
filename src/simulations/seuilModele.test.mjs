// Test du banc à contrainte imposée (node src/simulations/seuilModele.test.mjs)
import assert from 'node:assert/strict';
import { BANC, gammaSous, coule, G_MES, T_MES, MODELES, AJUSTEMENTS } from './seuilModele.js';
import { tauHB } from './rheoCourbesModele.js';

const d = BANC.dentifrice;
assert.equal(gammaSous(0, d), 0);
assert.equal(gammaSous(d.tau0, d), 0);
assert.ok(!coule(80, d) && coule(150, d), 'seuil du dentifrice');
assert.ok(coule(1, BANC.miel), 'le miel coule sous la plus faible poussée');
for (const p of Object.values(BANC)) for (let t = p.tau0 + 1; t <= p.tauMax; t += 7) assert.ok(Math.abs(tauHB(gammaSous(t, p), p) - t) < 1e-6, 'inverse de Herschel-Bulkley');
assert.equal(G_MES.length, T_MES.length);
for (const m of MODELES) { const a = AJUSTEMENTS[m.id]; assert.ok(a && a.ecart < 6 && a.seuil > 80 && a.seuil < 200, m.id); }
assert.ok(AJUSTEMENTS.bingham.seuil - AJUSTEMENTS.hb.seuil > 30, 'les seuils diffèrent selon le modèle');
assert.equal(AJUSTEMENTS.expo.q.a - AJUSTEMENTS.expo.q.b, AJUSTEMENTS.expo.seuil);
console.log('OK seuilModele');
