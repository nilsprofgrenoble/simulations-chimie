import assert from 'node:assert';
import * as M from './sti2EnjModele.js';
const pres = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
pres(M.energie('velo', 20), 50); pres(M.energie('velo', 30), 100); pres(M.energie('velo', 40), 85); pres(M.energie('velo', 60), 135);
pres(M.puissanceMoyenne('velo', 0, 30), 200);
pres(M.puissance('velo', 25), 300); pres(M.puissance('moteur', 5), 300);
pres(M.puissanceMoyenne('moteur', 5, 5.001), M.puissance('moteur', 5), 0.1);
pres(M.autonomie(400, 200), 2);
for (const k of Object.keys(M.PROFILS)) { const r = M.rectangles(k, 0.5); pres(r[r.length - 1].cumul, M.energie(k, 60), 0.02 * Math.abs(M.energie(k, 60))); }
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const g of ['aire', 'autonomie', 'pente', 'rendement']) { let d; for (let i = 0; i < 300; i++) { const e = M.tirageDefi(g, d, rnd); assert.ok(JSON.stringify(e) !== JSON.stringify(d) && e.vrai > 0); d = e; if (g === 'rendement') assert.ok(Math.abs(e.utile / e.abs * 100 - e.vrai) < 0.5); if (g === 'pente') pres((e.E2 - e.E1) / e.dt, e.vrai); } }
console.log('OK sti2EnjModele');
