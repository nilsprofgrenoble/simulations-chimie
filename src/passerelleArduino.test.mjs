// Pont « Mesures Arduino en direct » → tableur : node src/passerelleArduino.test.mjs
import assert from 'node:assert/strict';
import { reprendreMesuresArduino, CLE_ARDUINO } from './passerelleArduino.js';
const faux = init => { const m = new Map(Object.entries(init || {})); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k), has: k => m.has(k) }; };
const depot = (o = {}) => JSON.stringify({ v: 1, t: Date.now(), titre: 'Titrateur', feuilles: [{ nom: 'Essai 1', c: { A1: 'V (mL)', B1: 'E (V)', A2: '0', B2: '0,4' }, nl: 40, nc: 2 }], ...o });

// 1. rien déposé
assert.equal(reprendreMesuresArduino(faux()), null);
// 2. dépôt valide : repris une seule fois, puis effacé
let st = faux({ [CLE_ARDUINO]: depot() });
let r = reprendreMesuresArduino(st);
assert.equal(r.feuilles.length, 1); assert.equal(r.feuilles[0].c.B2, '0,4'); assert.equal(r.feuilles[0].nl, 40); assert.equal(r.feuilles[0].nc, 8);
assert.equal(st.has(CLE_ARDUINO), false); assert.equal(reprendreMesuresArduino(st), null);
// 3. dépôt périmé (plus de 12 h) ou illisible : ignoré et effacé
st = faux({ [CLE_ARDUINO]: depot({ t: Date.now() - 13 * 3600 * 1000 }) }); assert.equal(reprendreMesuresArduino(st), null); assert.equal(st.has(CLE_ARDUINO), false);
st = faux({ [CLE_ARDUINO]: '{pas du json' }); assert.equal(reprendreMesuresArduino(st), null);
// 4. adresses de cellule invalides et valeurs non textuelles écartées ; feuilles vides écartées ; au plus 12 feuilles
st = faux({ [CLE_ARDUINO]: depot({ feuilles: [{ nom: 'X', c: { A1: 'ok', ZZZ9: 'non', '<img>': 'non', B1: 12 }, nl: 5000, nc: 99 }, { nom: 'Vide', c: {} }] }) });
r = reprendreMesuresArduino(st); assert.deepEqual(Object.keys(r.feuilles[0].c), ['A1']); assert.equal(r.feuilles.length, 1); assert.equal(r.feuilles[0].nl, 1000); assert.equal(r.feuilles[0].nc, 26);
st = faux({ [CLE_ARDUINO]: depot({ feuilles: Array.from({ length: 20 }, (_, i) => ({ nom: 'E' + i, c: { A1: 'x' } })) }) });
assert.equal(reprendreMesuresArduino(st).feuilles.length, 12);
// 5. mauvaise version
st = faux({ [CLE_ARDUINO]: depot({ v: 2 }) }); assert.equal(reprendreMesuresArduino(st), null);
console.log('passerelleArduino : OK');
