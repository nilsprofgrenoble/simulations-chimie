// node src/simulations/fpfModele.test.mjs
import * as M from './fpfModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const somme = M.FORMULE.reduce((s, f) => s + f[2], 0);
ok(Math.abs(somme - 100) < 1e-9, 'formule = 100 % : ' + somme);
ok(Math.abs(M.parcMasse() - 360) < 1e-9, 'masse TiO₂ 360 g');
ok(Math.abs(M.parcV() - 18.85) < 0.01, 'v ≈ 18,8 m/s');
const b = M.bilan(M.fabriquer(M.BONNE_FAB));
ok(b.ok, 'bonne fabrication conforme : ' + b.defauts.join(' ; '));
const sans = (f, k) => f.filter(e => e.k !== k);
ok(M.fabriquer(sans(M.BONNE_FAB, 'antimousse')).mousse, 'sans antimousse : mousse');
const tot = [{ a: 'add', k: 'eau' }, { a: 'add', k: 'poudres' }, { a: 'add', k: 'dispersant' }, { a: 'add', k: 'antimousse' }, { a: 'disp', N: 6000, min: 20 }];
ok(M.fabriquer(tot).grumeaux && M.fabriquer(tot).finesse > 25, 'poudres avant dispersant : grumeaux');
const latexTot = [{ a: 'add', k: 'eau' }, { a: 'add', k: 'dispersant' }, { a: 'add', k: 'antimousse' }, { a: 'add', k: 'poudres' }, { a: 'add', k: 'liant' }, { a: 'disp', N: 6000, min: 20 }];
ok(M.fabriquer(latexTot).grains, 'latex avant dispersion rapide : grains');
const lent = M.BONNE_FAB.map(e => (e.a === 'disp' && e.N === 6000 ? { ...e, N: 2000 } : e));
ok(M.fabriquer(lent).finesse > 25, 'trop lent : finesse insuffisante');
ok(M.fabriquer(M.BONNE_FAB.map(e => (e.a === 'disp' && e.N === 6000 ? { ...e, N: 9000 } : e))).echauffe, 'trop vite : échauffement');
ok(!M.bilan(M.fabriquer(sans(M.BONNE_FAB, 'ammoniaque'))).ok, 'sans ammoniaque : pH hors spécification');
ok(M.bilan(M.fabriquer([...M.BONNE_FAB, { a: 'add', k: 'epaississant' }])).ok, 'double ajout ignoré');
const r = M.hasard(2);
for (let i = 0; i < 300; i++) { const d = M.tirageVitesse(r); ok(d.vrai > 5 && d.vrai < 32, 'tirage v'); const o = M.tirageOrdre(r); ok(o.opts.length === 4 && new Set(o.opts).size === 4 && o.opts.includes(o.bonne), 'tirage ordre'); }
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
