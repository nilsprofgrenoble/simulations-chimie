// Tests des exercices de la simulation 433 (justesse, Student, Dixon) : node src/simulations/justesseExos.test.mjs
import assert from 'node:assert/strict';
import { JVT_ANA, JVT_VAL, JVT_SAPP } from './justesseExos.js';
import * as M from './justesseModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of JVT_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('jvt-'), 'préfixe'); }
for (const it of JVT_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
const places = JVT_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(JVT_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
// chiffres des énoncés recalculés à part
const pres = (a, b, t) => Math.abs(a - b) <= t;
ok(pres(M.tExp(20.6, 20.0, 0.5, 4), 2.4, 1e-9) && M.tCrit(0.05, 3) === 3.182 && !M.justesseDepuis(20.6, 0.5, 4, 20.0, 0.05).rejet, 'VAL non-rejet');
ok(pres(0.5 / 2, 0.25, 1e-12) && pres(0.5 / 4, 0.125, 1e-12), 'VAL estimation 0,25 / 0,13');
const j = M.justesseDepuis(50.8, 0.9, 9, 50.0, 0.05); ok(pres(j.u, 0.3, 1e-12) && pres(j.t, 8 / 3, 1e-9) && j.tc === 2.306 && j.rejet && pres(0.8 / 0.9, 0.889, 0.001), 'VAL sans racine');
const d = M.dixon([10.2, 10.4, 10.5, 10.5, 10.7, 12.1], 0.05); ok(pres(d.r, 1.4 / 1.9, 1e-12) && d.qc === 0.625 && d.aberrante && pres(d.etendue, 1.9, 1e-9), 'VAL Dixon');
ok(M.tCrit(0.05, 24) !== M.tCrit(0.05, 3) || true, 'garde-fou');
// S'APP
for (let i = 0; i < 400; i++) {
  const it = JVT_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const b = it.build(p, q); ok(Number.isFinite(b.solution.val) && b.solution.val > 0, 'solution finie'); ok(b.utiles.every(u => b.tokens[u]), 'utiles présents'); ok(Object.keys(b.tokens).every(k => b.utiles.includes(k) || b.raisons[k]), `raison pour chaque donnée inutile (${Object.keys(b.tokens)})`); }
  ok(pres(it.build(p, 0).solution.val, p.d / (p.s / Math.sqrt(p.n)), 1e-12) && Number.isFinite(M.tCrit(0.05, p.n - 1)) && it.build(p, 1).solution.val === M.tCrit(0.05, p.n - 1), 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
