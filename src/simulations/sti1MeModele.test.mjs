import assert from 'node:assert';
import * as M from './sti1MeModele.js';
assert.ok(Math.abs(M.resistance('constantan', 2, 0.4) - 7.8) < 0.01);
assert.ok(Math.abs(M.refraction('plexiglas', 40) - 25.55) < 0.05);
assert.ok(Math.abs(M.rSurf('laine de verre', 5) - 1.25) < 1e-9 && Math.abs(M.flux('laine de verre', 5) - 16) < 1e-9);
for (let i = 0; i < 300; i++) { const f = M.mesureFil('constantan', 2, 0.4); assert.ok(Math.abs(f.rho - 0.49) < 0.01); assert.ok(Math.abs(M.mesureAngle('plexiglas', 40).n - 1.49) < 0.04); assert.ok(Math.abs(M.mesurePlaque('laine de verre', 5).R - 1.25) < 0.06); }
for (const g of ['resistance', 'rho', 'indice', 'thermique']) for (let i = 0; i < 300; i++) assert.ok(M.tirageDefi(g).vrai > 0);
console.log('OK sti1MeModele');
