// Contrôle du modèle de l'outil « Plan factoriel ». Lancer : node src/simulations/planOutilModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './planOutilModele.js';

const pres = (a, b, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

assert.deepEqual(M.matrice(3, 'AC').slice(0, 3), [[-1, -1, -1], [-1, -1, 1], [-1, 1, -1]]);
assert.deepEqual(M.matrice(3, 'CA').slice(0, 3), [[-1, -1, -1], [1, -1, -1], [-1, 1, -1]]);
for (let k = 2; k <= 5; k++) {
  const X = M.matrice(k), T = M.termes(k, k);
  assert.equal(T.length, 2 ** k - 1);
  for (const t of T) pres(M.colonne(X, t).reduce((s, v) => s + v, 0), 0);
}
// Saisies
assert.deepEqual(M.lireMesures('45,5 ; 47'), [45.5, 47]);
assert.deepEqual(M.lireMesures('−2'), [-2]);
assert.equal(M.lireMesures(''), null);
assert.equal(M.lireMesures('12 s'), undefined);
// Tables de Student
pres(M.student(1), 12.706); pres(M.student(4), 2.776); pres(M.student(8), 2.306); pres(M.student(30), 2.042);
pres(M.student(7 / 3), 3.764, 0.01);   // ddl fractionnaire (Lenth, 7 effets) : valeur publiée 3,76

// Flan (données du TP) : mêmes coefficients que la simulation
const X = M.matrice(3, 'AC');
const res = M.resumeReponse(['6,5', '6', '7', '5,5', '2', '2', '2,5', '3']);
const f = M.analyse(X, res);
pres(f.a0, 4.3125); pres(f.effets[0].a, -1.9375); pres(f.effets[0].moins, 6.25); pres(f.effets[0].plus, 2.375);
assert.equal(f.methode, 'lenth');
pres(f.r2, 1); assert.equal(f.ddlRes, 0);
f.pred.forEach((v, i) => pres(v, res.y[i]));
assert.equal(f.effets[0].significatif, true);

// Répétitions : erreur pure et erreur-type
const rep = M.resumeReponse(['10 12', '20 22', '10 12', '20 22', '10 12', '20 22', '10 12', '20 22']);
{ // le même échantillon remesuré : moyenne gardée, aucun seuil tiré de ces écarts, et une seule mesure compte par essai
  const c = ['10 12', '20 22', '10 12', '20 22', '10 12', '20 22', '10 12', '20 22'], m = M.resumeReponse(c, true);
  assert.deepEqual(m.y, rep.y); assert.equal(m.ddlPur, 0); assert.deepEqual(m.r, Array(8).fill(1)); assert.equal(m.multiples, 8);
  assert.equal(M.analyse(M.matrice(3), m).possibles.repetitions, false);
  // quatre essais refaits sur huit (demi-plan équilibré) : 4 degrés de liberté, erreur-type s·√(4·½ + 4)/8
  const q = M.resumeReponse(['20', '23 25', '29 31', '33', '25 27', '29', '37', '40 42']), a = M.analyse(M.matrice(3), q);
  assert.equal(a.methode, 'repetitions'); assert.equal(a.seuil.ddl, 4); assert.ok(Math.abs(a.seuil.se - Math.SQRT2 * Math.sqrt(6) / 8) < 1e-12);
}
assert.equal(rep.ddlPur, 8); pres(rep.sPur, Math.SQRT2);
const a = M.analyse(X, rep);
assert.equal(a.methode, 'repetitions');
pres(a.seuil.se, Math.SQRT2 / 4);     // s / √16
pres(a.effets.find(e => e.nom === 'C').a, 5);
assert.deepEqual(a.effets.filter(e => e.significatif).map(e => e.nom), ['C']);
// σ connu, puis modèle réduit
pres(M.analyse(X, res, null, { methode: 'sigma', sigma: '0,4' }).seuil.demi, 1.96 * 0.4 / Math.sqrt(8));
const red = M.analyse(X, res, ['0', '1', '2'], { methode: 'residus' });
assert.equal(red.ddlRes, 4); pres(red.seuil.demi, 2.776 * red.sRes / Math.sqrt(8));
assert.ok(red.r2 < 1 && red.r2aj < red.r2);
// 2² : trop peu d'effets pour Lenth, et plan saturé : aucun seuil
assert.equal(M.analyse(M.matrice(2), M.resumeReponse(['1', '2', '3', '5'])).methode, 'aucun');
assert.deepEqual(M.hierarchie(3, ['12']), ['1', '2', '12']);
// Compromis
pres(M.note(5, 'max', 0, 10), 50); pres(M.note(5, 'min', 0, 10), 50); pres(M.note(4, 'cible', 0, 10, 4), 100); pres(M.note(10, 'cible', 0, 10, 4), 0);
assert.equal(M.grille([true, false]).length, 10);
// Exemple publié (plan 2⁴ non répété, filtration, Montgomery) : PSE = 2,625 et marge 6,75 sur les effets (= 2a)
const F = M.analyse(M.matrice(4, 'CA'), M.resumeReponse('45 71 48 65 68 60 80 65 43 100 45 104 75 86 70 96'.split(' ')));
pres(2 * F.seuil.se, 2.625); pres(2 * F.seuil.demi, 6.75, 0.01);
assert.deepEqual(F.effets.filter(e => e.significatif).map(e => e.nom), ['A', 'C', 'D', 'AC', 'AD']);
// Dispersion nulle : jamais de seuil nul
for (const c of [X.map((_, i) => `${i} ; ${i}`), X.map(() => '5'), X.map(x => String(10 + 2 * x[0]))]) {
  const z = M.analyse(X, M.resumeReponse(c));
  assert.ok(!z.seuil || z.seuil.demi > 0);
}
// Variance de prévision : au sommet d'un modèle complet, c'est celle de la moyenne de l'essai ; au centre, celle de la constante
const inegal = [2, 1, 3, 1, 2, 1, 1, 4];
X.forEach((x, i) => pres(M.variancePred(X, M.termes(3, 3), inegal, x), 1 / inegal[i], 1e-12));
pres(M.variancePred(X, M.termes(3, 3), inegal, [0, 0, 0]), inegal.reduce((s, r) => s + 1 / r, 0) / 64, 1e-12);
assert.deepEqual(M.lireMesures('1/2'), undefined);
// R² prévisionnel : identique au calcul « un essai retiré à la fois »
const sans = M.analyse(X, res, ['0', '1', '2']);
const yy = res.y, ym = yy.reduce((s, v) => s + v, 0) / 8;
let press = 0;
for (let i = 0; i < 8; i++) {
  const Z = X.map(x => [1, ...x]), garde = Z.filter((_, j) => j !== i), yg = yy.filter((_, j) => j !== i);
  const G = [0, 1, 2, 3].map(a => [...[0, 1, 2, 3].map(b => garde.reduce((s, l) => s + l[a] * l[b], 0)), garde.reduce((s, l, j) => s + l[a] * yg[j], 0)]);
  for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) if (l !== c) { const f = G[l][c] / G[c][c]; G[l] = G[l].map((v, j) => v - f * G[c][j]); }
  press += (yy[i] - Z[i].reduce((s, v, a) => s + v * G[a][4] / G[a][a], 0)) ** 2;
}
pres(sans.press, press, 1e-9); pres(sans.r2pred, 1 - press / yy.reduce((s, v) => s + (v - ym) ** 2, 0), 1e-9);
assert.equal(f.r2pred, null);
// Arêtes : moyenne par groupe = 2(a_f ± a_fg), moyenne générale = 2·a_f
for (const [f1, g1] of [[0, 1], [2, 0], [1, 2]]) {
  const Ar = M.aretes(X, res.y, f1, g1), eff = c => sans.effets.find(e => e.cle === c).a, afg = eff([f1, g1].sort().join(''));
  assert.equal(Ar.length, 4);
  for (const s of [-1, 1]) pres(M.moyenne(Ar.filter(a => a.g === s).map(a => a.ecart)), 2 * (eff(String(f1)) + s * afg), 1e-9);
  pres(M.moyenne(Ar.map(a => a.ecart)), 2 * eff(String(f1)), 1e-9);
}
console.log('planOutilModele : OK');
