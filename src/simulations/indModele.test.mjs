import * as M from './indModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.uAngle(), 0.2887, 1e-3, 'uAngle');
pr(M.nRefraction(45, 28), 1.5062, 1e-3, 'n 45/28');
pr(M.uRefraction(45, 28), 0.01616, 2e-4, 'u(n) 45/28');
pr(M.nLimite(41), 1.5242, 1e-3, 'n lim 41');
pr(M.uLimite(41), 0.00884, 1e-4, 'u lim 41');
pr(M.zScore(1.506, 0.016, 1.524, 0.009), 0.98, 0.01, 'z');
ok(M.lire(27.88) === 28 && M.lire(41.14) === 41 && M.lire(0.5) === 1, 'lire');
// monotonie de u(n) avec i pour plusieurs milieux, jusqu’à 85°
for (const nv of M.INDICES_INCONNUS) {
  let prec = Infinity;
  for (let i = 10; i <= 80; i += 5) { const u = M.uRefraction(i, M.refraction(1, nv, i)); ok(u < prec + 1e-9, `u décroît ${nv} ${i}`); prec = u; }
  ok(M.mesureRefraction(nv, 50).u < M.U_MAX, `u(50°) ${nv}`);
  ok(M.mesureRefraction(nv, 60).u < M.U_MAX, `u(60°) ${nv}`);
  ok(M.mesureRefraction(nv, 15).u > M.U_MAX, `u(15°) ${nv} > seuil`);
  ok(Math.abs(M.mesureRefraction(nv, 60).n - nv) < 3 * M.mesureRefraction(nv, 60).u, `n proche vrai ${nv}`);
  ok(Math.abs(M.mesureLimite(nv).n - nv) < 3 * M.mesureLimite(nv).u, `n lim proche ${nv}`);
}
// défi 1 : diagnostic
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
for (let k = 0; k < 300; k++) {
  const d = M.tirageDefiMesure(), i = 50 + Math.floor(Math.random() * 35), m = M.mesureRefraction(d.nVrai, i);
  ok(M.diagDefiMesure(d, i, m.n, m.u, okR, okR).ok, 'défi 1 bon');
  ok(!M.diagDefiMesure(d, i, 1 / m.n, m.u, okR, okR).ok, 'défi 1 n inversé');
  ok(!M.diagDefiMesure(d, i, m.n, m.u * Math.sqrt(3), okR, okR).ok, 'défi 1 u sans √3');
  ok(!M.diagDefiMesure(d, 12, m.n, m.u, okR, okR).ok && M.diagDefiMesure(d, 12, m.n, m.u, okR, okR).etape === 'angle', 'défi 1 angle trop petit');
}
// défi 2 : marge nette, mélange compatible / non
let nc = 0, nn = 0;
for (let k = 0; k < 500; k++) {
  const d = M.tirageDefiCompat(); ok(d.z < 1.5 || d.z > 3, 'z marge ' + d.z);
  if (d.z <= 2) nc++; else nn++;
  ok(M.diagDefiCompat(d, d.z <= 2 ? 'oui' : 'non').ok && !M.diagDefiCompat(d, d.z <= 2 ? 'non' : 'oui').ok, 'diag compat');
}
ok(nc > 100 && nn > 100, `équilibre ${nc}/${nn}`);
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`, `(compat ${nc}, non ${nn})`);
process.exit(ko ? 1 : 0);
