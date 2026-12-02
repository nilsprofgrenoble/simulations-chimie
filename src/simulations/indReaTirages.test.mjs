// Contrôle des familles REA « ind-refraction » et « ind-compat » (sim 335) : node src/simulations/indReaTirages.test.mjs
// On relit le texte affiché, on refait le calcul avec les seuls nombres écrits, et on compare à la réponse attendue, aux pièges et à la correction.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
const num = s => Number(String(s).replace(/\s/g, '').replace(',', '.'));
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', root: new URL('../..', import.meta.url).pathname });
try {
  const texte = n => renderToStaticMarkup(n).replace(/<[^>]*>/g, '').replace(/&#x27;/g, '’');
  const rea = await serveur.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx'), M = await serveur.ssrLoadModule('/src/simulations/indModele.js');
  for (const id of ['ind-refraction', 'ind-compat']) {
    const fam = rea.FAMILLES.find(f => f.id === id); assert.ok(fam, id + ' absente');
    const pos = [0, 0, 0], vus = new Set(); let compat = 0;
    for (let k = 0; k < 3000; k++) {
      const ex = fam.gen(), qs = ex.questions;
      for (const q of qs) { assert.ok(!/[_÷^]/.test(texte(q.q) + ex.intro), id + ' caractères interdits'); assert.ok(texte(q.expl).length > 20); }
      if (id === 'ind-refraction') {
        const i = num(ex.intro.match(/i = (\d+)\s*°/)[1]), r = num(ex.intro.match(/r = ([\d,]+)\s*°/)[1]), g = /demi-degré/.test(ex.intro) ? 0.5 : 1;
        assert.ok(r < i && r > 5, 'r < i');
        const n = M.nRefraction(i, r), ua = M.uAngle(g / 2), un = M.uRefraction(i, r, ua, ua);
        assert.ok(rel(n, qs[0].vrai) < 1e-9 && rel(ua, qs[1].vrai) < 1e-9 && rel(un, qs[2].vrai) < 1e-9, 'valeurs attendues');
        assert.ok(n > 1.3 && n < 1.7, 'indice plausible : ' + n); assert.ok(un / n < 0.05, 'incertitude raisonnable');
        for (const q of qs) for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.025, `${id} : piège trop proche (${v} / ${q.vrai})`);
        assert.ok(Math.abs(num(texte(qs[0].expl).match(/= ([\d,]+)\./)[1]) - n) < 0.0006, 'correction n');
        assert.ok(rel(un, un) === 0 && texte(qs[2].expl).includes('±'), 'résultat complet');
        vus.add(ex.intro);
      } else {
        const nums = [...ex.intro.matchAll(/n[₁₂] = ([\d,]+) ± ([\d,]+)/g)].map(m => [num(m[1]), num(m[2])]);
        assert.equal(nums.length, 2); const [[n1, u1], [n2, u2]] = nums, z = M.zScore(n1, u1, n2, u2);
        assert.ok(Math.abs(z - qs[0].vrai) < 1e-9 && z >= 0.25, 'z'); assert.equal(qs[1].bonne, z <= 2 ? 0 : 1, 'verdict'); assert.ok(Math.abs(z - 2) > 0.2, 'z trop proche de 2 : ' + z);
        assert.ok(rel(2 * Math.hypot(u1, u2), qs[2].vrai) < 1e-9, 'écart max');
        for (const q of [qs[0], qs[2]]) for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.05, `${id} : piège trop proche (${v} / ${q.vrai})`);
        if (z <= 2) compat++; pos[qs[1].bonne]++; vus.add(ex.intro);
      }
    }
    if (id === 'ind-compat') assert.ok(compat > 900 && compat < 2100, 'équilibre compatible / non : ' + compat);
    assert.ok(vus.size > 20, id + ' : trop peu de variété');
    console.log(`REA ${id} : 3000 tirages OK, variété ${vus.size}${id === 'ind-compat' ? ', compatibles ' + compat : ''}`);
  }
} finally { await serveur.close(); }
