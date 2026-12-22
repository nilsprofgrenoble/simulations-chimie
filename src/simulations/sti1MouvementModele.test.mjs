// Contrôle du modèle de la sim 468 : node src/simulations/sti1MouvementModele.test.mjs
import * as M from './sti1MouvementModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; if (ko < 20) console.error('✗ ' + m); } };
const pres = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
const T = M.TRAM;
// valeurs du parcours, recalculées à la main
ok(pres(M.position(T, 10), 60) && pres(M.position(T, 30), 300) && pres(M.position(T, 50), 420), 'positions');
ok(pres(T.vmoy, 8.4), 'vitesse moyenne');
ok(pres(T.a1, 1.2) && pres(T.a3, -0.6), 'accélérations');
for (const [dt, v] of [[4, 8.4], [2, 7.2], [1, 6.6], [0.1, 6.06]]) ok(pres(M.vMoyenne(T, 5, 5 + dt), v), 'limite ' + dt);
ok(pres(M.vitesse(T, 5), 6), 'v(5)');
// continuité, dérivées, aire sous v(t)
const [a0, a1] = M.BORNES.vm;
for (let vm = a0; vm <= a1; vm++) for (let d1 = 5; d1 <= 20; d1 += 5) for (let d2 = 0; d2 <= 30; d2 += 5) for (let d3 = 5; d3 <= 25; d3 += 5) {
  const x = M.trajet({ vm, d1, d2, d3 });
  let aire = 0, h = x.t3 / 2000;
  for (let i = 0; i < 2000; i++) aire += M.vitesse(x, (i + 0.5) * h) * h;
  ok(pres(aire, x.x3, 1e-4), 'aire');
  for (const t of [d1 / 2, d1 + d2 / 2 + 0.001, x.t2 + d3 / 2]) {
    ok(pres((M.position(x, t + 1e-4) - M.position(x, t - 1e-4)) / 2e-4, M.vitesse(x, t), 1e-5), 'dx/dt');
    if (Math.abs(t - x.t1) > 0.01 && Math.abs(t - x.t2) > 0.01) ok(pres((M.vitesse(x, t + 1e-4) - M.vitesse(x, t - 1e-4)) / 2e-4, M.acceleration(x, t), 1e-5), 'dv/dt');
  }
}
let g = 1; const r = () => ((g = (g * 9301 + 49297) % 233280) / 233280);
for (let i = 0; i < 2000; i++) { const d = M.tirageTrajet(r); ok(d.vm % 2 === 0 && [d.t1, d.t2, d.t3].every(t => t % 5 === 0) && d.a1 > 0 && d.a3 < 0, 'tirage'); }
console.log(ko ? `✗ ${ko} échec(s) sur ${n}` : `✓ ${n} vérifications`);
process.exit(ko ? 1 : 0);
