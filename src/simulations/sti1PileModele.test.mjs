import assert from 'node:assert/strict';
import * as M from './sti1PileModele.js';
// Tensions du tableau
assert.deepEqual(Object.values(M.PILES).map(p => p.U), [1.10, 1.56, 0.78, 0.46]);
const E = { zn: -0.76, fe: -0.44, cu: 0.34, ag: 0.80 };   // potentiels usuels : contrôle seulement, jamais affichés
for (const p of Object.values(M.PILES)) assert.ok(Math.abs(E[p.plus] - E[p.moins] - p.U) < 1e-9);
// Équations équilibrées en éléments et en charges, coefficients les plus petits
const equilibre = eq => assert.deepEqual(M.bilan(eq.g), M.bilan(eq.d), M.texte(eq));
for (const id of Object.keys(M.METAUX)) { equilibre(M.oxydation(id)); equilibre(M.reduction(id, 2)); assert.equal(M.charge(M.METAUX[id].ion), M.METAUX[id].z); }
for (const [r, o] of [...Object.values(M.PILES).map(p => [p.moins, p.plus]), ...M.REACTIONS, ...M.OBSERVATIONS.map(x => [x.red, x.ox])]) {
  equilibre(M.equation(r, o)); const m = M.multiplicateurs(r, o); assert.equal(m.kRed * M.METAUX[r].z, m.kOx * M.METAUX[o].z);
}
const sans = s => s.replace(/\u00a0/g, ' ');
assert.equal(sans(M.texte(M.equation('zn', 'cu'))), 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)');
assert.equal(sans(M.texte(M.equation('zn', 'ag'))), 'Zn(s) + 2 Ag⁺(aq) → Zn²⁺(aq) + 2 Ag(s)');
assert.equal(sans(M.texte(M.equation('al', 'cu'))), '2 Al(s) + 3 Cu²⁺(aq) → 2 Al³⁺(aq) + 3 Cu(s)');
assert.notDeepEqual(M.bilan(M.equation('zn', 'ag', 1, 1).g), M.bilan(M.equation('zn', 'ag', 1, 1).d));
// Voltmètre
assert.equal(M.lecture('zncu', 'zn', 'd'), 1.10); assert.equal(M.lecture('zncu', 'zn', 'g'), -1.10); assert.equal(M.lecture('zncu', 'cu', 'g'), 1.10);
assert.ok(Math.abs(M.tensionSerie('zncu', 4) - 4.4) < 1e-9); assert.ok(M.tensionSerie('zncu', 3) < M.U_LIGNE);
assert.equal(M.tensionBanc('zncu', 'verre'), 0);
// Manipulateur : continu, croissant, immobile quand il est relevé
let av = 0; for (let t = 0; t < 20; t += 0.01) { const m = M.manipulateur(t); assert.ok(m.ferme >= av - 1e-9 && m.ferme - av < 0.011); av = m.ferme; }
assert.equal(M.manipulateur(-1).appui, false);
for (const g of ['especes', 'equation', 'polarite']) for (let i = 0; i < 500; i++) {
  const d = M.tirageDefi(g);
  if (g === 'polarite') assert.equal(d.lu > 0, (d.borneV === 'g' ? d.gauche : d.droite) === d.plus); else assert.notEqual(d.red, d.ox);
}
console.log('sti1PileModele : OK');
