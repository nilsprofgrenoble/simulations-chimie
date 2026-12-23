import assert from 'node:assert';
import * as M from './sti1OndeModele.js';
assert.equal(M.lambda(340, 40000), 0.0085);
assert.ok(Math.abs(M.lambda(3e8, 2.4e9) - 0.125) < 1e-12);
assert.equal(M.celerite(2, 0.5), 4);
assert.equal(M.longueurTexte(0.0085), '8,5\u00a0mm');
assert.equal(M.longueurTexte(0.125), '12,5\u00a0cm');
assert.equal(M.freqTexte(2.4e9), '2,4\u00a0GHz');
for (const m of Object.values(M.MILIEUX)) for (const f of m.f) { const l = M.lambda(m.c, f); assert.ok(l > 0 && Number.isFinite(l)); assert.ok(!/NaN|undefined/.test(M.longueurTexte(l))); }
let p = null;
for (let i = 0; i < 4000; i++) for (const g of ['calc', 'type', 'code']) { p = M.tirageDefi(g, p && p.genre === g ? p : null); if (g === 'calc') assert.ok(p.vrai > 0 && Number.isFinite(p.vrai)); else assert.ok(p.vrai); }
console.log('OK');
