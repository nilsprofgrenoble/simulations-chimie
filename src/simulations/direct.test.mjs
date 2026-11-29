// Tests des calculs des « questions en direct » : node src/simulations/direct.test.mjs
import assert from 'node:assert/strict';
import { graduations, lireNombre, estJuste, melanger, repartitionQcm, statsNum, ecrireNombre } from './directCalculs.js';

// lecture des nombres saisis
assert.equal(lireNombre('1,5'), 1.5);
assert.equal(lireNombre(' 1.5 '), 1.5);
assert.equal(lireNombre('−3'), -3);
assert.equal(lireNombre('1,5e-3'), 0.0015);
assert.equal(lireNombre('1,5×10^-3'), 0.0015);
assert.equal(lireNombre('1,5x10-3'), 0.0015);
assert.equal(lireNombre('2 500'), 2500);
assert.equal(lireNombre(''), null);
assert.equal(lireNombre('abc'), null);
assert.equal(lireNombre('1,2,3'), null);
assert.equal(lireNombre('1e99'), null);

// justesse : numérique (tolérance relative ou absolue, la plus large) et QCM
const num = { type: 'num', attendue: 1.5, tol_rel: 0.02, tol_abs: 0 };
assert.ok(estJuste(num, { valeur: 1.52 }));
assert.ok(estJuste(num, { valeur: 1.47 }));
assert.ok(!estJuste(num, { valeur: 1.54 }));
assert.ok(!estJuste(num, { valeur: null }));
assert.ok(estJuste({ type: 'num', attendue: 0, tol_rel: 0.02, tol_abs: 0.1 }, { valeur: 0.05 }));
assert.ok(!estJuste({ type: 'num', attendue: 0, tol_rel: 0.02, tol_abs: 0 }, { valeur: 0.05 }));
assert.ok(estJuste({ type: 'qcm', bonne: 0 }, { choix: 0 }));
assert.ok(!estJuste({ type: 'qcm', bonne: 0 }, { choix: null }));
assert.ok(!estJuste({ type: 'qcm', bonne: 2 }, { choix: 1 }));

// mélange : la bonne réponse suit sa proposition ; elle n'est pas toujours en première position
const base = ['a', 'b', 'c', 'd'];
const positions = new Set();
for (let k = 0; k < 400; k++) {
  const m = melanger(base, 1);
  assert.deepEqual([...m.choix].sort(), base);
  assert.equal(m.choix[m.bonne], 'b');
  positions.add(m.bonne);
}
assert.equal(positions.size, 4);

// répartition et statistiques
assert.deepEqual(repartitionQcm([{ choix: 0 }, { choix: 2 }, { choix: 2 }, { choix: 9 }], 3), [1, 0, 2]);
assert.deepEqual(statsNum([3, 1, 2]), { n: 3, min: 1, max: 3, mediane: 2 });
assert.equal(statsNum([4, 1, 2, 3]).mediane, 2.5);
assert.equal(statsNum([]).n, 0);
assert.equal(ecrireNombre(1.5), '1,5');
assert.equal(ecrireNombre(0.000123456), '1,235e-4');
assert.deepEqual(graduations(0, 1, 5), [0, 0.2, 0.4, 0.6, 0.8, 1]);
assert.deepEqual(graduations(-0.12, 1.8, 5), [0, 0.5, 1, 1.5]);
assert.deepEqual(graduations(3, 3), [3]);
console.log('direct.test.mjs : OK');
