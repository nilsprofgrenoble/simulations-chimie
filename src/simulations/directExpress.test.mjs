// Test de la séance express : node src/simulations/directExpress.test.mjs
import assert from 'node:assert/strict';
import { BANQUE_DIRECT } from './directBanque.js';
import { selectionExpress, NB_EXPRESS } from './directExpress.js';

let nbChap = 0;
for (const [id, c] of Object.entries(BANQUE_DIRECT)) {
  nbChap++;
  const sel = selectionExpress(c);
  assert.equal(sel.length, Math.min(NB_EXPRESS, c.questions.length), `${id} : ${sel.length} questions`);
  assert.equal(new Set(sel.map(q => q.id)).size, sel.length, `${id} : doublons`);
  const nbQuali = c.questions.filter(q => q.type === 'qcm').length;
  if (nbQuali >= NB_EXPRESS) assert.ok(sel.every(q => q.type === 'qcm'), `${id} : qualitatives d'abord`);
  for (let i = 1; i < sel.length; i++) assert.ok((sel[i - 1].niv || 0) <= (sel[i].niv || 0), `${id} : du plus facile au plus difficile`);
  // variété : au moins min(4, capacités disponibles) capacités différentes
  const caps = new Set(c.questions.filter(q => q.type === 'qcm').map(q => q.cap));
  if (nbQuali >= NB_EXPRESS) assert.ok(new Set(sel.map(q => q.cap)).size >= Math.min(4, caps.size), `${id} : variété des capacités`);
}
// questions déjà présentes écartées
const c0 = Object.values(BANQUE_DIRECT)[0];
const premiere = selectionExpress(c0);
const apres = selectionExpress(c0, { deja: new Set(premiere.map(q => q.enonce)) });
assert.ok(apres.every(q => !premiere.includes(q)));
assert.deepEqual(selectionExpress(null), []);
console.log(`directExpress : OK (${nbChap} chapitres)`);
