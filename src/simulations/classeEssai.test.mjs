// Test de l'essai « créer sa classe » (page 359) : comptes fabriqués, mots de passe au format réel, formulaire.
import assert from 'node:assert/strict';
import { comptesEssai, prefixeDe, formulaireValide, adresseQr, identifiantEssai, CONS, VOY } from './classeEssai.js';

const c = comptesEssai('tstl1', 30);
assert.equal(c.length, 30);
assert.equal(c[0].identifiant, 'tstl1-01'); assert.equal(c[29].identifiant, 'tstl1-30');
assert.equal(new Set(c.map(x => x.identifiant)).size, 30, 'identifiants distincts');
assert.equal(new Set(c.map(x => x.mot_de_passe)).size, 30, 'mots de passe distincts');
const motif = new RegExp(`^([${CONS}][${VOY}]){2}-([${CONS}][${VOY}]){2}-[1-9][0-9]$`);   // même forme que « bako-tiru-47 »
for (const x of c) assert.match(x.mot_de_passe, motif);
assert.deepEqual(comptesEssai('tstl1', 30), c, 'toujours les mêmes');
assert.equal(comptesEssai('a1', 12).length, 12);
assert.equal(identifiantEssai('essai', 7), 'essai-07');

assert.equal(prefixeDe('TSTL 1'), 'tstl1');
assert.equal(prefixeDe('Première Spé 2'), 'premierespe2');
assert.equal(prefixeDe('Terminale générale très longue'), 'terminalegen');
assert.ok(formulaireValide({ nom: 'TSTL 1', prefixe: 'tstl1', nombre: 30 }));
assert.ok(!formulaireValide({ nom: '', prefixe: 'tstl1', nombre: 30 }));
assert.ok(!formulaireValide({ nom: 'x', prefixe: 'a', nombre: 30 }), 'préfixe trop court');
assert.ok(!formulaireValide({ nom: 'x', prefixe: 'Tstl 1', nombre: 30 }), 'préfixe invalide');
assert.ok(!formulaireValide({ nom: 'x', prefixe: 'tstl1', nombre: 41 }));
assert.ok(!formulaireValide({ nom: 'x', prefixe: 'tstl1', nombre: 0 }));
assert.equal(adresseQr('https://paillasse-virtuelle.fr/', 'tstl1-07'), 'https://paillasse-virtuelle.fr/?sim=39&id=tstl1-07');
console.log('OK : essai créer sa classe');
