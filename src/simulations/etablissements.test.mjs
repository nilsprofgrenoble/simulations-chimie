// Vérifie les aides « établissement » : node src/simulations/etablissements.test.mjs
import assert from 'node:assert/strict';
import { cleEtab, nettoyerEtab, fusionnerEtabs, etabCanonique, suggestionsEtab } from './etablissements.js';

assert.equal(cleEtab("Lycée d'Arsonval"), cleEtab("Lycee d’Arsonval"));
assert.equal(cleEtab("  LYCÉE   Argouges "), 'lycee argouges');
assert.equal(nettoyerEtab('  Lycée   Argouges '), 'Lycée Argouges');
// doublon d'orthographe : on garde la version accentuée
assert.deepEqual(fusionnerEtabs(["Lycee d'Arsonval"], ["Lycée d'Arsonval", 'Lycée Argouges']), ["Lycée d'Arsonval", 'Lycée Argouges']);
assert.deepEqual(fusionnerEtabs(["Lycée d'Arsonval"], ["Lycee d'Arsonval"]), ["Lycée d'Arsonval"]);
assert.deepEqual(fusionnerEtabs(['', 'a', null]), []);
// orthographe reprise depuis la liste
const connus = ['Lycée Argouges', "Lycée d'Arsonval", 'Lycée Galilée'];
assert.equal(etabCanonique('lycee argouges', connus), 'Lycée Argouges');
assert.equal(etabCanonique("Lycee d'Arsonval", connus), "Lycée d'Arsonval");
assert.equal(etabCanonique('Lycée Nouveau', connus), 'Lycée Nouveau');   // inconnu : gardé tel quel (le collègue ajoute le sien)
assert.equal(etabCanonique('   ', connus), '');
// suggestions
assert.deepEqual(suggestionsEtab(connus, ''), connus);
assert.deepEqual(suggestionsEtab(connus, 'arg'), ['Lycée Argouges']);
assert.deepEqual(suggestionsEtab(connus, 'zzz'), []);
assert.equal(suggestionsEtab(Array.from({ length: 20 }, (_, i) => `Lycée ${i}`), '').length, 8);
console.log('OK : etablissements.test.mjs');
