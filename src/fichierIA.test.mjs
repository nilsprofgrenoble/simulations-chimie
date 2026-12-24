import assert from 'node:assert/strict';
import { texteIA } from './fichierIA.js';
const t = texteIA([{ titre: 'Chapitre X', exercices: [{ code: 'ANA1', comp: 'ANA', titre: 'Un titre' }], simulations: [{ id: 5, titre: 'Une sim' }] }]);
assert.ok(t.includes('## Chapitre X\nANA1 | ANA | Un titre\nSIM5 | SIMULATION | Une sim'));
assert.ok(t.includes('Repères : CODE'));
assert.ok(t.includes('40 codes'));
console.log('fichierIA : OK');
