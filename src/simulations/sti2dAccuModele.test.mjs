import assert from 'node:assert/strict';
import * as M from './sti2dAccuModele.js';
const pres = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} ≠ ${b}`);
const tri = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v).sort());
// Équations équilibrées en éléments et en charges, dans les deux sens ; bilan = pôle − + pôle +
for (const eqs of [M.LFP, M.PLOMB]) for (const s of [eqs, M.enCharge(eqs)]) {
  for (const q of [s.moins, s.plus, s.bilan]) assert.deepEqual(tri(M.compte(q.g)), tri(M.compte(q.d)));
  const ne = c => c.filter(x => x[1] === 'e⁻').reduce((a, x) => a + x[0], 0); assert.equal(ne(s.moins.g) + ne(s.plus.g), ne(s.moins.d) + ne(s.plus.d));
  assert.deepEqual(M.compte([...s.moins.g, ...s.plus.g].filter(x => x[1] !== 'e⁻' && x[1] !== 'Li⁺')), M.compte(s.bilan.g));
}
assert.equal(M.LFP.moins.d[2][1], 'e⁻'); assert.equal(M.enCharge(M.LFP).moins.g[2][1], 'e⁻');
// Tableau du plan : promenade, décharge complète, recharge
const Q = M.charge(3, 3600); assert.equal(Q, 10800); pres(M.nElectrons(Q), 0.112); pres(M.masseDeplacee(Q), 0.78); pres(M.masseLFP(Q), 17.7);
const T = M.enCoulombs(M.CAPACITE); assert.equal(T, 36000); pres(M.nElectrons(T), 0.373); pres(M.masseDeplacee(T), 2.6); pres(M.masseLFP(T), 58.9);
assert.equal(M.dureeH(10, 5), 2); pres(M.N_SERIE * M.U_ELEMENT, 38.4, 1e-9); pres(38.4 * 3, 115);
assert.equal(M.courantCharge(3.0), 0); assert.equal(M.courantCharge(3.2), 0); pres(M.courantCharge(3.6), 5, 1e-9);
// Masse totale constante pour les deux accumulateurs ; ce que perd une électrode, l'autre le gagne
for (const a of Object.values(M.ACCUS)) { const tot = n => a.masses(n).reduce((s, x) => s + x[1], 0); for (let n = 0; n <= 1; n += 0.05) pres(tot(n), tot(1), 1e-9); }
const [p1, p0] = [M.ACCUS.lfp.masses(1), M.ACCUS.lfp.masses(0)]; pres(p1[0][1] - p0[0][1], 2.59); pres(p0[1][1] - p1[1][1], 2.59); pres(p0[1][1], 58.9);
const [q1, q0] = [M.ACCUS.plomb.masses(1), M.ACCUS.plomb.masses(0)]; assert.ok(q0[0][1] > q1[0][1] && q0[2][1] > q1[2][1] && q0[1][1] < q1[1][1]);
// Sulfate pris à l'électrolyte, eau rendue : 2 SO₄ + 4 H − 2 H₂O par Pb
pres((q1[1][1] - q0[1][1]) / (M.nElectrons(M.enCoulombs(40)) / 2), 2 * M.M_SULFATE + 4 * 1.008 - 2 * 18.015, 0.005);
// Exploration : 10 Ah à 5 A → 2 h, aller et retour, sans dépasser 0 ni 1
let s = M.depart(); for (let i = 0; i < 5000 && s.niv > 0; i++) s = M.avancer(s, 0.02, 5, 'lfp', false); pres(s.h, 2, 0.01); assert.equal(s.niv, 0); assert.equal(M.courantReel(s, 5, 'lfp', false), 0);
for (let i = 0; i < 5000 && s.niv < 1; i++) s = M.avancer(s, 0.02, -5, 'lfp', false); pres(s.h, 4, 0.01); assert.equal(s.niv, 1);
for (const a of ['lfp', 'plomb']) { let v = M.depart(), sens = new Set(); for (let i = 0; i < 20000; i++) { v = M.avancer(v, 0.02, 0, a, true); assert.ok(v.niv >= 0 && v.niv <= 1 && v.pts.length <= 400); sens.add(v.sens); } assert.equal(sens.size, 2); }
// Chorégraphie : autant d'ions que d'électrons, tout part et tout arrive
for (let i = 0; i < M.NB_LI; i++) { assert.equal(M.trajet(0, i), 0); assert.equal(M.trajet(1, i), 1); }
for (const g of ['sens', 'masse', 'duree']) for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefi(g); if (g === 'sens') { const r = M.reponseSens(d); assert.equal(r.a === 'charge', r.b === 'reduction'); assert.equal(r.a === 'charge', r.c === 'moins'); continue; }
  assert.ok(d.vrai > 0 && isFinite(d.vrai)); for (const [v] of M.piegesDefi(d)) if (Math.abs(v - d.vrai) < 0.1 * d.vrai) assert.fail(`${g} ${JSON.stringify(d)} ${v}`);
  assert.ok(Math.abs(Number(d.vrai.toPrecision(2)) - d.vrai) <= M.TOL * d.vrai);
}
console.log('sti2dAccuModele : OK');
