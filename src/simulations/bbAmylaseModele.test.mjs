// node src/simulations/bbAmylaseModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './bbAmylaseModele.js';
const pres = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m} : ${a} au lieu de ${b}`);
// Étalonnage sur les données publiées
pres(M.vitesseT(37) / M.vitesseT(20), 3.2, 0.7, 'rapport 37 °C / 20 °C');
pres(Math.exp(-M.pertesT(45) * 90), 0.85, 0.02, 'reste à 45 °C après 90 min');
pres(Math.exp(-M.pertesT(55) * 30), 0.2, 0.02, 'reste à 55 °C après 30 min');
assert.ok(Math.exp(-M.pertesT(55) * 90) < 0.02, '55 °C, 90 min : inactivée');
pres(Math.exp(-M.pertesPH(3) * 60), 0.06, 0.01, 'pH 3 après 60 min');
pres(Math.exp(-M.pertesPH(4.3) * 150), 0.5, 0.05, 'pH 4,3 après 150 min');
assert.ok(M.fractionActive(5, { T: 100 }) < 1e-9);
// Référence : jaune à 10 min
pres(M.travail(10), 10, 0.05, 'référence'); assert.equal(M.nomTeinte(M.travail(10)), 'jaune'); assert.equal(M.nomTeinte(0), 'bleu-noir');
// Froid : ralentie mais intacte ; bouillie : plus rien
assert.ok(M.travail(10, { T: 0 }) < 1 && M.fractionActive(10, { T: 0 }) > 0.99);
assert.equal(M.travail(10, { enzyme: 'bouillie' }), 0); assert.equal(M.travail(10, { enzyme: 'absente' }), 0);
// Optimum : dépend de la durée ; pH optimal proche de 6,8
const o = [10, 30, 60].map(d => M.optimum(M.courbeT(d)));
console.log('optimum de température à 10, 30, 60 min :', o); assert.ok(o[0] > o[1] && o[1] > o[2] && o[2] > 37);
pres(M.optimum(M.courbePH(10)), 6.8, 0.11, 'pH optimal');
// Intégrale exacte contre pas à pas
for (const c of [{ T: 58, pH: 6.8 }, { T: 37, pH: 3.6 }, { T: 0, pH: 5 }]) { let X = 0; const h = 0.001; for (let t = h / 2; t < 20; t += h) X += M.vitesseT(c.T) * M.effetPH(c.pH) * M.fractionActive(t, c) * h; pres(M.travail(20, c), X, 1e-3 * Math.max(1, X), 'intégrale'); }
for (const T of M.TS) for (const pH of [2, 4, 6.8, 10]) { const X = M.travail(60, { T, pH }); assert.ok(Number.isFinite(X) && X >= 0); assert.match(M.teinte(X), /^rgb\(\d+,\d+,\d+\)$/); }
// Défi 1 : la plaque reste foncée pour les quatre causes, et deux essais bien choisis suffisent toujours à les séparer
for (const cause of Object.keys(M.CAUSES)) {
  for (const T of [0, 2, 4]) for (const pH of [2, 2.4, 2.8]) assert.ok(M.travail(10, M.condCause({ cause, T, pH })) < 1.1, cause);
  assert.deepEqual(M.possibles(Object.keys(M.ESSAIS), cause), [cause]);
  const es = Object.keys(M.ESSAIS); assert.ok(es.some(a => es.some(b => M.possibles([a, b], cause).length === 1)), cause);
}
// Les résultats annoncés pour les essais sont ceux du modèle
assert.ok(M.digere(M.travail(10, { T: 37 }))); assert.ok(M.travail(10, { pH: 2.8 }) < 1); 
// Défi 2 : genres bien séparés
for (const c of M.CAS) { const X = M.travail(10, c); assert.ok(X >= 9 || X < 1.2 || (X > 2 && X < 6.5), JSON.stringify([c, X])); }
let a = null; const vus = new Set(); for (let i = 0; i < 400; i++) { a = M.tirageDefi(i % 2 ? 'cause' : 'plaque', null); vus.add(a.cause || a.vrai); } assert.equal(vus.size, 7);
console.log('bbAmylaseModele : OK');
