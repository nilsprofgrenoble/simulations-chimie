// Test du modèle de la simulation 364 : node src/simulations/procedeModele.test.mjs
import * as M from './procedeModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const proche = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
ok(proche(M.CO2_COMB, 2.0), 'CO₂ de combustion 2,0 kg/kg');
ok(M.E_DIST_MJ > 1.4 && M.E_DIST_MJ < 1.6 && M.L_VAP > 3 * M.E_CHAUFFE, 'énergie de distillation, vaporisation dominante');
for (const m of M.M_OPT) for (const x of M.X_OPT) for (const p of M.P_OPT) {
  const c = { m, x, p }, L = M.toutes(c), [r, v, e] = L;
  ok(r.possible === (x <= M.X_MAX), `régénération possible ${m} ${x}`);
  for (const w of L.filter(w => w.possible)) ok(w.co2 > 0 && w.cout > 0 && w.heures > 0 && w.achat >= 0 && w.achat <= m + 1e-9, `valeurs ${w.id} ${m} ${x} ${p}`);
  // hiérarchie pour l’environnement : régénérer < valoriser < éliminer
  ok(v.co2 < e.co2 && v.cout < e.cout, `valoriser bat éliminer ${m} ${x} ${p}`);
  if (r.possible) { ok(r.co2 < v.co2, `régénérer émet le moins ${m} ${x} ${p}`); ok(r.risque > v.risque && r.heures > v.heures, `régénérer : sécurité ${m} ${x}`); ok(proche(r.R + r.achat, m), 'bilan de masse'); }
  ok(proche(v.Q, M.PCI * m * (1 - x / 100)), 'chaleur récupérée');
  ok(M.meilleure(1, c, 'soc') === 'valo', `priorité sécurité ${m} ${x}`);
  ok(M.meilleure(1, c, 'env') === (r.possible ? 'regen' : 'valo'), `priorité environnement ${m} ${x}`);
}
// la priorité « coût » bascule avec la masse annuelle
ok(M.meilleure(1, { m: 50, x: 5, p: 2 }, 'cout') === 'valo' && M.meilleure(1, { m: 400, x: 5, p: 2 }, 'cout') === 'regen', 'bascule du coût avec m');
// dossier 2
for (const N of M.N_OPT) { const [t, s] = M.toutesM(N); ok(t.cout > 0 && s.cout > 0 && t.dechets > 0 && s.dechets > 0, `analyse ${N}`); }
ok(M.meilleure(2, { N: 5 }, 'cout') === 'titr' && M.meilleure(2, { N: 60 }, 'cout') === 'spec', 'bascule du coût avec N');
ok(['cout', 'env', 'soc'].every(k => M.meilleure(2, { N: 60 }, k) === 'spec'), 'N grand : spectrophotométrie partout');
for (let i = 0; i < 5000; i++) {
  const d = M.tirageConseil(); ok(M.diagConseil(d, d.bonne).ok, 'défi conseil juste');
  const autres = d.dossier === 1 ? M.VOIES.map(v => v.id) : M.METHODES.map(v => v.id);
  ok(autres.filter(a => a !== d.bonne).every(a => !M.diagConseil(d, a).ok), 'défi conseil faux');
  ok(!/NaN|undefined/.test(M.raisonConseil(d)), 'texte du défi');
  const q = M.tiragePrincipe(); ok(q.options.includes(q.bonne) && M.diagPrincipe(q, q.bonne).ok, 'défi principe');
}
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1); else console.log('OK');
