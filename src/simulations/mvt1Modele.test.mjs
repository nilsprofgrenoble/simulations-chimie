import * as M from './mvt1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; if (ko < 15) console.log('ÉCHEC', m); } };
const near = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));
const m = M.mouvement();
t(near(m.tFin, 11), 'durée'); t(near(m.x(4), 12), 'x(4)'); t(near(m.v(4), 6), 'v(4)'); t(near(m.x(8), 36), 'x(8)'); t(near(m.x(11), 45), 'x(11)'); t(near(m.v(11), 0), 'arrêt');
t(near(m.v(2), 3) && near(m.x(2), 3), 'tangente à 2 s'); t(m.a(1) === 1.5 && m.a(6) === 0 && m.a(9) === -2, 'a');
for (let i = 0; i < 3000; i++) { const tt = Math.random() * 11, h = 1e-5; t(near((m.x(Math.min(11, tt + h)) - m.x(Math.max(0, tt - h))) / (Math.min(11, tt + h) - Math.max(0, tt - h)), m.v(tt), 1e-3), 'v = dx/dt ' + tt); t(m.v(tt) >= 0 && Number.isFinite(m.x(tt)), 'fini'); }
for (const p of Object.values(M.PROFILS)) { const mm = M.mouvement(p); t(mm.tFin > 0 && mm.v(mm.tFin) >= 0, 'profil'); }
const ch = M.chrono(m); t(ch.length === 23 && ch[0][1] === 0, 'chrono'); t(near(M.vMoy(ch[10][1], ch[11][1], 5, 5.5), 6), 'v uniforme');
const e1 = M.euler(tt => 1.5 * tt, 1, 4); t(near(e1[2][1], 1.5) && near(e1[4][1], 9), 'euler pas 1');
const e2 = M.euler(tt => 1.5 * tt, 0.1, 4); t(Math.abs(e2[40][1] - 12) < 0.31 && e2[40][1] < 12, 'euler pas 0,1');
for (let i = 0; i < 3000; i++) {
  const d = M.tirageChrono(), v = M.attenduChrono(d);
  t(v > 0 && v < 20 && d.i + 1 < 9, 'chrono borné');
  t(M.diagChrono(d, v).ok && !M.diagChrono(d, v * 1.2).ok && !M.diagChrono(d, NaN).ok && !M.diagChrono(d, M.kmh(v)).ok, 'diag chrono');
  const de = M.tirageEuler(), e = M.attenduEuler(de), T = de.n * de.dt, ex = de.v0 * T + de.a * T * T / 2;
  t(e > 0 && e < ex, 'euler sous-estime');
  t(M.diagEuler(de, e).ok && !M.diagEuler(de, ex).ok && !M.diagEuler(de, NaN).ok, 'diag euler ' + JSON.stringify(de));
}
console.log(`${ok} réussis, ${ko} échecs`);
