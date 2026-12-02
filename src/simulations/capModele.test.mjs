import * as M from './capModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const ex = (a, b, t) => Math.abs(a - b) / Math.abs(b) <= t;
for (const lam of M.LAMBDAS) for (const ON of M.ONS) {
  const d = M.diametre(lam, ON), r0 = d / 2;
  ok(Math.abs(M.profil(0, lam, ON) - 1) < 1e-6, 'centre = 1'); ok(M.profil(r0, lam, ON) < 5e-3, `premier zéro : ${lam} ${ON} ${M.profil(r0, lam, ON)}`);
  ok(M.profil(r0 * 0.5, lam, ON) > 0.2 && M.profil(r0 * 0.5, lam, ON) < 0.9, 'décroissance'); ok(d > 0.6 && d < 2.2, 'd plausible ' + d);
  ok(M.profil(r0 * 1.64, lam, ON) > 1e-3 && M.profil(r0 * 1.64, lam, ON) < 0.05, 'premier anneau faible');
}
ok(Math.abs(M.diametre(600, 0.5) - 1.464) < 1e-9, 'd exemple');
ok(Math.abs(M.capRel(600, 0.5, 600, 1) - 4) < 1e-9 && Math.abs(M.capRel(600, 0.5, 300, 0.5) - 4) < 1e-9, 'capacité ×4');
ok(M.cotes(600, 0.5, 1.5) === 'une' && M.cotes(600, 0.5, 1.4) === 'deux', 'pas');
for (let k = 0; k < 500; k++) { const d = M.tirageDefiD(); ok(M.diagDefiD(d, d.rep, ex).ok && M.diagDefiD(d, d.rep * 1.02, ex).ok && !M.diagDefiD(d, d.rep * 1000, ex).ok && !M.diagDefiD(d, d.rep * d.ON, ex).ok, 'défi d');
  const o = M.tirageDefiON(); ok(M.diagDefiON(o, o.rep, ex).ok && o.rep >= 0.3 && o.rep <= 0.9 && !M.diagDefiON(o, 1 / o.rep, ex).ok, 'défi ON ' + o.rep); }
console.log(`capModele OK (${n} vérifications)`);
