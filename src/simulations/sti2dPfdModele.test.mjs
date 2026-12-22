// Contrôle du modèle de la simulation 470 (PFD, terminale STI2D).
import assert from 'node:assert';
import * as M from './sti2dPfdModele.js';
assert.equal(M.M * M.A_DEM, 3000);
assert.equal(M.resistances(M.V_DEM), M.F_RES);                     // même valeur que la voiture de 1re à 20 m/s
for (const [v, f] of M.MESURES_AIR) assert.ok(Math.abs(f / (v * v) - M.K_AIR) < 0.012, `mesure ${v}`);
assert.ok(Math.abs(M.wPoids(8, 1.5) - 117.72) < 0.01);
assert.ok(Math.abs(M.frottSolide(8, 1.5, 4, 3) - M.COLIS.f) < 0.05);
assert.ok(Math.abs(M.toboggan(M.COLIS.f).v - 3) < 0.02);
assert.ok(Math.abs(M.MES_BILLE[6] / 0.6 - 9.81) < 0.05);
M.T_MES.forEach((t, i) => { assert.ok(Math.abs(M.vChute(t, M.OBJETS.volant.vLim) - M.MES_VOLANT[i]) < 0.02); assert.ok(Math.abs(M.vChute(t) - M.MES_BILLE[i]) < 0.06); });
const av = M.accelerations(M.MES_VOLANT); assert.ok(av.every((a, i) => i === 0 || a < av[i - 1]), 'volant : accélération décroissante');
const c = M.courbeVoiture(300, M.M, 600); assert.ok(Math.abs(c.at(-1)[1] - M.vMax(300)) < 0.5);
for (let i = 0; i < 3000; i++) {
  const g = ['resultante', 'air', 'toboggan'][i % 3], d = M.tirageDefi(g);
  assert.ok(d.vrai > 0, g);
  if (g === 'resultante') assert.ok(Number.isInteger(d.a * d.T) && d.a * d.T <= 30);
}
console.log('OK sti2dPfdModele');
