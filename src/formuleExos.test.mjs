import assert from 'node:assert/strict';
import { PLIEES, nbIsolements, seuils, etoiles } from './formuleExos.js';
import { construireItems } from './simulations/realiserParcours.js';
import { exosReaDuChapitre } from './chapitre.js';
import { CHAPITRES } from './chapitres.js';

assert.equal(new Set(PLIEES.map(p => p.titre)).size, PLIEES.length, 'titres uniques');
for (const p of PLIEES) assert.ok(nbIsolements(p.chap) >= 1, p.id);
const items = construireItems(PLIEES);
assert.equal(items.length, PLIEES.length);
for (const i of items) assert.deepEqual([i.type, i.etape, i.chapitres.length], ['isoler', 1, 1], i.id);
// chaque exercice n'apparaît que sur la page de son chapitre
const exos = PLIEES.map(p => ({ cle: `36:${p.id}`, comp: 'REA', domaine: p.domaine, chapitres: p.chapitres }));
for (const c of CHAPITRES) assert.deepEqual(exosReaDuChapitre(exos, c).map(e => e.cle), PLIEES.filter(p => p.chap === c.id).map(p => `36:${p.id}`), c.id);

assert.deepEqual(seuils(1), [1, 1]); assert.deepEqual(seuils(4), [2, 4]); assert.deepEqual(seuils(18), [3, 6]);
const faits = (n, c = 0) => new Map(Array.from({ length: n }, (_, i) => [i, i < c]));
assert.deepEqual([2, 3, 5, 6].map(n => etoiles(faits(n), 10)), [0, 1, 1, 2]);
assert.equal(etoiles(faits(6, 5), 10), 2);
assert.equal(etoiles(faits(6, 6), 10), 3);
console.log(`formuleExos : ${PLIEES.length} exercices, étoiles et rangement vérifiés`);
