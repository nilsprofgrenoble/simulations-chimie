import * as M from './cin1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const near = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));
t(near(M.kDe(), 2.5e-3), 'k ref');
t(near(M.kDe(0.020), 5e-3), 'k ∝ [HO-]');
t(M.kDe(0.01, 35) > M.kDe(0.01, 25) && M.kDe(0.01, 15) < M.kDe(0.01, 25), 'k croît avec T');
t(near(M.tDemi(M.kDe()), 277.26, 1e-3), 't1/2');
for (let i = 0; i < 2000; i++) {
  const k = M.kDe(0.001 + Math.random() * 0.099, Math.random() * 60), tt = Math.random() * 3000;
  t(near(M.conc(M.tDemi(k), k), 10, 1e-9), 'moitié');
  t(near(M.conc(tt, k) + M.produit(tt, k), 20, 1e-9), 'conservation');
  // vitesse = −dérivée numérique
  const h = 1e-3, d = -(M.conc(tt + h, k) - M.conc(tt - h, k)) / (2 * h); t(near(M.vitesse(tt, k), d, 1e-4), 'dérivée');
  const tg = M.tangente(tt, k); t(near(tg.c + tg.pente * (tg.tFin - tt), 0, 1e-9), 'tangente coupe 0');
  t(M.vitesse(tt, k) > 0 && Number.isFinite(M.vitesse(tt, k)), 'v positive');
}
const tab = M.tableau(M.kDe()); t(tab.length === 11 && tab[0][1] === 20, 'tableau');
t(near(M.vitesseApprochee(tab, 2), (14.8 - 12.8) / 60, 1e-9), 'v approchée affichée');
t(Number.isNaN(M.vitesseApprochee(tab, 10)), 'dernière impossible');
for (const c of M.CATAS) t(M.volumeO2(0, c) === 0 && M.volumeO2(1e4, c) <= M.VMAX, 'O2');
for (let i = 0; i < 3000; i++) {
  const d = M.tirageDemi(); const v = M.tDemi(d.k);
  t(v > 50 && v < 2000, 'défi borné ' + v);
  t(M.diagDemi(d, v * 1.05).ok && !M.diagDemi(d, v * 1.3).ok && !M.diagDemi(d, 1 / d.k).ok && !M.diagDemi(d, NaN).ok, 'diag demi');
  const c = M.tirageCata(); const s = M.SITUATIONS[c.k];
  t(M.diagCata({ ...c, rep: s.bon }).ok && !M.diagCata({ ...c, rep: s.bon === 'homogène' ? 'hétérogène' : 'homogène' }).ok && !M.diagCata(c).ok, 'diag cata');
}
console.log(`${ok} réussis, ${ko} échecs`);
