// Contrôle des familles REA « rfc-dosage » et « rfc-conforme » (sim 336) : node src/simulations/rfcReaTirages.test.mjs
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
const num = s => Number(String(s).replace(/\s/g, '').replace(',', '.'));
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', root: new URL('../..', import.meta.url).pathname });
try {
  const texte = n => renderToStaticMarkup(n).replace(/<[^>]*>/g, '').replace(/&#x27;/g, '’');
  const rea = await serveur.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx'), M = await serveur.ssrLoadModule('/src/simulations/rfcModele.js');
  for (const id of ['rfc-dosage', 'rfc-conforme']) {
    const fam = rea.FAMILLES.find(f => f.id === id); assert.ok(fam, id + ' absente');
    const vus = new Set(); let conf = 0;
    for (let k = 0; k < 3000; k++) {
      const ex = fam.gen(), qs = ex.questions;
      for (const q of qs) { assert.ok(!/[_÷^]/.test(texte(q.q) + ex.intro), id + ' caractères interdits'); assert.ok(texte(q.expl).length > 20); }
      if (id === 'rfc-dosage') {
        const n = num(ex.intro.match(/n = (1,\d{4})\./)[1]), g = num(ex.intro.match(/tous les ([\d,]+) et/)[1]);
        const c = M.concentration(n), un = M.uB(g), uc = M.uConc(un);
        assert.ok(rel(c, qs[0].vrai) < 1e-9 && rel(un * 1e4, qs[1].vrai) < 1e-9 && rel(uc, qs[2].vrai) < 1e-9, 'valeurs attendues');
        assert.ok(c > 5 && c < 100, 'concentration dans la gamme : ' + c);
        for (const q of qs) for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.025, `${id} : piège trop proche (${v} / ${q.vrai})`);
        assert.ok(texte(qs[2].expl).includes('±'), 'résultat complet'); vus.add(ex.intro);
      } else {
        const [, cr, ur] = ex.intro.match(/référence : ([\d,]+) ± ([\d,]+) g/).map(x => num(x)), [, cm, um] = ex.intro.match(/c = ([\d,]+) ± ([\d,]+) g\/L \(/).map(x => num(x));
        const z = M.zScore(cm, um, cr, ur);
        assert.ok(Math.abs(z - qs[0].vrai) < 1e-9 && z >= 0.25, 'z'); assert.equal(qs[1].bonne, z <= 2 ? 0 : 1, 'verdict'); assert.ok(Math.abs(z - 2) > 0.2, 'z trop proche de 2 : ' + z);
        assert.ok(rel(2 * Math.hypot(um, ur), qs[2].vrai) < 1e-9, 'écart max');
        for (const q of [qs[0], qs[2]]) for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.05, `${id} : piège trop proche (${v} / ${q.vrai})`);
        if (z <= 2) conf++; vus.add(ex.intro);
      }
    }
    if (id === 'rfc-conforme') assert.ok(conf > 900 && conf < 2100, 'équilibre conforme / non : ' + conf);
    assert.ok(vus.size > 20, id + ' : trop peu de variété');
    console.log(`REA ${id} : 3000 tirages OK, variété ${vus.size}${id === 'rfc-conforme' ? ', conformes ' + conf : ''}`);
  }
} finally { await serveur.close(); }
