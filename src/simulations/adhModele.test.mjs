// node src/simulations/adhModele.test.mjs
import * as M from './adhModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
ok(Math.abs(M.parcSigma() - 5.0) < 0.01, 'σ parcours ≈ 5,0 MPa');
ok(Math.abs(M.parcPelage() - 4.4) < 1e-9, 'pelage 4,4 N/cm');
ok(Math.abs(M.surfacePlot(20) - 314.16) < 0.01 && Math.abs(M.sigmaDeF(M.forcePlot(3.3, 14), 14) - 3.3) < 1e-12, 'surface et réciproque');
ok(M.mouillage(50) === 1 && M.mouillage(31) < 0.25 && M.mouillage(10) >= 0.1, 'mouillage');
const r = o => M.rupture(M.resistances(o));
ok(r({ sup: 'acier', prep: 'gras' }).type === 'adhesive', 'tôle grasse : adhésive');
ok(r({ sup: 'acier', cuisson: 'sous' }).type === 'cohesive', 'sous-cuit : cohésive');
ok(r({ sup: 'acier', cuisson: 'sur' }).type === 'adhesive' && r({ sup: 'acier', cuisson: 'sur' }).sigma < r({ sup: 'acier' }).sigma, 'sur-cuit : adhésive, plus faible');
ok(r({ sup: 'acier', plast: 0.25 }).type === 'cohesive', 'plastifiant : cohésive');
ok(r({ sup: 'beton' }).type === 'support' && Math.abs(r({ sup: 'beton' }).sigma - 2.2) < 1e-9, 'béton : support');
ok(r({ sup: 'pe', prep: 'traite' }).sigma > 4 * r({ sup: 'pe', prep: 'poncé' }).sigma, 'PE traité');
for (const s of M.ORDRE_SUPPORTS) for (const p of M.ORDRE_PREP) for (const c of M.ORDRE_CUISSON) for (const pl of [0, 0.1, 0.25]) {
  const x = M.resistances({ sup: s, prep: p, cuisson: c, plast: pl });
  ok([x.A, x.C, x.S].every(v => Number.isFinite(v) && v > 0) && M.classeQuadrillage(x) >= 0 && M.classeQuadrillage(x) <= 5, `fini ${s} ${p} ${c} ${pl}`);
}
for (const d of M.DIAGNOSTICS) {
  const t = r(d.cas).type;
  ok((d.bonne === 'support') === (t === 'support') && (['cuire', 'plastifiant'].includes(d.bonne) ? t === 'cohesive' : true), `diagnostic ${d.id}`);
}
const h = M.hasard(5);
for (let i = 0; i < 300; i++) { const d = M.tirageArrachement(h); ok(d.vrai > 0.5 && d.vrai < 10 && d.F > 0, 'tirage'); }
ok(M.courbePelage(10, 0) === 0 && Math.abs(M.courbePelage(10, 0.5) - 10) < 1.5, 'courbe de pelage');
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
