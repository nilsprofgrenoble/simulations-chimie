import assert from 'node:assert/strict';
import { lireSaisie, etatParcours, difficultesDevoir, estParcours, marques, sansParcours } from './parcoursDS.js';
// passer par esbuild (imports sans extension)
import { cleBase, avancement } from './devoirs';
import { etapesDevoir } from './profil';

const CODES = { X1: '34:a', X2: '34:b', X3: '35:c', X4: '37:prevoir:d' };
const texte = 'A : X1, X2\nB : X2 X3\nParcours C : X3, X4\nRepères : X1, X3, X4\nRevoir : SIM45';
const r = lireSaisie(texte, CODES);
assert.deepEqual(r.erreurs, []);
assert.deepEqual(r.cles, ['34:a:par-ar', '34:b:par-ab', '35:c:par-bcr', '37:prevoir:d:par-cr', 'sim:45']);
assert.deepEqual(r.nb, { a: 2, b: 2, c: 2, r: 3, s: 1 });
assert.ok(lireSaisie('A : ZZ9\nB : X1\nC : X2', CODES).erreurs[0].includes('ZZ9'));
assert.ok(lireSaisie('A : X1', CODES).erreurs.length === 2);
assert.equal(sansParcours('34:a:par-ar'), '34:a'); assert.equal(marques('34:a'), '');
assert.equal(cleBase('34:a:par-ar'), '34:a'); assert.equal(cleBase('34:a:niv-expert'), '34:a');

const d = { cles: r.cles, cree_le: '2026-12-01T00:00:00Z' };
assert.ok(estParcours(d)); assert.ok(!estParcours({ cles: ['34:a'] }));
const ok = (cle, x = {}) => ({ cle, reussi: true, essais: 1, corrections_vues: 0, maj: '2026-12-02T00:00:00Z', ...x });
let e = etatParcours(d, []);
assert.equal(e.conseille, null); assert.equal(e.courant, 'a');
assert.equal(etatParcours(d, [ok('34:a')]).courant, 'b');   // il reste un seul exercice en A : on passe à B
assert.equal(etatParcours(d, [ok('34:a'), ok('35:c'), ok('37:prevoir:d')]).conseille, 'c');
assert.equal(etatParcours(d, [ok('34:a'), ok('35:c'), ok('37:prevoir:d', { corrections_vues: 1 })]).conseille, 'b');
assert.equal(etatParcours(d, [ok('34:a', { reussi: false }), ok('35:c', { reussi: false }), ok('37:prevoir:d')]).conseille, 'a');
assert.equal(etatParcours(d, [ok('34:a', { maj: '2026-11-01T00:00:00Z' })]).reperes[0].fait, false);   // réussi avant le devoir : ne compte pas
e = etatParcours(d, [ok('35:c'), ok('37:prevoir:d')]);
assert.ok(e.termine);
const a = avancement(d, [ok('35:c'), ok('37:prevoir:d')]);
assert.deepEqual([a.nb, a.total, a.termine, a.faits.length], [2, 2, true, 5]);
assert.equal(etapesDevoir(d, []).length, 0);
const cl = [{ user_id: 'u1', identifiant: 'e1' }, { user_id: 'u2', identifiant: 'e2' }];
const de = (user_id, cle, x = {}) => ({ user_id, ...ok(cle, x) });
assert.deepEqual(difficultesDevoir(d, cl, []), []);
const df = difficultesDevoir(d, cl, [de('u1', '34:a', { reussi: false }), de('u2', '34:a', { corrections_vues: 1 }), de('u1', '35:c'), de('u2', '35:c', { essais: 3 })]);
assert.deepEqual(df.map(x => [x.cle, x.nb, x.travailles]), [['34:a', 2, 2], ['35:c', 1, 2]]);
assert.deepEqual([df[0].bloque, df[0].correction, df[1].essais], [['e1'], ['e2'], ['e2']]);
assert.deepEqual(difficultesDevoir(d, cl, [de('u1', '34:a', { reussi: false, maj: '2026-11-01T00:00:00Z' })]), []);
console.log('parcoursDS : OK');
