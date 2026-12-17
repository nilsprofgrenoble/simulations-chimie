// node src/simulations/ctlModele.test.mjs — tests du modèle de la simulation 443 (catalyse)
import * as M from './ctlModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const proche = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));

// volume maximal : 10 mL à 0,50 mol/L → 5,0 mmol H₂O₂ → 2,5 mmol O₂ → 60 mL
ok(proche(M.nO2max(), 2.5), 'n(O₂) max');
ok(proche(M.VO2max(), 60), 'V(O₂) max = 60 mL');
// enzyme : optimum vers 40-45 °C, activité 1 à l'optimum, quasi nulle à 70 °C, croissante avant l'optimum
ok(M.T_OPTIMUM >= 38 && M.T_OPTIMUM <= 45, `optimum ${M.T_OPTIMUM}`);
ok(proche(M.activiteT(M.T_OPTIMUM), 1), 'activité 1 à l’optimum');
ok(M.activiteT(70) < 0.02 && M.activiteT(60) < 0.1, 'dénaturation');
for (let T = 5; T < M.T_OPTIMUM; T += 1) ok(M.activiteT(T + 1) > M.activiteT(T), `croissance ${T}`);
for (let T = M.T_OPTIMUM + 1; T < 80; T += 1) ok(M.activiteT(T + 1) < M.activiteT(T), `décroissance ${T}`);
ok(proche(M.activitePH(7), 1) && M.activitePH(3) < 0.01 && M.activitePH(11) < 0.01, 'pH');
// règle des 10 °C
ok(proche(M.facteurT(30) / M.facteurT(20), 2), '×2 tous les 10 °C');
// constantes : positives, finies, ordre attendu
const R = [];
for (const type of M.TYPES) for (const T of M.LISTE_T) for (const pH of M.LISTE_PH) for (const fe of M.LISTE_FE) for (const forme of M.FORMES_PT) for (const poison of [0, 0.25, 0.5, 0.75, 1]) {
  const k = M.constanteK({ type, T, pH, fe, forme, poison });
  ok(Number.isFinite(k) && k >= 0, `k fini ${type} ${T}`);
  for (const t of [0, 10, 100, 300, 1e4]) { const V = M.volumeO2(k, t); ok(V >= 0 && V <= M.VO2max() + 1e-9, 'V borné'); }
  R.push(k);
}
ok(M.constanteK({ type: 'sans', T: 70 }) * 300 < 0.05, 'sans catalyseur : presque rien en 300 s même à 70 °C');
ok(M.constanteK({ type: 'fe', fe: 4 }) > M.constanteK({ type: 'fe', fe: 1 }), 'plus de Fe³⁺, plus vite');
ok(M.constanteK({ type: 'pt', forme: 'mousse' }) > 5 * M.constanteK({ type: 'pt', forme: 'fil' }), 'mousse plus active que fil');
ok(M.constanteK({ type: 'pt', forme: 'mousse', poison: 1 }) === 0, 'tout empoisonné : plus rien');
ok(M.constanteK({ type: 'pt', poison: 0.5 }) < M.constanteK({ type: 'pt', poison: 0 }), 'poison ralentit');
ok(M.constanteK({ type: 'enz', T: 40 }) > M.constanteK({ type: 'enz', T: 60 }), 'enzyme ralentie à 60 °C');
ok(M.constanteK({ type: 'fe', T: 60 }) > M.constanteK({ type: 'fe', T: 40 }), 'catalyse chimique plus rapide à 60 °C');
ok(proche(M.demiReaction(Math.LN2 / 50), 50) && M.demiReaction(0) === Infinity, 't½');
ok(M.volumeO2(M.constanteK({ type: 'enz' }), 300) > 30, 'catalase rapide à 20 °C');
// bilan catalyseur
const b = M.bilanCatalyseur('fe', { fe: 4 }); ok(b && b.debut === b.fin, 'Fe³⁺ régénéré');
// TON, TOF, coût
ok(proche(M.ton(900, 0.2), 4500), 'TON');
ok(proche(M.tof(900, 0.2, 2), 2250), 'TOF');
ok(proche(M.coutParKg({ mCat: 20, prix: 60, mProduit: 150, usages: 10 }), 0.8), 'coût 0,80 €/kg');
ok(proche(M.coutParKg({ mCat: 20, prix: 60, mProduit: 150 }), 8), 'coût sans réutilisation');
// procédés : chaque nature représentée au moins 4 fois, ids uniques, textes non vides
const ids = new Set(M.PROCEDES.map(p => p.id)); ok(ids.size === M.PROCEDES.length, 'ids uniques');
for (const nat of ['hom', 'het', 'enz']) ok(M.PROCEDES.filter(p => p.nature === nat).length >= 4, `≥ 4 procédés ${nat}`);
for (const p of M.PROCEDES) ok(p.nom && p.p && p.c && p.pourquoi && M.NOMS_NATURE[p.nature], `procédé ${p.id}`);
// tirages
const rnd = M.mulberry32(7), vus = { hom: 0, het: 0, enz: 0 };
for (let i = 0; i < 3000; i++) {
  const p = M.tirageNature(rnd, 'ester'); ok(p && p.id !== 'ester', 'tirage nature'); vus[p.nature]++;
  const d = M.tirageCout(rnd);
  ok(Number.isFinite(d.vrai) && d.vrai > 0, 'défi coût fini');
  for (const pg of d.pieges) ok(!(Math.abs(pg - d.vrai) <= 0.06 * d.vrai), `piège distinct ${d.cible} ${pg} ${d.vrai}`);
  if (d.cible === 'ton') ok(d.vrai >= 1000 && d.vrai <= 20000, `TON plausible ${d.vrai}`);
  else ok(d.vrai > 0.01 && d.vrai < 20, `coût plausible ${d.vrai}`);
}
ok(vus.hom > 800 && vus.het > 800 && vus.enz > 800, `natures équilibrées ${JSON.stringify(vus)}`);
console.log(ko ? `${ko} échec(s) sur ${n}` : `OK : ${n} vérifications`);
process.exit(ko ? 1 : 0);
