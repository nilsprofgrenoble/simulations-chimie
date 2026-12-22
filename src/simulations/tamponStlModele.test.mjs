// node src/simulations/tamponStlModele.test.mjs
import assert from 'node:assert/strict';
import * as T from './tamponStlModele.js';
const pres = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const E = { nAH: 10, nA: 10, pKa: 4.8 };
pres(T.phEau(0), 7, 1e-6); pres(T.phEau(-1), 2, 0.001); pres(T.phEau(1), 12, 0.001);
// valeurs écrites dans le parcours
assert.equal(T.lirePh(T.phTampon(E)), 4.8);
assert.equal(T.lirePh(T.phTampon({ ...E, ajout: -1 })), 4.71); assert.equal(T.lirePh(T.phTampon({ ...E, ajout: 1 })), 4.89);
pres(T.phHenderson(4.8, 9, 11), 4.71, 0.005); pres(T.phHenderson(4.8, 10, 5), 5.1, 0.002);
assert.deepEqual(T.reserves({ ...E, ajout: -1 }), { nAH: 11, nA: 9, exces: 0 });
assert.deepEqual(T.reserves({ ...E, ajout: -12 }), { nAH: 20, nA: 0, exces: 2 });
assert.deepEqual(T.reserves({ ...E, ajout: 12 }), { nAH: 0, nA: 20, exces: 2 });
assert.ok(T.phTampon({ ...E, ajout: -12 }) < 2 && T.phTampon({ ...E, ajout: -8 }) > 3.6);
// tampon équimolaire : le plus résistant
const chute = (nAH, nA) => T.phTampon({ nAH, nA, pKa: 4.8 }) - T.phTampon({ nAH, nA, pKa: 4.8, ajout: -1 });
assert.ok(chute(10, 10) < 0.1 && chute(18, 2) > 0.3);
// préparation à pH 7,0 avec le couple phosphate
assert.equal(T.lirePh(T.phMelange(39, 7.2)), 7.01);
for (let i = 0; i < 4000; i++) {
  const p = T.nouveauDefiTampon('tampon'); let ok = 0;
  for (let v = 1; v < 100; v++) if (Math.abs(T.lirePh(T.phMelange(v, p.pKa)) - p.cible) <= T.TOL_PREPA) ok++;
  assert.ok(ok >= 3, JSON.stringify(p));
  const a = T.nouveauDefiTampon('ajout'); pres(T.reponseDefiAjout(a), T.phTampon(a), 0.02);
  assert.ok(Math.abs(T.reponseDefiAjout(a) - a.pKa) > 0.13, JSON.stringify(a));          // le pKa seul n'est jamais accepté (tolérance 0,05)
}
console.log('tamponStlModele : tous les tests passent');
