import assert from 'node:assert/strict';
import { BANQUE_DIRECT, separerDonnee } from './simulations/directBanque.js';
import { ERREURS, IDEES, erreurDe, ideesReperees } from './ideesQcm.js';
const toutes = Object.values(BANQUE_DIRECT).flatMap(b => b.questions);
for (const [id, e] of Object.entries(ERREURS)) {
  const q = toutes.find(x => x.id === id);
  assert.ok(q, `question absente : ${id}`);
  assert.equal(separerDonnee(q.enonce).enonce, e.enonce, `énoncé différent : ${id}`);
  assert.equal(toutes.filter(x => separerDonnee(x.enonce).enonce === e.enonce).length, 1, `énoncé en double : ${id}`);
  for (const [choix, [cle]] of Object.entries(e.faux)) {
    const i = q.choix.indexOf(choix);
    assert.ok(i >= 0, `${id} : proposition absente « ${choix} »`);
    assert.notEqual(i, q.bonne, `${id} : la bonne réponse a une idée`);
    assert.ok(IDEES[cle], `${id} : idée inconnue ${cle}`);
  }
}
const palet = toutes.find(x => x.id === 'g2f-inertie2');
const q = { type: 'qcm', enonce: palet.enonce, choix: [palet.choix[2], palet.choix[0], palet.choix[1]], bonne: 1 };
assert.equal(erreurDe(q, 0).cle, 'force');
assert.equal(erreurDe(q, 1), null);
assert.deepEqual(ideesReperees([{ q, reponses: [{ choix: 0 }, { choix: 2 }, { choix: 1 }] }]).map(x => [x.cle, x.eleves, x.questions]), [['force', 2, 1]]);
console.log(`OK : ${Object.keys(ERREURS).length} questions reliées à une idée`);
