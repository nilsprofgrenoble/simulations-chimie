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
assert.deepEqual(r.nb, { a: 2, b: 2, c: 2, r: 3, s: 1, q: 0 });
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
// questions du contrôle, jauge, séances, refaire, DS blanc
import { questionsDevoir, preparation, seances, aRefaire, choisirRepetition, reussisDepuis, joursAvant, questionsDeCle } from './parcoursDS.js';
const rq = lireSaisie('A : X1, X2\nB : X3\nC : X4\nQuestion 2 : X1, X3\nQuestion 1 : X2\nQ3 : X1', CODES);
assert.deepEqual(rq.erreurs, []);
assert.deepEqual(rq.cles, ['34:a:par-a-q2.3', '34:b:par-a-q1', '35:c:par-b-q2', '37:prevoir:d:par-c']);
assert.equal(rq.nb.q, 3);
assert.deepEqual(questionsDeCle(rq.cles[0]), [2, 3]); assert.equal(sansParcours(rq.cles[0]), '34:a'); assert.equal(marques(rq.cles[0]), 'a');
assert.ok(lireSaisie('A : X1\nB : X2\nC : X3\nQuestion 1 : ZZ9', CODES).erreurs[0].includes('ZZ9'));
const dq = { cles: rq.cles, cree_le: '2026-12-01T00:00:00Z' };
assert.deepEqual(questionsDevoir(dq).map(x => x.q), [1, 2, 3]);
assert.deepEqual(preparation(dq, [ok('34:a')]), { total: 3, faites: [2, 3], reste: [1] });
assert.deepEqual(preparation(dq, [ok('34:a', { corrections_vues: 1 })]).faites, []);
const L = Array.from({ length: 18 }, (_, i) => ({ cle: 'k' + i, fait: i < 5 }));
const s4 = seances(L, '2027-02-11');
assert.deepEqual(s4.map(x => x.exos.length), [5, 5, 4, 4]); assert.deepEqual(s4.map(x => x.jour.getDate()), [4, 6, 8, 10]);
assert.deepEqual(s4.map(x => x.finie), [true, false, false, false]);
assert.deepEqual(seances(L.slice(0, 5), '2027-02-11').map(x => x.jour.getDate()), [8, 10]);
assert.equal(seances([], null).length, 0);
assert.equal(joursAvant('2027-02-11', new Date(2027, 1, 9, 23)), 2);
const aide = [ok('34:a', { corrections_vues: 1, maj: '2026-12-02T10:00:00' })];
assert.deepEqual(aRefaire(dq, aide, new Date('2026-12-03T10:00:00')), { prets: [], plusTard: 1 });
assert.deepEqual(aRefaire(dq, aide, new Date('2026-12-04T08:00:00')), { prets: ['34:a'], plusTard: 0 });
assert.deepEqual(aRefaire(dq, [...aide, ok('34:a', { maj: '2026-12-05T10:00:00' })], new Date('2026-12-09')), { prets: [], plusTard: 0 });
const liste = ['34:a', '34:b', '35:c'].map(cle => ({ cle }));
assert.deepEqual(choisirRepetition(dq, [ok('34:a')], liste), ['34:b', '34:a']);
assert.equal(choisirRepetition({ cles: ['34:a:par-a'], cree_le: dq.cree_le }, [], Array.from({ length: 20 }, (_, i) => ({ cle: '34:' + i }))).length, 6);
assert.deepEqual(reussisDepuis(['34:a'], [ok('34:a')], Date.parse('2026-12-03')), [{ cle: '34:a', fait: false }]);
console.log('parcoursDS : OK');

// l’ordre de chaque parcours saisi est gardé, et un « pas à pas » réussi avant le devoir compte
{
  const codes = { P1: '0:aide.s.f', X1: '35:a', X2: '35:b', X3: '35:c' };
  const r = lireSaisie('A : P1, X1, X3\nB : P1, X2, X3\nC : X3', codes);
  assert.deepEqual(r.cles.filter(c => /par-[a-z]*b/.test(c)).map(sansParcours), ['0:aide.s.f', '35:b', '35:c']);
  assert.deepEqual(r.cles.filter(c => /par-a/.test(c)).map(sansParcours), ['0:aide.s.f', '35:a', '35:c']);
  const e = etatParcours({ cles: r.cles, cree_le: '2027-01-10' }, [{ cle: '0:aide.s.f', reussi: true, essais: 1, corrections_vues: 0, debut: '2027-01-01' }]);
  assert.equal(e.listes.a[0].fait, true);
}
console.log('ordre et pas à pas : OK');
