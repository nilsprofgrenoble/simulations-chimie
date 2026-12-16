// Tests du modèle « tolérance, capabilité, décision » (sim 432) : node src/simulations/capabiliteModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './capabiliteModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const pres = (a, b, t) => Math.abs(a - b) <= t;
ok(M.IT(475, 525) === 50, 'IT');
ok(pres(M.sFab(6.7, 3.0), Math.sqrt(6.7 ** 2 - 9), 1e-12) && M.sFab(2, 3) === 0, 's_fab');
ok(pres(M.sObs(6, 3), Math.sqrt(45), 1e-12), 's_obs');
ok(pres(M.Cm(50, 6), 50 / 24, 1e-12) && M.Umax(50) === 12.5, 'Cm et Umax');
ok(M.decision(512, 6, 475, 525) === 'conforme', 'conforme');
ok(M.decision(522, 6, 475, 525) === 'doute', 'doute');
ok(M.decision(532, 6, 475, 525) === 'non', 'non conforme');
ok(M.decision(519, 6, 475, 525) === 'conforme' && M.decision(519.1, 6, 475, 525) === 'doute', 'frontière incluse');
ok(M.decision(510, 20, 475, 525) === 'doute', 'méthode peu capable');
// lot : proportions cohérentes avec la loi normale ; plus u est grand, plus de doute
const r = M.mulberry32(3);
const a = M.lot({ n: 20000, cible: 500, sf: 6, u: 3, lti: 475, lts: 525 }, r), b = M.lot({ n: 20000, cible: 500, sf: 6, u: 10, lti: 475, lts: 525 }, r);
ok(a.conformes + a.nonConformes + a.doute === 20000, 'bilan complet');
ok(b.doute > a.doute * 3, `u grand : beaucoup plus de doute (${a.doute} → ${b.doute})`);
ok(a.vraisNC / 20000 < 0.001, 'presque aucun non conforme vrai avec sf = 6');
const c = M.lot({ n: 20000, cible: 500, sf: 12, u: 3, lti: 475, lts: 525 }, r);
ok(pres(c.vraisNC / 20000, 2 * (1 - 0.98124), 0.006), `sf = 12 : ≈ 3,8 % hors tolérance (${(c.vraisNC / 200).toFixed(2)} %)`);
ok(c.accepteATort <= c.vraisNC && c.rejeteATort <= 20000, 'erreurs bornées');
// défis
const rd = M.mulberry32(9); const vus = new Set();
for (let i = 0; i < 3000; i++) {
  const d = M.tirageDecision(rd); ok(!!d, 'tirage décision');
  ok(M.decision(d.x, d.U, d.lti, d.lts) === d.dec && d.U > 0, 'décision cohérente'); vus.add(d.dec);
  const g = M.tirageCapabilite(rd); ok(!!g && g.u > 0 && pres(g.cm, g.it / (8 * g.u), 1e-9) && Math.abs(g.cm - 1) > 0.08, 'tirage capabilité');
}
ok(vus.size === 3, 'trois décisions tirées');
console.log(`${n} vérifications OK`);
