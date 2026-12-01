// Cellules citées par une formule : node src/simulations/tableurRefs.test.mjs
import assert from 'node:assert/strict';
import { referencesFormule, cellulesCitees, COULEURS_REFS } from './tableurRefs.js';
let nb = 0; const ok = (c, m) => { assert.ok(c, m); nb++; };
const r = referencesFormule('=SOMME(A1:A5)/B2');
ok(r.length === 2 && r[0].c1 === 0 && r[0].l1 === 0 && r[0].c2 === 0 && r[0].l2 === 4 && r[1].c1 === 1 && r[1].l1 === 1, 'plage A1:A5 et cellule B2');
ok(r[0].couleur === COULEURS_REFS[0] && r[1].couleur === COULEURS_REFS[1], 'une couleur par référence');
ok(referencesFormule('=A1+a1')[0].couleur === referencesFormule('=A1+a1')[1].couleur, 'la même cellule garde la même couleur (majuscule ou non)');
ok(referencesFormule('=$A$1*B$2')[0].c1 === 0 && referencesFormule('=$A$1*B$2').length === 2, 'références absolues');
ok(referencesFormule('=LOG10(A2)').length === 1 && referencesFormule('=LOG10(A2)')[0].l1 === 1, 'LOG10( est une fonction, pas une cellule');
ok(referencesFormule('=SI(A1>2;"B2";C3)').length === 2, 'le texte entre guillemets est ignoré');
ok(referencesFormule('=Feuille2!A1+B1').length === 1 && referencesFormule('=Feuille2!A1+B1')[0].c1 === 1, 'référence à un autre onglet ignorée');
ok(referencesFormule("='Mes données'!A1:A9+C1").length === 1, 'nom d’onglet entre apostrophes ignoré');
ok(referencesFormule('=2*PI()').length === 0 && referencesFormule('=1E5+A1').length === 1, 'nombres et PI() ne sont pas des cellules');
ok(referencesFormule('bonjour A1').length === 0 && referencesFormule('').length === 0, 'texte ordinaire : rien');
ok(referencesFormule('=B5:A1')[0].c1 === 0 && referencesFormule('=B5:A1')[0].l2 === 4, 'plage écrite à l’envers');
const c = cellulesCitees(referencesFormule('=SOMME(A1:B2)'));
ok(c.size === 4 && c.get('0,0').h && c.get('0,0').g && !c.get('0,0').b && c.get('1,1').b && c.get('1,1').d, 'bords du rectangle');
console.log(`tableurRefs : ${nb} vérifications réussies`);
