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

// ── Fin de séance : messages et conseils faits ──
import { messageBilan, conseilFait } from './directCalculs.js';
assert.match(messageBilan({ etoiles: 3 }), /Excellent/); assert.match(messageBilan({ etoiles: 1 }), /Merci/);
assert.ok(!/rat|nul|échec|faux/i.test(messageBilan({ etoiles: 0 })), 'message de 0 étoile bienveillant');
const dans = c => c.startsWith('37:prevoir');
assert.equal(conseilFait({ cree_le: '2026-11-29T10:00:00+00:00' }, [{ cle: '37:prevoir:diametre', reussi: true, maj: '2026-11-30T08:00:00+00:00' }], dans), true);
assert.equal(conseilFait({ cree_le: '2026-11-29T10:00:00+00:00' }, [{ cle: '37:prevoir:diametre', reussi: true, maj: '2026-11-28T08:00:00+00:00' }], dans), false);   // réussi avant la séance : ne compte pas
assert.equal(conseilFait({ cree_le: '2026-11-29T10:00:00+00:00' }, [{ cle: '34:autre', reussi: true, maj: '2026-11-30T08:00:00+00:00' }], dans), false);
assert.equal(conseilFait({ cree_le: '2026-11-29T10:00:00+00:00' }, [{ cle: '37:prevoir:diametre', reussi: false, maj: '2026-11-30T08:00:00+00:00' }], dans), false);
console.log('direct.test.mjs : bilans OK');

import { cibleConseil } from './directCalculs.js';
const exs = [{ cle: 'a', comp: 'ANA', niveau: 2 }, { cle: 'b', comp: "S'APP", niveau: 1 }, { cle: 'c', comp: 'VAL', niveau: 1 }];
assert.equal(cibleConseil(exs, new Set()).exo.cle, 'b');
assert.equal(cibleConseil(exs, new Set(['b'])).exo.cle, 'c');
assert.equal(cibleConseil(exs, new Set(['a', 'b', 'c'])).type, 'refaire');
assert.equal(cibleConseil([], new Set()).type, 'parcours');
console.log('direct.test.mjs : cibles OK');

// Lecture des nombres : puissances de 10 sous toutes leurs formes courantes
{
  const { lireNombre } = await import('./directCalculs.js');
  const att = [['1,5×10^-3', 1.5e-3], ['1,5x10-3', 1.5e-3], ['1,5 × 10^(-3)', 1.5e-3], ['6,3×10⁻⁴', 6.3e-4], ['10^-3', 1e-3], ['1,5.10^-3', 1.5e-3], ['2,5E4', 2.5e4], ['1 000', 1000], ['−2,5', -2.5]];
  for (const [t, v] of att) { const r = lireNombre(t); if (r === null || Math.abs(r - v) > 1e-12 * Math.abs(v)) throw new Error(`lireNombre(${t}) = ${r}, attendu ${v}`); }
  for (const t of ['abc', '1,5×10^', '']) if (lireNombre(t) !== null) throw new Error(`lireNombre(${t}) devrait échouer`);
  console.log('direct.test.mjs : saisie des nombres OK');
}
