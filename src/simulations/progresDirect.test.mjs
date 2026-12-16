// node src/simulations/progresDirect.test.mjs
import assert from 'node:assert/strict';
import { bilanProgres, nettoyerProgres, CLE_PROGRES, DUREE_MS } from './progresDirect.js';
const mk = () => { const m = new Map(); return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
const J = 24 * 3600 * 1000, T0 = Date.UTC(2026, 11, 1, 10);
let st = mk();
// première séance : rien à comparer, mais le score est noté
assert.equal(bilanProgres({ chapitre: 'c1', cle: 's1', justes: 2, total: 5 }, T0, st), null);
// seconde séance meilleure
assert.equal(bilanProgres({ chapitre: 'c1', cle: 's2', justes: 4, total: 5 }, T0 + 7 * J, st), '4 sur 5. La dernière fois sur ce chapitre : 2 sur 5.');
// même séance revue (écran rouvert) : même phrase, rien n'est écrasé
assert.equal(bilanProgres({ chapitre: 'c1', cle: 's2', justes: 4, total: 5 }, T0 + 7 * J + 1000, st), '4 sur 5. La dernière fois sur ce chapitre : 2 sur 5.');
// égal : on le dit
assert.equal(bilanProgres({ chapitre: 'c1', cle: 's3', justes: 4, total: 5 }, T0 + 14 * J, st), '4 sur 5. La dernière fois sur ce chapitre : 4 sur 5.');
// moins bien : rien, jamais de comparaison défavorable
assert.equal(bilanProgres({ chapitre: 'c1', cle: 's4', justes: 1, total: 5 }, T0 + 20 * J, st), null);
// un autre chapitre est indépendant
assert.equal(bilanProgres({ chapitre: 'c2', cle: 's5', justes: 5, total: 5 }, T0 + 21 * J, st), null);
// séances de longueurs différentes : on compare des proportions
st = mk();
bilanProgres({ chapitre: 'c', cle: 'a', justes: 3, total: 6 }, T0, st);
assert.equal(bilanProgres({ chapitre: 'c', cle: 'b', justes: 3, total: 5 }, T0 + J, st), '3 sur 5. La dernière fois sur ce chapitre : 3 sur 6.');
// 60 jours : plus rien au-delà
st = mk();
bilanProgres({ chapitre: 'c', cle: 'a', justes: 1, total: 5 }, T0, st);
assert.equal(bilanProgres({ chapitre: 'c', cle: 'b', justes: 5, total: 5 }, T0 + DUREE_MS + 1000, st), null, 'plus de 60 jours : oublié');
assert.equal(bilanProgres({ chapitre: 'c', cle: 'c', justes: 5, total: 5 }, T0 + DUREE_MS + 2000, st), '5 sur 5. La dernière fois sur ce chapitre : 5 sur 5.');
// nettoyage : les entrées périmées disparaissent, le reste demeure
st = mk();
bilanProgres({ chapitre: 'vieux', cle: 'a', justes: 1, total: 5 }, T0, st);
bilanProgres({ chapitre: 'recent', cle: 'b', justes: 1, total: 5 }, T0 + 50 * J, st);
nettoyerProgres(T0 + 70 * J, st);
const reste = JSON.parse(st.getItem(CLE_PROGRES)); assert.deepEqual(Object.keys(reste), ['recent']);
nettoyerProgres(T0 + 200 * J, st); assert.equal(st.getItem(CLE_PROGRES), null);
// contenu : chapitre, date, score seulement (aucun nom, aucun identifiant)
st = mk(); bilanProgres({ chapitre: 'c', cle: 'a', justes: 1, total: 5 }, T0, st);
assert.deepEqual(Object.keys(JSON.parse(st.getItem(CLE_PROGRES)).c).sort(), ['cle', 'j', 'n', 't']);
// valeurs absurdes, mémoire abîmée, stockage refusé
st = mk(); assert.equal(bilanProgres({ chapitre: 'c', cle: 'a', justes: 6, total: 5 }, T0, st), null); assert.equal(st.m.size, 0);
assert.equal(bilanProgres({ chapitre: '', cle: 'a', justes: 1, total: 5 }, T0, st), null);
st = mk(); st.m.set(CLE_PROGRES, '{abîmé'); assert.equal(bilanProgres({ chapitre: 'c', cle: 'a', justes: 1, total: 5 }, T0, st), null);
const refuse = { getItem: () => null, setItem: () => { throw new Error('privé'); }, removeItem: () => {} };
assert.equal(bilanProgres({ chapitre: 'c', cle: 'a', justes: 1, total: 5 }, T0, refuse), null);
assert.equal(bilanProgres({ chapitre: 'c', cle: 'a', justes: 1, total: 5 }, T0, null), null);
console.log('progresDirect : OK');
