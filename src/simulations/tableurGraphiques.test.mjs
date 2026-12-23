import assert from 'node:assert/strict';
import { calculer } from './tableurCalculs.js';
import { lirePlage, ecrirePlage, enTetesProbables, lireColonne, graphiqueDepuisSelection, calculerGraphique, versGrapheur } from './tableurGraphiques.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
ok(JSON.stringify(lirePlage('A1:C12')) === JSON.stringify({ c1: 0, l1: 0, c2: 2, l2: 11 }), 'plage A1:C12');
ok(JSON.stringify(lirePlage('c12:a1')) === JSON.stringify({ c1: 0, l1: 0, c2: 2, l2: 11 }), 'plage inversée, minuscules');
ok(lirePlage('A1:') === null && lirePlage('zz') === null && lirePlage('') === null, 'plages invalides');
ok(ecrirePlage({ c1: 1, l1: 0, c2: 1, l2: 4 }) === 'B1:B5', 'écrire B1:B5');
// dosage conductimétrique : V en A, une colonne de texte en B, σ en D (non voisine)
const V = [0, 2, 4, 6, 8, 9, 10, 11, 12, 14, 16, 18, 20], S = [5.99, 4.93, 3.99, 3.22, 2.54, 2.30, 2.11, 2.27, 2.46, 2.83, 3.18, 3.48, 3.72];
const cells = { A1: 'V (mL)', B1: 'remarque', D1: 'σ (mS/cm)', D2: '=1' };
V.forEach((v, i) => { cells['A' + (i + 2)] = String(v); cells['D' + (i + 2)] = String(S[i]); });
cells.B3 = 'trouble';
const res = calculer(cells);
ok(enTetesProbables(lirePlage('A1:D14'), res), 'en-têtes détectés');
const col = lireColonne('D1:D14', res, true);
ok(col.nom === 'σ' && col.unite === 'mS/cm' && col.v.length === 13 && col.v[0] === 5.99, 'colonne σ : nom, unité, valeurs');
const g = graphiqueDepuisSelection(lirePlage('A1:D14'), res, { x: 10, y: 20 });
ok(g.px === 'A1:A14' && g.s.length === 1 && g.s[0].p === 'D1:D14', 'depuis la sélection : x = A, série = D (B ignorée : pas de nombres) ' + JSON.stringify(g.s));
g.s[0].ms = [{ modele: 'affine', bmin: '0', bmax: '8' }, { modele: 'affine', bmin: '12', bmax: '20' }];
const k = calculerGraphique(g, res);
ok(!k.vide && k.series[0].s.x.length === 13, '13 points');
ok(k.series[0].modeles[0].m && k.series[0].modeles[0].pl.sous.x.length === 5, 'modèle 1 sur 5 points');
ok(k.inter && !k.inter.parallele && Math.abs(k.inter.x - 8.93) < 0.05 && k.inter.ux > 0, 'intersection ≈ 8,9 mL (σ non corrigée) : ' + k.inter.x + ' ± ' + k.inter.ux);
const e = versGrapheur(g, k);
ok(e.colonnes.map(c => c.nom).join() === 'V,σ' && e.colonnes[1].unite === 'mS/cm' && e.lignes.length === 13 && e.modele === 'affine' && e.sup.length === 1 && e.bmax === '8', 'vers le grapheur : colonnes, lignes, modèles');
// sans en-têtes
const g2 = { ...g, ent: false, px: 'A2:A14', s: [{ p: 'D2:D14', axe: 'g', ms: [] }] };
const k2 = calculerGraphique(g2, res);
ok(k2.cx.nom === 'Colonne A' && k2.series[0].s.x.length === 13 && !k2.inter, 'sans en-têtes : noms de colonnes');
// abscisse propre à une série : mesures réelles du test 3ITT (viscosimètre Lamy RM 100+), deux échantillons, chacun avec sa colonne de temps
{ const { DONNEES_3ITT } = await import('./itt3Donnees.js');
  const A = DONNEES_3ITT.A, B = DONNEES_3ITT.B.slice(0, 55), c = { A1: 't (s)', B1: 'η A (mPa·s)', C1: 't B (s)', D1: 'η B (mPa·s)' };
  A.forEach((p, i) => { c['A' + (i + 2)] = String(p[0]); c['B' + (i + 2)] = String(p[1]); });
  B.forEach((p, i) => { c['C' + (i + 2)] = String(p[0] + 0.4); c['D' + (i + 2)] = String(p[1]); });   // instants de B décalés : les deux séries n'ont pas les mêmes abscisses
  const r = calculer(c), L = A.length + 1, LB = B.length + 1;
  const gp = { id: 'g', x: 0, y: 0, w: 400, h: 300, type: 'nuage', ent: true, px: `A1:A${L}`, s: [{ p: `B1:B${L}`, axe: 'g', ms: [] }, { p: `D1:D${LB}`, px: `C1:C${LB}`, axe: 'g', ms: [{ modele: 'affine', bmin: '41', bmax: '' }] }] };
  const kp = calculerGraphique(gp, r);
  ok(kp.series[0].s.x.length === A.length && kp.series[0].s.x[0] === A[0][0] && !kp.series[0].propre, 'série A : abscisse commune');
  ok(kp.series[1].propre && kp.series[1].cx.nom === 't B' && kp.series[1].s.x.length === B.length && Math.abs(kp.series[1].s.x[0] - (B[0][0] + 0.4)) < 1e-12, 'série B : sa propre colonne de temps');
  ok(kp.series[1].modeles[0].m && kp.series[1].modeles[0].pl.sous.x.every(t => t >= 41) && kp.series[1].modeles[0].pl.sous.x.length > 3, 'modèle de la série B : plage lue sur ses propres instants');
  const eg = versGrapheur(gp, kp);
  ok(eg.colonnes.length === 4 && eg.colonnes[3].nom === 't_B' && eg.courbes[0].ix === 3 && eg.ix === 0, 'vers le grapheur : abscisse propre reprise (' + JSON.stringify(eg.courbes[0]) + ')');
  const sans = calculerGraphique({ ...gp, s: [gp.s[0], { ...gp.s[1], px: undefined }] }, r);
  ok(!sans.series[1].propre && sans.series[1].s.x[0] === A[0][0], 'sans abscisse propre : la série suit l’abscisse commune'); }
// point écarté (aberrant) : exclu des modèles, gardé dans la série ; modèle écrit à la main ajusté dans un graphique
{ const c = { A1: 'V (mL)', B1: 'σ (mS/cm)' }; [[0, 1], [1, 3], [2, 5], [3, 40], [4, 9], [5, 11]].forEach(([x, y], i) => { c['A' + (i + 2)] = String(x); c['B' + (i + 2)] = String(y); });
  const r = calculer(c), g = { px: 'A1:A7', ent: true, s: [{ p: 'B1:B7', ms: [{ modele: 'affine' }], ex: [4] }] }, k = calculerGraphique(g, r), t = k.series[0].modeles[0];
  ok(k.series[0].s.x.length === 6 && k.series[0].exclus[3] && t.pl.sous.x.length === 5 && Math.abs(t.m.a - 2) < 1e-9 && Math.abs(t.m.b - 1) < 1e-9, 'point écarté exclu du modèle (droite y = 2x + 1 retrouvée)');
  const k2 = calculerGraphique({ ...g, s: [{ ...g.s[0], ex: [], ms: [{ modele: 'libre', expr: 'a*x+b' }] }] }, r);
  ok(k2.series[0].modeles[0].m && k2.series[0].modeles[0].m.params.length === 2, 'modèle écrit à la main ajusté dans un graphique');
  const k3 = calculerGraphique({ ...g, s: [{ ...g.s[0], ms: [{ modele: 'libre', expr: 'a*' }] }] }, r);
  ok(!k3.series[0].modeles[0].m && /incomplète/.test(k3.series[0].modeles[0].erreur), 'expression fausse : message d’erreur'); }
// rien de sélectionné (auto) : pas de mélange de grandeurs différentes
{
  const serie = (tetes) => { const c = {}; tetes.forEach((t, j) => { const L = 'ABCD'[j]; c[L + 1] = t; for (let l = 2; l <= 5; l++) c[L + l] = String(l * (j + 1)); }); return calculer(c); };
  const plage = lirePlage('A1:D5'), ys = (r, o) => graphiqueDepuisSelection(plage, r, { x: 0, y: 0 }, o).s.map(x => x.p[0]).join('');
  const titrage = serie(['V (mL)', 'pH', 'V moyen (mL)', 'ΔpH/ΔV']);
  ok(ys(titrage, { auto: true }) === 'B', 'titrage, auto : seul le pH');
  ok(ys(titrage) === 'BCD', 'sélection explicite : toutes les colonnes');
  ok(ys(serie(['t (s)', 'c1 (mol/L)', 'c2 (mol/L)', 'T (K)']), { auto: true }) === 'BC', 'auto : les colonnes de même unité restent superposées');
}
console.log(`tableurGraphiques : ${n} vérifications réussies`);
