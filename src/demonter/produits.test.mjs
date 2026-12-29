import { readFileSync } from 'node:fs';
// Test : node src/demonter/produits.test.mjs
import assert from 'node:assert/strict';
import { PRODUITS, PAR_CHAPITRE, FAMILLES, LIENS } from './produits.js';
const cles = PRODUITS.map(p => p.cle);
assert.equal(new Set(cles).size, cles.length);
for (const [c, l] of Object.entries(LIENS)) for (const [k, i] of l) { const p = PRODUITS.find(x => x.cle === k); assert(p && (!i || p.I.some(x => x.cle === i)), `${c} : ${k}/${i}`); }
const entrainement = readFileSync(new URL('../simulations/Entrainement.jsx', import.meta.url), 'utf8');
const lycee = entrainement.match(/CHAPITRES_LYCEE_DEMONTER = \[(.*?)\]/)[1].match(/[\w-]+/g);
assert.deepEqual(lycee.sort(), Object.keys(LIENS).filter(c => !c.startsWith('bts-')).sort());
for (const p of PRODUITS) assert(FAMILLES.some(f => f[0] === p.famille), `${p.cle} : famille`);
const propre = (s, ou) => { assert(typeof s === 'string' && s.length, ou); assert(!/NaN|undefined|Infinity/.test(s), `${ou} : valeur non définie`); const o = (s.match(/<g[ >]/g) || []).length, f = (s.match(/<\/g>/g) || []).length; assert.equal(o, f, `${ou} : groupes ouverts ${o}, fermés ${f}`); };
for (const p of PRODUITS) {
  assert(p.I.length >= 6 && p.I.length <= 9, p.cle);
  assert.equal(new Set(p.I.map(i => i.cle)).size, p.I.length, `${p.cle} : clés`);
  assert.equal(new Set(p.I.map(i => i.defaut)).size, p.I.length, `${p.cle} : deux défauts identiques, diagnostic impossible`);
  assert.equal(new Set(p.I.map(i => p.macro(i.cle, 1))).size, p.I.length, `${p.cle} : deux dessins identiques`);
  for (const k of [null, ...p.I.map(i => i.cle)]) for (const t of [0, .01, .3, .5, .7, 1]) propre(p.macro(k, t), `${p.cle} ${k} ${t}`);
  for (const i of p.I) {
    for (const [c, v] of Object.entries(i)) if (typeof v === 'string') assert(v.trim(), `${p.cle} ${i.cle} ${c}`);
    assert(/^(le |la |les |l’)/.test(i.article), i.article);
    propre(i.avec(), i.cle); propre(i.sans(), i.cle); assert.notEqual(i.avec(), i.sans(), `${p.cle} ${i.cle} : loupes identiques`);
  }
  for (const co of [true, false]) for (let t = 0; t <= 1.001; t += .05) { propre(p.lecon.f(Math.min(1, t), co), `${p.cle} leçon ${t}`); assert.equal(p.lecon.txt(t, co).length, 2); }
}
for (const [c, l] of Object.entries(PAR_CHAPITRE)) for (const k of l) assert(cles.includes(k), `${c} : ${k}`);
console.log(`${PRODUITS.length} produits, ${PRODUITS.reduce((a, p) => a + p.I.length, 0)} ingrédients : OK`);
