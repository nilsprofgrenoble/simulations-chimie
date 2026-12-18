// node src/simulations/psolModele.test.mjs
import * as M from './psolModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
ok(Math.abs(M.C_HCL - 12.08) < 0.01, 'HCl 37 % : ' + M.C_HCL);
ok(M.dilution([[10, 100]]).F === 10 && Math.abs(M.dilution([[10, 100]]).er - 0.003) < 1e-12, 'dilution simple');
ok(Number.isNaN(M.dilution([[100, 50]]).F) && Number.isNaN(M.dilution([[0, 50]]).F), 'dilution impossible');
ok(M.dilution([[1, 1000]]).er > 0.006 && M.dilution([[10, 100], [10, 1000]]).er < 0.006, 'parcours : 1 mL trop imprécis, deux étapes conviennent');
for (const [F, er] of M.CIBLES) ok(M.solutionsDil(F, er).length >= 1, 'cible faisable ' + F);
for (const k of M.ORDRE_SOL) { const S = M.SOLUTIONS[k]; ok(M.titreRestant(S.kM, 12) <= M.titreRestant(S.kB, 12) && M.titreRestant(S.kB, 0) === 1, 'conservation ' + k); }
ok(M.titreRestant(M.SOLUTIONS.nacl.kM, 12) === 1, 'NaCl stable');
const r = M.hasard(3);
for (let i = 0; i < 2000; i++) {
  const d = M.tirageDil(r); ok(M.solutionsDil(d.F, d.er).length > 0, 'défi dil');
  const a = M.tirageAlt(r); ok(new Set(a.ids).size === 3 && a.ids.includes(a.bad) && a.bad !== 'nacl', 'défi alt ids');
  ok(a.ids.filter(k => Math.abs(a.mesures[k] - 1) > 0.03).length === 1 && Math.abs(a.mesures[a.bad] - 1) > 0.05, 'un seul altéré');
}
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
