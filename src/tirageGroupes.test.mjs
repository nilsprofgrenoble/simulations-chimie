import assert from 'node:assert/strict';
import { tailles, tirer, melanger } from './tirageGroupes.js';

// toutes les tailles sont comprises entre 2 et 5, écart d'au plus 1, somme exacte
for (let n = 2; n <= 40; n++) for (let c = 2; c <= 5; c++) {
  const t = tailles(n, c);
  assert.equal(t.reduce((a, b) => a + b, 0), n, `somme n=${n} c=${c}`);
  assert.ok(t.every(x => x >= 2 && x <= 5), `bornes n=${n} c=${c} → ${t}`);
  assert.ok(Math.max(...t) - Math.min(...t) <= 1, `équilibre n=${n} c=${c}`);
}
assert.deepEqual(tailles(1, 4), []);
assert.deepEqual(tailles(11, 5), [4, 4, 3]);
assert.deepEqual(tailles(5, 2), [3, 2]);
assert.deepEqual(tailles(12, 4), [4, 4, 4]);
assert.deepEqual(tailles(12, 3), [3, 3, 3, 3]);
// tirage : chacun apparaît exactement une fois ; un autre tirage donne un autre ordre
const ids = Array.from({ length: 13 }, (_, i) => 'e' + i);
const g = tirer(ids, 4);
assert.deepEqual(g.flat().sort(), [...ids].sort());
assert.equal(g.length, 3);
// alea déterministe : reproductible
let s = 7; const alea = () => (s = (s * 16807) % 2147483647) / 2147483647;
assert.notDeepEqual(melanger(ids, alea), ids);
// uniformité grossière : sur 6000 tirages de 4 élèves, chacun est en tête environ 1500 fois
const compte = {}; for (let i = 0; i < 6000; i++) { const t = melanger(['a', 'b', 'c', 'd'], alea)[0]; compte[t] = (compte[t] || 0) + 1; }
for (const k of 'abcd') assert.ok(compte[k] > 1350 && compte[k] < 1650, `uniformité ${k} ${compte[k]}`);
console.log('tirageGroupes : ok');
