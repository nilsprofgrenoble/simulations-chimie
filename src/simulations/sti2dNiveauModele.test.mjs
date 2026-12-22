import assert from 'node:assert';
import * as M from './sti2dNiveauModele.js';
const pres = (a, b, t = 0.05) => assert(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
pres(M.niveau(1e-2), 100, 1e-9); pres(M.niveau(2e-2), 103, 0.02); pres(M.intensite(102), 1.585e-2, 1e-5); pres(M.niveau(M.I0), 0, 1e-9);
pres(M.niveauEnceintes(1), 100, 1e-9); pres(M.niveauEnceintes(2), 103); assert.equal(M.niveauEnceintes(0), null);
assert(M.niveauEnceintes(1) < M.LIMITE && M.niveauEnceintes(2) > M.LIMITE);
for (const [f, L] of M.SEUIL) pres(M.seuil(f), L, 1e-9);
assert.equal(M.seuil(20), null); assert.equal(M.verdict(1000, 20), 'audible'); assert.equal(M.verdict(63, 20), 'inaudible');
assert.equal(M.verdict(30000, 90), 'inaudible'); assert.equal(M.verdict(1000, 125), 'douloureux');
pres(M.sousBouchon(102, 'mousse'), 73, 1e-9); pres(M.sousBouchon(102, 'filtre'), 83, 1e-9);
pres(M.BOUCHONS.mousse.att[5] - M.BOUCHONS.mousse.att[0], 16.7); pres(M.BOUCHONS.filtre.att[5] - M.BOUCHONS.filtre.att[0], 10.9);
for (const g of ['sources', 'audible', 'protection']) for (let i = 0; i < 5000; i++) {
  const d = M.tirageDefi(g);
  if (g === 'sources') assert(Number.isFinite(d.vrai));
  if (g === 'audible') { assert.equal(M.verdict(d.f, d.L), d.vrai); if (d.vrai !== 'douloureux') assert(Math.abs(d.L - M.seuil(d.f)) >= 7); }
  if (g === 'protection') { assert(M.sousBouchon(d.L, d.vrai) < 80); assert([80, 99, 109].every(b => Math.abs(d.L - b) >= 2)); }
}
console.log('sti2dNiveauModele : OK');
