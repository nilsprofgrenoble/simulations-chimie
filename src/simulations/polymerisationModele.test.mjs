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
// ---------- masses molaires moyennes ----------
{
  const { moyennes, fractions, LOT, avecLongues, distribution, tirageMoyennes } = await import('./polymerisationModele.js');
  let k = 0; const ok2 = (c, m) => { assert.ok(c, m); k++; }; const pr = (a, b, t) => ok2(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
  const m = moyennes(LOT);
  pr(m.Mn, 26e6 / 600, 1e-6); pr(m.Mw, 1.62e12 / 26e6, 1e-6); pr(m.Ip, (1.62e12 / 26e6) / (26e6 / 600), 1e-9);
  ok2(Math.round(m.Mn / 100) * 100 === 43300 && Math.round(m.Mw / 100) * 100 === 62300, 'valeurs du parcours');
  pr(Math.round(m.Ip * 100) / 100, 1.44, 1e-9);
  pr(moyennes([{ N: 5, M: 1000 }]).Ip, 1, 1e-12); ok2(moyennes([]) === null && moyennes([{ N: 0, M: 5 }]) === null, 'vide');
  const fr = fractions(LOT); pr(fr.reduce((s, p) => s + p.x, 0), 1, 1e-12); pr(fr.reduce((s, p) => s + p.w, 0), 1, 1e-12); ok2(fr[0].x > fr[0].w && fr[2].w > fr[2].x, 'courtes : plus en nombre qu’en masse');
  const l30 = moyennes(avecLongues(LOT, 30)); ok2(l30.Mw / m.Mw - 1 > 2 * (l30.Mn / m.Mn - 1), 'les chaînes longues font bouger M_w bien plus que Mₙ');
  const e = moyennes(distribution('etroite')), L = moyennes(distribution('large')), d = moyennes(distribution('deux'));
  ok2(e.Ip > 1 && e.Ip < 1.1, `étroite Ip ${e.Ip}`); ok2(L.Ip > 1.7 && L.Ip < 2.05, `large Ip ${L.Ip}`); ok2(d.Ip > 1.5, `deux Ip ${d.Ip}`);
  ok2(Math.abs(e.Mn - 50000) < 3000 && Math.abs(L.Mn - 50000) < 6000, `Mn voisins ${e.Mn} ${L.Mn}`);
  for (const kd of ['etroite', 'large', 'deux']) ok2(distribution(kd).every(p => Number.isInteger(p.N) && p.N > 0), 'entiers');
  const r2 = mulberry32(4390);
  for (let i = 0; i < 3000; i++) { const t = tirageMoyennes(r2); ok2(t.Mw >= t.Mn && t.Ip >= 1 && Number.isFinite(t.vrai) && t.vrai > 0, 'tirage'); ok2(Math.abs(t.moyNaive - t.vrai) > 0.05 * t.vrai || t.cible === 'Ip', 'moyenne naïve fausse');
    // arrondir Mₙ et M_w à 3 CS puis faire le rapport reste dans 2 %
    const r3 = v => { const p = 10 ** (Math.floor(Math.log10(v)) - 2); return Math.round(v / p) * p; }; ok2(Math.abs(r3(t.Mw) / r3(t.Mn) - t.Ip) / t.Ip < 0.01, 'Ip avec valeurs arrondies'); }
  console.log(`${k} vérifications OK (moyennes)`);
}
