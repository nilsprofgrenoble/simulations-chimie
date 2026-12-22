import assert from 'node:assert';
import * as M from './rdtStlModele.js';
const pres = (a, b, e = 0.005) => assert.ok(Math.abs(a - b) <= e, `${a} au lieu de ${b}`);
// Équations équilibrées et masse conservée (formules brutes relues dans les textes)
const IND = '₀₁₂₃₄₅₆₇₈₉', MA = { C: 12, H: 1, O: 16, N: 14 };
const atomes = (f, k, o = {}) => { for (const [, e, n] of f.matchAll(/([A-Z])([₀-₉]*)/g)) o[e] = (o[e] || 0) + k * (n ? +[...n].map(c => IND.indexOf(c)).join('') : 1); return o; };
for (const s of Object.values(M.SYNTHESES)) {
  const g = atomes(s.R2.f, s.R2.a, atomes(s.R1.f, s.R1.a)), d = atomes(s.autre, s.nAutre, atomes(s.P.f, 1));
  for (const e of Object.keys(MA)) assert.equal(g[e] || 0, d[e] || 0, `${s.nom} : ${e}`);
  assert.equal(Object.entries(atomes(s.P.f, 1)).reduce((m, [e, n]) => m + n * MA[e], 0), s.P.M);
}
// Parcours
pres(M.MTH, 7.55); assert.equal(M.bilan(M.SYNTHESES.para, 50, 75).lim, 1);
const b = M.bilan(M.SYNTHESES.dba, 20, 15); assert.equal(b.lim, 1); pres(b.xmax, 10); pres(b.reste2, 5); pres(b.mth, 2.34); pres(M.rendement(1.87, 2.34), 80, 0.2);
pres(M.MBRUT, 6.4); pres(M.masseEtuve(0), 9.1); pres(M.masseEtuve(40), 6.4); assert.ok(M.masseEtuve(10) > 6.8);
pres(M.solubilite(20), 14, 1); pres(M.VMIN, 24, 0.01); pres(M.FINAL.m, 5.27); assert.equal(Math.round(M.FINAL.rdt), 70);
// Recristallisation : bilan de matière, sens de variation, bornes
for (let V = 5; V <= 400; V += 5) for (let T = 0; T <= 60; T += 5) {
  const r = M.recristallise(V, T); assert.ok(r.m >= 0 && r.m <= M.MBRUT && r.rdt < 100 && (r.purete === null || (r.purete > 90 && r.purete < 100.001)));
  pres(r.cristaux + r.perte, M.BRUT.pur, 1e-9); assert.ok(M.recristallise(V + 5, T).pur <= r.pur + 1e-9 && M.recristallise(V, T + 5).pur <= r.pur + 1e-9);
}
pres(M.recristallise(25, 5).purete, 100); assert.ok(M.recristallise(10, 5).purete < 97);
// Défis
for (let i = 0; i < 4000; i++) {
  const d = M.defiRendement(), s = M.SYNTHESES[d.cle], x = M.bilan(s, d.n1, d.n2), v = M.vraiRendement(d), f = M.fauxRendement(d);
  assert.equal(x.lim, d.lim); assert.ok(d.n1 % 5 === 0 && d.n2 % 5 === 0 && v > 50 && v < 84 && v - f > 8);
  const c = M.defiCause(); assert.equal(new Set(c.ordre).size, 4); assert.ok(c.k === 'humide' ? c.m > M.MTH : c.m < M.MTH);
}
console.log('rdtStlModele : tous les tests passent');
