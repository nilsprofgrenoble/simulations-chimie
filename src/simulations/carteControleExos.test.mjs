// Tests des exercices « carte de contrôle » (sim 430) : node src/simulations/carteControleExos.test.mjs
import assert from 'node:assert/strict';
import { CCT_ANA, CCT_VAL, CCT_SAPP } from './carteControleExos.js';
import * as M from './carteControleModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of CCT_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('cct-'), 'préfixe'); }
for (const it of CCT_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
// places des bonnes réponses : jamais toutes à la même place
const places = CCT_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(CCT_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
// cohérence des cartes des schémas avec les énoncés
const sch = id => CCT_ANA.find(x => x.id === id).schema;
{ const c = sch('cct-ana-point-surv'); const a = M.alarmes(c.v, c.m, c.s); ok(a.length === 0 && M.zone(c.v[11], c.m, c.s) === 'surv', 'point-surv : seul en surveillance, aucune règle'); }
{ const c = sch('cct-ana-suite'); const a = M.alarmes(c.v, c.m, c.s); ok(a.length === 1 && a[0].regle === 'R3' && a[0].j === 13, 'suite : R3 au jour 14'); ok(Math.min(...c.v.slice(7)) === 39.2 && Math.max(...c.v.slice(7)) === 39.9, 'suite : 39,2 à 39,9'); }
{ const c = sch('cct-ana-dispersion'); ok(M.zone(c.v[12], c.m, c.s) === 'action' && c.v[12] > 26.2, 'dispersion : jour 13 hors action'); }
ok(Math.abs(51.6 - 50.0) > 0.8, 'MRC : écart 1,6 > 0,8');
ok(Math.abs(40 + 3 * 0.5 - 41.5) < 1e-9 && Math.abs(40 - 2 * 0.5 - 39.0) < 1e-9, 'limites 40 ± 2s/3s');
ok(M.zone(26.6, 25, 0.4) === 'action' && M.zone(25.3, 25, 0.4) === 'centre', 'remesure : 26,6 hors action, 25,3 dans les limites');
ok(Math.abs(M.partDans(3) - 0.997) < 0.001, '99,7 %');
// S'APP : solutions et données utiles
for (let i = 0; i < 300; i++) {
  const it = CCT_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const b = it.build(p, q); ok(Number.isFinite(b.solution.val) && b.solution.val > 0, 'solution finie'); ok(b.utiles.every(u => b.tokens[u]), 'utiles présents'); }
  ok(Math.abs(it.build(p, 0).solution.val - (p.m + 3 * p.s)) < 1e-9 && Math.abs(it.build(p, 1).solution.val - (p.m - 2 * p.s)) < 1e-9, 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
