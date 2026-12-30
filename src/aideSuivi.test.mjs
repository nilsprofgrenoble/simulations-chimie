import test from 'node:test';
import assert from 'node:assert/strict';
import { tableauPasAPas } from './aideSuivi.js';

test('tableau : rien, commencé, meilleures étoiles, rangées triées', () => {
  const eleves = [{ user_id: 'b', identifiant: 'x-10' }, { user_id: 'a', identifiant: 'x-2' }];
  const l = (user_id, f, reussi, essais) => ({ user_id, cle: `0:aide.tstl-regulation.${f}`, reussi, essais, corrections_vues: 0 });
  const r = tableauPasAPas(eleves, [l('a', 'trace', false, 1), l('b', 'trace', true, 3), l('b', 'trace', true, 1), l('b', 'boucle', true, 2)], 'tstl-regulation', ['trace', 'boucle'], x => (!x.reussi ? 0 : x.essais <= 1 ? 3 : x.essais === 2 ? 2 : 1));
  assert.deepEqual(r, [{ identifiant: 'x-2', cases: [0, null] }, { identifiant: 'x-10', cases: [3, 2] }]);
});
