// Tests de la partie sans DOM de texteDoc.js (la partie DOM est vérifiée dans le navigateur)
import assert from 'node:assert/strict';
import { depuisBlocs, videDoc, docValide, estVide, enTexteBrut, texteBrut, compter, versHtml, nouvelId } from './texteDoc.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const d = depuisBlocs([['h1', 'Titre'], ['p', 'Un <b>mot</b> &amp; deux'], ['ul', 'a'], ['ul', 'b', 'c'], ['ol', 'un'], ['ol', 'deux'], ['p', 'fin']]);
ok(docValide(d) && d.ordre.length === 7, 'document de 7 blocs');
ok(new Set(d.ordre).size === 7 && new Set([nouvelId(), nouvelId(), nouvelId()]).size === 3, 'identifiants uniques');
ok(estVide(videDoc()) && !estVide(d), 'document vide / non vide');
ok(enTexteBrut('Un <b>mot</b> &amp; deux<br>fin') === 'Un mot & deux\nfin', 'texte brut d’un paragraphe');
ok(texteBrut(d) === 'Titre\nUn mot & deux\n• a\n• b\n1. un\n2. deux\nfin', 'texte brut du document (puces, numéros qui repartent de 1)');
const c = compter(d); ok(c.mots === 10 && c.caracteres > 20, `comptage des mots (${c.mots})`);
const h = versHtml(d, 'T<'); ok(h.includes('<h1>Titre</h1>') && h.includes('<ul><li>a</li><li style="text-align:center">b</li></ul>') && h.includes('<ol><li>un</li><li>deux</li></ol>') && h.includes('<title>T&lt;</title>'), 'export HTML : listes regroupées, alignement, titre échappé');
ok(!docValide(null) && !docValide({ ordre: [], b: {} }) && !docValide({ ordre: ['a'] }), 'documents invalides refusés');
// fusion de deux élèves : paragraphes différents → les deux modifications sont gardées ; même paragraphe → la plus récente (la mienne) l'emporte
const { fusionner } = await import('../grapheurFusion.js');
const base = depuisBlocs([['p', 'un'], ['p', 'deux']]), [i1, i2] = base.ordre;
const moi = structuredClone(base), lui = structuredClone(base);
moi.b[i1].h = 'un MODIFIÉ par moi'; lui.b[i2].h = 'deux modifié par lui';
const f = fusionner(base, moi, lui);
ok(f.b[i1].h === 'un MODIFIÉ par moi' && f.b[i2].h === 'deux modifié par lui' && f.ordre.length === 2, 'fusion : paragraphes différents, tout est gardé');
const lui2 = structuredClone(base); lui2.b[i1].h = 'version de lui';
ok(fusionner(base, moi, lui2).b[i1].h === 'un MODIFIÉ par moi', 'fusion : même paragraphe, la modification la plus récente l’emporte');
const lui3 = structuredClone(base), id3 = 'nouv'; lui3.ordre.push(id3); lui3.b[id3] = { t: 'p', h: 'ajouté par lui' };
const f3 = fusionner(base, moi, lui3); ok(f3.ordre.length === 3 && f3.b[i1].h === 'un MODIFIÉ par moi' && f3.b[id3].h === 'ajouté par lui', 'fusion : paragraphe ajouté par l’autre + ma modification');
console.log(`texteDoc : ${n} vérifications réussies`);
