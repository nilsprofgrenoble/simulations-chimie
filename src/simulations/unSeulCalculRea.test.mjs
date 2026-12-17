// Contrôle des REA « un seul calcul tapé d'un coup » (17 déc. 2026, retour de Nils sur REA422) : node src/simulations/unSeulCalculRea.test.mjs
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', root: new URL('../..', import.meta.url).pathname });
try {
  const texte = n => renderToStaticMarkup(n).replace(/<[^>]*>/g, '').replace(/&#x27;/g, '’').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0|\u202f/g, ' ');
  const rea = await serveur.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx');
  // famille → nombre maximal de questions numériques (aucune étape intermédiaire arrondie)
  const FAMILLES = { 'grav-guide-2gt': 1, 'rad-lambda': 1, 'rad-lambda-tg': 1, 'kwh-guide': 2, 'pve-eclairement': 2, 'pve-distance': 2, 'las-eclairement': 2, 'pvr-rendement': 2, 'pvr-dimension': 2, 'bat-duree': 2 };
  const N = Number(process.env.TIRAGES_N || 800);
  for (const [id, maxNum] of Object.entries(FAMILLES)) {
    const fam = rea.FAMILLES.find(f => f.id === id);
    assert.ok(fam, id + ' : famille absente');
    const vus = new Set();
    for (let k = 0; k < N; k++) {
      const ex = fam.gen(), qs = ex.questions, nums = qs.filter(q => q.type === 'num');
      assert.ok(nums.length >= 1 && nums.length <= maxNum, `${id} : ${nums.length} questions numériques (max ${maxNum})`);
      const tout = texte(ex.intro) + qs.map(q => texte(q.q) + (q.options ? q.options.join(' ') : '') + texte(q.expl) + (q.aide || '')).join(' ');
      assert.ok(!/÷/.test(tout), id + ' : signe ÷ interdit');
      const rendu = texte(ex.intro) + qs.map(q => texte(q.q) + texte(q.expl)).join(' ');
      assert.ok(!/frac\(|NaN|undefined|Infinity/.test(rendu), id + ' : texte non rendu : ' + rendu.match(/.{0,30}(frac\(|NaN|undefined|Infinity).{0,30}/)?.[0]);
      for (const q of nums) {
        assert.ok(isFinite(q.vrai) && q.vrai > 0, `${id} : valeur non valide ${q.vrai}`);
        for (const [v, msg] of q.pieges) { assert.ok(isFinite(v) && typeof msg === 'string' && msg.length > 5, id + ' : piège mal formé'); assert.ok(rel(v, q.vrai) > 0.02, `${id} : piège trop proche (${v} / ${q.vrai})`); }
        const vs = q.pieges.map(p => p[0]);
        for (let a = 0; a < vs.length; a++) for (let b = a + 1; b < vs.length; b++) assert.ok(rel(vs[a], vs[b]) > 0.02, `${id} : deux pièges confondus (${vs[a]})`);
      }
      // la valeur d'une question numérique ne doit pas être redonnée dans la suivante (pas d'étape intermédiaire arrondie)
      for (let i = 1; i < nums.length; i++) { const c = String(+nums[0].vrai.toPrecision(3)).replace('.', ','), t = texte(nums[i].q); assert.ok(c.length < 4 || !t.includes(c), id + ' : résultat intermédiaire repris : ' + c); }
      // recalcul indépendant de la gravitation à partir de l'énoncé
      if (id === 'grav-guide-2gt') {
        const nbs = [...texte(ex.intro).matchAll(/= ([\d, ]+) kg|= ([\d, ]+) m l/g)].map(m => Number((m[1] || m[2]).replace(/\s/g, '').replace(',', '.')));
        const [mA, mB, d] = nbs; assert.ok(mA && mB && d, 'gravitation : énoncé illisible');
        assert.ok(rel(nums[0].vrai, 6.67e-11 * mA * mB / (d * d)) < 1e-9, 'gravitation : mauvaise valeur');
      }
      // recalcul indépendant de la durée de fonctionnement et de l'énergie en kW·h
      if (id === 'kwh-guide') {
        const P = Number(texte(ex.intro).match(/P = ([\d ]+) W/)[1].replace(/\s/g, '')), t = Number(texte(ex.intro).match(/pendant ([\d, ]+) min/)[1].replace(/\s/g, '').replace(',', '.'));
        assert.ok(rel(nums[1].vrai, P * t / 60 / 1000) < 1e-9, 'kWh : mauvaise valeur');
      }
      vus.add(texte(ex.intro));
    }
    assert.ok(vus.size > 3, id + ' : trop peu de variété ' + vus.size);
    console.log(`REA ${id} : ${N} tirages OK, variété ${vus.size}`);
  }
} finally { await serveur.close(); }
