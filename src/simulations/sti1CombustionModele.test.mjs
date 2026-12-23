// node src/simulations/sti1CombustionModele.test.mjs
import assert from 'node:assert';
import * as M from './sti1CombustionModele.js';
const C = M.COMBUSTIBLES, pres = (a, b, t = 1e-9) => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const ATT = { methane: [1, 2, 1, 2], propane: [1, 5, 3, 4], butane: [2, 13, 8, 10], ethene: [1, 3, 2, 2], propene: [2, 9, 6, 6], methanol: [2, 3, 2, 4], ethanol: [1, 3, 2, 3] };
for (const [k, l] of Object.entries(ATT)) { assert.deepEqual(M.coefficients(C[k]), l, k); assert(M.equilibree(C[k], l)); }
assert(M.equilibree(C.propane, M.INCOMPLETE, 'CO')); assert(!M.equilibree(C.propane, [1, 4, 3, 4]));
assert.equal(M.equation(C.propane), `C₃H₈ + 5${M.NB}O₂ → 3${M.NB}CO₂ + 4${M.NB}H₂O`);
// valence : alcane CnH2n+2, alcène CnH2n, alcool CnH2n+2O ; formule brute cohérente
const SUB = '₀₁₂₃₄₅₆₇₈₉', ecrit = a => ['C', 'H', 'O'].map(e => (a[e] ? e + (a[e] > 1 ? [...String(a[e])].map(x => SUB[x]).join('') : '') : '')).join('');
for (const c of Object.values(C)) { const a = M.atomes(c); assert.equal(a.H, 2 * a.C + (c.dbl ? 0 : 2)); assert.equal(ecrit(a), c.brute); }
let m = M.melange(C.propane, 2, 5); assert.equal(m.limitant, 'O2'); assert.deepEqual([m.brule, m.reste, m.CO2, m.H2O], [1, 1, 3, 4]);
pres(M.energie(C.propane, 0.5), 23000); pres(M.masseCO2(C.propane, 13), 39); pres(M.masseCO2(C.methane, 1), 2.75);
// foyer : conservation du carbone et de l'oxygène, énergie croissante avec l'air, continuité
for (const k of ['methane', 'propane', 'butane', 'ethanol']) { const c = C[k], a = M.atomes(c), b = M.besoinO2(c); let av = -1;
  for (let x = 0.3; x <= 1.4; x += 0.01) { const f = M.foyer(c, 20, x), br = f.n * f.part; pres(f.CO + f.CO2, br * a.C, 1e-9); pres(br * a.O + 2 * Math.min(x, 1) * b * f.n, f.CO + 2 * f.CO2 + f.H2O, 1e-9); assert(f.E >= av - 1e-9 && f.E - Math.max(0, av) < 1000); av = f.E; assert(Number.isFinite(f.T) && f.T <= 100 && f.E > 0); }
  pres(M.foyer(c, 20, 1.2).E, 0.02 * c.pc); }
// défis
for (const g of ['equation', 'energie', 'limitant']) { let av = null; for (let i = 0; i < 4000; i++) { const d = M.tirageDefi(g, av); if (av) assert.notDeepEqual(d, av); av = d;
  if (g === 'energie') { assert(d.vrai > 0); pres(d.kg * C[d.id].pc, d.E); }
  if (g === 'limitant') { assert(['combustible', 'O2'].includes(d.limitant)); assert(Number.isInteger(d.vrai) && d.vrai > 0 && Number.isInteger(d.o)); } } }
console.log('sti1CombustionModele : OK');
