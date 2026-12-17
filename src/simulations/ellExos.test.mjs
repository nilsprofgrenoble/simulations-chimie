// Tests des exercices de la simulation 440 (extraction liquide-liquide) : node src/simulations/ellExos.test.mjs
import assert from 'node:assert/strict';
import { ELL_ANA, ELL_VAL, ELL_SAPP } from './ellExos.js';
import * as M from './ellModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of ELL_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('ell-'), 'préfixe'); }
for (const it of ELL_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
const places = ELL_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(ELL_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
const pres = (a, b, t) => Math.abs(a - b) <= t;
// chiffres des énoncés recalculés à part
const fr = (K, Vo, Va) => 1 / (1 + K * Vo / Va);
ok(fr(4, 20, 100) ** 3 < fr(4, 60, 100) && fr(0.3, 20, 100) ** 3 < fr(0.3, 60, 100), 'ANA fractionner (tout K)');
ok(M.une({ n0: 10, K: 8, Vaq: 100, Vorg: 50 }).naq < M.une({ n0: 10, K: 4, Vaq: 100, Vorg: 50 }).naq && !pres(M.une({ n0: 10, K: 8, Vaq: 100, Vorg: 50 }).naq, 10 / 6, 0.01), 'ANA K : diminue, pas de moitié');
ok(M.une({ n0: 10, K: 4, Vaq: 200, Vorg: 50 }).eta < M.une({ n0: 10, K: 4, Vaq: 100, Vorg: 50 }).eta && pres(M.une({ n0: 10, K: 4, Vaq: 200, Vorg: 100 }).eta, M.une({ n0: 10, K: 4, Vaq: 100, Vorg: 50 }).eta, 1e-12), 'ANA volume d’eau');
ok(M.continu({ Qaq: 500, c0: 0.1, Qorg: 400, cR: 0.01 }).cE < M.continu({ Qaq: 500, c0: 0.1, Qorg: 250, cR: 0.01 }).cE, 'ANA continu');
ok(pres(M.une({ n0: 10, K: 2, Vaq: 100, Vorg: 50 }).eta, 0.5, 1e-9) && pres(M.une({ n0: 10, K: 4, Vaq: 100, Vorg: 50 }).eta, 2 / 3, 1e-9) && pres(1 - (1 / 3) ** 2, 0.889, 0.001), 'VAL somme : 67 % puis 89 %');
const v2 = M.une({ n0: 5, K: 3, Vaq: 50, Vorg: 50 }); ok(pres(v2.naq, 1.25, 1e-9) && pres(v2.eta, 0.75, 1e-9) && pres(v2.norg / v2.naq, 3, 1e-9), 'VAL ok');
const v3 = M.une({ n0: 10, K: 4, Vaq: 200, Vorg: 50 }); ok(pres(v3.naq, 5, 1e-9) && pres(v3.eta, 0.5, 1e-9), 'VAL quantités');
const v4 = M.continu({ Qaq: 400, c0: 0.1, Qorg: 100, cR: 0.005 }); ok(pres(v4.cE, 0.38, 1e-9) && pres(400 * 0.105 / 100, 0.42, 1e-9) && 0.42 * 100 > 400 * 0.1, 'VAL continu');
// S'APP
for (let i = 0; i < 400; i++) {
  const it = ELL_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const bb = it.build(p, q); ok(Number.isFinite(bb.solution.val) && bb.solution.val > 0, 'solution finie'); ok(bb.utiles.every(u => bb.tokens[u]), 'utiles présents'); ok(Object.keys(bb.tokens).every(k => bb.utiles.includes(k) || bb.raisons[k]), 'chaque donnée inutile a sa raison'); }
  const e = M.une({ n0: p.c0 * p.Vaq, K: p.K, Vaq: p.Vaq, Vorg: p.Vorg });
  ok(pres(it.build(p, 0).solution.val, e.naq, 1e-9) && pres(it.build(p, 1).solution.val, e.eta * 100, 1e-9), 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
