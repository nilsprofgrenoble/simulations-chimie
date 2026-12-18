// Test du modèle de la simulation 460 (incertitude d'un titrage). node src/simulations/itaModele.test.mjs
import * as M from './itaModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.error('ÉCHEC :', m); } };
const proche = (a, b, rel, m) => ok(Math.abs(a - b) <= rel * Math.abs(b), `${m} : ${a} au lieu de ${b}`);

// type B, loi rectangulaire
proche(M.uRect(Math.sqrt(3)), 1, 1e-12, 'u = a/√3');
// budget du protocole initial : valeurs annoncées dans le parcours
const VE1 = Math.round(M.vEq(M.C_S, 10) * 100) / 100, VE2 = Math.round(M.vEq(M.C_S, 20) * 100) / 100;
ok(VE1 === 8.12 && VE2 === 16.24, 'volumes équivalents 8,12 et 16,24 mL');
const b1 = M.budget(M.CONFIG_INITIALE, VE1), b2 = M.budget(M.CONFIG_PIPETTE, VE1), b3 = M.budget(M.CONFIG_AMELIOREE, VE2);
proche(M.uRect(0.06), 0.0346, 0.01, 'u(tolérance burette B) ≈ 0,035 mL');
proche(b1.urVA, 0.01155, 0.01, 'u_r(V_A) éprouvette ≈ 1,15 %');
proche(b1.urCA, 0.01326, 0.005, 'u_r(c_A) initial ≈ 1,33 %');
ok(b1.dominante.id === 'VA' && b1.dominante.poids > 0.7, 'éprouvette dominante (> 70 %)');
ok(b2.dominante.id === 'tol' && b2.urCA < 0.01 && b1.urCA > 0.01, 'pipette jaugée : burette dominante, cahier des charges 1 % respecté');
proche(b3.urCA, 0.00392, 0.01, 'u_r(c_A) amélioré ≈ 0,39 %');
// la relation fournie redonne la somme de toutes les sources
for (const b of [b1, b2, b3]) proche(M.urRelation(b.urCB, b.urVA, b.urVE), b.urCA, 1e-12, 'relation fournie = somme des sources');
// somme des poids = 1
for (const b of [b1, b2, b3]) proche(b.sources.reduce((s, q) => s + q.poids, 0), 1, 1e-12, 'somme des poids');
// homogénéité : u de chaque source a l'unité de sa grandeur, ur sans unité (ur = u/x)
for (const q of b1.sources) proche(q.ur, q.u / q.x, 1e-12, `ur = u/x pour ${q.id}`);
// Monte-Carlo : même incertitude que la relation à 2 % près (100 000 tirages)
for (const [cfg, VE, VA] of [[M.CONFIG_INITIALE, VE1, 10], [M.CONFIG_PIPETTE, VE1, 10], [M.CONFIG_AMELIOREE, VE2, 20]]) {
  const s = M.stats(M.monteCarlo(cfg, VE, 100000, 11)), cA = M.CB * VE / VA, b = M.budget(cfg, VE);
  proche(s.s / cA, b.urCA, 0.02, 'Monte-Carlo ≈ relation');
  proche(s.m, cA, 0.002, 'Monte-Carlo centré sur c_A');
}
// classes de binômes (graine du parcours)
const G = 10, sA = M.stats(M.classe('A', 24, G)), sB = M.stats(M.classe('B', 24, G)), sC = M.stats(M.classe('C', 24, G));
ok(Math.abs(sA.m - 0.0801) < 0.00002 && Math.abs(sA.s - 0.00104) < 0.00001, `classe A : ${sA.m} ${sA.s}`);
ok(Math.abs(sB.m - 0.08001) < 0.00001 && Math.abs(sB.s - 0.00025) < 0.00001, `classe B : ${sB.m} ${sB.s}`);
ok(Math.abs(sC.m - 0.08082) < 0.00001 && Math.abs(sC.s - 0.00025) < 0.00001, `classe C : ${sC.m} ${sC.s}`);
ok(sA.s > 3.5 * sB.s, 'protocole 2 plus fidèle');
ok(M.classe('C', 24, G)[12] === 0.08088, 'binôme 13 du protocole 3 : 0,08088');
const vC = M.verdict(0.08088, M.C_REF, M.budget(M.CONFIG_AMELIOREE, 16.18).urCA * 0.08088);
ok(!vC.ok && vC.rapport > 2.5 && vC.rapport < 3.1, `binôme 13 non validé (rapport ${vC.rapport})`);
// dispersion d'une classe ≈ part du budget qui change d'un binôme à l'autre (sans c_B), sur beaucoup de binômes
for (const p of ['A', 'B']) {
  const s = M.stats(M.classe(p, 20000, 5)), b = M.budget(M.PROTOCOLES[p].cfg, M.vEq(M.C_REF, M.PRISES[M.PROTOCOLES[p].cfg.prise].V));
  const sansCB = Math.sqrt(b.urCA ** 2 - b.urCB ** 2) * M.C_REF;
  proche(s.s, sansCB, 0.03, `classe ${p} : s ≈ budget sans c_B`);
}
// écriture (convention de la sim 78)
const e1 = M.ecriture(0.0812, 0.00032), e2 = M.ecriture(0.08025, 0.000315), e3 = M.ecriture(0.0812, 0.00108);
ok(e1.x === '0,08120' && e1.u === '0,00032', 'écriture 0,08120 / 0,00032');
ok(e2.x === '0,08025' && e2.u === '0,00032', 'écriture 0,08025 / 0,00032');
ok(e3.x === '0,0812' && e3.u === '0,0011', 'écriture 0,0812 / 0,0011');
ok(M.ecriture(0.08, 0.0006).u === '0,0006', 'u commençant par 6 : 1 chiffre significatif');
// validation du parcours 1 (solution de contrôle)
const vP1 = M.verdict(0.08025, M.C_REF, M.budget(M.CONFIG_AMELIOREE, 16.05).urCA * 0.08025);
ok(vP1.ok && vP1.rapport > 0.6 && vP1.rapport < 1, `contrôle validé (rapport ${vP1.rapport})`);
// défis : 3 000 tirages
let nA = 0, nJ = 0;
for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefiAmelio();
  if (d) { nA++; ok(d.choix[0].ur < d.base && d.choix.every(c => Number.isFinite(c.ur) && c.ur > 0), 'défi amélioration cohérent'); ok(d.VE > 4 && d.VE < 25, `V_E dans la burette : ${d.VE}`); }
  const j = M.tirageDefiJF();
  if (j) { nJ++; for (const s of j.series) { const st = M.stats(s.xs); const v = M.verdict(st.m, M.C_REF, st.u); ok(v.rapport < 1.6 || v.rapport > 2.6, `défi JF sans cas limite (${v.rapport})`); ok(s.juste === v.ok, 'défi JF : étiquette juste = critère'); } }
}
ok(nA > 2900, `défis amélioration tirés : ${nA}`); ok(nJ > 2900, `défis justesse tirés : ${nJ}`);
// histogramme
const h = M.histo([0.0771, 0.0800, 0.0829, 0.09], 0.077, 0.083, 0.0002); ok(h.c.reduce((s, x) => s + x, 0) === 3 && h.hors === 1 && h.n === 30, 'histogramme');
console.log(`${n - ko} / ${n} vérifications réussies`);
if (ko) process.exit(1);
