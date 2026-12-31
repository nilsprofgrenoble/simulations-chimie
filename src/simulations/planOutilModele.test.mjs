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
console.log('planOutilModele : OK');
