import assert from 'node:assert';
import * as P from './predomStlModele.js';
const pres = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} au lieu de ${b}`);
for (const f of Object.values(P.FAMILLES)) {
  assert.equal(f.especes.length, f.pKas.length + 1); assert.equal(f.charges.length, f.especes.length); assert.ok(f.coul.length >= f.especes.length);
  for (let ph = 0; ph <= 14; ph += 0.1) {
    const fr = P.fractions(f, ph), n = P.compter(fr); pres(fr.reduce((a, b) => a + b), 1, 1e-9); assert.equal(n.reduce((a, b) => a + b), P.N_LOUPE); assert.ok(n.every(x => x >= 0));
    if (f.pKas.every(p => Math.abs(p - ph) > 0.05)) assert.equal(fr.indexOf(Math.max(...fr)), P.dominante(f, ph), `${f.nom} à pH ${ph}`);
  }
  f.pKas.forEach((p, i) => { const fr = P.fractions(f, p); pres(fr[i], fr[i + 1], 1e-9); });
}
// Valeurs citées dans les parcours
pres(P.rapport(4.8, 5.8), 10); pres(100 * P.fractions(P.FAMILLES.etha, 5.2)[1], 71.5, 0.1);
const c = P.FAMILLES.citr, max = Array.from({ length: 1401 }, (_, i) => [P.fractions(c, i / 100)[1], i / 100]).sort((a, b) => b[0] - a[0])[0]; pres(max[1], 3.95, 0.02); pres(max[0], 0.78, 0.01);
assert.equal(P.dominante(c, 2.3), 0); assert.equal(P.dominante(c, 4), 1); assert.equal(P.dominante(P.FAMILLES.carb, 7.4), 1);
for (let i = 0; i < 4000; i++) {
  const d = P.defiRapport(); pres(P.rapport(P.FAMILLES[d.cle].pKas[0], d.ph) / d.vrai, 1, 0.01); assert.ok(d.ph > 0 && d.ph < 14);
  const e = P.defiEspece(), f = P.FAMILLES[e.cle]; assert.equal(P.dominante(f, e.ph), e.k); assert.ok(e.ph >= 0 && e.ph <= 14 && f.pKas.every(p => Math.abs(p - e.ph) > 0.3));
}
console.log('predomStlModele : tous les tests passent');
