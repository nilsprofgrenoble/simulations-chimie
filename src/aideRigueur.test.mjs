// Rigueur des exercices « L'aide qui s'efface » (demande de Nils, 30 déc. 2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SERIES_AIDE } from './aideSeries.js';
import { phTitrage } from './aideCourbes.js';

const tout = [];
for (const s of Object.values(SERIES_AIDE)) for (const f of s.familles) for (const c of f.cas) tout.push({ s, f, e: f.faire(c) });
const EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sin = d => Math.sin(d * Math.PI / 180), asin = x => Math.asin(x) * 180 / Math.PI;

/** La valeur de l'expression affichée à gauche du champ de réponse, telle que l'élève la tape. */
function calcul(avant) {
  const bouts = avant.split('=').map(x => x.trim()).filter(Boolean);
  if (!/=\s*$/.test(avant) || bouts.length < 2) return NaN;
  let t = bouts.at(-1).replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').replace(/,/g, '.').replace(/−/g, '-')
    .replace(/π/g, '3.14159265').replace(/10 puissance \(/g, '10**(').replace(/\bln(?=[ (])/g, 'ln').replace(/exp\(/g, 'exp(').replace(/\)³/g, ')**3')
    .replace(/× 10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, s, d) => `* 1e${s ? '-' : ''}${[...d].map(x => EXP.indexOf(x)).join('')}`)
    .replace(/×10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, s, d) => `e${s ? '-' : ''}${[...d].map(x => EXP.indexOf(x)).join('')}`)
    .replace(/×/g, '*').replace(/([\d)])²/g, '$1**2').replace(/([\d)])⁴/g, '$1**4')
    .replace(/arcsin\(/g, 'asin(').replace(/(?<!a)sin ([\d.]+)°/g, 'sin($1)').replace(/log ([\d.e-]+)/g, 'log($1)').replace(/log \(/g, 'log(').replace(/√\(/g, 'sqrt(');
  if (/[^\d.e+\-*/() ]|[a-z]{2,}/i.test(t.replace(/asin|sin|log|sqrt|exp|ln/g, ''))) return NaN;
  try { return Function('sin', 'asin', 'log', 'sqrt', 'exp', 'ln', `return (${t})`)(sin, asin, Math.log10, Math.sqrt, Math.exp, Math.log); } catch { return NaN; }
}

test('le calcul affiché, fait avec les nombres affichés, donne la réponse attendue', () => {
  const faux = [];
  for (const { s, f, e } of tout) for (const l of e.lignes) if (l.type === 'nombre' && l.avant) {
    const x = calcul(l.avant);
    // facteur d'unité (puissance de 1000, 100…) ou terme omis de l'écriture : on compare à la puissance de dix près
    if (!Number.isFinite(x) || !x || !l.vrai) continue;
    const r = l.vrai / x, k = Math.round(Math.log10(Math.abs(r)));
    if (Math.abs(r / 10 ** k - 1) > 0.01) faux.push(`${s.id} ${f.id} ${l.id} : « ${l.avant} » → ${x}, attendu ${l.vrai}`);
  }
  assert.deepEqual(faux, []);
});

test('chaque calcul affiché montre les nombres, avec le bon facteur', () => {
  const faux = [];
  for (const { s, f, e } of tout) for (const l of e.lignes) if (l.type === 'nombre' && !l.fraction) {
    if (!/\d/.test(l.avant.replace(/^[^=]*=/, '') || l.avant)) faux.push(`${s.id} ${f.id} ${l.id} : « ${l.avant} » sans nombre`);
    const x = calcul(l.avant);
    if (Number.isFinite(x) && x && l.vrai && !l.unite.includes('×10') && Math.abs(x / l.vrai - 1) > 0.01) faux.push(`${s.id} ${f.id} ${l.id} : « ${l.avant} » → ${x}, attendu ${l.vrai}`);
  }
  assert.deepEqual(faux.slice(0, 20), []);
});

test('pas de symbole à indice écrit sur la ligne, pas d’article mal accordé', () => {
  const MAL = /(\b[fmTVc][0-9]\b|\b[mc] (eau|cristaux|diluée|introduite|dissoute)\b|\b(cA|cB|VA|Ve|Ka|Ks|Ke|pKa|Qr|Rf)\b|(?<![\p{L}])(de le|de les|de une|de un|de [aeiouéè]\p{L}{2,}|(?<![\p{L}])[Ll]e [aeiouéè]\p{L}{2,}|(?<![\p{L}])[Dd]u [aeiouéè]\p{L}{2,}|de hydro\p{L}*|d’(propan|butan|méthan|benz)\p{L}*) |[ (]-\d)/u;
  const faux = [];
  for (const { s, f, e } of tout) {
    const textes = [e.enonce, ...e.lignes.flatMap(l => [l.titre, l.question, l.aide, l.avant, l.vrai, ...(l.options || [])])].filter(x => typeof x === 'string');
    for (const t of textes) if (MAL.test(t)) faux.push(`${s.id} ${f.id} : ${t}`);
  }
  assert.deepEqual([...new Set(faux)].slice(0, 30), []);
});

test('titrage : l’équation vient avant la relation à l’équivalence', () => {
  for (const { s, f, e } of tout) {
    const rel = e.lignes.findIndex(l => l.id === 'equivalence' || l.id === 'relation' && /équivalence/.test(l.titre));
    if (rel < 0) continue;
    assert.ok(e.lignes.slice(0, rel).some(l => l.id === 'equation'), `${s.id} ${f.id}`);
  }
});

test('courbe de titrage : départ, demi-équivalence et équivalence', () => {
  const faible = { cA: 0.10, VA: 10, cB: 0.10, pKa: 4.8 }, fort = { cA: 0.10, VA: 10, cB: 0.10, pKa: null };
  assert.ok(Math.abs(phTitrage(faible, 0) - 2.9) < 0.05);
  assert.ok(Math.abs(phTitrage(faible, 5) - 4.8) < 0.05);
  assert.ok(Math.abs(phTitrage(faible, 10) - 8.75) < 0.05);
  assert.ok(Math.abs(phTitrage(fort, 0) - 1) < 0.01);
  assert.ok(Math.abs(phTitrage(fort, 10) - 7) < 0.01);
  let avant = 0;
  for (let V = 0; V <= 20; V += 0.05) { const p = phTitrage(faible, V); assert.ok(p >= avant); avant = p; }   // la courbe ne revient jamais en arrière
});

test('aucune question à choix ne propose deux fois la même réponse, et la bonne y figure', () => {
  const faux = [];
  for (const { s, f, e } of tout) for (const l of e.lignes) if (l.type === 'choix') {
    const n = l.options.map(String);
    if (new Set(n).size !== n.length || !n.includes(String(l.vrai))) faux.push(`${s.id} ${f.id} ${l.id} : ${n.join(' | ')}`);
  }
  assert.deepEqual([...new Set(faux)].slice(0, 20), []);
});
