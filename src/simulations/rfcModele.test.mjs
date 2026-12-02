import * as M from './rfcModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.nSol(20), 1.3359, 1e-9, 'n(20)'); pr(M.nSol(100), 1.3475, 1e-9, 'n(100)'); pr(M.nSol(50, 23) - M.nSol(50), -3e-4, 1e-9, 'effet T');
pr(M.concentration(1.3402), 49.655, 0.01, 'c(1,3402)'); pr(M.uB(), 1.4434e-4, 1e-7, 'uB'); pr(M.uConc(M.uB()), 0.9954, 0.001, 'u(c) B');
pr(M.uA(1.58e-4, 5), 0.7066e-4, 1e-7, 'uA'); pr(M.uComb(1.443e-4, 0.7066e-4), 1.607e-4, 2e-7, 'uc'); pr(M.uConc(1.607e-4), 1.108, 0.002, 'u(c) comb');
pr(M.zScore(49.7, 1.1, 51.0, 0.5), 1.076, 0.002, 'z');
pr((M.ETALONS[5].n - M.ETALONS[1].n) / 80, 1.45e-4, 1e-9, 'pente étalons');
ok(M.lireN(1.34023) === 1.3400 || Math.abs(M.lireN(1.34023) - 1.3405) < 1e-9 || Math.abs(M.lireN(1.34023) - 1.3400) < 1e-9, 'lireN');
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
for (let k = 0; k < 500; k++) {
  const d = M.tirageDefiDosage(), nb = M.nSol(d.c) + (Math.random() - 0.5) * 1.2e-3, r = M.diagDefiDosage(d, M.nSol(d.c), M.concentration(M.lireN(M.nSol(d.c))), M.uConc(M.uB()), okR, okR);
  ok(r.ok, 'dosage bon ' + d.c); ok(Math.abs(M.concentration(M.lireN(M.nSol(d.c))) - d.c) < 2.2, 'erreur de lecture sur c < 2,2 g/L');
  ok(M.diagDefiDosage(d, M.nSol(d.c) + 0.002, 50, 1, okR, okR).etape === 'pointe', 'pointé');
  ok(!M.diagDefiDosage(d, M.nSol(d.c), M.lireN(M.nSol(d.c)) / M.A, 1, okR, okR).ok, 'oubli de b');
  const e = M.tirageDefiConforme(); ok(e.z < 1.5 || e.z > 3, 'z marge'); ok(M.diagDefiConforme(e, e.z <= 2 ? 'oui' : 'non').ok && !M.diagDefiConforme(e, e.z <= 2 ? 'non' : 'oui').ok, 'diag conforme');
}
let nc = 0; for (let k = 0; k < 500; k++) if (M.tirageDefiConforme().z <= 2) nc++; ok(nc > 120 && nc < 380, 'équilibre ' + nc);
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`); process.exit(ko ? 1 : 0);
