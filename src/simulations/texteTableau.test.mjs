// Tests du tableau du traitement de texte (sélection, fusion, insertion, suppression) : node src/simulations/texteTableau.test.mjs
import assert from 'node:assert/strict';
import { arrondirNombre, chiffresSignificatifs, fusionsSures, rectSel, fusionner, separer, inserer, supprimer, carteFusions } from './texteTableau.js';
import { figSure, versHtml, texteBrut } from './texteDoc.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const g = () => ({ rows: [['a', 'b', 'c'], ['d', 'e', 'f'], ['g', 'h', 'i']], st: { '1,1': { b: 1 } }, mg: [], ca: 'ccc', w: null, sel: { i: 0, j: 0, i2: 0, j2: 1 } });
// fusion
let o = { ...g(), ...fusionner(g()) };
ok(JSON.stringify(o.mg) === '[[0,0,1,2]]' && o.rows[0][0] === 'a b' && o.rows[0][1] === '', 'fusion de deux cases : textes réunis');
ok(JSON.stringify(rectSel({ ...o, sel: { i: 0, j: 1, i2: 1, j2: 1 } })) === '{"a":0,"b":0,"c":1,"d":1}', 'la sélection englobe la fusion touchée');
ok(separer({ ...o, sel: { i: 0, j: 1 } }).mg.length === 0, 'séparer');
ok(fusionsSures([[0, 0, 2, 2], [1, 1, 1, 2], [0, 2, 9, 1], [2, 2, 1, 1]], 3, 3).length === 1, 'fusions invalides ou qui se chevauchent écartées');
// insertion au milieu d'une fusion verticale
const v = { ...g(), mg: [[0, 0, 2, 1]] };
let x = inserer(v, 0, 1); ok(JSON.stringify(x.mg) === '[[0,0,3,1]]' && x.rows.length === 4 && x.st['2,1'], 'ligne insérée dans une fusion : elle s’agrandit ; mise en forme décalée');
x = inserer(v, 0, 0); ok(JSON.stringify(x.mg) === '[[1,0,2,1]]', 'ligne insérée au-dessus : la fusion descend');
x = inserer({ ...g(), mg: [[0, 0, 1, 2]] }, 1, 1); ok(JSON.stringify(x.mg) === '[[0,0,1,3]]' && x.ca === 'cccc' && x.rows[0].length === 4, 'colonne insérée dans une fusion');
// suppression
x = supprimer({ ...v, rows: [['T', 'b', 'c'], ['', 'e', 'f'], ['g', 'h', 'i']] }, 0, 0, 0);
ok(x.rows[0][0] === 'T' && x.mg.length === 0 && x.rows.length === 2, 'suppression de la ligne de départ d’une fusion : le texte est gardé');
x = supprimer({ ...g(), mg: [[0, 0, 3, 1]] }, 0, 1, 1); ok(JSON.stringify(x.mg) === '[[0,0,2,1]]' && !x.st['1,1'], 'suppression au milieu d’une fusion : elle rétrécit');
ok(Object.keys(supprimer(g(), 1, 0, 2)).length === 0, 'on ne supprime pas toutes les colonnes');
x = supprimer({ ...g(), w: [30, 30, 40] }, 1, 1, 1); ok(x.w.join() === '30,40' && x.ca === 'cc', 'suppression de colonne : largeurs et alignements suivent');
// document : écran et impression
const f = figSure({ k: 'tab', rows: o.rows, ent: true, mg: o.mg });
ok(f.mg && f.mg.length === 1, 'figSure garde les fusions');
const h = versHtml({ ordre: ['t'], b: { t: { t: 'fig', f } } });
ok(/<th colspan="2"[^>]*>a b<\/th><th[^>]*>c<\/th><\/tr>/.test(h) && !/<th[^>]*><\/th><th[^>]*>c/.test(h), 'impression : case fusionnée en colspan, case recouverte absente');
ok(carteFusions([[1, 1, 2, 2]]).cache.size === 3, 'carte des fusions');
// case sur plusieurs lignes : retour à la ligne conservé à l'impression, remplacé par une espace dans le texte brut
const fl = figSure({ k: 'tab', rows: [['a\nb', 'c'], ['d', 'e']], ent: false });
ok(fl.rows[0][0] === 'a\nb' && /<td>a<br>b<\/td>/.test(versHtml({ ordre: ['t'], b: { t: { t: 'fig', f: fl } } })), 'case sur plusieurs lignes : <br> à l’impression');
ok(texteBrut({ ordre: ['t'], b: { t: { t: 'fig', f: fl } } }) === 'a b\tc\nd\te', 'texte brut : la case sur plusieurs lignes tient sur une ligne');
// chiffres significatifs
ok(arrondirNombre('0,0123456', 3) === '0,0123' && arrondirNombre('12,3456', 4) === '12,35' && arrondirNombre('−1,23456', 2) === '−1,2', 'arrondi à n chiffres significatifs');
ok(arrondirNombre('2,5', 3) === '2,5' && arrondirNombre('0,500', 3) === '0,500', 'jamais de zéros ajoutés');
ok(arrondirNombre('1234,5', 2) === '1,2×10³' && arrondirNombre('9,99', 2) === '10', 'grands nombres et retenue');
ok(arrondirNombre('1,2345×10⁻³', 3) === '1,23×10⁻³' && arrondirNombre('−4,5678×10⁵', 2) === '−4,6×10⁵', 'notation ×10ⁿ gardée');
ok(arrondirNombre('12,34 mL', 2) === '12,34 mL' && arrondirNombre('m (g)', 2) === 'm (g)' && arrondirNombre('', 2) === '', 'texte et unités intacts');
{ const r = { rows: [['m', 'V'], ['1,23456', '2,34567'], ['3,45678', '4,56789']], sel: { i: 1, j: 0, i2: 2, j2: 0 } };
  ok(JSON.stringify(chiffresSignificatifs(r, 3, false).rows) === '[["m","V"],["1,23","2,34567"],["3,46","4,56789"]]', 'seulement la colonne sélectionnée');
  ok(JSON.stringify(chiffresSignificatifs(r, 2, true).rows) === '[["m","V"],["1,2","2,3"],["3,5","4,6"]]', 'tout le tableau'); }
console.log(`texteTableau : ${n} vérifications réussies`);
