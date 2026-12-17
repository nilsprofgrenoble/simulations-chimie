// Tests du modèle de la simulation 439 : node src/simulations/polymerisationModele.test.mjs
import assert from 'node:assert/strict';
import { MONOMERES, VINYLES, DIACIDES, PARTENAIRES, combinaison, masse, degre, animation, etatAnimation, tirageDP, tirageCahier, CAHIERS, OPTIONS_CAHIER, mulberry32 } from './polymerisationModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const pres = (a, b, t = 1e-9) => ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
// masses molaires des motifs
pres(combinaison('ethylene').M0, 28); pres(combinaison('cv').M0, 62.5); pres(combinaison('styrene').M0, 104); pres(combinaison('tfe').M0, 100); pres(combinaison('mma').M0, 100);
pres(combinaison('adip', 'hmda').M0, 226); pres(combinaison('tere', 'glycol').M0, 192);
// le motif de polycondensation = diacide + diamine (ou diol) − 2 H₂O
const M = { adip: masse({ C: 6, H: 10, O: 4 }), hmda: masse({ C: 6, H: 16, N: 2 }), tere: masse({ C: 8, H: 6, O: 4 }), glycol: masse({ C: 2, H: 6, O: 2 }), eau: 18 };
pres(combinaison('adip', 'hmda').M0, M.adip + M.hmda - 2 * M.eau); pres(combinaison('tere', 'glycol').M0, M.tere + M.glycol - 2 * M.eau);
pres(combinaison('tere', 'hmda').M0, M.tere + M.hmda - 2 * M.eau); pres(combinaison('adip', 'glycol').M0, M.adip + M.glycol - 2 * M.eau);
// types et structures
for (const v of VINYLES) { const c = combinaison(v); ok(c.ok && c.type === 'addition' && c.petite === null && c.archi === 'lineaire', v); ok(!combinaison(v, 'hmda').ok, 'vinyle + partenaire refusé'); }
for (const a of DIACIDES) { ok(!combinaison(a).ok, 'diacide seul refusé'); for (const b of PARTENAIRES) { const c = combinaison(a, b); ok(c.ok && c.type === 'condensation' && c.petite === 'H₂O', `${a}+${b}`); ok((b === 'glycerol') === (c.archi === 'reseau'), 'triol → réseau'); ok(c.liaison === (b === 'hmda' ? 'amide' : 'ester'), 'liaison'); } }
pres(degre(156000, 104), 1500); ok(Number.isNaN(degre(1, 0)), 'M0 nul');
// animations
for (const kind of ['addition', 'lineaire', 'reseau']) for (let s = 1; s <= 30; s++) {
  const A = animation(kind, mulberry32(s)); const f = etatAnimation(A, A.evts.length);
  ok(f.P.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && x > 0 && x < 300 && y > 10 && y < 190), `${kind} ${s} : perles dans le cadre`);
  if (kind === 'addition') ok(A.evts.every(e => !e.eau) && A.evts.filter(e => e.phase === 'propagation').length >= 20, 'en chaîne : pas d’eau, propagation');
  else { ok(A.evts.every(e => e.eau), 'par étapes : une eau par liaison'); ok(A.evts.length >= 20, `${kind} : assez d’étapes (${A.evts.length})`); }
}
// défis
const r = mulberry32(439); const vus = new Set();
for (let i = 0; i < 3000; i++) { const d = tirageDP(r); pres(d.M / d.M0, d.DP, 1e-6); ok(d.vrai > 0 && Number.isFinite(d.vrai), 'défi DP'); ok(Math.abs(d.M0 - d.vrai) > 0.05 * d.vrai, 'M0 ≠ réponse'); const c = tirageCahier(r); ok(OPTIONS_CAHIER.includes(c.bonne), 'option présente'); vus.add(c.id); }
ok(vus.size === CAHIERS.length, 'tous les cahiers');
for (const c of OPTIONS_CAHIER) { const [a, b] = c.split('+'); ok(combinaison(a, b || null).ok, `option valable ${c}`); ok(!!MONOMERES[a], 'monomère connu'); }
console.log(`${n} vérifications OK`);
