import assert from 'node:assert';
import * as M from './sti2ResModele.js';
const pres = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
pres(M.ligne(230).I, 40); pres(M.ligne(230).pertes, 800); pres(M.ligne(2300).pertes, 8); pres(M.rapport(23, 230), 0.1); pres(M.rendement(46, 50), 0.92);
pres(M.ligne(230, 9200, 0.5, 0.5).I, 80);
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const g of ['intensite', 'pertes', 'rapport', 'rendement']) { let d; for (let i = 0; i < 300; i++) { const e = M.tirageDefi(g, d, rnd); assert.ok(e.vrai > 0 && JSON.stringify(e) !== JSON.stringify(d)); d = e; if (g === 'intensite') pres(e.P / e.U, e.vrai); if (g === 'rapport') pres(e.U2 / e.U1, e.vrai, 0.002); if (g === 'rendement') pres(e.P2 / e.P1 * 100, e.vrai, 0.2); } }
console.log('OK sti2ResModele');
