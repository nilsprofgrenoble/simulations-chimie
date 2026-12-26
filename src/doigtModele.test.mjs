// « Montre du doigt » : questions bien formées, zones dans le schéma et cohérentes. Lancer : node src/doigtModele.test.mjs
import assert from 'node:assert';
import { QUESTIONS_DOIGT, NIVEAUX_DOIGT, doigtDe } from './doigtListe.js';
import { CLES_FIGURES } from './simulations/directFiguresListe.js';
import { contour, situer, bilanDoigt, lisibles, pointsExemple, MARGE } from './doigtModele.js';

const cles = new Set();
for (const q of QUESTIONS_DOIGT) {
  assert(/^[a-z0-9-]{1,110}-doigt$/.test(q.cle) && !cles.has(q.cle), q.cle); cles.add(q.cle);
  assert(q.niveaux.length && q.niveaux.every(n => NIVEAUX_DOIGT.includes(n)), q.cle);
  assert(CLES_FIGURES.has(q.figure), `${q.cle} : schéma ${q.figure} inconnu`);
  assert(q.ok.length && q.erreurs.length, q.cle);
  assert(/touchez/i.test(q.question) && /[.!]$/.test(q.question) && /[.!]$/.test(q.explication), q.cle);
  for (const e of q.erreurs) assert(e.length === 3 && !/[.]$/.test(e[1]) && !/[.]$/.test(e[2]), q.cle);
  for (const z of [...q.ok, ...q.erreurs.map(e => e[0])]) for (const [x, y] of contour(z)) assert(x >= 0 && x <= 480 && y >= 0 && y <= 400, `${q.cle} : zone hors du schéma ${z}`);
  // le centre de chaque zone rectangulaire est reconnu comme cette zone (aucune zone cachée par une autre)
  const centre = z => [z[0] + z[2] / 2, z[1] + z[3] / 2], rect = z => typeof z[0] === 'number';
  for (const z of q.ok.filter(rect)) assert(situer(q, centre(z)).ok, `${q.cle} : bonne zone`);
  for (const e of q.erreurs.filter(e => rect(e[0]))) assert.equal(situer(q, centre(e[0])).erreur, e, `${q.cle} : ${e[1]}`);
}
for (const q of QUESTIONS_DOIGT) { const p = pointsExemple(q, 440, 300); assert(lisibles(p).length === 26 && bilanDoigt(q, p.map(([x, y]) => [x * 440, y * 300])).ok >= 9, q.cle); }
for (const n of NIVEAUX_DOIGT) assert(QUESTIONS_DOIGT.filter(q => q.niveaux.includes(n)).length >= 4, n);

const q = { ok: [[100, 100, 50, 50]], erreurs: [[[[200, 100], [250, 100], [250, 150]], 'A', 'a'], [[0, 0, 20, 20], 'B', 'b']] };
assert(situer(q, [120, 120]).ok && situer(q, [100 - MARGE, 120]).ok && !situer(q, [100 - MARGE - 1, 120]).ok);
assert.equal(situer(q, [240, 110]).erreur[1], 'A'); assert.equal(situer(q, [400, 300]).erreur, null);
assert.deepEqual(bilanDoigt(q, [[120, 120], [240, 110], [5, 5], [6, 6], [400, 300]]), { total: 5, ok: 1, ailleurs: 1, erreurs: [{ lieu: 'B', piste: 'b', nb: 2 }, { lieu: 'A', piste: 'a', nb: 1 }] });
assert.deepEqual(lisibles([[.5, .5], [2, 0], ['a', 1], null, [1]]), [[.5, .5]]); assert.deepEqual(lisibles(null), []);
assert(doigtDe('fusion-doigt') && !doigtDe('x'));
console.log(`doigtModele : OK (${QUESTIONS_DOIGT.length} questions)`);
