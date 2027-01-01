// Calculs de l'outil « Plan de mélange » : node src/simulations/planMelangeOutil.test.mjs
import assert from 'node:assert/strict';
import * as P from './planMelangeOutilModele.js';
import { resumeReponse } from './planOutilModele.js';
import { FERMETE, ajuste, simplexeCentre, FREF } from './planMelangeModele.js';
const proche = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} au lieu de ${b}`);

{ // Exemple publié : allongement d'un fil, trois polymères (NIST/SEMATECH e-Handbook, section 5.5.4.2)
  const Z = P.essais(6).map(e => e.z), r = resumeReponse(['11,0 12,4', '8,8 10,0', '16,8 16,0', '15,0 14,8 16,1', '17,7 16,4 16,6', '10,0 9,7 11,8']);
  const A = P.analyse(Z, r, 'quadratique');
  [11.7, 9.4, 16.4, 19.0, 11.4, -9.6].forEach((v, i) => proche(A.coefs[i], v, 1e-9));
  [0.603692, 0.603692, 0.603692, 2.608249, 2.608249, 2.608249].forEach((v, i) => proche(A.coef[i].se, v, 2e-6));
  proche(A.r2, 0.951356, 2e-6); proche(A.r2aj, 0.924331, 2e-6); proche(Math.sqrt(A.sce / A.ddl), 0.85375, 1e-5);
  assert.equal(A.ddl, 9); assert.ok(A.coef.slice(3).every(c => c.significatif)); assert.equal(A.ajustement, null);
  const L = P.analyse(Z, r, 'lineaire'); assert.ok(L.ajustement.p < 0.001);
  assert.equal(P.conseil({ lineaire: L, quadratique: A, cubique: P.analyse(Z, r, 'cubique') }), 'quadratique');
}
{ // Rouge à lèvres, 7 essais : mêmes coefficients que la leçon guidée ; modèle cubique spécial saturé
  const Z = P.essais(7).map(e => e.z), r = resumeReponse(FERMETE.map(String));
  for (const d of P.DEGRES) { const A = P.analyse(Z, r, d), B = ajuste(Z, FERMETE, d); A.coefs.forEach((v, i) => proche(v, B.coefs[i], 1e-7)); proche(A.r2, B.r2, 1e-9); }
  const c = P.analyse(Z, r, 'cubique'), q = P.analyse(Z, r, 'quadratique');
  assert.equal(c.ddl, 0); assert.equal(c.dispersion, null); assert.equal(c.r2aj, null); assert.equal(q.ddl, 1); assert.equal(q.r2pred, null);
  assert.notEqual(P.conseil({ lineaire: P.analyse(Z, r, 'lineaire'), quadratique: q, cubique: c }), 'cubique');
  const l = P.analyse(Z, r, 'lineaire');   // PRESS : comparé au calcul direct, un essai retiré à la fois
  const direct = Z.reduce((s, z, i) => { const B = ajuste(Z.filter((_, j) => j !== i), FERMETE.filter((_, j) => j !== i), 'lineaire'); return s + (FERMETE[i] - z.reduce((q2, v, k) => q2 + v * B.coefs[k], 0)) ** 2; }, 0);
  proche(l.r2pred, 1 - direct / l.sct, 1e-9);
}
{ // Même échantillon remesuré : une seule valeur par essai, pas de dispersion tirée de ces écarts
  const c = ['1 3', '4', '5', '6', '7', '8', '9 9,4'], A = P.analyse(P.essais(7).map(e => e.z), resumeReponse(c, true), 'lineaire');
  assert.equal(A.n, 7); assert.equal(A.dispersion.source, 'ecarts');
}
{ // Test d'ajustement : au risque de 5 %, un modèle exact est rejeté environ 5 fois sur 100 ; l'intervalle d'un nouvel essai tient à 95 %
  let g = 7; const u = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }, gauss = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
  const Z = P.essais(10).map(e => e.z), vrai = z => 10 * z[0] + 6 * z[1] + 8 * z[2] + 12 * z[0] * z[1], zt = [0.3, 0.5, 0.2]; let rejet = 0, tient = 0; const N = 2000;
  for (let k = 0; k < N; k++) {
    const A = P.analyse(Z, resumeReponse(Z.map((z, i) => Array.from({ length: i < 5 ? 2 : 1 }, () => (vrai(z) + gauss()).toFixed(6)).join(' '))), 'quadratique');
    if (A.ajustement.p < 0.05) rejet++; if (Math.abs(vrai(zt) + gauss() - A.predire(zt)) < A.margeEssai(zt)) tient++;
  }
  proche(rejet / N, 0.05, 0.015); proche(tient / N, 0.95, 0.015);
}
{ // Domaine, réglages, cahier des charges
  const d = P.domaine(['12', '', '22']); proche(d.s, 0.66, 1e-12); const s = simplexeCentre(FREF); d.L.forEach((v, i) => proche(v, s.L[i], 1e-9));
  assert.equal(P.domaine(['50', '30', '20']), null); assert.equal(P.domaine(['a', '', '']), null); assert.equal(P.domaine(['-5', '', '']), null);
  P.reel([1, 0, 0], d).forEach((v, i) => proche(v, [0.78, 0, 0.22][i], 1e-9));
  P.regler([0.2, 0.6, 0.2], 0, 0.6).forEach((v, i) => proche(v, [0.6, 0.3, 0.1][i], 1e-9)); P.regler([1, 0, 0], 0, 0.5).forEach((v, i) => proche(v, [0.5, 0.25, 0.25][i], 1e-9));
  const c = P.cahier([{ predire: z => z[0], mini: 0.5, maxi: NaN }, { predire: z => z[1], mini: NaN, maxi: 0.2 }]);
  assert.ok(c.possible && c.respecte([0.6, 0.1, 0.3]) && !c.respecte([0.4, 0.1, 0.5]));
  assert.equal(P.cahier([{ predire: z => z[0], mini: 2, maxi: NaN }]).possible, false); assert.equal(P.cahier([{ predire: z => z[0], mini: NaN, maxi: NaN }]), null);
}
{ // Bande d'égale marge : on propose le mélange le plus central ; décimales utiles
  const c = P.cahier([{ predire: z => z[0], mini: 0.3, maxi: 0.4 }]); proche(c.meilleur[0], 0.35, 0.02); proche(c.meilleur[1], c.meilleur[2], 0.02);
  assert.equal(P.decimales([2.9, 7.85]), 2); assert.equal(P.decimales([146, 752]), 0); assert.equal(P.decimales([1.01, 1.05]), 4); assert.equal(P.decimales([3, 3]), undefined);
}
console.log('planMelangeOutil : OK');
