import * as M from './telModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.distA1(800, 650), 150, 1e-12, 'A1'); pr(M.HOnet(800, 25, 650), 175, 1e-12, 'HO'); pr(M.HOnet(800, 25, 600), 225, 1e-12, 'HO 600');
pr(M.tailleA1B1(800, 2), 1.6, 1e-9, 'A1B1'); pr(M.grossissement(800, 25), 32, 1e-12, 'G'); pr(M.thetaImage(800, 25, 2), 64, 1e-9, 'θ′'); pr(M.pupille(200, 32), 6.25, 1e-12, 'pupille');
for (const f1 of M.F1S) for (const f2 of M.F2S) for (let SH = f1 - 250; SH <= f1 - 100; SH += 10) {
  const HO = M.HOnet(f1, f2, SH);
  ok(M.afocal(f1, f2, SH, HO), `afocal ${f1} ${f2} ${SH}`); ok(!M.afocal(f1, f2, SH, HO + 10 * 2), 'non afocal'); pr(SH + HO, M.longueurTotale(f1, f2), 1e-9, 'SH+HO');
  pr(M.pOculaire(f1, SH, HO), f2, 1e-9, 'A1 au foyer de l’oculaire');
}
for (let k = 0; k < 300; k++) {
  const d = M.tirageDefiMap(); ok(d.SH >= d.f1 - 240 && d.HO > 0 && d.HO < 320, 'tirage map');
  const ex = (x, v, t) => Math.abs(x - v) <= t * Math.abs(v);
  ok(M.diagDefiMap(d, d.HO, ex).ok, 'defi map ok'); ok(!M.diagDefiMap(d, d.f1 + d.f2, ex).ok, 'piège somme'); ok(!M.diagDefiMap(d, d.f1 - d.SH, ex).ok, 'piège A1');
  const e = M.tirageDefiOc(); ok(M.diagDefiOc(e, e.f2, ex).ok, 'defi oc'); ok(!M.diagDefiOc(e, e.f1 * e.G, ex).ok, 'piège produit'); ok(!M.diagDefiOc(e, e.G, ex).ok, 'piège G'); ok(e.f2 > 5 && e.f2 < 40, 'f2 raisonnable');
}
console.log(ko ? ko + ' KO' : n + ' vérifications OK'); process.exit(ko ? 1 : 0);
