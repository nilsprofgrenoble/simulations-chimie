import * as M from './edpModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const ex = (a, b, t) => Math.abs(a - b) / Math.abs(b) <= t;
ok(M.charge(2, 10) === 1200 && Math.abs(M.nElec(1200) - 0.012435) < 1e-5, 'charge');
ok(Math.abs(M.mTheo('ag', 1.5, 20) - 2.0125) < 0.002 && Math.abs(M.mTheo('zn', 3, 15) - 0.9150) < 0.002, 'masse');
for (let k = 0; k < 500; k++) { const d = M.tirageDefiMasse(); ok(d.rep > 0.05 && M.diagDefiMasse(d, d.rep, ex).ok && !M.diagDefiMasse(d, d.rep / 60, ex).ok, 'défi masse');
  const r = M.tirageDefiRend(); ok(r.rep > 60 && r.rep < 100 && M.diagDefiRend(r, r.rep, ex).ok && !M.diagDefiRend(r, 10000 / r.rep, ex).ok && r.mObt > 0.05, 'défi rendement'); }
console.log(`edpModele OK (${n} vérifications)`);
