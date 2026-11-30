// Tests de l'import de fichiers du tableur (csv, xlsx avec formules et mise en forme)
import assert from 'node:assert/strict';
import { feuilleVersTexte, analyserCSV, convertirFormule, assembler, lireFichier, nombreEnTexte } from './tableurImport.js';
import { calculer } from './tableurCalculs.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// ── CSV : séparateurs, guillemets, BOM ──
let r = analyserCSV('﻿V (mL);σ (mS/cm)\n0;5,99\n2;4,93\n');
ok(r.separateur === ';' && r.lignes.length === 3 && r.lignes[1][1] === '5,99', 'csv français ; et virgule décimale');
r = analyserCSV('V,sigma\n0,5.99\n2,4.93\n'.replace('0,5.99', '0,5.99'));
ok(r.separateur === ',' && r.lignes[1].join('|') === '0|5.99', 'csv international , et point');
r = analyserCSV('nom\tvaleur\na\t1,5\nb\t2,5');
ok(r.separateur === '\t' && r.lignes[2][1] === '2,5', 'tabulation (copié depuis un tableur)');
r = analyserCSV('a;b\n"x;y";"il dit ""oui"""\n');
ok(r.lignes[1][0] === 'x;y' && r.lignes[1][1] === 'il dit "oui"', 'guillemets : séparateur et guillemet doublé dans un champ');
r = analyserCSV('a;b\r\n1;2\r\n3;4\r\n');
ok(r.lignes.length === 3 && r.lignes[2][1] === '4', 'fins de ligne Windows');

// ── Formules ──
ok(convertirFormule('SUM(A1,B1)') === '=SUM(A1;B1)' && convertirFormule('ROUND(A1,2)') === '=ROUND(A1;2)', 'virgules → ; dans les formules');
ok(convertirFormule('of:=SUM([.A1:.A3])') === '=SUM(A1:A3)', 'références LibreOffice');
ok(nombreEnTexte(0.1 + 0.2) === '0,3' && nombreEnTexte(2.5) === '2,5' && nombreEnTexte(-3) === '-3', 'nombres : virgule décimale, bruit flottant supprimé');

// ── Assemblage : formules gardées si le tableur les calcule bien, sinon remplacées par leur valeur ──
const brutes = [
  { l: 0, c: 0, v: 2 }, { l: 1, c: 0, v: 3 },
  { l: 2, c: 0, v: 5, formule: 'SUM(A1:A2)' },          // gardée
  { l: 3, c: 0, v: 1, formule: 'VLOOKUP(A1,A1:A2,1)' },    // fonction inconnue du tableur → valeur 1
  { l: 4, c: 0, v: 99, formule: 'SUM(A1:A2)' },         // résultat différent de celui du fichier → valeur 99
  { l: 5, c: 0, v: 10, formule: 'A4*10' },              // dépend de A4 : devient correcte une fois A4 remplacée par sa valeur
  { l: 0, c: 1, v: 'titre', fmt: { b: 1, bg: '#dbeafe', bd: 'hb' } },
];
const e = assembler(brutes);
ok(e.c.A3 === '=SUM(A1:A2)' && e.c.A4 === '1' && e.c.A5 === '99', 'formule gardée / remplacée par sa valeur');
ok(e.c.A6 === '=A4*10' && calculer(e.c).A6.v === 10, 'formule dépendante gardée après réparation');
ok(e.info.formulesGardees === 2 && e.info.formulesEnValeurs === 2, 'bilan des formules');
ok(e.f.B1.b === 1 && e.f.B1.bg === '#dbeafe' && e.nl >= 30 && e.nc >= 8, 'mise en forme et dimensions');
const av = []; assembler([{ l: 0, c: 0, v: 'x'.repeat(400) }, { l: 250, c: 0, v: 1 }, { l: 0, c: 30, v: 1 }], m => av.push(m));
ok(av.length === 2, 'avertissements : hors limites et texte trop long');

// ── xlsx réel (écrit puis relu avec exceljs) ──
const ExcelJS = (await import('exceljs')).default;
const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('Mesures');
ws.getCell('A1').value = 'C (mmol/L)'; ws.getCell('A1').font = { bold: true, color: { argb: 'FFB91C1C' } };
ws.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } };
ws.getCell('A1').border = { bottom: { style: 'thin' }, top: { style: 'thin' } }; ws.getCell('A1').alignment = { horizontal: 'center' };
[[0.05, 0.112], [0.1, 0.218], [0.2, 0.447]].forEach(([x, y], i) => { ws.getCell(2 + i, 1).value = x; ws.getCell(2 + i, 2).value = y; });
ws.getCell('B1').value = 'A';
ws.getCell('C1').value = { formula: 'SLOPE(B2:B4,A2:A4)', result: 2.2 };
ws.getCell('D1').value = { formula: 'UPPER("grand")', result: 'GRAND' };
ws.getCell('A6').value = new Date(Date.UTC(2026, 10, 30)); ws.getCell('B6').value = 3.14159; ws.getCell('B6').numFmt = '0.00';
wb.addWorksheet('Vide');
const buf = await wb.xlsx.writeBuffer();
const lu = await lireFichier({ name: 'tp.xlsx', size: buf.byteLength, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });
const F = lu.feuilles[0];
ok(lu.feuilles.length === 1 && F.nom === 'Mesures' && lu.format === 'Excel', 'xlsx : feuille vide ignorée');
ok(F.c.A1 === 'C (mmol/L)' && F.c.A2 === '0,05' && F.c.B4 === '0,447', 'xlsx : textes et nombres (virgule décimale)');
ok(F.f.A1.b === 1 && F.f.A1.fg === '#b91c1c' && F.f.A1.bg === '#dbeafe' && F.f.A1.al === 'c' && F.f.A1.bd === 'hb', 'xlsx : gras, couleurs, alignement, bordures');
ok(F.c.A6 === '30/11/2026' && F.c.B6 === '3,14159' && F.f.B6.d === 2, 'xlsx : date, nombre et décimales');
ok(F.c.D1 === 'GRAND', 'xlsx : formule non gérée (UPPER) → valeur');
ok(F.c.C1 === '2.2' || F.c.C1 === '2,2', 'xlsx : formule dont le résultat diffère → valeur du fichier');   // SLOPE réelle ≈ 2,2 ± 0,1 : écart avec 2.2 → valeur gardée
// csv via lireFichier
const csv = '﻿V;σ\n0;5,99\n2;4,93\n', octets = new TextEncoder().encode(csv);
const lc = await lireFichier({ name: 'x.csv', size: octets.length, arrayBuffer: async () => octets.buffer });
ok(lc.feuilles[0].c.A1 === 'V' && lc.feuilles[0].c.B3 === '4,93' && lc.format.includes(';'), 'csv via lireFichier');
// ancien .xls refusé proprement
let refus = false; try { await lireFichier({ name: 'a.xls', size: 10, arrayBuffer: async () => new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]).buffer }); } catch (er) { refus = /\.xlsx/.test(er.message); }
ok(refus, '.xls refusé avec une explication');
// ── plusieurs onglets : formules d'un onglet vers l'autre conservées (exceljs réel) ──
{
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  const a = wb.addWorksheet('Données brutes'), b = wb.addWorksheet('Bilan');
  a.getCell('A1').value = 4; a.getCell('A2').value = 6;
  b.getCell('A1').value = { formula: "SUM('Données brutes'!A1:A2)", result: 10 };
  b.getCell('B1').value = { formula: "'Données brutes'!A2*2", result: 12 };
  b.getCell('C1').value = { formula: "Inconnue!A1", result: 3 };
  const buf = await wb.xlsx.writeBuffer();
  const lu = await lireFichier({ name: 'classeur.xlsx', size: buf.byteLength, arrayBuffer: async () => buf });
  ok(lu.feuilles.length === 2 && lu.feuilles[0].nom === 'Données brutes' && lu.feuilles[1].nom === 'Bilan', 'deux onglets lus');
  const bil = lu.feuilles[1];
  ok(bil.c.A1 === "=SUM('Données brutes'!A1:A2)" && bil.c.B1 === "='Données brutes'!A2*2", 'formules entre onglets conservées : ' + JSON.stringify(bil.c));
  ok(bil.c.C1 === '3' && bil.info.formulesGardees === 2 && bil.info.formulesEnValeurs === 1, 'formule vers un onglet inexistant remplacée par sa valeur');
}
// ── LibreOffice : référence à une autre feuille ──
ok(convertirFormule("of:=SUM([$Feuille2.A1:.A3])") === '=SUM(Feuille2!A1:A3)' && convertirFormule("of:=[$'Mes données'.B2]*2") === "='Mes données'!B2*2", 'références ods entre feuilles');
{ const e2 = assembler([{ l: 0, c: 0, v: 5 }, { l: 1, c: 0, v: 'grand', formule: 'IF(A1>3,"grand","petit")' }]);
  ok(e2.c.A2 === '=IF(A1>3;"grand";"petit")' && e2.info.formulesGardees === 1, 'SI d’Excel (IF) : formule gardée, textes compris'); }
// ── Fichier venu de Google Sheets : bordures blanches (quadrillage caché), fusions, largeurs ──
{
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('GS');
  const blanc = { style: 'thin', color: { argb: 'FFFFFFFF' } }, noir = { style: 'thin', color: { argb: 'FF666666' } };
  for (let l = 1; l <= 6; l++) for (let c = 1; c <= 6; c++) ws.getCell(l, c).border = { top: blanc, bottom: blanc, left: blanc, right: blanc };
  ws.getCell('A2').value = 'Titre'; ws.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1155CC' } };
  ws.mergeCells('A2:C2');
  ws.getCell('A3').value = 'x'; ws.getCell('A3').border = { top: noir, bottom: noir, left: noir, right: noir };
  ws.getCell('B3').value = 'long texte'; ws.getCell('B3').alignment = { wrapText: true };
  ws.getColumn(1).width = 30;
  const b = await wb.xlsx.writeBuffer();
  const g = await lireFichier({ name: 'gs.xlsx', size: b.byteLength, arrayBuffer: async () => b });
  const x = g.feuilles[0];
  ok(!x.f.D1 && !x.f.B1 && !(x.f.A2 && x.f.A2.bd), 'bordures blanches ignorées');
  ok(x.f.A3.bd === 'hbgd', 'vraies bordures gardées');
  ok(x.f.B2.bg === '#1155cc' && x.f.C2.bg === '#1155cc' && !x.f.D2, 'fond étendu aux cellules fusionnées');
  ok(x.w && x.w[0] === 215, 'largeur de colonne reprise');
  ok(x.f.B3.r === 1, 'retour à la ligne repris');
  ok(x.m && x.m.length === 1 && x.m[0].join() === '0,1,2,1', 'cellules fusionnées reprises');
}

{
  const f = assembler([{ l: 0, c: 0, v: 't (s)' }, { l: 0, c: 1, v: 'U (V)' }, { l: 1, c: 0, v: 0 }, { l: 1, c: 1, v: 1.5 }, { l: 2, c: 0, v: 1 }, { l: 2, c: 1, v: 3, formule: 'B2*2' }]);
  ok(feuilleVersTexte(f) === 't (s)\tU (V)\n0\t1,5\n1\t3', 'feuille → texte tabulé pour le grapheur : ' + JSON.stringify(feuilleVersTexte(f)));
}
console.log(`tableurImport : ${n} vérifications réussies`);
