import assert from 'node:assert/strict';
import { decalerFormule, insererSupprimer } from './tableurInsertion.js';
import { calculer } from './tableurCalculs.js';
const eq = (a, b) => assert.equal(a, b);
eq(decalerFormule('=A1+A3*$B$5', 'l', 1, 2), '=A1+A5*$B$7');                 // insertion de 2 lignes avant la ligne 2
eq(decalerFormule('=SOMME(A1:A10)', 'l', 3, 1), '=SOMME(A1:A11)');
eq(decalerFormule('=SOMME(A1:A10)', 'l', 3, -2), '=SOMME(A1:A8)');           // suppression des lignes 4-5
eq(decalerFormule('=A4+1', 'l', 3, -2), '=#REF!+1');
eq(decalerFormule('=A6', 'l', 3, -2), '=A4');
eq(decalerFormule('=B2*C2', 'c', 1, 1), '=C2*D2');                           // insertion d'une colonne avant B
eq(decalerFormule('=Feuille2!A5+A5', 'l', 0, 1), '=Feuille2!A5+A6');         // autre onglet : inchangé
eq(decalerFormule('="A5"&A5', 'l', 0, 1), '="A5"&A6');                       // texte : inchangé
eq(decalerFormule('=SOMME(A2:A3)', 'l', 1, -2), '=SOMME(#REF!)');
const e0 = { c: { A1: 'x', A2: '1', A3: '2', A4: '=SOMME(A2:A3)' }, f: { A3: { b: 1 } }, m: [[0, 0, 1, 0]], nl: 30, nc: 10, gx: [{ px: 'A2:A3', s: [{ p: 'B2:B3' }] }] };
const e1 = insererSupprimer(e0, 'l', 2, 1);
assert.deepEqual(e1.c, { A1: 'x', A2: '1', A4: '2', A5: '=SOMME(A2:A4)' }); assert.deepEqual(e1.f, { A4: { b: 1 } }); eq(e1.nl, 31); eq(e1.gx[0].px, 'A2:A4');
eq(calculer(e1.c).A5.v, 3);
const e2 = insererSupprimer(e1, 'l', 2, -1);
assert.deepEqual(e2.c, e0.c);
const e3 = insererSupprimer(e0, 'c', 0, 1);
assert.deepEqual(e3.c, { B1: 'x', B2: '1', B3: '2', B4: '=SOMME(B2:B3)' }); assert.deepEqual(e3.m, [[1, 0, 2, 0]]);
// hauteurs de lignes et colonnes masquées (valeur négative) : elles suivent les insertions / suppressions
const eh = { c: { A1: 'x' }, h: { 1: 40, 3: -1 }, w: { 2: -1 }, nl: 10, nc: 6 };
assert.deepEqual(insererSupprimer(eh, 'l', 2, 1).h, { 1: 40, 4: -1 });
assert.deepEqual(insererSupprimer(eh, 'l', 3, -1).h, { 1: 40 });
assert.deepEqual(insererSupprimer(eh, 'c', 0, 1).w, { 3: -1 }); assert.deepEqual(insererSupprimer(eh, 'c', 0, 1).h, { 1: 40, 3: -1 });
console.log('tableurInsertion : tout est juste');
