import assert from 'node:assert/strict';
import * as M from './sti1CorrosionModele.js';
const sans = s => s.replace(/\u00a0/g, ' ');
for (const id of M.ORDRE) {
  for (const eq of [M.oxydation(id), M.oxydation(id, 3), M.equation(id)]) assert.deepEqual(M.bilan(eq.g), M.bilan(eq.d), M.texte(eq));
  const { a, b, n } = M.multiplicateurs(id); assert.equal(a * M.METAUX[id].z, n); assert.equal(4 * b, n);
}
assert.deepEqual(M.bilan(M.reductionO2(1).g), M.bilan(M.reductionO2(1).d)); assert.deepEqual(M.bilan(M.reductionO2().g), { q: -4, O: 4, H: 4 });
assert.equal(sans(M.texte(M.equation('fe'))), '2 Fe(s) + O₂(aq) + 2 H₂O(l) → 2 Fe²⁺(aq) + 4 HO⁻(aq)');
assert.equal(sans(M.texte(M.equation('al'))), '4 Al(s) + 3 O₂(aq) + 6 H₂O(l) → 4 Al³⁺(aq) + 12 HO⁻(aq)');
// Classement et choix du métal oxydé
assert.deepEqual(M.ORDRE, ['mg', 'al', 'zn', 'fe', 'cu']); assert.equal(M.cede('zn', 'fe'), 'zn'); assert.equal(M.cede('cu', 'fe'), 'fe');
// Tubes : eau ET dioxygène
assert.deepEqual(M.TUBES.map(M.rouilleTube), [0, 0, 0.5, 1]);
// Coque : valeur de l'Eurocode (0,25 mm en 5 ans), protection, usure, cas du cuivre
const p = (o) => M.etat({ an: 5, ...o });
assert.ok(Math.abs(p({}).perte - 0.25) < 1e-9); assert.ok(p({ bloc: 'cu' }).perte > p({}).perte);
assert.equal(p({ milieu: 'sec' }).perte, 0); assert.equal(p({ peinture: 'intacte' }).perte, 0); assert.ok(p({ peinture: 'rayee' }).perte > 0);
assert.equal(M.etat({ bloc: 'zn', an: 0.3 }).oxyde, 'zn'); assert.equal(M.etat({ bloc: 'zn', an: 0.3 }).perte, 0); assert.equal(M.etat({ bloc: 'zn', contact: false, an: 1 }).oxyde, 'fe');
assert.equal(M.etat({ bloc: 'zn', contact: false, an: 1 }).masse, 4);
for (const bloc of [null, 'zn', 'al', 'mg', 'cu']) for (const peinture of ['aucune', 'intacte', 'rayee']) for (const contact of [true, false]) for (const milieu of ['mer', 'sec']) {
  let av = M.etat({ bloc, peinture, contact, milieu, an: 0 });
  for (let an = 0; an <= 5; an += 0.05) { const e = M.etat({ bloc, peinture, contact, milieu, an }); assert.ok(e.masse >= 0 && e.masse <= av.masse + 1e-9 && e.perte >= av.perte - 1e-9 && Number.isFinite(e.perte)); if (e.protege) assert.equal(e.perte, 0); av = e; }
}
// Étape de calcul : même usure que le modèle de la coque peinte et rayée
assert.ok(Math.abs(M.duree() - 12.5) < 1e-9); assert.ok(Math.abs(M.etat({ bloc: 'zn', peinture: 'rayee', an: 12.5 / 12 }).masse - 2) < 1e-9);
for (const g of ['couple', 'equation', 'protection']) for (let i = 0; i < 2000; i++) {
  const d = M.tirageDefi(g);
  if (g === 'couple') { assert.notEqual(d.gauche, d.droite); assert.ok([d.gauche, d.droite].includes(d.ox)); }
  if (g === 'equation') assert.ok(d.dep[0] !== d.a || d.dep[1] !== d.b);
}
console.log('sti1CorrosionModele : OK');
