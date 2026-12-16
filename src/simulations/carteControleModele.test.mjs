// Tests du modèle « carte de contrôle » (sim 430) : node src/simulations/carteControleModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './carteControleModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const pres = (a, b, t) => Math.abs(a - b) <= t;

// loi normale
ok(pres(M.partDans(2), 0.9545, 0.0005), '95,4 % dans ±2s');
ok(pres(M.partDans(3), 0.9973, 0.0002), '99,7 % dans ±3s');
ok(pres(M.phi(0), 0.5, 1e-7), 'phi(0)');
// limites
const L = M.limites(25, 0.4);
ok(pres(L.LSS, 25.8, 1e-9) && pres(L.LIS, 24.2, 1e-9) && pres(L.LSA, 26.2, 1e-9) && pres(L.LIA, 23.8, 1e-9), 'limites 25 ± 2s / 3s');
// moyenne et écart-type (n − 1)
const st = M.moyenneEcartType([1, 2, 3, 4]); ok(pres(st.m, 2.5, 1e-12) && pres(st.s, Math.sqrt(5 / 3), 1e-12), 'écart-type n−1');
ok(M.moyenneEcartType([1]) === null, 'une seule valeur : pas d’écart-type');
// règles sur des séries construites (en unités de s autour de 0)
const a = v => M.alarmes(v, 0, 1).map(x => `${x.j}${x.regle}`);
ok(a([0, 0.5, 3.2]).includes('2R1'), 'R1 au-dessus');
ok(a([0, -3.1]).includes('1R1'), 'R1 en dessous');
ok(a([0, 2.5, 0.1, 2.4]).includes('3R2'), 'R2 : 2 sur 3 du même côté');
ok(!a([0, 2.5, 0.1, -2.4]).some(x => x.endsWith('R2')), 'R2 : côtés opposés ne déclenchent pas');
ok(!a([2.5, 0, 0, 2.4]).some(x => x.endsWith('R2')), 'R2 : 2 points sur 4 ne déclenchent pas');
ok(a([0.1, 0.2, 0.3, 0.1, 0.5, 0.2, 0.4]).includes('6R3'), 'R3 : 7 points du même côté');
ok(!a([0.1, 0.2, 0.3, -0.1, 0.5, 0.2, 0.4]).some(x => x.endsWith('R3')), 'R3 interrompu');
ok(a([-1.5, -1, -0.5, 0, 0.5, 1, 1.5]).includes('6R4'), 'R4 : 7 points qui montent');
ok(!a([-1.5, -1, -0.5, 0, 0.5, 0.5, 1.5]).some(x => x.endsWith('R4')), 'R4 : un palier interrompt');
ok(M.alarmes([0.1, 0.2, 0.3, 0.1, 0.5, 0.2, 0.4, 0.3, 0.1], 0, 1, { nSuite: 9 }).some(x => x.regle === 'R3' && x.j === 8), 'R3 à 9 points');
ok(!M.alarmes([0.1, 0.2, 0.3, 0.1, 0.5, 0.2, 0.4], 0, 1, { nSuite: 9 }).length, '7 points ne suffisent pas avec 9');
ok(!M.alarmes([0, 0, 3.5], 0, 1, { actives: ['R3'] }).length, 'règle désactivée');
ok(M.zone(25.9, 25, 0.4) === 'surv' && M.zone(26.3, 25, 0.4) === 'action' && M.zone(25.5, 25, 0.4) === 'centre', 'zones');

// scénarios : séries finies, longueur, effets visibles en moyenne
const rnd = M.mulberry32(42);
for (const sc of M.CLES_SCENARIOS) { const v = M.serie({ nj: 30, scenario: sc, debut: 10 }, rnd); ok(v.length === 30 && v.every(Number.isFinite), `série ${sc}`); }
let sd = 0, sb = 0; for (let i = 0; i < 400; i++) { const v = M.serie({ nj: 20, scenario: 'decalage', debut: 10 }, rnd); sd += v.slice(10).reduce((x, y) => x + y, 0) / 10; sb += v.slice(0, 10).reduce((x, y) => x + y, 0) / 10; }
ok(pres(sd / 400 - sb / 400, 1.2 * M.S0, 0.05), 'décalage de 1,2 s');
// stable : proportion des points hors ±2s proche de 4,6 % et hors ±3s proche de 0,27 %
let h2 = 0, h3 = 0, N = 0; for (let i = 0; i < 2000; i++) for (const x of M.serie({ nj: 30 }, rnd)) { const z = Math.abs((x - M.REF) / M.S0); if (z > 2) h2++; if (z > 3) h3++; N++; }
ok(pres(h2 / N, 0.0455, 0.004), `hors 2s ≈ 4,6 % (${(h2 / N * 100).toFixed(2)})`);
ok(pres(h3 / N, 0.0027, 0.0008), `hors 3s ≈ 0,27 % (${(h3 / N * 100).toFixed(2)})`);
// fausses alarmes sur un mois de 30 jours, toutes règles : nettement plus que R1 seule
const fa4 = M.fausseAlarme(3000, 30, {}, M.mulberry32(1)), fa1 = M.fausseAlarme(3000, 30, { actives: ['R1'] }, M.mulberry32(1));
ok(fa1 > 0.04 && fa1 < 0.12, `R1 seule ≈ 8 % des mois (${(fa1 * 100).toFixed(1)})`);
ok(fa4 > fa1 + 0.05, `4 règles : plus de fausses alarmes (${(fa4 * 100).toFixed(1)})`);

// défi « lire la carte » : toujours un tirage, alarme cohérente avec le corrigé, jour dans 1..24, aucun tirage stable avec alarme
const rd = M.mulberry32(7); let nul = 0;
for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefi(rd); if (!d) { nul++; continue; }
  const c = M.corrigeDefi(d);
  ok(d.v.length === 25 && d.v.every(Number.isFinite), 'défi : 25 valeurs');
  if (d.scenario === 'stable') ok(c.sousControle && !M.alarmes(d.v, M.REF, M.S0).length, 'défi stable sans alarme');
  else { ok(!c.sousControle && c.jour >= 9 && c.jour <= 24 && c.regles.length >= 1, 'défi : jour et règle'); ok(M.alarmes(d.v.slice(0, d.alarme.j), M.REF, M.S0).length === 0, 'aucune alarme avant'); }
}
ok(nul === 0, `défi : tirage toujours possible (${nul} échecs)`);
// chaque scénario sort bien au tirage forcé
for (const sc of ['decalage', 'derive', 'dispersion', 'aberrant']) ok(!!M.tirageDefi(M.mulberry32(3), sc), `tirage forcé ${sc}`);
// défi « limites » : valeur attendue calculée sur m et s arrondis, toujours finie
const rl = M.mulberry32(11);
for (let i = 0; i < 1000; i++) { const d = M.tirageLimites(rl); ok(d && Number.isFinite(d.vrai) && d.s > 0, 'limites tirées'); ok(pres(d.vrai, M.limites(d.m, d.s)[d.quelle], 1e-9), 'limite = m ± k s'); }
console.log(`${n} vérifications OK`);
// séries du parcours (sim 430) : une seule alarme attendue chacune
{
  const A = [25.2, 24.7, 25.4, 24.9, 25.2, 24.5, 25.1, 24.8, 25.4, 25.0, 25.2, 26.0, 24.8, 25.3, 26.4], B = [25.1, 24.6, 25.3, 24.8, 25.0, 24.7, 25.2, 24.9, 24.6, 25.3, 25.5, 25.2, 25.6, 25.4, 25.3, 25.5];
  const Cc = [25.2, 24.7, 25.1, 24.9, 25.4, 24.6, 25.0, 24.8, 25.3, 25.1, 24.9, 24.7, 24.5, 24.3, 24.1], D = [24.9, 25.2, 24.7, 25.3, 25.0, 24.6, 25.1, 24.8, 25.9, 25.2, 26.0];
  const s = v => JSON.stringify(M.alarmes(v, 25, 0.4));
  assert.equal(s(A), '[{"j":14,"regle":"R1"}]'); assert.equal(s(B), '[{"j":15,"regle":"R3"}]'); assert.equal(s(Cc), '[{"j":14,"regle":"R4"}]'); assert.equal(s(D), '[{"j":10,"regle":"R2"}]');
  assert.equal(s(A.slice(0, 12)), '[]'); n += 5;
  console.log('séries du parcours OK');
}
