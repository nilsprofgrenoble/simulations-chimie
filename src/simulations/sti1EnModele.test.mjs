import assert from 'node:assert';
import * as M from './sti1EnModele.js';
assert.equal(M.puissance(12), 24);
assert.ok(Math.abs(M.final(12, 'mince', 20) - 40) < 1e-9 && Math.abs(M.final(12, 'épaisse', 20) - 60) < 1e-9);
assert.ok(M.temp(60, 12, 'mince', 20) > 39.9 && M.temp(0, 12, 'mince', 20) === 20);
assert.ok(M.stationnaire(60) && !M.stationnaire(20));
for (const g of ['puissance', 'rth', 'chauffage', 'kelvin']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti1EnModele');
