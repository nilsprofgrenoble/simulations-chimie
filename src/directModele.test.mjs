import assert from 'node:assert/strict';
import * as D from './directModele.js';
import * as M from './invisibleModele.js';

const cles = new Set();
for (const a of D.ACTIVITES_SIM) {
  assert.match(a.cle, /^[a-z0-9-]{1,110}-doigt$/); assert(!cles.has(a.cle)); cles.add(a.cle);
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
    assert(Object.keys(a.D.especes).length <= 4);
    for (let v = 0; v <= 20; v++) for (let w = 0; w <= 20; w++) {
      const [p, q, r, s] = Object.keys(a.D.especes), c = { [p]: v, [q]: w, [r]: 20 - v, [s]: 20 - w };
      assert.deepEqual(D.decoderCompo(a.D, D.coderCompo(a.D, c).map(x => Math.round(x * 1e6) / 1e6)), c);
    }
    const juste = M.attendu(a.D, a.moment.ajouts), b = D.bilanInvisible(a, [D.coderCompo(a.D, juste), D.coderCompo(a.D, juste), D.coderCompo(a.D, a.D.depart)]);
    assert.equal(b.total, 3); assert.equal(b.reussis >= 2, true); assert.equal(b.beckers[0].nb, 2); assert.equal(b.beckers[0].ok, true);
  }
}
console.log(`directModele : OK (${D.ACTIVITES_SIM.length} activités)`);
