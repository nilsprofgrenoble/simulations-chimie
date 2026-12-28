import assert from 'node:assert/strict';
import * as D from './directModele.js';
import * as M from './invisibleModele.js';

const cles = new Set();
for (const a of D.ACTIVITES_SIM) {
  assert.match(a.cle, /^[a-z0-9-]{1,110}-doigt$/); assert(!cles.has(a.cle)); cles.add(a.cle);
  if (a.type === 'robot' || a.type === 'charge' || a.type === 'selon' || a.type === 'encore' || a.type === 'bilan') continue;      // robotModele.test.mjs, chargeModele.test.mjs, selonModele.test.mjs, encoreModele.test.mjs
  if (a.type === 'rate') {
    for (const e of a.jeu.erreurs) e.tailles.forEach((_, i) => {
      const p = D.coderRate(a, { id: e.id, i });
      assert(D.paires([p]).length === 1);
      // le navigateur et la base gardent le nombre ; même arrondi à 6 décimales, on retrouve la réponse
      assert.deepEqual(D.decoderRate(a, p.map(v => Math.round(v * 1e6) / 1e6)), { id: e.id, i });
    });
    const [id, i] = a.jeu.dossiers[a.k];
    assert.deepEqual(D.jugerRate(a, { id, i }), { erreur: true, exact: true }, a.cle);
    const b = D.bilanRate(a, D.exemplesRate(a));
    assert.equal(b.total, 24); assert.equal(b.choix.reduce((s, c) => s + c.nb, 0), 24); assert(b.exact > 0 && b.exact <= b.bonneErreur && b.bonneErreur < 24);
  } else {
    const k = Object.keys(a.D.especes); assert(k.length <= 6 && a.D.enonce);
    for (let v = 0; v <= 20; v += 1) for (let w = 0; w < k.length; w++) {
      const c = Object.fromEntries(k.map((e, i) => [e, (v + (i === w ? 7 : i)) % 21]));
      assert.deepEqual(D.decoderCompo(a.D, D.coderCompo(a.D, c).map(x => Math.round(x * 1e6) / 1e6)), c);
    }
    const n = a.moment.ajouts, juste = M.attendu(a.D, n);
    if (!a.D.sansCharge) assert.equal(M.charge(a.D, juste), 0, a.cle); assert(M.total(juste) <= M.NB_PLACES);
    assert(M.retours(a.D, n, juste).every(j => j.code === 'juste'), a.cle);
    assert.deepEqual(M.compositionImage(M.film(a.D, n).images.at(-1)), Object.fromEntries(Object.entries(juste).filter(([, x]) => x)), a.cle);
    const b = D.bilanInvisible(a, [D.coderCompo(a.D, juste), D.coderCompo(a.D, juste), D.coderCompo(a.D, {})]);
    assert.equal(b.total, 3); assert.equal(b.reussis, 2); assert.equal(b.beckers[0].nb, 2); assert.equal(b.beckers[0].ok, true);
  }
}
console.log(`directModele : OK (${D.ACTIVITES_SIM.length} activités)`);
