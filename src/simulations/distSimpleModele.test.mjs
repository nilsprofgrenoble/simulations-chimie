import assert from 'node:assert/strict';
import * as M from './distSimpleModele.js';
const g = M.COUPLES.grand, m = M.COUPLES.moyen, p = M.COUPLES.petit;
assert.equal(M.ecart(g), 71); assert.equal(M.ecart(m), 42); assert.equal(M.ecart(p), 12);
// Température d'ébullition : bornée par celles des corps purs, croissante quand le mélange s'appauvrit en A.
for (const c of Object.values(M.COUPLES)) {
  const TA = M.LIQ[c.A].Tb, TB = M.LIQ[c.B].Tb;
  assert.ok(Math.abs(M.Tebull(c, 1) - TA) < 0.2, 'x=1 : Teb de A'); assert.ok(Math.abs(M.Tebull(c, 0) - TB) < 0.2, 'x=0 : Teb de B');
  let prec = -1;
  for (const e of M.simuler(c, 0.5)) { assert.ok(e.T >= prec - 1e-9, 'T en tête croissante'); assert.ok(e.T >= TA - 0.5 && e.T <= TB + 0.5); prec = e.T; assert.ok(e.y >= e.xp - 1e-9, 'la vapeur est plus riche en A que le liquide'); }
}
// Plus l'écart est grand, plus le distillat est riche en A au premier quart.
const q = c => M.etatA(c, 0.5, 0.25).xD;
assert.ok(q(g) > q(m) && q(m) > q(p), `pureté ${q(g)} ${q(m)} ${q(p)}`);
assert.ok(q(g) > 0.8 && q(p) < 0.65);
// Conservation de la matière : à f donné, le ballon et le distillat contiennent tout.
const e = M.etatA(g, 0.5, 0.5); assert.ok(Math.abs(e.nA + e.nB - 0.5) < 5e-3);
// Cas du soluté non volatil : palier.
assert.equal(M.etatNV(0.3).T, 81);
for (let i = 0; i < 400; i++) {
  const t = M.tirageTechnique(); assert.equal(new Set(t.options).size, 4); assert.ok(t.options.includes(t.tech));
  assert.equal(M.diagTechnique(t, t.tech).ok, true);
  const er = M.tirageErreur(); assert.equal(M.diagErreur(er, er.zone).ok, true); assert.equal(M.diagErreur(er, 'thermo' === er.zone ? 'ballon' : 'thermo').ok, false);
}
console.log('distSimpleModele : OK');
