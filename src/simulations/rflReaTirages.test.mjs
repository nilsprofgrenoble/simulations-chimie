// Contrôle des familles REA « rfl-refraction » et « rfl-totale » (sim 334) : node src/simulations/rflReaTirages.test.mjs
// On relit le texte affiché, on refait le calcul avec les seuls nombres écrits, et on compare à la réponse attendue, au piège et à la correction.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
const RAD = Math.PI / 180, num = s => Number(String(s).replace(/\s/g, '').replace(',', '.'));
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', root: new URL('../..', import.meta.url).pathname });
try {
  const texte = n => renderToStaticMarkup(n).replace(/<[^>]*>/g, '').replace(/&#x27;/g, '’');
  const rea = await serveur.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx');
  for (const id of ['rfl-refraction', 'rfl-totale']) {
    const fam = rea.FAMILLES.find(f => f.id === id); assert.ok(fam, id + ' absente');
    const pos = [0, 0, 0], vus = new Set(); let totales = 0;
    for (let k = 0; k < 3000; k++) {
      const ex = fam.gen(), [n, np] = [...ex.intro.matchAll(/(?:n|n′) = (\d,\d+)/g)].map(m => num(m[1])), i = num(ex.intro.match(/i = (\d+)/)[1]);
      assert.ok(n > 0 && np > 0 && i > 0 && i < 90, 'lecture de l’énoncé');
      const [q1, q2, q3] = ex.questions;
      for (const q of ex.questions) { assert.ok(!/[_÷^]/.test(texte(q.q) + ex.intro), id + ' caractères interdits'); assert.ok(texte(q.expl).length > 20); }
      for (const q of [q1, q3]) for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.04, `${id} : piège trop proche (${v} / ${q.vrai})`);
      assert.ok(rel(q1.vrai, q3.vrai) > 0.01 || id === 'rfl-refraction' && rel(q1.vrai, q3.vrai) > 0.0001, 'réponses q1 et q3 distinctes');
      pos[q2.bonne]++;
      if (id === 'rfl-refraction') {
        assert.ok(n < np); assert.ok(rel(Math.asin(n * Math.sin(i * RAD) / np) / RAD, q1.vrai) < 1e-9, 'r'); assert.ok(rel(Math.asin(n / np) / RAD, q3.vrai) < 1e-9, 'r lim');
        assert.ok(texte(q2.options[q2.bonne]).startsWith('Il se rapproche')); assert.ok(q1.vrai < i && q1.vrai < q3.vrai, 'r < i et r < r lim');
        assert.ok(Math.abs(num(texte(q1.expl).match(/r = ([\d,]+)/)[1]) - q1.vrai) < 0.06, 'correction r');
      } else {
        assert.ok(n > np); const lim = Math.asin(np / n) / RAD; assert.ok(rel(lim, q1.vrai) < 1e-9, 'i lim'); assert.equal(q2.bonne, i > lim ? 1 : 0, 'verdict');
        assert.ok(Math.abs(i - lim) > 3.5, 'incidence trop proche de l’angle limite : ' + i + ' / ' + lim); assert.ok(rel(n * Math.sin(i * RAD), q3.vrai) < 1e-9, 'n′ max');
        if (i > lim) totales++; assert.ok(q3.vrai >= np * 0.999 || i < lim, 'n′ max cohérent');
      }
      vus.add(ex.intro);
    }
    if (id === 'rfl-totale') assert.ok(totales > 800 && totales < 2200, 'équilibre réflexion totale / réfraction : ' + totales);
    assert.ok(vus.size > 20, id + ' : trop peu de variété');
    console.log(`REA ${id} : 3000 tirages OK, variété ${vus.size}, bonnes réponses QCM ${pos.join('/')}`);
  }
} finally { await serveur.close(); }
