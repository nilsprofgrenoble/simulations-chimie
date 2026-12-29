import test from 'node:test';
import assert from 'node:assert/strict';
import { LIGNES, exercice, juste, aFaire, suivant, formuleJuste } from './aideModele.js';
import { SERIES_AIDE } from './aideSeries.js';
import { CHAPITRES } from './chapitres.js';

const tout = Object.values(SERIES_AIDE).flatMap(s => s.familles.flatMap(f => f.cas.map((c, k) => ({ s, f, k, e: exercice(s, f.id, k) }))));

test('chaque série est rattachée à un chapitre qui existe', () => {
  for (const id of Object.keys(SERIES_AIDE)) assert.ok(CHAPITRES.some(c => c.id === id), id);
});
test('quatre lignes, des réponses écrites acceptées, des pièges refusés, des choix possibles', () => {
  for (const { s, f, k, e } of tout) {
    const ou = `${s.id} ${f.id} ${k}`;
    assert.equal(e.lignes.length, LIGNES, ou);
    assert.equal(new Set(e.lignes.map(l => l.id)).size, LIGNES, ou);
    for (const l of e.lignes) {
      if (l.type === 'nombre') {
        assert.ok(juste(l.texte, l.vrai), `${ou} ${l.id} : ${l.texte} / ${l.vrai}`);
        for (const [p] of l.pieges || []) if (Math.abs(p - l.vrai) > 1e-9) assert.ok(Math.abs(p - l.vrai) > Math.abs(l.vrai) * 0.01, `${ou} ${l.id} piège ${p} accepté`);
      }
      if (l.type === 'palier') assert.ok(['max', '0'].includes(l.niveau), ou);
      if (l.type === 'choix') assert.ok(l.options.includes(l.vrai), ou);
      if (l.type === 'donnees') assert.equal(new Set(l.champs.map(c => c.vrai)).size, l.champs.length, `${ou} : deux données identiques`);
      if (l.type === 'formule') for (const j of [...l.haut, ...l.bas]) assert.ok(l.jetons.includes(j), ou);
      if (l.type === 'materiel') { assert.ok(l.pipettes.some(p => juste(String(p), l.pipette)), ou); assert.ok(l.fioles.includes(l.fiole), ou); }
    }
  }
});
test('chaque question annonce l’unité attendue', () => {
  for (const { s, f, e } of tout) if (e.lignes.some(l => l.type === 'nombre')) assert.match(e.enonce, /(\ben (g\/L|g|mL|K·W⁻¹|W|m²|°C|s|%|m\/s|Pa)(?![\p{L}]))|sans unité/u, `${s.id} ${f.id} : ${e.enonce}`);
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
  const l = exercice(SERIES_AIDE['2gt-solutions'], 'masse', 0).lignes[1];
  assert.ok(formuleJuste(l, ['V', 'C_m'], []));
  assert.ok(!formuleJuste(l, ['C_m'], ['V']));
});
