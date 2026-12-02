// Contrôle des familles REA « dop-prof » et « dop-bits » (sim 347) : node src/simulations/pasReaTirages.test.mjs
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', root: new URL('../..', import.meta.url).pathname });
try {
  const texte = n => renderToStaticMarkup(n).replace(/<[^>]*>/g, '').replace(/&#x27;/g, '’');
  const rea = await serveur.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx');
  for (const id of ['pas-angle', 'pas-mesure']) {
    const fam = rea.FAMILLES.find(f => f.id === id); assert.ok(fam, id + ' absente');
    const vus = new Set();
    for (let k = 0; k < 3000; k++) {
      const ex = fam.gen(), qs = ex.questions;
      assert.ok(qs.length >= 2, id + ' : trop peu de questions après filtre');
      for (const q of qs) {
        if (q.type === 'qcm') { assert.ok(q.options.length >= 2 && q.bonne >= 0 && q.bonne < q.options.length); continue; }
        assert.ok(!/[_÷^]/.test(texte(q.q) + ex.intro), id + ' caractères interdits');
        assert.ok(texte(q.expl).length > 20);
        assert.ok(q.vrai > 0 && isFinite(q.vrai), id + ' valeur non valide : ' + q.vrai);
        for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.025, `${id} : piège trop proche (${v} / ${q.vrai})`);
      }
      vus.add(ex.intro);
    }
    assert.ok(vus.size > 20, id + ' : trop peu de variété ' + vus.size);
    console.log(`REA ${id} : 3000 tirages OK, variété ${vus.size}`);
  }
} finally { await serveur.close(); }
