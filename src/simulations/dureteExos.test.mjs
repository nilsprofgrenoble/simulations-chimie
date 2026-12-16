// Tests des exercices « carte de contrôle » (sim 431) : node src/simulations/dureteExos.test.mjs
import assert from 'node:assert/strict';
import { DUR_ANA, DUR_VAL, DUR_SAPP } from './dureteExos.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of DUR_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('dur-'), 'préfixe'); }
for (const it of DUR_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
// places des bonnes réponses : jamais toutes à la même place
const places = DUR_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(DUR_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
ok(Math.abs(0.0100 * 3.0 / 50.0 * 24.3 * 1000 - 14.58) < 0.01, 'VAL mg : 14,6 mg/L');
ok(Math.abs(2.84e-3 / 1e-4 - 28.4) < 1e-9, 'VAL unité : 28,4 °f');
ok(Math.abs(15.6 / 14.2 - 1.099) < 0.001, 'VAL dépasse : +10 %');
// S'APP : solutions et données utiles
for (let i = 0; i < 300; i++) {
  const it = DUR_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const b = it.build(p, q); ok(Number.isFinite(b.solution.val) && b.solution.val > 0, 'solution finie'); ok(b.utiles.every(u => b.tokens[u]), 'utiles présents'); }
  ok(Math.abs(it.build(p, 0).solution.val - p.c * p.ve / p.v0) < 1e-12 && Math.abs(it.build(p, 1).solution.val - p.c * p.ve / p.v0 * 1e4) < 1e-9, 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
