// Vérifie les aides « établissement » : node src/simulations/etablissements.test.mjs
import assert from 'node:assert/strict';
import { cleEtab, nettoyerEtab, fusionnerEtabs, etabCanonique, suggestionsEtab, nomCourt, uaiDuNom, nomDeUai } from './etablissements.js';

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

// nom court
for (const [long, court] of [
  ['Lycée polyvalent André Argouges', 'Lycée André Argouges'],
  ['Lycée général et technologique privé Saint-Louis', 'Lycée privé Saint-Louis'],
  ["Lycée d'enseignement général et technologique agricole", 'Lycée agricole'],
  ['Lycée professionnel des métiers Jean Jaurès', 'Lycée Jean Jaurès'],
  ['LYCEE PROFESSIONNEL LA FONTAINE', 'LYCEE LA FONTAINE'],
  ["Lycée d'Arsonval", "Lycée d'Arsonval"],
  ['Lycée polyvalent', 'Lycée polyvalent'],
]) assert.equal(nomCourt(long), court, long);
const miennes = [{ etablissement: 'Lycée Argouges', etablissement_uai: '0381603L' }];
assert.equal(uaiDuNom(miennes, 'lycee argouges'), '0381603L');
assert.equal(nomDeUai(miennes, '0381603L'), 'Lycée Argouges');
assert.equal(uaiDuNom(miennes, 'Lycée Galilée'), '');
console.log('nom court : ok');
