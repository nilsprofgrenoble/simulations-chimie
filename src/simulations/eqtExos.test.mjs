// Tests des exercices de la simulation 441 (équilibre et température) : node src/simulations/eqtExos.test.mjs
import assert from 'node:assert/strict';
import { EQT_ANA, EQT_VAL, EQT_SAPP } from './eqtExos.js';
import * as M from './eqtModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of EQT_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('eqt-'), 'préfixe'); }
for (const it of EQT_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
const places = EQT_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(EQT_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
const pres = (a, b, t) => Math.abs(a - b) <= t;
// chiffres des énoncés recalculés à part
const G = (h, sS, t) => h - t * sS / 1000, K = (g, t) => Math.exp(-g * 1000 / (8.314 * t));
ok(pres(G(-91.8, -198.1, 298), -32.8, 0.05) && pres(-91.8 - 298 * -198.1, 58942, 1) , 'VAL unités');
ok(pres(G(-91.8, -198.1, 723), 51.4, 0.05) && pres(G(-91.8, -198.1, 450), -2.7, 0.05), 'VAL Celsius');
ok(Math.abs(K(G(-91.8, -198.1, 298), 298) - 5.6e5) < 0.2e5, 'VAL ok : K° ≈ 5,6 × 10⁵');
ok(1.2e-2 > 3.8e-3, 'VAL sens');
ok(pres(G(179.2, 160.2, 0) , 179.2, 1e-9) && Math.abs(179200 / 160.2 - 1100) < 30, 'ANA calcaire : inversion vers 1 100 K');
ok(M.equilibreMethanol(673, 100).xi < M.equilibreMethanol(573, 100).xi, 'ANA chauffer (méthanol)');
// S'APP
for (let i = 0; i < 400; i++) {
  const it = EQT_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const bb = it.build(p, q); ok(Number.isFinite(bb.solution.val) && bb.solution.val !== 0, 'solution finie'); ok(bb.utiles.every(u => bb.tokens[u]), 'utiles présents'); ok(Object.keys(bb.tokens).every(k => bb.utiles.includes(k) || bb.raisons[k]), 'chaque donnée inutile a sa raison'); }
  const g = M.deltaG(p.s.dH, p.s.dS, p.T); ok(pres(it.build(p, 0).solution.val, g, 1e-9) && pres(it.build(p, 1).solution.val, M.Kdeg(g, p.T), 1e-9 * M.Kdeg(g, p.T)), 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
