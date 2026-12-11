// Tests du modèle de la sim 411 (node src/simulations/tit1Modele.test.mjs)
import * as M from './tit1Modele.js';
let n = 0, ko = 0; const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const P = { Ca: 0.15, Va: 10, Cb: 0.1, pKa: 3.9 };
ok(Math.abs(M.volumeEquivalence(P) - 15) < 1e-9, 'VE');
ok(Math.abs(M.pH({ ...P, Vb: 7.5 }) - 3.9) < 0.05, 'pH demi-éq ≈ pKa');
ok(Math.abs(M.vMaxDerivee(M.courbe(P)) - 15) < 0.11, 'max dérivée à VE');
ok(Math.abs(M.pH({ Ca: 0.1, Va: 10, Cb: 0.1, Vb: 10, pKa: null }) - 7) < 0.01, 'acide fort : pH 7 à l’équivalence');
ok(Math.abs(M.pH({ Ca: 0.01, Va: 10, Cb: 0.1, Vb: 0, pKa: null }) - 2) < 0.01, 'acide fort 0,01 : pH 2');
const q = M.quantites({ ...P, Vb: 6 }); ok(Math.abs(q.AH - 0.9) < 1e-9 && Math.abs(q.A - 0.6) < 1e-9 && q.OH === 0, 'quantités avant');
const q2 = M.quantites({ ...P, Vb: 18 }); ok(q2.AH === 0 && Math.abs(q2.OH - 0.3) < 1e-9, 'quantités après');
// pH croissant, fini, borné, pour tous les acides et réglages
for (const a of M.ACIDES) for (const Ca of [0.05, 0.1, 0.15, 0.2]) for (const Va of [10, 20]) for (const Cb of [0.05, 0.1, 0.2]) {
  const c = M.courbe({ Ca, Va, Cb, pKa: a.pKa }); let mono = true, fin = true;
  for (let k = 0; k < c.length; k++) { if (!Number.isFinite(c[k][1]) || c[k][1] < 0 || c[k][1] > 14) fin = false; if (k && c[k][1] < c[k - 1][1] - 1e-6) mono = false; }
  ok(mono && fin, `courbe ${a.id} ${Ca} ${Va} ${Cb}`);
}
// défi : VE dans la burette, pKa à la demi-équivalence à 0,1 près, dérivée à 0,2 mL
for (let k = 0; k < 2000; k++) { const d = M.tirageDefi(); const p = { Ca: d.Ca, Va: d.Va, Cb: d.Cb, pKa: d.pKa };
  ok(d.VE > 8 && d.VE < 22 && d.pKa >= 3.4 && d.pKa <= 5.0, 'tirage borné');
  ok(Math.abs(M.pH({ ...p, Vb: d.VE / 2 }) - d.pKa) < 0.1, 'demi-éq défi ' + JSON.stringify(d));
  ok(Math.abs(M.vMaxDerivee(M.courbe(p, 25, 0.2)) - d.VE) <= 0.21, 'dérivée défi ' + JSON.stringify(d)); }
// séries
const s = M.series(15, 282), a = M.stats(s.ph), b = M.stats(s.ind);
ok(a.s < b.s && b.m > a.m, 'séries : pH-mètre plus fidèle, indicateur plus grand');
ok(M.cote(8.3, 'php') === 'zone' && M.cote(7, 'php') === 'acide', 'zones');
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1);
