import assert from 'node:assert/strict';
import * as M from './chmModele.js';
const pres = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
// capteur
pres(M.rDeH(0), 10); pres(M.rDeH(40), 180); pres(M.rDeH(30), 137.5);
// pont Rf = 100 Ω, h = 20 cm : R = 95 Ω → 0,4872 V
pres(M.uPont(M.rDeH(20), 100), 95 / 195, 1e-9);
// Rf = 47 Ω
pres(M.umin(47), 10 / 57); pres(M.umax(47), 180 / 227); pres(M.dU(47), 180 / 227 - 10 / 57);
assert.ok(M.dU(47) > M.dU(33) && M.dU(47) > M.dU(68), 'Rf = 47 Ω maximise ΔU dans la série');
assert.equal(RF_MAX(), 47);
function RF_MAX() { return M.RF_LISTE.reduce((m, r) => (M.dU(r) > M.dU(m) ? r : m)); }
pres(M.Amax(47), 5 / (180 / 227), 1e-9);
// saturation à A = 8 : au-dessus d'environ 16 cm
const hs = M.saturePourH(47, 8); assert.ok(hs > 15.5 && hs < 16.5, `h sat = ${hs}`);
assert.equal(M.saturePourH(47, 6), null);
// CAN
pres(M.quantum(5, 10), 5 / 1023); assert.equal(M.nEtats(10), 1024);
assert.equal(M.nDeU(1.75, 5, 10), 358);
assert.equal(M.nDeU(9, 5, 10), 1023);
// sensibilité moyenne et résolution (Rf = 47, A = 6, 10 bits, 5 V)
pres(M.sensMoy(47, 6), 6 * M.dU(47) / 40, 1e-12);
pres(M.resolution(47, 6, 5, 10) * 10, 0.5279, 5e-3);   // mm
pres(M.resolution(47, 1, 5, 10) * 10, 3.167, 5e-3);
// bits minimaux
assert.equal(M.bitsMini(0.015440, 0.1, 5), 12);   // A = 1, 1 mm
// inversion
const N = M.nDeU(M.uDeH(25, 47, 6), 5, 10); assert.ok(Math.abs(M.hDeN(N, 5, 10, 47, 6) - 25) < 0.1);
// temps de réponse
pres(M.tR(1.5), 1.5 * Math.log(10), 1e-12);
pres(M.reponse(M.tR(1.5), 0, 1, 1.5), 0.9, 1e-12);
// défis : tirages cohérents sur 1000 essais
for (let i = 0; i < 1000; i++) {
  const d = M.tirageDefiA(); d.txt = String(d.rep.toFixed(1)).replace('.', ',');
  assert.ok(M.diagDefiA(d).ok, 'A arrondi au dixième accepté'); assert.ok(d.rep > 1.5 && d.rep < 40, `A ${d.rep}`);
  const b = M.tirageDefiBits(); b.txt = String(b.n); assert.ok(M.diagDefiBits(b).ok);
  assert.ok(b.n >= 8 && b.n <= 15, `n ${b.n}`);
  b.txt = String(b.n - 1); const r = M.diagDefiBits(b); assert.ok(!r.ok && /Il faut plus de bits/.test(r.msg), r.msg);
  b.txt = String(b.n + 1); assert.ok(!M.diagDefiBits(b).ok);
}
console.log('chmModele : tests OK');
