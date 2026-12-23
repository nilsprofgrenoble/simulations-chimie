import assert from 'node:assert/strict';
import * as M from './circuits2gtModele.js';
const pres = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const B = { circuit: 'serie', ug: 6, d1: 'l100', d2: 'l300' };
// lampe : point nominal, réciproque
pres(M.courant('l300', 6), 300); pres(M.tension('l100', M.courant('l100', 2.7)), 2.7); pres(M.courant('r47', 4.7), 100);
// deux lois exactes à l'affichage, partout
for (const circuit of ['serie', 'derivation']) for (const d1 of Object.keys(M.DIPOLES)) for (const d2 of Object.keys(M.DIPOLES)) for (let ug = 1; ug <= 6; ug += 0.5) {
  const s = M.etat({ circuit, ug, d1, d2 });
  if (circuit === 'serie') { pres(s.U1 + s.U2, ug, 1e-9); assert.equal(s.I1, s.I2); assert.ok(s.U1 > 0 && s.U2 > 0); } else { assert.equal(s.I, s.I1 + s.I2); assert.equal(s.U1, ug); }
  assert.ok(s.I > 0 && s.I < 700); for (const [d, U, I] of [[d1, s.U1, s.I1], [d2, s.U2, s.I2]]) { const e = M.eclat(d, U, I); assert.ok(e >= 0 && e <= 1); }
}
// valeurs du parcours guidé
assert.deepEqual((({ I, U1, U2 }) => ({ I, U1, U2 }))(M.etat(B)), { I: 92, U1: 5.21, U2: 0.79 });
assert.equal(M.etat({ ...B, circuit: 'derivation' }).I, 400);
assert.equal(M.etat({ ...B, d2: 'l100' }).U1, 3);
// circuit ouvert : toute la tension du générateur est aux bornes de la coupure
let s = M.etat({ ...B, dev1: true }); assert.equal(s.I, 0); assert.equal(M.lireVolt(s, 6, 'P', 'M'), 6); assert.equal(M.lireVolt(s, 6, 'M', 'N'), 0);
s = M.etat({ ...B, dev2: true }); assert.equal(M.lireVolt(s, 6, 'M', 'N'), 6); assert.equal(M.lireVolt(s, 6, 'P', 'M'), 0);
s = M.etat({ ...B, dev1: true, dev2: true }); assert.equal(M.lireVolt(s, 6, 'P', 'M'), 0); assert.equal(M.lireVolt(s, 6, 'P', 'N'), 6);
s = M.etat({ ...B, circuit: 'derivation', dev2: true }); assert.equal(s.I, 100);
// voltmètre : signe
s = M.etat(B); assert.equal(M.lireVolt(s, 6, 'M', 'P'), -5.21); assert.equal(M.lireVolt(s, 6, 'P', 'P'), 0);
// défis : prévoir est conforme au modèle ; calculs bien posés
for (const p of M.PREVOIR) {
  const base = { ug: 6, d1: 'l100', d2: 'l100', ...p.av }, a = M.etat(base), b = M.etat({ ...base, ...p.ap }), k = /I₁/.test(p.q) ? 'I1' : 'I';
  const v = b[k] === 0 ? 'nul' : b[k] > a[k] ? 'plus' : b[k] < a[k] ? 'moins' : 'meme'; assert.equal(v, p.vrai, p.q);
}
for (let i = 0; i < 4000; i++) for (const g of ['tensions', 'intensites', 'prevoir']) { const d = M.tirageDefi(g); if (g === 'tensions') { pres(d.U1 + d.vrai, d.c.ug, 1e-9); assert.ok(d.vrai > 0.3); } if (g === 'intensites') { assert.equal(d.I1 + d.vrai, d.I); assert.ok(d.vrai > 10); } }
console.log('circuits2gtModele : OK');
