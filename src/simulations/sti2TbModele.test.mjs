import assert from 'node:assert';
import * as M from './sti2TbModele.js';
const E = M.JEUX['vélo électrique'].E;
assert.deepEqual(M.puissances(E), [40, 60, 30, 20, 80, 70]);
assert.deepEqual(M.cumuls(M.puissances(E)), E);
assert.equal(M.moyenne(E), 50);
assert.equal(M.autonomie(600, 50), 12);
for (const g of ['puissance', 'energie', 'moyenne', 'autonomie']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti2TbModele');
