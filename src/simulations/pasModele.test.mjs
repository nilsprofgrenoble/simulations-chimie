import * as M from './pasModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const ex = (a, b, t) => Math.abs(a - b) / Math.abs(b) <= t;
for (const lam of M.LAMBDAS) for (const p of M.PAS) for (const D of M.DISTS) {
  const d = M.espacement(lam, p, D); ok(Math.abs(M.pasDepuis(lam, D, d) - p) < 1e-9, `aller-retour ${lam} ${p} ${D}`);
  ok(M.ordresMax(lam, p) >= 1 && M.ordresMax(lam, p) <= 3, 'ordres'); ok(M.nbTaches(lam, p) % 2 === 1, 'impair');
}
ok(M.ordresMax(600, 1.6) === 2 && M.nbTaches(600, 1.6) === 5 && M.ordresMax(700, 1.4) === 1, 'ordres exemples');
ok(Math.abs(M.theta(1, 500, 1.6) - 18.2) < 0.05, 'angle'); ok(Math.abs(M.pasDepuis(650, 25, 20) - 1.75) < 0.01, 'exemple formule');
for (let k = 0; k < 500; k++) { const x = M.tirageDefiPas(); ok(M.diagDefiPas(x, x.rep, ex).ok && !M.diagDefiPas(x, x.rep * 1000, ex).ok, 'défi pas'); const y = M.tirageDefiD(); ok(M.diagDefiD(y, y.rep, ex).ok && !M.diagDefiD(y, y.rep / 2, ex).ok, 'défi d'); }
console.log(`pasModele OK (${n} vérifications)`);
