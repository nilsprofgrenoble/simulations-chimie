import test from 'node:test';
import assert from 'node:assert/strict';
import { calques, effetSuivant, EFFETS, CREMES, pauseMs } from './animNiveaux.js';

const CLES = [...Array.from({ length: 20 }, (_, i) => `niveau-${i + 1}`), ...Array.from({ length: 6 }, (_, i) => `palier-${i + 1}`)];

test('chaque image a son animation et les effets communs, sans valeur manquante', () => {
  for (const cle of CLES) {
    assert.ok(CREMES[cle], cle);
    for (const effet of EFFETS) {
      const svg = calques(cle, effet, 'image.webp', 'x');
      assert.ok(svg.length > 0, `${cle} ${effet}`);
      assert.ok(!/undefined|NaN|\[object/.test(svg), `${cle} ${effet}`);
    }
  }
  assert.equal(calques('niveau-21', 'motif', 'image.webp', 'x'), '');
});

test('les effets alternent sans répéter deux fois le même effet commun, et les pauses varient', () => {
  let precedent = 'motif';
  const vus = new Set();
  for (let i = 0; i < 300; i++) {
    const e = effetSuivant(precedent);
    assert.notEqual(e, precedent);
    vus.add(e); precedent = e;
  }
  assert.equal(vus.size, EFFETS.length);
  assert.equal(pauseMs(() => 0), 3000);
  assert.equal(pauseMs(() => 1), 11000);
});
