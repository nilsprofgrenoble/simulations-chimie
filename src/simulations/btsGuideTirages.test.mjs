// Contrôle des familles REA « BTS, formule d'abord » (remédiation maths BTS, 15 déc. 2026) : node src/simulations/btsGuideTirages.test.mjs
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', root: new URL('../..', import.meta.url).pathname });
try {
  const texte = n => renderToStaticMarkup(n).replace(/<[^>]*>/g, '').replace(/&#x27;/g, '’').replace(/&amp;/g, '&');
  const rea = await serveur.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx');
  const ids = rea.FAMILLES.filter(f => (f.id.startsWith('bts-') && f.id.endsWith('-guide')) || f.id === 'aff-etalonnage' || f.id === 'incert-guide').map(f => f.id);
  assert.ok(ids.length >= 14, 'familles BTS absentes : ' + ids.length);
  const IDS_TESTES = Number(process.env.TIRAGES_N || 1500);
  for (const id of ids) {
    const fam = rea.FAMILLES.find(f => f.id === id);
    const vus = new Set();
    for (let k = 0; k < IDS_TESTES; k++) {
      const ex = fam.gen(), qs = ex.questions;
      assert.ok(qs.length >= 1 && qs.at(-1).type === 'num', id + ' : la dernière question doit être le calcul final');
      assert.ok(qs.filter(q => q.type === 'num').length >= 1);
      const tout = texte(ex.intro) + qs.map(q => texte(q.q) + (q.options ? q.options.join(' ') : '') + texte(q.expl) + (q.aide || '')).join(' ') + (ex.formulaire || []).join(' ');
      assert.ok(!/÷/.test(tout), id + ' : signe ÷ interdit');
      assert.ok(!/frac\(|NaN|undefined|Infinity/.test(texte(ex.intro) + qs.map(q => texte(q.q) + texte(q.expl)).join(' ')), id + ' : texte non rendu');
      // un seul calcul à la fin : une seule question numérique « formule » (QA), les autres sont des conversions
      const bonnes = qs.filter(q => q.type === 'qcm').map(q => q.options[q.bonne].replace(/[\s_]/g, ''));
      const nor = x => x.replace(/[\s_()|]|frac|·|×/g, '');
      for (const b of bonnes) { assert.ok(!nor(texte(ex.intro)).includes(nor(b)), id + ' : l’énoncé donne déjà la réponse : ' + b); for (const f of ex.formulaire || []) assert.ok(nor(f) !== nor(b), id + ' : le formulaire donne la réponse (forme équivalente) : ' + f); }
      for (const f of ex.formulaire || []) assert.ok(!bonnes.includes(f.replace(/[\s_]/g, '')), id + ' : le formulaire donne la réponse : ' + f);
      for (const q of qs) {
        if (q.type === 'qcm') { assert.ok(q.options.length >= 3 && new Set(q.options).size === q.options.length, id + ' : options en double'); assert.ok(q.bonne >= 0 && q.bonne < q.options.length); continue; }
        assert.ok(isFinite(q.vrai), id + ' valeur non valide : ' + q.vrai);
        assert.ok(texte(q.expl).length > 10);
        for (const [v] of q.pieges) assert.ok(rel(v, q.vrai) > 0.025, `${id} : piège trop proche (${v} / ${q.vrai})`);
        const vs = q.pieges.map(p => p[0]); for (let a = 0; a < vs.length; a++) for (let b = a + 1; b < vs.length; b++) assert.ok(rel(vs[a], vs[b] || 1e-12) > 0.02 || vs[a] === vs[b] && false, `${id} : deux pièges confondus`);
      }
      vus.add(texte(ex.intro) + qs.map(q => texte(q.q)).join('|'));
    }
    assert.ok(vus.size > 8, id + ' : trop peu de variété ' + vus.size);
    console.log(`REA ${id} : ${IDS_TESTES} tirages OK, variété ${vus.size}`);
  }
} finally { await serveur.close(); }
