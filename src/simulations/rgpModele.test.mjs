// node src/simulations/rgpModele.test.mjs
import * as M from './rgpModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
ok(Math.abs(M.parcN20() - 1.3720) < 1.5e-4, 'n²⁰ parcours ≈ 1,3720 : ' + M.parcN20());
ok(Math.abs(M.parcD() - 0.902 / 0.9982) < 2e-4, 'd parcours ≈ 0,904 : ' + M.parcD());
ok(Math.abs(M.parcC() - 0.0602) < 1e-3, 'c saccharose ≈ 0,060 g/mL');
ok(M.nA(1.3611, 30) < 1.3611, 'l’indice baisse quand T monte');
for (const t of [-10, 0, 3, 45, 90]) { const d = M.demiChamps(t, t); ok(Math.abs(d.a - d.b) < 1e-12, 'pénombre égale en θ = α'); }
ok(Math.abs(M.demiChamps(10, 0).a - M.demiChamps(10, 0).b) > 0.01, 'inégale ailleurs');
ok(M.alphaInversion(0.1, 2, 0) > 0 && M.alphaInversion(0.1, 2, 1) < 0, 'inversion : α change de signe');
ok(M.fusion(122, 0.1).deb < M.fusion(122, 0.1).fin && M.fusion(122, 0.1).fin < 122 && M.fusion(122, 0).fin === 122, 'impureté abaisse et étale');
// identification unique : chaque tirage n'est compatible qu'avec un liquide (n à 2 × 10⁻³ près et ρ à 0,01 près, ou Teb à 3 °C)
const r = M.hasard(11);
for (let i = 0; i < 500; i++) {
  const d = M.tirageLiquide(r), n20 = M.corrige20(d.nT, d.T), dd = M.densitePycno(d.mVide, d.mEau, d.mLiq) * M.RHO_EAU;
  const compat = M.ORDRE_LIQ.filter(k => Math.abs(M.LIQUIDES[k].n - n20) < 2e-3 && Math.abs(M.LIQUIDES[k].rho - dd) < 0.006 && Math.abs(M.LIQUIDES[k].teb - d.teb) < 3);
  ok(compat.length === 1 && compat[0] === d.id, `identification ${d.id} : ${compat}`);
  const b = M.tirageBiot(r); ok(b.vrai > 0.03 && b.vrai < 0.16 && Number.isFinite(b.alpha), 'tirage Biot');
}
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
