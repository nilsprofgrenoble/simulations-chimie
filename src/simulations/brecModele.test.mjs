// node src/simulations/brecModele.test.mjs
import * as M from './brecModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));
for (const [T, s] of M.TABLE) ok(proche(M.sol(T), s), `table ${T}`);
for (let T = 0; T < 100; T += 0.5) ok(M.sol(T + 0.5) > M.sol(T), `croissante ${T}`);
ok(proche(M.sol(-5), 1.7) && proche(M.sol(120), 56.31), 'bornes');
for (const c of [2, 5, 20, 40]) ok(proche(M.sol(M.tSat(c)), c, 1e-6), `tSat ${c}`);
ok(M.tSat(0) === null && M.tSat(100) === 100 && M.tSat(1) === 0, 'tSat limites');
ok(Math.abs(M.parcV() - 79.9) < 0.2, 'V min ≈ 80 mL');
ok(Math.abs(M.parcDissous() - 0.136) < 1e-6, 'dissous 0,136 g');
ok(Math.abs(M.parcRendement() - 0.9698) < 1e-3, 'rendement 97 %');
const e = M.etat(4.5, 60, 100); ok(e.cristaux > 1 && proche(e.dissous + e.cristaux, 4.5), 'trop peu de solvant');
ok(M.rendement(4.5, 150, 20) < M.rendement(4.5, 80, 0), 'trop de solvant');
const pBrut = M.fusion(M.W_BRUT), pPur = M.fusion(M.purete({ V: 80 }).w), pSansF = M.fusion(M.purete({ V: 80, filtre: false }).w);
ok(pPur.fin === 122 && pPur.debut >= 121 && pBrut.debut < 110 && pSansF.debut < pPur.debut, 'fusion');
ok(M.purete({ V: 80, rapide: true }).w > M.purete({ V: 80 }).w && M.purete({ V: 80, lave: false }).w > M.purete({ V: 80 }).w, 'pureté : rapide et sans lavage');
ok(M.purete({ V: 80, cristaux: 0 }).w === 0, 'pas de cristaux');
const r = M.hasard(3);
for (let i = 0; i < 500; i++) {
  const v = M.tirageVolume(r);
  // lecture de s à 5 % près : volume à moins de 10 % (tolérance du défi)
  ok(Math.abs(1000 * v.m / (M.sol(v.Th) * 1.05) - v.vrai) / v.vrai < 0.1, 'tolérance lecture');
  const d = M.tirageRendement(r);
  ok(d.vrai > 0 && Number.isFinite(d.vrai) && d.V >= M.vMin(d.m, 100) - 1e-9, 'tirage rendement');
}
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
