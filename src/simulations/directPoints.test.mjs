// Test des « points traités » : node src/simulations/directPoints.test.mjs
import assert from 'node:assert/strict';
import { BANQUE_DIRECT } from './directBanque.js';
import { cleMemoPoints, lirePoints, ecrirePoints, basculerPoint, dansLesPoints, nbParPoint, clesDesPoints } from './directPoints.js';

const [id, B] = Object.entries(BANQUE_DIRECT)[0];
const m = new Map(), lire = k => (m.has(k) ? m.get(k) : null), ecrire = (k, v) => { if (v === null) m.delete(k); else m.set(k, v); };
const cles = clesDesPoints(B);
assert.ok(cles.length >= 2);

// rien de gardé = aucun point = tout le chapitre
assert.equal(lirePoints(lire, 'classeA', id, B).size, 0);
assert.ok(B.questions.every(q => dansLesPoints(B, new Set(), q)));

// cocher, garder, relire ; une classe n'influence pas une autre, un chapitre non plus
let p = basculerPoint(new Set(), cles[0]); p = basculerPoint(p, cles[1]);
ecrirePoints(ecrire, 'classeA', id, p);
assert.deepEqual([...lirePoints(lire, 'classeA', id, B)].sort(), [cles[0], cles[1]].sort());
assert.equal(lirePoints(lire, 'classeB', id, B).size, 0);
assert.equal(lirePoints(lire, 'classeA', 'autre-chapitre', B).size, 0, 'un autre chapitre n’hérite pas des points');
assert.notEqual(cleMemoPoints('classeA', id), cleMemoPoints('classeB', id));
assert.notEqual(cleMemoPoints(null, id), cleMemoPoints('classeA', id), 'séance avec code, sans classe : clé propre');
// décocher tout efface la mémoire (retour à « tout le programme »)
ecrirePoints(ecrire, 'classeA', id, new Set());
assert.equal(m.size, 0);
// mémoire abîmée ou point disparu de la banque : ignorés, jamais d'erreur
m.set(cleMemoPoints('classeA', id), '{pas du json');
assert.equal(lirePoints(lire, 'classeA', id, B).size, 0);
m.set(cleMemoPoints('classeA', id), JSON.stringify([cles[0], 'disparu']));
assert.deepEqual([...lirePoints(lire, 'classeA', id, B)], [cles[0]]);
// stockage qui plante : rien ne casse
assert.equal(lirePoints(() => { throw new Error('privé'); }, 'x', id, B).size, 0);
// questions dans les points
const un = new Set([cles[0]]);
assert.ok(B.questions.some(q => dansLesPoints(B, un, q)) && B.questions.some(q => !dansLesPoints(B, un, q)));
assert.equal(Object.values(nbParPoint(B)).reduce((a, b) => a + b, 0), B.questions.length);
console.log('directPoints : OK');
