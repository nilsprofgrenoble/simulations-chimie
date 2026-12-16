// Tests des exercices de la simulation 434 (rectification et bilan de matière) : node src/simulations/rectifExos.test.mjs
import assert from 'node:assert/strict';
import { RECT_ANA, RECT_VAL, RECT_SAPP } from './rectifExos.js';
import * as M from './rectifModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of RECT_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('rect-'), 'préfixe'); }
for (const it of RECT_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
const places = RECT_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(RECT_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
// chiffres des énoncés recalculés à part
const pres = (a, b, t) => Math.abs(a - b) <= t;
let b = M.bilan({ F: 200, zF: 0.4, xD: 0.9, xW: 0.1 }); ok(pres(b.D, 75, 1e-9) && pres(b.W, 125, 1e-9), 'guidé');
const mauvais = 200 * (0.4 - 0.1) / (0.9 - 0.4); ok(pres(mauvais, 120, 1e-9) && pres(mauvais * 0.9, 108, 1e-9) && 108 > 200 * 0.4 && pres(200 * 0.4, 80, 1e-9), 'VAL écarts inversés : 108 > 80');
b = M.bilan({ F: 150, zF: 0.3, xD: 0.95, xW: 0.05 }); ok(pres(b.D, 41.667, 0.001) && pres(b.W, 108.333, 0.001) && pres(b.legerD, 39.58, 0.01) && pres(b.legerW, 5.42, 0.01) && pres(b.legerD + b.legerW, 45, 1e-9), 'VAL contrôle fermé');
const r = M.reflux({ D: 60, R: 2.5 }); ok(pres(r.L, 150, 1e-9) && pres(r.V, 210, 1e-9), 'VAL vapeur');
const tx = 100 * (0.3) / (0.9 - 0.1); ok(pres(tx, 37.5, 1e-9) && pres(tx * 0.9 / 30, 1.125, 1e-9), 'VAL taux 112,5 %');
b = M.bilan({ F: 100, zF: 0.3, xD: 0.9, xW: 0.1 }); ok(pres(b.D, 25, 1e-9) && pres(b.tau, 0.75, 1e-9), 'VAL taux juste 75 %');
// ANA : les sens de variation affirmés (calcul indépendant)
const D = (F, zF, xD, xW) => M.bilan({ F, zF, xD, xW }).D;
ok(D(200, 0.4, 0.98, 0.1) < D(200, 0.4, 0.9, 0.1), 'ANA pureté : D diminue');
ok(pres(D(400, 0.4, 0.9, 0.1), 2 * D(200, 0.4, 0.9, 0.1), 1e-9) && pres(M.bilan({ F: 400, zF: 0.4, xD: 0.9, xW: 0.1 }).tau, M.bilan({ F: 200, zF: 0.4, xD: 0.9, xW: 0.1 }).tau, 1e-12), 'ANA alimentation : proportionnalité, τ inchangé');
ok(D(200, 0.5, 0.9, 0.1) > D(200, 0.4, 0.9, 0.1) && M.bilan({ F: 200, zF: 0.5, xD: 0.9, xW: 0.1 }).W < M.bilan({ F: 200, zF: 0.4, xD: 0.9, xW: 0.1 }).W, 'ANA richesse : D augmente, W diminue');
ok(M.reflux({ D: 75, R: 4 }).V > M.reflux({ D: 75, R: 3 }).V, 'ANA reflux : V augmente');
// S'APP
for (let i = 0; i < 400; i++) {
  const it = RECT_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const bb = it.build(p, q); ok(Number.isFinite(bb.solution.val) && bb.solution.val > 0, 'solution finie'); ok(bb.utiles.every(u => bb.tokens[u]), 'utiles présents'); ok(Object.keys(bb.tokens).every(k => bb.utiles.includes(k) || bb.raisons[k]), 'chaque donnée inutile a sa raison'); }
  const Dp = p.F * (p.zF - p.xW) / (p.xD - p.xW);
  ok(pres(it.build(p, 0).solution.val, Dp, 1e-9) && pres(it.build(p, 1).solution.val, p.R * Dp, 1e-9) && M.specsValides(p), 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
