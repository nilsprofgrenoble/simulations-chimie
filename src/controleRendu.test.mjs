import test from 'node:test';
import assert from 'node:assert/strict';
import { avertissementsRendu } from './controleRendu.js';
const doc = (blocs) => ({ ordre: blocs.map((_, i) => 'b' + i), b: Object.fromEntries(blocs.map((x, i) => ['b' + i, x])) });
const fig = (d, t) => ({ t: 'fig', f: { k: 'tab', rows: [['a']], src: { o: 'tableur', d, t: String(t) } } });
const p = h => ({ t: 'p', h });
test('compte rendu complet : aucun avertissement', () => {
  assert.deepEqual(avertissementsRendu(doc([fig('s1', 1000), p('Nous concluons que le pH à l’équivalence vaut 8,2 environ, conformément à la théorie.')]), { s1: { maj: 1000, titre: 'Mesures' } }), []);
});
test('aucune figure et peu de texte', () => {
  const r = avertissementsRendu(doc([p('<br>')]));
  assert.deepEqual(r.map(x => x.cle), ['sans-figure', 'sans-texte']);
});
test('données modifiées depuis l’ajout', () => {
  const r = avertissementsRendu(doc([fig('s1', 1000), fig('s1', 1000), p('x'.repeat(60))]), { s1: { maj: 99999, titre: 'Mes mesures' } });
  assert.equal(r.length, 1); assert.match(r[0].texte, /Mes mesures/); assert.match(r[0].texte, /2 de vos figures/);
});
test('tolérance de 20 s et figures sans date : pas d’alerte', () => {
  const r = avertissementsRendu(doc([fig('s1', 1000), { t: 'fig', f: { k: 'tab', rows: [['a']], src: { o: 'tableur', d: 's1' } } }, p('x'.repeat(60))]), { s1: { maj: 15000, titre: 'M' } });
  assert.deepEqual(r, []);
});
test('entrées invalides', () => { assert.deepEqual(avertissementsRendu(null), []); assert.deepEqual(avertissementsRendu({}), []); });
