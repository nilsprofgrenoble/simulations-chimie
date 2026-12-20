// Test du modèle de la simulation 464 (Tle STI2D, parois et isolation) : node src/simulations/sti2dParoisModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './sti2dParoisModele.js';
const pres = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// Relations
ok(pres(M.rCouche(0.10, 0.040, 10), 0.25), 'R = e/(λS) : 10 cm de chanvre sur 10 m² → 0,25 K/W');
ok(pres(M.flux(15, 0.25), 60), 'Φ = ΔT/R : 15/0,25 = 60 W');
ok(pres(M.energie(60, 3600), 216000), 'E = Φ Δt');
ok(Number.isNaN(M.rCouche(0, 0.04, 10)) && Number.isNaN(M.rCouche(0.1, 0.04, 0)) && Number.isNaN(M.flux(10, 0)), 'pas de division par zéro');

// Parcours 1 : valeurs annoncées
const p1 = M.paroi({ couches: M.P1_ISO, S: M.P1.S, Ti: M.P1.Ti, Te: M.P1.Te });
ok(pres(p1.R, 0.25) && pres(p1.phi, 60) && p1.dT === 15, 'mur isolant seul : R = 0,25 ; Φ = 60 W');
const p2 = M.paroi({ couches: M.P1_COMPLET, S: M.P1.S, Ti: M.P1.Ti, Te: M.P1.Te });
const rb = 0.02 / (0.13 * 10);
ok(pres(p2.L[0].R, rb) && Math.abs(rb - M.R_BOIS_ARRONDI) / rb < 0.03, 'R du bois ≈ 0,015 (arrondi à moins de 3 %)');
ok(pres(p2.R, 0.25 + 2 * rb), 'couches en série : somme');
ok(p2.phi < p1.phi, 'ajouter des couches diminue le flux');
const rArr = 0.25 + 2 * M.R_BOIS_ARRONDI;   // valeur de l’étape (avec les données arrondies)
ok(Math.abs(15 / rArr - p2.phi) / p2.phi < 0.02, 'Φ avec R arrondie à moins de 2 % du modèle');
// Ordre indifférent
const p3 = M.paroi({ couches: [...M.P1_COMPLET].reverse(), S: 10, Ti: 19, Te: 4 });
ok(pres(p3.phi, p2.phi), 'l’ordre des couches ne change pas Φ');
// Flux inversé en été
ok(M.paroi({ couches: M.P1_ISO, S: 10, Ti: 20, Te: 30 }).phi < 0, 'T_ext > T_int : flux négatif (de l’extérieur vers l’intérieur)');
// Béton de même R que 10 cm de chanvre
const eBeton = 0.10 * 1.75 / 0.040;
ok(pres(M.rCouche(eBeton, 1.75, 10), 0.25) && eBeton > 4 && eBeton < 5, 'béton : environ 4,4 m pour la même R');

// Boîte
const b = M.boite();
ok(pres(b.S, 0.54) && pres(b.P, 12), 'boîte : S = 0,54 m², P = 12 W');
ok(pres(b.Rcalc, 0.03 / (0.040 * 0.54)), 'R calculée de la boîte');
ok(b.Rmes < b.Rcalc && b.Rmes > 0.9 * b.Rcalc, 'R mesurée un peu plus faible (arêtes, joints)');
ok(pres(b.T(0), b.Te) && b.T(1000) - b.Tinf < 1e-6 && b.T(b.tau * 3) < b.Tinf, 'montée en température : départ, plateau');
ok(b.T(M.tPermanent(b.tau)) > b.Tinf - 0.01 * b.dTinf - 1e-9, 'à t = τ ln 100, écart restant ≤ 1 %');
ok(M.tPermanent(b.tau) < M.BOITE.duree, 'le régime permanent est atteint dans la durée affichée');
// Défis
let r = 0.123; const rnd = () => { r = (r * 9301 + 49297) % 233280 / 233280; return r; };
for (let k = 0; k < 2000; k++) {
  const d = M.tirageMur(rnd);
  ok(isFinite(d.phi) && d.phi > 0 && d.R > 0 && d.Rs.length === 3, 'défi mur : valeurs finies positives');
  ok(pres(d.R, d.Rs.reduce((a, x) => a + x, 0)), 'défi mur : somme');
  const m = M.tirageMesure(rnd);
  ok(m.dTinf >= 8 && m.dTinf <= 40 && isFinite(m.Rmes), 'défi mesure : écart lisible');
}
// Mise en forme
ok(M.cs(0.25, 2) === '0,25' && M.cs(53.38, 3) === '53,4' && M.cs(60, 2) === '60' && M.cs(1.389, 3) === '1,39', 'chiffres significatifs');
console.log(`sti2dParoisModele : ${n} vérifications OK`);
