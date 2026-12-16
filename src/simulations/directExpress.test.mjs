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
// points traités : la séance ne tire que dans les points cochés ; aucun point coché = tout le chapitre
for (const [id, c] of Object.entries(BANQUE_DIRECT)) {
  const ct = Object.fromEntries(c.capacites.map(k => [k[0], k[2]]));
  const cles = c.themes.map(t => t[0]);
  assert.equal(selectionExpress(c, { points: new Set() }).length, selectionExpress(c).length, `${id} : aucun point coché = tout`);
  for (const k of cles) {
    const dispo = c.questions.filter(q => ct[q.cap] === k).length;
    const sel = selectionExpress(c, { points: new Set([k]) });
    assert.ok(sel.every(q => ct[q.cap] === k), `${id} : seulement le point ${k}`);
    assert.equal(sel.length, Math.min(NB_EXPRESS, dispo), `${id}/${k} : ${sel.length} questions pour ${dispo} disponibles`);
  }
  const deux = new Set(cles.slice(0, 2));
  assert.ok(selectionExpress(c, { points: deux }).every(q => deux.has(ct[q.cap])), `${id} : deux points`);
}
// un point inconnu ne donne rien (jamais de question hors points)
assert.deepEqual(selectionExpress(c0, { points: new Set(['inconnu']) }), []);
// points + déjà posées : on ne repose pas une question déjà vue, même dans un point coché
{
  const k = c0.themes[0][0], ct = Object.fromEntries(c0.capacites.map(x => [x[0], x[2]]));
  const premiere = selectionExpress(c0, { points: new Set([k]) });
  const suite = selectionExpress(c0, { points: new Set([k]), deja: new Set(premiere.map(q => q.enonce)) });
  assert.ok(suite.every(q => !premiere.includes(q) && ct[q.cap] === k));
}
console.log(`directExpress : OK (${nbChap} chapitres)`);
