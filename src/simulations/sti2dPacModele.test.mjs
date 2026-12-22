import assert from 'node:assert/strict';
import * as M from './sti2dPacModele.js';
const pres = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} ≠ ${b}`);
// Équations équilibrées en éléments et en charges ; bilan = 2 × anode + cathode
for (const e of [M.ANODE, M.CATHODE, M.BILAN]) assert.deepEqual(M.compte(e.g), M.compte(e.d));
assert.notDeepEqual(M.compte(M.cathode(2, 4).g), M.compte(M.cathode(2, 4).d));
assert.equal(2 * M.ANODE.d[1][0], M.CATHODE.g[2][0]);
// Une cellule, 6,0 A pendant 10 min
const Q = M.charge(6, 600); assert.equal(Q, 3600); pres(M.nElectrons(Q), 0.0373); pres(M.nH2DeCharge(Q), 0.01865); pres(M.mH2(M.nH2DeCharge(Q)), 0.0373);
// Cartouche de 34 g : conservation de la masse et de la charge
const b = M.bilanMatiere(34); assert.equal(b.nH2, 17); assert.equal(b.nO2, 8.5); assert.equal(b.mO2, 272); assert.equal(b.mH2O, 306); assert.equal(b.ne, 34); pres(b.Qtot, 3.281e6);
for (const m of [0.1, 5, 34, 1000]) { const x = M.bilanMatiere(m); pres(x.mH2O, m + x.mO2, 1e-12); }
// Empilement
const e = M.empilement(34, 40, 6); pres(e.U, 24, 1e-9); pres(e.Q, 8.2e4); pres(e.Ah, 22.8); pres(e.Wh, 547); assert.equal(Math.round(e.P), 144); pres(e.duree / 3600, 3.8); pres(e.Ecomb / 3600, 1133); pres(e.rendement, 0.48, 0.01);
pres(M.empilement(34, 20).Wh, M.empilement(34, 60).Wh, 1e-9);                       // l'énergie ne dépend pas du nombre de cellules
pres(M.U_CELLULE * 2 * M.F * 1000 / (M.M_H2 * M.E_MASSIQUE), e.rendement, 1e-9);    // rendement recalculé sur une mole
pres(e.duree / 3600 * M.debitH2(6, 40), 34, 1e-9);                                  // la cartouche se vide en « durée »
// À puissance égale, le débit de dihydrogène ne dépend pas du nombre de cellules
pres(M.debitH2(M.intensite(2, 20), 20), M.debitH2(M.intensite(2, 60), 60), 1e-9);
assert.equal(M.puissanceElec(-2), 0); assert.ok(M.intensite(4, 40) < 11 && M.intensite(0, 40) > 2);
const km = p => M.empilement(34).Wh / M.puissanceElec(p) * M.VELO.v * 3.6; assert.ok(km(0) > 130 && km(1) < 130 && km(4) > 30);
// Chorégraphie : les quatre H⁺ de la réaction m sont arrivés avant elle
assert.ok(M.PAS * 2 + M.TRAJET.hplus <= M.PHI);
assert.equal(M.nbf(20000, 0).replace(/\u00a0/g, ' '), '20 000'); assert.equal(M.nbf(3600, 0), '3600'); assert.equal(M.sig(0.0373), '0,037'); assert.equal(M.sig(306, 3), '306'); assert.equal(M.sig(0.0996, 2), '0,10');
for (const g of ['legende', 'hydrogene', 'eau']) for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefi(g); if (g === 'legende') continue; assert.ok(d.vrai > 0 && isFinite(d.vrai));
  for (const [v] of M.piegesDefi(d)) assert.ok(Math.abs(v - d.vrai) > 0.1 * d.vrai);
  assert.ok(Math.abs(Number(d.vrai.toPrecision(2)) - d.vrai) <= M.TOL * d.vrai);
}
console.log('sti2dPacModele : OK');
