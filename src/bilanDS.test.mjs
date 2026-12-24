import assert from 'node:assert/strict';
import { lireExport, lireCorrespondance, relierNoms, bilan, numQuestion } from './bilanDS.js';

const csv = '\ufeffÉlève;Date du DS;Note /20;Habituel /20;Question 11;Question 12\r\nDUPONT Camille;2027-01-12;16;14;100;\r\nMARTIN Alex;2027-01-12;10;11,5;33,3;66,7\r\n';
const d = lireExport(csv);
assert.equal(d.eleves.length, 2); assert.deepEqual(d.questions, ['11', '12']);
assert.deepEqual(d.eleves[0].taux, { 11: 100 }); assert.equal(d.eleves[1].habituel, 11.5); assert.equal(d.date, '2027-01-12');
assert.ok(lireExport('a;b\n1;2').erreur);
assert.equal(numQuestion('Q 11'), '11'); assert.equal(numQuestion('Question 3.a'), '3a');

const codes = { SAPP1: '34:a:x', ANA2: '37:prevoir:b' };
const c = lireCorrespondance('Question 11 : SAPP1\nQ12: ANA2, ZZZ9\nn’importe quoi', codes);
assert.deepEqual(c.corr.map(x => x.q), ['11', '12']); assert.equal(c.erreurs.length, 2);

const ids = ['t-01', 't-02', 't-03'];
assert.deepEqual(relierNoms(['DUPONT Camille', 'MARTIN Alex'], ids, { 't-01': 'Camille', 't-02': 'Alex M' }), { 'DUPONT Camille': 't-01', 'MARTIN Alex': 't-02' });
// deux « Camille » : rien n'est deviné ; le choix du professeur l'emporte
assert.deepEqual(relierNoms(['DUPONT Camille', 'DURAND Camille'], ids, { 't-01': 'Camille' }), { 'DUPONT Camille': '', 'DURAND Camille': '' });
assert.equal(relierNoms(['DUPONT Camille'], ids, {}, { 'DUPONT Camille': 't-03' })['DUPONT Camille'], 't-03');

const devoir = { cles: ['34:a:x:par-abc'], cree_le: '2027-01-01T00:00:00Z' };
const eleves = [{ user_id: 'u1', identifiant: 't-01' }, { user_id: 'u2', identifiant: 't-02' }];
const l = (user_id, cle, jour) => ({ user_id, cle, reussi: true, essais: 1, corrections_vues: 0, debut: jour, maj: jour });
const b = bilan(devoir, eleves, [l('u1', '34:a:x', '2027-01-05T10:00:00Z'), l('u2', '34:a:x', '2027-01-20T10:00:00Z')], d, c.corr, { 'DUPONT Camille': 't-01', 'MARTIN Alex': 't-02' });
assert.equal(b.relies.length, 2); assert.equal(b.relies[0].ecart, 2);
assert.equal(b.questions[0].faits.n, 1); assert.equal(b.questions[0].sans.n, 1);   // fait après le DS : ne compte pas
assert.equal(b.questions[0].comparable, false);
console.log('bilanDS : OK');
