import * as M from './fibModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.angleLim(1.480, 1.460), 80.6, 0.1, 'θ lim'); pr(M.ON(1.480, 1.460), 0.2425, 1e-3, 'ON'); pr(M.alphaMax(1.480, 1.460), 14.03, 0.05, 'α max');
pr(M.tMin(2000, 1.48), 9.867e-6, 1e-9, 't min'); pr(M.dtElarg(2000, 1.48, 1.46), 135.2e-9, 0.2e-9, 'Δt'); pr(M.debitMax(2000, 1.48, 1.46), 7.40e6, 0.02e6, 'D max');
// cohérence géométrique : rayon qui entre à α max arrive sur la gaine à l’angle limite
pr(M.incidenceGaine(M.alphaMax(1.48, 1.46), 1.48), M.angleLim(1.48, 1.46), 1e-9, 'α max ↔ θ lim');
ok(M.estGuide(10, 1.48, 1.46) && !M.estGuide(20, 1.48, 1.46), 'guidage');
pr(M.dtElarg(4000, 1.48, 1.46) / M.dtElarg(2000, 1.48, 1.46), 2, 1e-12, 'Δt ∝ L'); pr(M.psFibre(3, 0.35, 12), 1.1406, 1e-3, 'Ps'); pr(M.lMaxFibre(5, 0.05, 0.3), 66.67, 0.01, 'Lmax');
// critère de débit : bits isolés bien lus si Δt ≤ T, perdus si Δt > T
{ const bits = [0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1], T = 1;
  ok(M.sortie(bits, T, 0.8 * T).erreurs === 0, 'bits bien lus à 0,8 T'); ok(M.sortie(bits, T, 0.95 * T).erreurs === 0, 'à 0,95 T'); ok(M.sortie(bits, T, 1.2 * T).erreurs > 0, 'erreurs à 1,2 T'); ok(M.sortie(bits, T, 0.1 * T).erreurs === 0, 'petit Δt'); }
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
for (let k = 0; k < 800; k++) {
  const a = M.tirageDefiAcceptance(); ok(a.amax > 5 && a.amax < 50 && a.ng < a.nc, 'acc ' + a.amax); ok(M.diagDefiAcceptance(a, a.amax * 1.02, okR).ok && !M.diagDefiAcceptance(a, a.amax * 1.1, okR).ok, 'diag acc');
  const b = M.tirageDefiDebitFibre(); const att = b.D / 1e6; ok(att > 1 && att < 2000, 'D ' + att); ok(M.diagDefiDebitFibre(b, att * 1.03, okR).ok && !M.diagDefiDebitFibre(b, att * 1.3, okR).ok, 'diag deb');
}
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`); process.exit(ko ? 1 : 0);
