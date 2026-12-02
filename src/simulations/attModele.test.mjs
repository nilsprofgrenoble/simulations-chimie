import * as M from './attModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.intensite(2.5, 40), 1.2434e-4, 1e-7, 'I'); pr(M.puissanceRecue(2.5, 40, 5e-4), 6.217e-8, 1e-10, 'Pr');
pr(M.attDb(20, 0.5), 16.0206, 1e-3, 'A'); pr(M.attDb(2, 1), 3.0103, 1e-3, '3 dB'); pr(M.attDbAmp(4, 1), 12.0412, 1e-3, '20log');
pr(M.psDepuis(5, 13), 0.2506, 1e-3, 'Ps'); pr(M.lMax(10, 0.1, 0.045), 444.4, 0.1, 'Lmax'); pr(M.portee(2.5, 5e-6), 199.5, 0.1, 'portée');
pr(M.attLibre(2) - M.attLibre(1), 6.0206, 1e-3, '+6 dB'); pr(M.attLibre(10) - M.attLibre(1), 20, 1e-9, '+20 dB par décade');
const dc = M.dCroise(); ok(dc > 1000 && dc < 4000, 'croisement ' + dc); pr(M.attLibre(dc), M.attGuide(dc), 1e-6, 'égalité en d*');
ok(M.attLibre(100) > M.attGuide(100) && M.attLibre(10000) < M.attGuide(10000), 'ordre des courbes');
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
let g = 0; for (let k = 0; k < 800; k++) {
  const d = M.tirageDefiPortee(); ok(d.dmax > 5 && d.dmax < 300, 'dmax ' + d.dmax); ok(M.diagDefiPortee(d, d.dmax * 1.05, okR).ok && !M.diagDefiPortee(d, d.dmax * 1.3, okR).ok, 'portée diag');
  const e = M.tirageDefiCanal(); ok(M.diagDefiCanal(e, e.meilleur).ok && !M.diagDefiCanal(e, e.meilleur === 'libre' ? 'guide' : 'libre').ok, 'canal diag'); if (e.meilleur === 'libre') g++;
}
ok(g > 150 && g < 650, 'équilibre canal ' + g);
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`); process.exit(ko ? 1 : 0);
