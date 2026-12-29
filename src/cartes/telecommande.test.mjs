// node src/cartes/telecommande.test.mjs
import assert from 'node:assert';
import { prochaineAction } from './telecommande.js';
const q = (id, etat, ouverte_le) => ({ id, etat, ouverte_le });
const lib = l => prochaineAction(l).etapes.map(e => e.lib);
assert.equal(prochaineAction([]), null);
assert.deepEqual(lib([q(1, 'prete'), q(2, 'prete')]), ['Ouvrir la question 1']);
assert.deepEqual(lib([q(1, 'ouverte', 'a'), q(2, 'prete')]), ['Fermer les réponses']);
assert.deepEqual(lib([q(1, 'fermee', 'a'), q(2, 'prete')]), ['Afficher la correction', 'Rouvrir']);
assert.deepEqual(lib([q(1, 'corrigee', 'a'), q(2, 'prete')]), ['Ouvrir la question 2']);
assert.deepEqual(lib([q(1, 'corrigee', 'a'), q(2, 'corrigee', 'b')]), []);
// questions posées dans le désordre : on suit la dernière ouverte, puis on revient à celle qui reste
assert.equal(prochaineAction([q(1, 'prete'), q(2, 'corrigee', 'a')]).etapes[0].id, 1);
console.log('OK');
