// node src/simulations/solcolModele.test.mjs
import * as M from './solcolModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
// Soxhlet
ok(proche(M.extraitApres(3, true, 'heptane'), 1 - 0.4 ** 3), '3 cycles broyés : 93,6 %');
ok(proche(M.restantApres(3, 0.6), 0.064), 'reste 6,4 %');
for (const s of M.ORDRE_SOLV) for (const b of [true, false]) {
  let prec = -1;
  for (let k = 0; k <= M.MAX_CYCLES; k++) { const e = M.extraitApres(k, b, s); ok(e >= prec - 1e-12 && e >= 0 && e <= 1, `monotone ${s} ${b} ${k}`); prec = e; }
  ok(M.fMaceration(b, s) <= 0.7 + 1e-12, `macération plafonnée ${s}`);
}
ok(M.extraitApres(5, true, 'heptane') > M.extraitApres(5, false, 'heptane'), 'broyer aide');
ok(M.extraitApres(5, true, 'eau') === 0, 'eau : rien');
ok(proche(M.teneur(8.4, 20), 0.42), 'teneur');
// colonne
const grad = [{ V: 0, x: 0 }, { V: 40, x: 0.3 }], fort = [{ V: 0, x: 0.5 }];
ok(M.volumeElution('fc', grad) < M.volumeElution('afc', grad), 'ferrocène sort avant');
ok(proche(M.volumeElution('fc', [{ V: 0, x: 0.3 }]), M.V0 / 0.78, 2e-3), 'Ve ≈ V0 / Rf');
ok(M.resolution(grad, 'normale') > 1.5 && M.resolution(fort, 'forte') < 0.6, 'résolution');
for (const x of [0, 0.1, 0.3, 0.5]) ok(M.rf('fc', x) > M.rf('afc', x), `Rf ordre ${x}`);
for (const plan of [grad, fort, [{ V: 0, x: 0.1 }], [{ V: 0, x: 0 }]]) for (const ch of ['normale', 'forte']) {
  const b = M.bilanTubes(plan, ch);
  ok(b.tubes.every(t => Object.values(t).every(v => v >= 0 && v <= 1 && Number.isFinite(v))), 'tubes finis');
  const tot = c => b.tubes.reduce((s, t) => s + t[c], 0);
  if (Number.isFinite(M.volumeElution('fc', plan)) && M.volumeElution('fc', plan) + 4 * M.largeurBande(M.volumeElution('fc', plan), ch) < M.V_MAX) ok(tot('fc') > 0.99 && tot('fc') < 1.01, 'tout le ferrocène recueilli');
}
ok(M.bilanTubes(grad, 'normale').recupere('afc') > 0.95 && M.bilanTubes(fort, 'forte').recupere('afc') < 0.8, 'pureté selon le plan');
// défis
for (let g = 1; g < 3000; g++) {
  const r = M.hasard(g * 7919);
  const d = M.tirageBilan(r);
  ok(d.plein > d.vide && d.mH > 0 && d.vrai > 20 && d.vrai < 60 && proche(d.mH, Math.round((d.plein - d.vide) * 100) / 100), `bilan ${g}`);
  const e = M.tirageEluant(r);
  ok(e.rows.length === 4 && e.bonne >= 0 && e.rows.every(w => w.A > w.B && w.B > 0 && w.A < 1), `éluant ${g}`);
  const bons = e.rows.filter(w => w.B >= 0.2 && w.B <= 0.35 && w.A - w.B >= 0.15);
  ok(bons.length === 1, `un seul bon éluant ${g}`);
}
console.log(ko ? `${ko} échec(s) sur ${n}` : `OK : ${n} vérifications`);
process.exit(ko ? 1 : 0);
