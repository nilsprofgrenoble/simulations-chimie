import * as M from './ond1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; if (ko < 15) console.log('ÉCHEC', m); } };
const near = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));
t(near(M.celerite(60, 5), 12) && near(M.retard(686, 343), 2) && near(M.lambda(343, 500), 0.686) && near(M.distanceEcho(1480, 0.4), 296), 'relations');
for (let i = 0; i < 2000; i++) { const c = 1 + Math.random() * 10, tt = Math.random() * 5, x = Math.random() * 60; t(near(M.bosse(x + c * 0.7, tt + 0.7, c), M.bosse(x, tt, c)), 'translation bosse'); t(M.bosse(x, tt, c) >= 0 && M.bosse(x, tt, c) <= 1, 'bornes'); }
for (let i = 0; i < 2000; i++) { const c = 340, f = 100 + Math.random() * 900, l = c / f, tt = 1 + Math.random(), x = Math.random() * 300; t(near(M.sinus(x, tt, c, f), M.sinus(x + l, tt, c, f), 1e-6) || x + l > c * tt, 'période spatiale'); t(near(M.sinus(x, tt, c, f), M.sinus(x, tt + 1 / f, c, f), 1e-6), 'période temporelle'); }
t(M.sinus(500, 1, 340, 100) === 0, 'au-delà du front');
t(M.risque(60) === 'sans risque' && M.risque(95) === 'risque' && M.risque(125) === 'douleur', 'risque');
t(M.audible(1000) && !M.audible(40000) && !M.audible(10), 'audible');
for (let i = 0; i < 3000; i++) {
  const q = M.tirageCelerite(), v = M.attenduCelerite(q);
  t(v > 0 && Number.isFinite(v), 'cel > 0'); const qm = { ...q, repMil: q.mil }; t(M.diagCelerite(qm, v).ok && !M.diagCelerite(qm, v * 1.2).ok && !M.diagCelerite(qm, NaN).ok, 'diag cel ' + JSON.stringify(q));
  if (q.type === 'celerite') t(!M.diagCelerite(q, v).ok && !M.diagCelerite({ ...q, repMil: q.mil === 'air' ? 'eau' : 'air' }, v).ok, 'milieu exigé ' + JSON.stringify(q));
  const l = M.tirageLambda(), w = M.attenduLambda(l); t(w > 0, 'lambda > 0'); t(M.diagLambda(l, w).ok && !M.diagLambda(l, w * 1.2).ok && !M.diagLambda(l, -1).ok, 'diag lambda');
}
console.log(`${ok} réussis, ${ko} échecs`);
