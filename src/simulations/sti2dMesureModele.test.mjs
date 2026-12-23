import assert from 'node:assert/strict';
import * as M from './sti2dMesureModele.js';
const pr = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= t * Math.abs(b), `${a} au lieu de ${b}`);
pr(M.moyenne(M.SERIE_A), 12.008, 0.0001); pr(M.moyenne(M.SERIE_B), 12.08, 0.0001);
const b = M.bilanVitesse({});
console.log('A', M.moyenne(M.SERIE_A), M.ecartType(M.SERIE_A), M.uMoyenne(M.SERIE_A));
console.log('B', M.moyenne(M.SERIE_B), M.ecartType(M.SERIE_B), M.uMoyenne(M.SERIE_B), M.ecartEnU(12.08, 12, M.uMoyenne(M.SERIE_B)));
console.log('trott', b);
const c = M.bilanVitesse({ temps: M.passages({ methode: 'cellules', graine: 3 }) }); console.log('cellules', c);
const mc = M.monteCarlo(b); pr(M.ecartType(mc), b.uv, 0.05);
assert.ok(M.ecartType(M.SERIE_A) > 3 * M.ecartType(M.SERIE_B));
for (const g of ['juste', 'typeA', 'ecart']) for (let i = 0; i < 2000; i++) { const x = M.tirage486(g); assert.ok(x && x.genre === g); if (g === 'ecart') assert.ok(x.vrai > 0.3); if (g === 'juste') { const m = M.moyenne(x.serie); assert.equal(Math.abs(m - 12) < 0.045, x.juste); assert.equal(M.ecartType(x.serie) < 0.025, x.fidele); } }
for (const g of ['compose', 'ecart', 'poids']) for (let i = 0; i < 3000; i++) { const x = M.tirage487(g); assert.ok(x && x.genre === g); if (g !== 'poids') assert.ok(x.vrai > 0 && Number.isFinite(x.vrai)); }
console.log('sti2dMesureModele : OK');
