// Tests des exercices « carte de contrôle » (sim 432) : node src/simulations/capabiliteExos.test.mjs
import assert from 'node:assert/strict';
import { TCP_ANA, TCP_VAL, TCP_SAPP } from './capabiliteExos.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of TCP_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('tcp-'), 'préfixe'); }
for (const it of TCP_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
// places des bonnes réponses : jamais toutes à la même place
const places = TCP_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(TCP_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');
import('./capabiliteModele.js').then(M => {
  ok(M.decision(515, 6, 475, 525) === 'conforme' && M.decision(515, 12, 475, 525) === 'doute', 'ANA doute');
  ok(M.decision(256, 2, 240, 260) === 'conforme', 'VAL cible');
  ok(Math.abs(M.Cm(2.0, 0.4) - 1.25) < 1e-9, 'VAL C_m 1,25');
  ok(Math.abs(Math.sqrt(100 - 36) - 8) < 1e-12, 'VAL 8,0 mg');
});
// S'APP : solutions et données utiles
for (let i = 0; i < 300; i++) {
  const it = TCP_SAPP[0], p = it.gen();
  for (const q of [0, 1]) { const b = it.build(p, q); ok(Number.isFinite(b.solution.val) && b.solution.val > 0, 'solution finie'); ok(b.utiles.every(u => b.tokens[u]), 'utiles présents'); }
  ok(Math.abs(it.build(p, 0).solution.val - 2 * p.t / (8 * p.u)) < 1e-12 && Math.abs(it.build(p, 1).solution.val - p.t / 2) < 1e-12, 'valeurs S’APP');
}
console.log(`${n} vérifications OK`);
