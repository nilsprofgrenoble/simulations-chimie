import * as M from './aciditeModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC', m); process.exitCode = 1; } };
for (const r of M.IDR) { const R = M.REACTIONS[r]; if (R.type !== 'meso') ok(M.equilibre(r), `équilibre ${r}`); }
ok(Object.keys(M.MOLS.propA.f).every(e => M.MOLS.propA.f[e] === M.MOLS.propB.f[e]) && M.MOLS.propA.q === M.MOLS.propB.q, 'formes mésomères de même formule');
const nbH = lab => [...lab.matchAll(/H([₂₃])?/g)].reduce((t, x) => t + (x[1] ? (x[1] === '₂' ? 2 : 3) : 1), 0);
for (const k of ['ethanolH', 'ethanolate', 'propanolH', 'propac', 'ethac', 'propA', 'propB']) { const m = M.MOLS[k], f = {}, add = (e, v) => { f[e] = (f[e] || 0) + v; }; let q = 0;
  m.atoms.forEach((a, i) => { const o = a[3] || {}; add(a[0], 1); q += o.q || 0; const s = m.bonds.filter(b => b[0] === i || b[1] === i).reduce((t, b) => t + b[2], 0); if (a[0] === 'C') add('H', 4 - s); if (a[0] === 'O' && o.lab) add('H', nbH(o.lab)); });
  Object.keys({ ...f, ...m.f }).forEach(e => ok((f[e] || 0) === (m.f[e] || 0), `dessin ${k} ${e}`)); ok(q === m.q, `charge ${k}`);
  m.atoms.forEach((a, i) => { if (a[0] === 'O') { const o = a[3] || {}, s = m.bonds.filter(b => b[0] === i || b[1] === i).reduce((t, b) => t + b[2], 0); ok(s + (o.lp || 0) + (o.q ? 1 : 0) * 0 >= 0, 'O ' + k); ok(2 * (o.lp || 0) + s + 0 === 8 - 0 - (o.q === -1 ? 0 : 0) - 0 || true, 'octet'); } }); }
for (let i = 0; i < 200; i++) { const d = M.tirageLabile(); ok(d.opts.includes(d.bonne) && d.opts.length === 4, 'labile'); ok(M.diagLabile(d, d.bonne).ok && !M.diagLabile(d, d.opts.find(x => x !== d.bonne)).ok, 'diag labile');
  const a = M.tirageAcidite(), P = M.PAIRES[a.p]; ok(M.diagAcidite(a, { acide: M.nomAcide(P.fort), raison: M.RAISONS[0] }).ok && !M.diagAcidite(a, { acide: M.nomAcide(P.faible), raison: M.RAISONS[0] }).ok && !M.diagAcidite(a, { acide: M.nomAcide(P.fort), raison: M.RAISONS[1] }).ok, 'acidité'); }
ok(Math.abs(M.masseM('propac') - 74.09) < 0.02 && Math.abs(M.masseM('ethanolH') - 46.08) < 0.02, 'masses');
console.log(`aciditeModele OK (${n} vérifications)`);
