import * as M from './polModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.malus(0), 1, 1e-12, 'm0'); pr(M.malus(90), 0, 1e-12, 'm90'); pr(M.malus(60), 0.25, 1e-12, 'm60'); pr(M.malus(45), 0.5, 1e-12, 'm45');
ok(M.ecart(10, 170) === 20 && M.ecart(0, 90) === 90 && M.ecart(30, 30) === 0 && M.ecart(-10, 10) === 20, 'écart');
let c = M.chaine({ naturelle: true, polariseur: true, angleP: 30 }); pr(c.I, 0.5, 1e-12, 'naturelle → ½'); ok(c.pol === 30, 'pol');
c = M.chaine({ naturelle: true, analyseur: true, angleA: 77 }); pr(c.I, 0.5, 1e-12, 'analyseur seul : ½ quel que soit l’angle'); ok(c.statut === 'attenuee', 'statut analyseur seul');
c = M.chaine({ naturelle: true, polariseur: true, angleP: 0, analyseur: true, angleA: 90 }); pr(c.I, 0, 1e-12, 'croisés'); ok(c.statut === 'eteinte', 'éteinte');
c = M.chaine({ naturelle: true, polariseur: true, angleP: 0, analyseur: true, angleA: 0 }); ok(c.statut === 'inchangee', 'inchangée');
c = M.chaine({ naturelle: true, polariseur: true, angleP: 0, analyseur: true, angleA: 60 }); pr(c.I, 0.125, 1e-12, 'I après deux filtres'); pr(c.rapport, 0.25, 1e-12, 'rapport'); ok(c.statut === 'attenuee', 'att');
c = M.chaine({ naturelle: false, thetaS: 20, analyseur: true, angleA: 110 }); ok(c.statut === 'eteinte', 'rect éteinte');
ok(M.angleExtinction(110) === 20 && M.angleExtinction(20) === 110, 'angleExtinction');
const ex = (x, v, t) => Math.abs(x - v) <= t * Math.abs(v);
for (let k = 0; k < 500; k++) {
  const d = M.tirageDefiExt(); ok(M.diagDefiExt(d, d.rep).ok && !M.diagDefiExt(d, d.th).ok && M.diagDefiExt(d, d.rep + 3).ok && !M.diagDefiExt(d, d.rep + 30).ok, 'défi ext');
  ok(M.chaine({ naturelle: false, thetaS: d.th, analyseur: true, angleA: d.rep }).statut === 'eteinte' && M.chaine({ naturelle: false, thetaS: d.th, analyseur: true, angleA: d.A0 }).statut === 'attenuee', 'A0 non éteinte');
  const m = M.tirageDefiMalus(); ok(M.diagDefiMalus(m, m.I, ex).ok && !M.diagDefiMalus(m, 100 * Math.sin(m.phi * Math.PI / 180) ** 2, ex).ok && !M.diagDefiMalus(m, 100 * Math.cos(m.phi * Math.PI / 180), ex).ok && m.I > 10 && m.I < 95, 'défi malus ' + m.phi);
}
console.log(ko ? ko + ' KO' : n + ' vérifications OK'); process.exit(ko ? 1 : 0);
