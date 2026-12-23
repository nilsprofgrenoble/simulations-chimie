import assert from 'node:assert/strict';
import * as M from './sti2FisModele.js';

for (const [k, r] of Object.entries(M.REACTIONS)) {
  const somme = (l, q) => l.reduce((s, x) => s + M.NOYAUX[x][q], 0);
  assert.equal(somme(r.avant, 'A'), somme(r.apres, 'A'), `A ${k}`);
  assert.equal(somme(r.avant, 'Z'), somme(r.apres, 'Z'), `Z ${k}`);
  assert.ok(M.defaut(k) > 0, k);
  const MeV = M.energieR(k) / 1.602e-13, attendu = { fis1: 184.6, fis2: 173.3, dt: 17.6, dd: 3.27, he: 12.86 }[k];
  assert.ok(Math.abs(MeV - attendu) / attendu < 0.02, `${k} ${MeV}`);
}
assert.equal(M.total(M.REACTIONS.fis1.avant), Math.round((M.masse('n') + M.masse('U235')) * 1e4) / 1e4);
assert.ok(Math.abs(M.defaut('fis1') - 0.329) < 0.001);
assert.ok(Math.abs(M.defaut('dt') - 0.0313) < 0.0002);
assert.ok(M.energieParKg('fis1') > 7e13 && M.energieParKg('fis1') < 8e13);
assert.ok(M.energieParKg('dt') > 3.2e14 && M.energieParKg('dt') < 3.5e14);
assert.match(M.equation('fis1'), /²³⁵₉₂U → ⁹⁴₃₈Sr \+ ¹⁴⁰₅₄Xe \+ 2 ¹₀n/);
for (const g of ['type', 'defaut', 'energie']) for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefi(g);
  if (g === 'type') assert.ok(['fission', 'fusion'].includes(d.vrai));
  else assert.ok(Number.isFinite(d.vrai) && d.vrai > 0);
}
console.log('sti2FisModele : tous les tests passent ;', Object.keys(M.REACTIONS).map(k => `${k} ${M.defaut(k)} ${M.sci(M.energieR(k))}`).join(' | '), M.sci(M.energieParKg('fis1')), M.sci(M.energieParKg('dt')), M.masse('U235'), M.masse('n'), M.masse('Sr94'), M.masse('Xe140'), M.total(M.REACTIONS.fis1.avant), M.total(M.REACTIONS.fis1.apres), M.total(M.REACTIONS.dt.avant), M.total(M.REACTIONS.dt.apres), M.sci(M.nbReactions('fis1', 1)));
