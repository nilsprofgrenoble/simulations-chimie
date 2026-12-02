import * as M from './resModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.thetaRes(550, 0.2) * 1e6, 3.355, 1e-9, 'θ'); pr(M.Dmin(2e-6, 550), 0.3355, 1e-9, 'Dmin'); pr(M.gMin(5e-6), 60, 1e-9, 'Gmin'); pr(M.gainOeil(550, 0.2), 3e-4 / 3.355e-6, 1e-6, 'gain');
pr(M.intAiry(0, 550, 0.2), 1, 1e-12, 'pic'); ok(M.intAiry(M.thetaRes(550, 0.2), 550, 0.2) < 1e-4, 'premier minimum');
// Rayleigh : au critère, creux central = 0,735 du maximum (les deux maxima valent ~0,95 car chaque tache contribue un peu à l’autre)
const th = M.thetaRes(550, 0.2); const c = M.intDeux(0, th, 550, 0.2), p = M.intDeux(th / 2, th, 550, 0.2);
ok(c / p > 0.7 && c / p < 0.78, `creux de Rayleigh ${c / p}`);
ok(M.statut(th * 1.5, 550, 0.2) === 'separes' && M.statut(th, 550, 0.2) === 'limite' && M.statut(th * 0.5, 550, 0.2) === 'confondus', 'statut');
ok(M.separes(th, 550, 0.2) && !M.separes(th * 0.9, 550, 0.2), 'séparés');
const ex = (x, v, t) => Math.abs(x - v) <= t * Math.abs(v);
for (let k = 0; k < 400; k++) {
  const d = M.tirageDefiD(); ok(M.diagDefiD(d, d.D, ex).ok && d.D > 10 && d.D < 100, 'défi D'); ok(!M.diagDefiD(d, d.D / 1.22, ex).ok && !M.diagDefiD(d, d.D * 2, ex).ok, 'pièges D');
  const e = M.tirageDefiA(); ok(M.diagDefiA(e, e.al, ex).ok && e.al > 0.5 && e.al < 30, 'défi A'); ok(!M.diagDefiA(e, e.al / 1.22, ex).ok && !M.diagDefiA(e, e.al * 1000, ex).ok, 'pièges A');
}
console.log(ko ? ko + ' KO' : n + ' vérifications OK'); process.exit(ko ? 1 : 0);
