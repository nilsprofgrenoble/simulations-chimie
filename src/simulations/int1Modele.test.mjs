import * as M from './int1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; if (ko < 15) console.log('ÉCHEC', m); } };
const near = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));
t(near(M.dv(50, 20, 30, 2), 2), 'dv');
const ch = M.chariot(); t(near(ch[100][1], 2, 1e-3), 'chariot 2 s'); // 2 s à dt 0,02
const arret = M.chariot({ F: 0, f: 15, v0: 2 }); t(arret[arret.length - 1][1] === 0 && arret.every(([, v]) => v >= 0), 'arrêt sans recul');
const imm = M.chariot({ F: 10, f: 20 }); t(imm.every(([, v]) => v === 0), 'poussée trop faible : immobile');
t(near(M.gravitation(M.MT, 1, M.RT), 9.81, 2e-3), 'g gravitation');
const { bille, balle, verre } = M.OBJETS, { vide, air, huile } = M.MILIEUX;
const cl = M.chute(bille, vide, 1.5); t(near(cl[cl.length - 1][1], 14.7, 1e-3) && near(cl[cl.length - 1][2], 11.025, 2e-3), 'chute libre');
t(near(M.vLimite(verre, huile), 0.01334, 2e-3), 'v lim verre huile ' + M.vLimite(verre, huile));
t(near(M.viscosite(verre.m, verre.r, 970, M.vLimite(verre, huile)), 1, 1e-9), 'viscosité');
t(M.vLimite(balle, air) > 5 && M.vLimite(balle, air) < 7, 'v lim balle air');
const ba = M.chute(balle, air, 3); t(ba[ba.length - 1][1] < M.vLimite(balle, air) && ba[ba.length - 1][1] > 0.95 * M.vLimite(balle, air), 'balle tend vers v lim');
const vh = M.chute(verre, huile, 0.2); t(near(vh[vh.length - 1][1], M.vLimite(verre, huile), 1e-3), 'verre atteint v lim');
t(near(M.ec(80, 5), 1000) && near(M.puissanceAcceleration(80, 0, 5, 10), 100) && near(M.puissanceMaintien(15, 5), 75), 'énergie');
for (let i = 0; i < 3000; i++) {
  const d = M.tirageNewton(), v = M.attenduNewton(d); t(v > 0 && Number.isFinite(v), 'newton > 0');
  t(M.diagNewton(d, v).ok && !M.diagNewton(d, v * 1.3).ok && !M.diagNewton(d, NaN).ok && !M.diagNewton(d, d.F / d.m * d.dt).ok, 'diag newton');
  const p = M.tiragePuissance(), w = M.attenduPuissance(p); t(w > 0 && Number.isFinite(w), 'P > 0');
  t(M.diagPuissance(p, w).ok && !M.diagPuissance(p, w * 1.3).ok && !M.diagPuissance(p, NaN).ok, 'diag P');
}
console.log(`${ok} réussis, ${ko} échecs`);
