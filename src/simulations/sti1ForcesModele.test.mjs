import assert from 'node:assert/strict';
import * as M from './sti1ForcesModele.js';
const pres = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
pres(M.poids(), 11772);
assert.equal(M.frott(20), 300); assert.equal(M.frott(30), 550);
pres(M.travail(300, 1000), 300000); pres(M.travail(300, 1000, 180), -300000); assert.ok(Math.abs(M.travail(11772, 1000, 90)) < 1e-6);
pres(M.puissance(20), 6000); pres(M.puissance(30), 16500);
pres(M.ec(20), 240000); pres(M.ep(20), 235440);
const fr = M.freinage(20); pres(fr.d, 40); pres(fr.T, 4); pres(M.freinageA(fr, 99).x, 40); assert.equal(M.freinageA(fr, 99).v, 0);
pres(M.freinage(40).d, 4 * fr.d);
const s = M.descente(20); pres(s.vBas, Math.sqrt(2 * M.G * 20));
for (let t = 0; t <= s.T; t += s.T / 7) pres(M.descenteA(s, t).Em, M.ep(20), 1e-9);
const f = M.descente(20, M.F_DESC), fin = M.descenteA(f, f.T);
pres(fin.Em + fin.Q, M.ep(20), 1e-9); assert.ok(fin.Em < M.ep(20) && f.vBas < s.vBas);
for (const g of ['puissance', 'freinage', 'hauteur']) for (let i = 0; i < 500; i++) {
  const d = M.tirageDefi(g); assert.ok(Number.isFinite(d.vrai) && d.vrai > 0);
  if (g === 'puissance') assert.equal(M.frott(d.v, d.c) % 50, 0);
}
console.log('sti1ForcesModele : OK');
