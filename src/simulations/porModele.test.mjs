import * as M from './porModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.f0(220e-6, 150e-12), 876.1e3, 100, 'f0'); pr(M.capaPour(1000e3, 220e-6), 115.1e-12, 1e-13, 'C'); pr(M.f0(220e-6, M.capaPour(950e3, 220e-6)), 950e3, 1e-3, 'aller-retour');
pr(M.Qserie(220e-6, 150e-12, 12), 100.9, 0.1, 'Q'); pr(M.bande(900e3, 100), 9e3, 1e-6, 'Δf'); pr(M.H(900, 900, 100), 1, 1e-12, 'H(f0)');
pr(M.H(900 * (1 + 1 / Math.sqrt(2) / 100 * 0 ) , 900, 100), 1, 1e-9, 'H');
// coupure à −3 dB : f = f0 ± Δf/2 (approximation Q ≫ 1)
pr(M.H(900 + 4.5, 900, 100), 1 / Math.sqrt(2), 5e-3, 'coupure −3 dB'); pr(M.attenuationDb(1 / Math.sqrt(2)), 3.0103, 1e-3, '3 dB');
pr(M.H(909, 900, 100), 0.449, 2e-3, 'voisine +1 %'); ok(M.H(891, 900, 100) < 1 && Math.abs(M.H(891, 900, 100) - M.H(909, 900, 100)) < 0.01, 'quasi symétrique');
pr(M.QmaxMessage(900, 3), 150, 1e-9, 'Qmax'); pr(M.rapportFreq(900e3, 3e3), 300, 1e-9, 'rapport'); pr(M.periode(900e3), 1.111e-6, 1e-9, 'T');
ok(Math.abs(M.modul(0, 0.5)) <= 1.5 && Math.abs(M.modul(0.3, 0.5)) <= 1.5, 'modul');
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
for (let k = 0; k < 800; k++) {
  const a = M.tirageDefiAccord(), pf = a.C * 1e12; ok(pf > 20 && pf < 700, 'C ' + pf); ok(M.diagDefiAccord(a, pf * 1.02, okR).ok && !M.diagDefiAccord(a, pf * 1.15, okR).ok && !M.diagDefiAccord(a, pf * 2 * Math.PI, okR).ok, 'diag accord');
  const b = M.tirageDefiBrouillage(); ok(b.h > 0.05 && b.h < 0.95, 'h ' + b.h + ' ' + b.Q + ' ' + b.ecart); ok(M.diagDefiBrouillage(b, b.h * 1.03, okR).ok && !M.diagDefiBrouillage(b, b.h * 1.3, okR).ok, 'diag brouillage');
}
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`); process.exit(ko ? 1 : 0);
