import assert from 'node:assert/strict';
import * as M from './fdsModele.js';
import { PRODUITS } from './etiquetteModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
ok(M.RUBRIQUES.length === 16, '16 rubriques');
M.RUBRIQUES.forEach((r, i) => { ok(r[0] === i + 1, 'numérotation'); ok(r[1] && r[2], 'textes'); ok([1, 2, 3, 4, 5].includes(r[3]), 'famille'); ok(M.courtRub(i + 1).length > 2, 'court'); });
// regroupement : 1-3, 4-8, 9-10, 11-13, 14-16
for (let i = 1; i <= 16; i++) ok(M.RUBRIQUES[i - 1][3] === (i <= 3 ? 1 : i <= 8 ? 2 : i <= 10 ? 3 : i <= 13 ? 4 : 5), 'famille de ' + i);
for (const k of M.IDFDS) {
  ok(PRODUITS[k], 'produit connu ' + k); ok(/^\d{2,7}-\d\d-\d$/.test(M.FDS[k].cas), 'CAS ' + k);
  for (const n2 of M.DETAILLEES) { const c = M.contenu(k, n2); ok(c.length >= 1 && c.every(l => l[1] && l[1].length > 1), `contenu ${k} ${n2}`); }
  if (M.FDS[k].vlep) { const { h8, ct } = M.FDS[k].vlep; ok(ct[0] >= h8[0] && ct[1] >= h8[1], 'CT ≥ 8h ' + k); }
}
// cohérence ppm / mg/m³ (volume molaire 24 L/mol, ordre de grandeur à 6 % près, la FDS arrondit)
for (const k of M.VLEP_PRODUITS) for (const t of ['h8', 'ct']) { const [p, m] = M.FDS[k].vlep[t]; const calc = M.ppmEnMg(p, M.MASSE_MOLAIRE[k]); ok(Math.abs(calc - m) / m < 0.06, `${k} ${t} : ${calc.toFixed(1)} vs ${m}`); }
// la DL50 sert à comparer : comparables distinctes, méthanol exclu
const v = M.COMPARABLES.map(k => M.FDS[k].dl50); ok(v.every(Number.isFinite) && new Set(v).size === v.length, 'DL50 distinctes'); ok(!M.COMPARABLES.includes('methanol'), 'méthanol exclu');
ok(M.plusToxique('dcm', 'acetone') === 'dcm' && M.plusToxique('ethanol', 'kmno4') === 'kmno4', 'plus petite DL50 = plus toxique');
ok(M.doseMg('dcm', 250) === 400 && Math.abs(M.doseMg('kmno4', 20) - 21.8) < 1e-9, 'dose');
ok(M.pourcentVlep(20, 50) === 40, 'pourcentage');
ok(M.mgEnPpm(M.ppmEnMg(50, 84.93), 84.93) - 50 < 1e-9, 'aller-retour');
ok(M.contenu('dcm', 8)[0][1] === '50 ppm (178 mg/m³)' && M.contenu('acetone', 8)[0][1].startsWith('500 ppm (1 210'), 'format VLEP');
// tirages
for (let i = 0; i < 3000; i++) {
  const d = M.tirageRubrique(); ok(d.opts.length === 4 && new Set(d.opts).size === 4 && d.opts.includes(d.bonne), 'tirage rubrique');
  ok(!(d.bonne === 8 && (d.opts.includes(11) || d.opts.includes(7))) && !(d.bonne === 7 && d.opts.includes(8)), 'pas de doublon de sens');
  const t = M.tirageToxicite(); ok(t.a !== t.b && [t.a, t.b].includes(t.bonne), 'tirage toxicité');
}
console.log(`fdsModele : ${n} vérifications OK`);
