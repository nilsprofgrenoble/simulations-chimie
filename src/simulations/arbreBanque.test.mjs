// Test de l'arbre de navigation des banques : chaque banque apparaît une seule fois, dans son niveau et sa rubrique ; la recherche fonctionne.
import assert from 'node:assert/strict';
import { BANQUE_DIRECT } from './directBanque.js';
import { arbreBanque, filtrerArbre } from './arbreBanque.js';

const arbre = arbreBanque(BANQUE_DIRECT);
const ids = arbre.flatMap(n => n.rubriques.flatMap(r => r.groupes.flatMap(g => g.chapitres.map(c => c.id))));
assert.equal(ids.length, Object.keys(BANQUE_DIRECT).length, 'chaque banque doit apparaître exactement une fois');
assert.equal(new Set(ids).size, ids.length, 'aucun chapitre en double');
for (const n of arbre) for (const r of n.rubriques) for (const g of r.groupes) for (const c of g.chapitres) assert.equal(BANQUE_DIRECT[c.id].niveau, n.key, `${c.id} : mauvais niveau`);
assert.ok(arbre.every(n => n.rubriques.length > 0), 'pas de niveau vide');
const rech = (q) => filtrerArbre(arbre, q).flatMap(n => n.rubriques.flatMap(r => r.groupes.flatMap(g => g.chapitres.map(c => c.id))));
assert.equal(rech('').length, ids.length, 'recherche vide : tout');
assert.ok(rech('Distillation').includes('tstl-distillation'), 'recherche par titre');
assert.ok(rech('hlb').includes('bts-tensioactifs'), 'recherche par sous-thème (accents et casse indifférents)');
assert.ok(rech('émulsion tensioactifs').includes('bts-tensioactifs'), 'plusieurs mots');
assert.equal(rech('zzzzzz').length, 0, 'aucun résultat');
console.log(`arbreBanque.test.mjs : OK (${arbre.map(n => `${n.label} ${n.rubriques.length} rubriques`).join(' ; ')})`);
