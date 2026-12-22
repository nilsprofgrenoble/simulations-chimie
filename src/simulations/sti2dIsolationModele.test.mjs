import assert from 'node:assert';
import * as M from './sti2dIsolationModele.js';
const pres = (a, b, t = 0.05) => assert(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
// tableau des cloisons : L₂ attendu, épaisseurs, objectif
const L2 = { vide: 61, carreaux: 57, laine: 53, double: 46, d120: 43, beton: 40 };
for (const k of M.TABLEAU) assert.equal(M.transmis(M.L1, M.CLOISONS[k].R), L2[k]);
for (const c of Object.values(M.CLOISONS)) pres(c.couches.reduce((s, x) => s + x[1], 0), c.e, 0.01);
assert.deepEqual(M.TABLEAU.filter(k => L2[k] <= M.OBJECTIF), ['d120', 'beton']);
pres(M.partTransmise(10), 0.1, 1e-9); pres(M.partTransmise(30), 1e-3, 1e-9); pres(M.partTransmise(50), 1e-5, 1e-12); pres(M.affaiblissement(M.PANNEAU.t / 100), 20, 1e-9);
// les trois parts font toujours 100 %
assert.equal(M.PANNEAU.r + M.PANNEAU.a + M.PANNEAU.t, 100);
for (const s of Object.values(M.SURFACES)) for (const c of Object.values(M.CLOISONS)) { const p = M.parts(s.alpha, c.R); pres(p.r + p.a + p.t, 100, 1e-9); assert(p.r >= 0 && p.a >= 0 && p.t > 0); }
// octave = moyenne des intensités transmises sur trois tiers d'octave (contrôle des fiches Rockwool)
const octave = l => M.affaiblissement(l.reduce((s, R) => s + M.partTransmise(R), 0) / 3);
const TIERS = { laine: [17, 15.7, 21.8, 28.3, 34.1, 39.7, 43.8, 47.6, 50, 51.9, 53.8, 55.8, 58.2, 60.7, 52.4, 42.7, 44.6, 48.9], d120: [21, 25.6, 33.2, 39.9, 43.1, 48.3, 50.3, 53.7, 55.4, 56.6, 57.9, 60.8, 63.2, 65.1, 56.6, 49.8, 53.8, 57.4] };
for (const k of ['laine', 'd120']) M.R_BANDES[k].forEach((R, i) => pres(octave(TIERS[k].slice(3 * i, 3 * i + 3)), R, 0.06));
assert.deepEqual(M.bandesTransmises('essai', 'laine').map(Math.round), [53, 38, 24, 16, 14, 25]);
for (const s of ['essai', 'batterie']) for (const c of ['laine', 'd120']) assert.equal(M.bandeDominante(M.bandesTransmises(s, c)), 125);
pres(M.perteReflexion(0.9), 10, 1e-9); pres(M.perteReflexion(0.02), 0.088, 0.001); pres(M.niveauApres(95, 0.9, 2), 75, 1e-9);
for (let i = 0; i < 5000; i++) {
  const a = M.tirageDefi('niveau'); assert(a.vrai >= 25 && a.vrai <= 66);
  const b = M.tirageDefi('cloison'); assert.equal(M.plusMince(b.L - b.max), b.vrai); assert.equal(b.L - b.max, b.besoin);
  assert(['absorber', 'isoler'].includes(M.tirageDefi('plainte').vrai));
}
console.log('sti2dIsolationModele : OK');
