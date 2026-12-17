// Tests du modèle de la simulation 440 : node src/simulations/ellModele.test.mjs
import assert from 'node:assert/strict';
import { une, successives, volumeUneFois, nombrePour, continu, tirageUne, tirageContinu, mulberry32, SOLVANTS, solvant } from './ellModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const pres = (a, b, t = 1e-9) => ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
// parcours guidé : n0 = 10 mmol dans 100 mL, K = 4
const e = une({ n0: 10, K: 4, Vaq: 100, Vorg: 50 });
pres(e.f, 1 / 3); pres(e.naq, 10 / 3); pres(e.norg, 20 / 3); pres(e.eta, 2 / 3); pres(e.corg / e.caq, 4);   // partage respecté
const s2 = successives({ n0: 10, K: 4, Vaq: 100, Vtot: 50, n: 2 }); pres(s2.Vorg, 25); pres(s2.restes[1], 5); pres(s2.naq, 2.5); pres(s2.eta, 0.75);
const s3 = successives({ n0: 10, K: 4, Vaq: 100, Vtot: 50, n: 3 }); pres(s3.naq, 10 * (0.6) ** 3, 1e-9); ok(Math.abs(s3.eta - 0.784) < 0.001, 'trois : 78 %');
const s4 = successives({ n0: 10, K: 4, Vaq: 100, Vtot: 50, n: 4 }); ok(s4.eta > s3.eta && s4.eta - s3.eta < s3.eta - s2.eta, 'gains décroissants');
pres(volumeUneFois({ n0: 10, K: 4, Vaq: 100, naqVise: 1 }), 225);
pres(successives({ n0: 10, K: 4, Vaq: 100, Vtot: 100, n: 4 }).naq, 0.625); ok(nombrePour({ K: 4, Vaq: 100, Vorg: 25, etaVise: 0.9 }) === 4, '4 × 25 mL pour 90 %');
const c = continu({ Qaq: 500, c0: 0.1, Qorg: 250, cR: 0.005 }); pres(c.cE, 0.19); pres(c.entree, c.sortieR + c.sortieE); pres(c.eta, 0.95);
ok(une({ n0: 10, K: 0, Vaq: 100, Vorg: 50 }) === null && une({ n0: 10, K: 4, Vaq: 0, Vorg: 50 }) === null && successives({ n0: 10, K: 4, Vaq: 100, Vtot: 50, n: 0 }) === null, 'entrées absurdes refusées');
ok(continu({ Qaq: 500, c0: 0.1, Qorg: 250, cR: 0.1 }) === null && volumeUneFois({ n0: 10, K: 4, Vaq: 100, naqVise: 10 }) === null, 'cas limites refusés');
ok(solvant('dcm').d > 1 && solvant('acoet').d < 1 && SOLVANTS.find(x => x.miscible).K === null && solvant('xx').id === 'acoet', 'solvants');
// propriétés : bilan fermé, partage respecté, rendement croissant avec n (volume total fixé), avec K et avec Vtot
const r = mulberry32(440);
for (let i = 0; i < 5000; i++) {
  const n0 = 0.1 + r() * 20, K = 0.1 + r() * 20, Vaq = 10 + r() * 300, Vtot = 5 + r() * 300, k = 1 + Math.floor(r() * 6);
  const a = successives({ n0, K, Vaq, Vtot, n: k }), b = successives({ n0, K, Vaq, Vtot, n: k + 1 });
  pres(a.norg + a.naq, n0, 1e-9 * n0); pres(a.extraits.reduce((x, y) => x + y, 0), a.norg, 1e-9 * n0);
  ok(a.eta > 0 && a.eta < 1 && Number.isFinite(a.naq), 'rendement dans ]0 ; 1[');
  ok(b.eta > a.eta - 1e-12, 'plus d’extractions, même volume : meilleur rendement');
  ok(successives({ n0, K: K * 1.5, Vaq, Vtot, n: k }).eta > a.eta - 1e-12 && successives({ n0, K, Vaq, Vtot: Vtot * 1.5, n: k }).eta > a.eta - 1e-12, 'K ou V plus grands : meilleur rendement');
  const u = une({ n0, K, Vaq, Vorg: Vtot }); pres(u.corg, K * u.caq, 1e-9 * Math.max(1, u.corg));
  const v = volumeUneFois({ n0, K, Vaq, naqVise: u.naq }); pres(v, Vtot, 1e-7 * Vtot);
}
// défis : tirages bornés, pièges distincts, les deux cibles tirées
const rd = mulberry32(9); const cpt = { eta: 0, naq: 0, cE: 0, ceta: 0 };
for (let i = 0; i < 3000; i++) {
  const t = tirageUne(rd); ok(Number.isFinite(t.vrai) && t.vrai > 0 && t.eta >= 0.3 && t.eta <= 0.985, 'défi 1 borné');
  if (t.n > 1) ok(t.pieges.every(p => Math.abs(p - t.vrai) >= 0.06 * t.vrai), 'défi 1 : pièges distincts');
  cpt[t.cible]++;
  const u = tirageContinu(rd); ok(Number.isFinite(u.vrai) && u.vrai > 0 && u.cE <= 2 && u.Qorg < u.Qaq, 'défi 2 borné');
  ok(u.pieges.every(p => Math.abs(p - u.vrai) >= 0.06 * u.vrai), 'défi 2 : pièges distincts'); u.cible === 'cE' ? cpt.cE++ : cpt.ceta++;
}
ok(Object.values(cpt).every(x => x > 800), `les deux cibles de chaque défi sont tirées ${JSON.stringify(cpt)}`);
console.log(`${n} vérifications OK`);
