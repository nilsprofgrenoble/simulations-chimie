import assert from 'node:assert';
import * as M from './sti2RotModele.js';
const pres = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
pres(M.moment(150, 0.2), 30); pres(M.moment(100, 0.2, 0), 0); pres(M.fonctionnement(20).w, 75); pres(M.coupleMoteur(75), 20);
pres(M.fonctionnement(40).w, 0); pres(M.vitesse(0.02, 75), 1.5); pres(M.puissance(20, 75), 1500);
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const g of ['moment', 'vitesse', 'point', 'puissance']) { let d; for (let i = 0; i < 300; i++) { const e = M.tirageDefi(g, d, rnd); assert.ok(e.vrai > 0 && JSON.stringify(e) !== JSON.stringify(d)); d = e; } }
console.log('OK sti2RotModele');
