import assert from 'node:assert';
import * as M from './sti2PresModele.js';
const pres = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
pres(M.pression(700, 0.035), 20000); pres(M.relative(10), 98100); pres(M.absolue(10), 198100); pres(M.forcePressante(M.relative(30), 0.05), 14715);
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const g of ['pression', 'profondeur', 'absolue', 'force']) { let d; for (let i = 0; i < 300; i++) { const e = M.tirageDefi(g, d, rnd); assert.ok(e.vrai > 0 && JSON.stringify(e) !== JSON.stringify(d)); d = e; } }
console.log('OK sti2PresModele');
