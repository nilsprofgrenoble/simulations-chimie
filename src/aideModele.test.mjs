import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILLES, LIGNES, exercice, juste, aFaire, suivant, formuleJuste } from './aideModele.js';

test('chaque cas a quatre lignes et une réponse écrite qui est acceptée', () => {
  for (const f of FAMILLES) for (let k = 0; k < f.cas.length; k++) {
    const e = exercice(f.id, k);
    assert.equal(e.lignes.length, LIGNES);
    for (const l of e.lignes) if (l.type === 'nombre') {
      assert.ok(juste(l.texte, l.vrai), `${f.id} ${k} ${l.id} : ${l.texte} / ${l.vrai}`);
      for (const [p] of l.pieges || []) assert.ok(!juste(String(p), l.vrai) || Math.abs(p - l.vrai) < 1e-9, `${f.id} ${k} piège accepté`);
    }
  }
});
test('le matériel de chaque dilution existe', () => {
  for (let k = 0; k < FAMILLES[2].cas.length; k++) {
    const m = exercice('dilution', k).lignes[3];
    assert.ok(m.pipettes.some(p => juste(String(p), m.pipette)), `pipette ${m.pipette}`);
    assert.ok(m.fioles.includes(m.fiole));
  }
});
test('on retire les lignes par la fin', () => {
  assert.deepEqual([0, 1, 2, 3].map(i => aFaire(i, 1)), [false, false, false, true]);
  assert.deepEqual([0, 1, 2, 3].map(i => aFaire(i, 4)), [true, true, true, true]);
});
test('niveau suivant', () => {
  assert.equal(suivant(0, 0), 1); assert.equal(suivant(4, 0), 4);
  assert.equal(suivant(2, 1), 2); assert.equal(suivant(3, 2), 2); assert.equal(suivant(1, 2), 1);
});
test('formule', () => {
  const l = exercice('masse', 0).lignes[1];
  assert.ok(formuleJuste(l, ['V', 'Cm'], []));
  assert.ok(!formuleJuste(l, ['Cm'], ['V']));
});
