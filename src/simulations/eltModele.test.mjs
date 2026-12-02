import * as M from './eltModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const ex = (a, b, t) => Math.abs(a - b) / Math.abs(b) <= t;
ok(Math.abs(M.seuil('eau') - 1.23) < 1e-9 && Math.abs(M.seuil('cu') - 0.89) < 1e-9 && Math.abs(M.seuil('ag') - 0.43) < 1e-9 && Math.abs(M.seuil('hg') - 0.38) < 1e-9, 'seuils');
ok(!M.circule('cu', 0.89) && M.circule('cu', 0.9) && M.courant('cu', 0.5) === 0 && Math.abs(M.courant('cu', 1.89) - 0.2) < 1e-9, 'courant');
ok(M.volO2(24) === 12 && Math.abs(M.nGaz(12) - 0.0005) < 1e-12, 'gaz');
for (let k = 0; k < 400; k++) { const d = M.tirageDefiSeuil(); ok(M.diagDefiSeuil(d, d.rep, ex).ok && !M.diagDefiSeuil(d, 1.23 + M.SYSTEMES[d.id].E, ex).ok && d.rep > 0.3, 'défi seuil');
  const g = M.tirageDefiGaz(); ok(M.diagDefiGaz(g, g.rep, ex).ok && !M.diagDefiGaz(g, M.nGaz(g.vH2), ex).ok && !M.diagDefiGaz(g, g.rep * 1000, ex).ok, 'défi gaz'); }
console.log(`eltModele OK (${n} vérifications)`);
