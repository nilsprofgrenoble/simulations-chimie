import assert from 'node:assert/strict';
import * as M from './sti1EmModele.js';

assert.equal(M.lambda(100e6), 3);
assert.ok(Math.abs(M.frequence(500e-9) - 6e14) < 1e6);
assert.equal(M.tache(50, 1), 0.05);
// Les domaines se suivent sans trou ni recouvrement, de la plus basse à la plus haute fréquence
for (let i = 1; i < M.DOMAINES.length; i++) assert.equal(M.DOMAINES[i].lmax, M.DOMAINES[i - 1].lmin);
for (const [l, d] of M.EXEMPLES_DOMAINE) assert.equal(M.domaineDe(l).id, d, `${l}`);
assert.equal(M.domaineDe(400e-9).id, 'visible');
assert.equal(M.longueurTexte(3), '3\u00a0m');
assert.equal(M.longueurTexte(530e-9), '530\u00a0nm');
assert.equal(M.longueurTexte(0.125), '12,5\u00a0cm');
assert.equal(M.freqTexte(1e8), '100\u00a0MHz');
assert.equal(M.freqTexte(2.4e9), '2,4\u00a0GHz');
// Corps chauffé : quand la température monte, le maximum va vers les courtes longueurs d'onde
assert.ok(M.picCorps(5800) < M.picCorps(2700) && M.visible(M.picCorps(5800)) && !M.visible(M.picCorps(2700)));
const p = k => M.parts(M.SOURCES[k].spectre);
assert.ok(p('filament').ir > 0.6, 'filament surtout IR');
assert.ok(p('uv').uv > 0.9);
assert.ok(p('laser').visible > 0.99 && p('ledBlanche').visible > 0.99);
assert.ok(p('soleil').uv > 0.02 && p('soleil').ir > 0.3);
for (const g of ['calc', 'domaine', 'source', 'laser']) for (let i = 0; i < 500; i++) { const t = M.tirageDefi(g); assert.ok(t.vrai !== undefined && (typeof t.vrai !== 'number' || (t.vrai > 0 && Number.isFinite(t.vrai)))); }
console.log('OK sti1EmModele');
