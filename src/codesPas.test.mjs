// Chaque mode « pas à pas » a un code, un seul ; les codes du thermique TSTL (imprimés dans un cours) ne bougent pas.
import assert from 'node:assert/strict';
import { CODES_PAS } from './codesPas.js';
import { SERIES_AIDE } from './aideSeries.js';
import { resoudreCode } from './resoudreCode.js';
const toutes = Object.entries(SERIES_AIDE).flatMap(([c, s]) => s.familles.map(f => `${c}.${f.id}`));
assert.deepEqual(toutes.filter(k => !CODES_PAS.includes(k)), [], 'famille sans code : l’ajouter à la fin de codesPas.js');
assert.deepEqual(CODES_PAS.filter(k => !toutes.includes(k)), [], 'code vers une famille disparue');
assert.equal(new Set(CODES_PAS).size, CODES_PAS.length);
assert.deepEqual(CODES_PAS.slice(0, 4), ['tstl-thermique.rth', 'tstl-thermique.flux', 'tstl-thermique.eau', 'tstl-thermique.surface']);
assert.equal(resoudreCode('pas 2').ex, 'pas.tstl-thermique.flux');
assert.equal(resoudreCode('PAS999'), null);
console.log('codesPas : OK', CODES_PAS.length);
