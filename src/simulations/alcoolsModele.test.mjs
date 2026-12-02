import * as M from './alcoolsModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC', m); process.exitCode = 1; } };
for (const r of M.IDR) ok(M.equilibre(r), `équilibre ${r} : ${M.equation(r)}`);
// cohérence entre le dessin et la formule déclarée
const nbH = lab => { let h = 0; const m = [...lab.matchAll(/H([₂₃])?/g)]; m.forEach(x => { h += x[1] ? '₀₀₂₃'.indexOf(x[1]) >= 0 ? (x[1] === '₂' ? 2 : 3) : 1 : 1; }); return h; };
for (const k of Object.keys(M.MOLS)) { const m = M.MOLS[k]; if (!m.atoms.some(a => a[0] === 'C')) continue;
  const f = {}; let q = 0; const add = (e, v) => { f[e] = (f[e] || 0) + v; };
  m.atoms.forEach((a, i) => { const o = a[3] || {}; add(a[0] === 'H' ? 'H' : a[0], 1); if (a[0] === 'H') return; q += o.q || 0; const val = a[0] === 'C' ? 4 : a[0] === 'O' ? 2 : 1; const s = m.bonds.filter(b => b[0] === i || b[1] === i).reduce((t, b) => t + b[2], 0);
    if (a[0] === 'C') add('H', 4 - s - (o.q ? 1 : 0)); else if (a[0] === 'O') add('H', o.lab ? nbH(o.lab) : 0); });
  m.atoms.forEach(a => { if (a[0] === 'H') q += (a[3] || {}).q || 0; });
  const att = { ...m.f }; Object.keys({ ...f, ...att }).forEach(e => ok((f[e] || 0) === (att[e] || 0), `dessin ${k} : ${e} dessiné ${f[e] || 0}, déclaré ${att[e] || 0}`)); ok(q === m.q, `charge ${k}`); }
// les étapes s’enchaînent : produits d’une étape = réactifs de la suivante
const somme = (ks) => ks; ok(M.REACTIONS.d1.produits[0] === M.REACTIONS.d2.reactifs[0], 'd1→d2'); ok(M.REACTIONS.d2.produits[0] === M.REACTIONS.d3.reactifs[0], 'd2→d3'); ok(M.REACTIONS.d2.produits[0] === M.REACTIONS.s3.reactifs[0], 'd2→s3');
// équation bilan = somme des étapes (en retirant les espèces qui apparaissent des deux côtés)
const bilanEtapes = id => { const c = {}; M.MECAS[id].etapes.forEach(e => { M.REACTIONS[e].reactifs.forEach(k => c[k] = (c[k] || 0) - 1); M.REACTIONS[e].produits.forEach(k => c[k] = (c[k] || 0) + 1); }); return c; };
const bd = bilanEtapes('desh'); ok(bd.mbuoh === -1 && bd.mbut2ene === 1 && bd.h2o === 1 && !bd.hplus && !bd.mbuc && !bd.mbuohp, 'bilan déshydratation'); const bs = bilanEtapes('subst'); ok(bs.mbuoh === -1 && bs.hbr === -1 && bs.mbubr === 1 && bs.h2o === 1 && !bs.bromure && !bs.mbuc, 'bilan substitution');
// formule de l’alcène
ok(M.brute(M.formuleAlcene('propan2ol')) === 'C₃H₆' && M.brute(M.formuleAlcene('mbuoh')) === 'C₅H₁₀' && M.brute(M.formuleAlcene('cyclohexanol')) === 'C₆H₁₀', 'formules alcènes');
for (const a of M.IDA) { const A = M.ALCOOLS[a]; ok(A.alcenes.length === A.n, 'n alcènes ' + a); A.alcenes.forEach(x => ok(M.brute(M.MOLS[x].f) === M.brute(M.formuleAlcene(a)), `alcène ${x} de ${a}`)); const o = M.optsFormule(a); ok(o.length === 4 && o.includes(M.brute(M.formuleAlcene(a))), 'options formule ' + a); }
for (let i = 0; i < 200; i++) { const d = M.tirageRoles(); ok(M.diagRoles({ ...d, rep: Object.fromEntries(M.ESPECES[d.m]) }).ok, 'rôles corrects'); }
ok(Math.abs(M.masseM('mbuoh') - 88.17) < 0.01 && Math.abs(M.masseM('mbut2ene') - 70.15) < 0.01, 'masses molaires');
console.log(`alcoolsModele OK (${n} vérifications)`);
