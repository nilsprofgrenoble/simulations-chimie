import * as M from './typeReactionModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.log('ÉCHEC :', m); process.exit(1); } };
for (const r of M.IDR) { ok(M.equilibre(r), `équation non équilibrée ${r}`); ok(M.IDT.includes(M.REACTIONS[r].type), `type ${r}`); }
// règles de type : déduction à partir de la structure
for (const r of M.IDR) { const R = M.REACTIONS[r], nr = R.reactifs.length, np = R.produits.length; const dbl = k => M.MOLS[k].bonds.some(b => b[2] === 2);
  if (R.type === 'add') ok(np === 1 && nr === 2, `addition ${r} : un seul produit`);
  if (R.type === 'sub') ok(np === 2 && nr === 2, `substitution ${r} : 2 réactifs, 2 produits`);
  if (R.type === 'eli') ok(R.produits.some(dbl) && !R.reactifs.every(k => dbl(k) && false), `élimination ${r} : un alcène apparaît`);
  for (const [k, l] of Object.entries(R.cassees)) l.forEach(i => ok(M.MOLS[k].bonds[i], `liaison cassée ${r} ${k}`)); for (const [k, l] of Object.entries(R.formees)) l.forEach(i => ok(M.MOLS[k].bonds[i], `liaison formée ${r} ${k}`));
  for (const k of [...R.reactifs, ...R.produits]) ok(M.MOLS[k], `molécule ${k} absente`);
  if (R.nuc) ok(M.MOLS[R.nuc[0]].atoms[R.nuc[1]], `site nucléophile ${r}`); if (R.elec) ok(M.MOLS[R.elec[0]].atoms[R.elec[1]], `site électrophile ${r}`); }
// hydrogénation : masses molaires
ok(Math.abs(M.masseM('propene') - 42.09) < 0.02 && Math.abs(M.masseM('propane') - 44.11) < 0.02, 'M propène / propane');
ok(Math.abs(M.masseM('ethanal') - 44.06) < 0.02, 'M éthanal');
ok(Math.abs(M.masseM('pentanol') - 88.15) < 0.03, 'M pentan-3-ol');
for (let i = 0; i < 200; i++) { const d = M.tirageType(); ok(M.diagType(d, d.type).ok, 'diag ok'); for (const t of M.IDT) if (t !== d.type) ok(!M.diagType(d, t).ok, 'diag faux'); }
for (let i = 0; i < 100; i++) { const s = M.tirageSites(); ok(!s.autres.includes(s.elec), 'sites'); }
console.log(`typeReactionModele OK (${n} vérifications)`);
