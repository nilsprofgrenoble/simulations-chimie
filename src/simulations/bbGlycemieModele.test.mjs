// node src/simulations/bbGlycemieModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './bbGlycemieModele.js';
const pres = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m} : ${a.toFixed(3)} au lieu de ${b} ± ${e}`);
const pic = (im, k = 'G') => im.reduce((a, b) => (b[k] > a[k] ? b : a));
// Test à 75 g : valeurs publiées (Chen 2021)
const T = Object.fromEntries(Object.entries(M.SUJETS).map(([k, s]) => [k, M.simuler({ sujet: s, repas: M.TEST75, duree: 240 })]));
pres(T.sain[0].G, 0.92, 0.08, 'sain à jeun'); pres(T.sain[120].G, 1.15, 0.08, 'sain à 2 h');
pres(T.type2[0].G, 1.62, 0.1, 'type 2 à jeun'); pres(T.type2[120].G, 2.89, 0.15, 'type 2 à 2 h');
// Critères de diagnostic respectés par les trois sujets et par toutes les variantes du défi
for (const type of ['sain', 'type1', 'type2']) for (const kb of [0.9, 1, 1.12]) for (const ks of [0.9, 1, 1.12]) {
  const im = M.simuler({ sujet: M.patient({ type, kb, ks }), repas: M.TEST75, duree: 180 }), diab = type !== 'sain';
  assert.equal(im[0].G >= M.SEUIL.diabJeun, diab, `${type} ${kb} ${ks} à jeun ${im[0].G}`); assert.equal(im[120].G >= M.SEUIL.diab2h, diab, `${type} à 2 h`);
  if (!diab) assert.ok(im[0].G < 1 && im[120].G < 1.4, 'sain normal');
  if (type === 'type1') assert.ok(pic(im, 'I').I < 1e-6); if (type === 'type2') assert.ok(pic(im, 'I').I > 3);
}
// Journée : pics et moyenne (Freckmann 2007), zone 0,70 à 1,40 (Shah 2019)
const J = M.journee(); assert.equal(J.length, 1441);
[[90, 390, 1.32], [390, 840, 1.18], [840, 1100, 1.23]].forEach(([a, b, v]) => { const p = pic(J.slice(a, b)); pres(p.G, v, 0.08, `pic de ${M.heure(a)}`); assert.ok(p.t - a > 35 && p.t - a < 75, `délai ${p.t - a}`); });
pres(J.reduce((s, x) => s + x.G, 0) / J.length, 0.92, 0.07, 'moyenne'); assert.ok(J.every(x => x.G > 0.7 && x.G < 1.4), 'zone');
pres(J[1440].R, J[0].R, 20, 'réserve du foie rechargée');
// Hormones opposées
const p1 = J[135], nuit = J[1380]; assert.ok(p1.I > 4 * nuit.I && p1.Q < 0.7 * nuit.Q, 'insuline haute et glucagon bas après le repas');
assert.ok(p1.f.foie < 0 && nuit.f.foie > 0, 'le foie stocke puis libère');
// Bilan : dG/dt cohérent avec les flux
for (const t of [100, 200, 600]) { const f = J[t].f; pres((J[t + 1].G - J[t].G) * M.V, f.intestin + f.foie - f.cerveau - f.muscle - f.adipeux - f.urine, 0.02, 'bilan'); }
// Jeûne, effort, pannes
const F = M.scenario('jeune', M.SAIN); assert.ok(F[1440].G > 0.6 && F[1440].G < F[0].G && F[1440].Q > F[0].Q && F[1440].R < 20, `jeûne ${F[1440].G} Q ${F[1440].Q} R ${F[1440].R}`);
const E = M.scenario('effort', M.SAIN); assert.ok(Math.min(...E.map(x => x.G)) > 0.65 && Math.max(...E.map(x => x.Q)) > 1.5 * E[0].Q, 'effort');
for (const k of ['alpha', 'foie']) assert.ok(M.equilibre(M.SUJET_PANNE[k]).G < 0.7, `${k} : hypoglycémie à jeun`);
assert.ok(M.equilibre(M.SUJET_PANNE.foie).Q > 1.5);
// Défi 2 : un essai bien choisi suffit, un essai mal choisi ne suffit jamais
for (const p of Object.keys(M.PANNES)) { assert.equal(M.possibles([], p).length, 2); const bons = Object.keys(M.ESSAIS).filter(e => M.possibles([e], p).length === 1); assert.equal(bons.length, 2, p); assert.deepEqual(M.possibles(bons, p), [p]); }
for (let i = 0; i < 300; i++) for (const g of ['patient', 'panne']) { const d = M.tirageDefi(g, null); assert.ok(g === 'patient' ? M.SUJETS[d.type] : M.PANNES[d.panne]); }
assert.equal(M.heure(90), `7${M.NB}h${M.NB}30`);
for (const s of Object.values(M.SUJETS)) for (const ev of Object.keys(M.EVENEMENTS)) for (const x of M.scenario(ev, s)) assert.ok(Number.isFinite(x.G) && Number.isFinite(x.I));
console.log('bbGlycemieModele : OK');
