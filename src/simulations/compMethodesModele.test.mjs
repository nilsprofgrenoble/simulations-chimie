import assert from 'node:assert/strict';
import * as M from './compMethodesModele.js';
const pr = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} : ${a} ≠ ${b}`);
// F critique 5 % (scipy.stats.f.ppf(0.95))
[[1, 8, 5.317655071578713], [1, 4, 7.708647422176786], [1, 18, 4.413873419170566], [2, 12, 3.8852938346523924], [3, 20, 3.098391212140781], [1, 2, 18.512820512820493], [1, 58, 4.006872886332731]]
  .forEach(([a, b, v]) => pr(M.fCritique(a, b), v, 1e-8, `Fcrit ${a},${b}`));
assert.equal(M.fTable(1, 8), 5.32); assert.equal(M.fTable(1, 4), 7.71); assert.equal(M.fTable(1, 18), 4.41);
// ANOVA (scipy.stats.f_oneway)
let a = M.anova(M.JEU_ECART);
pr(a.F, 24.066666666666436, 1e-9, 'F écart'); pr(a.p, 0.0011850878084428596, 1e-7, 'p écart');
assert.equal(a.k, 2); assert.equal(a.N, 10); assert.equal(a.d1, 1); assert.equal(a.d2, 8); assert.ok(a.signif);
pr(a.sceInter + a.sceIntra, a.sceTotale, 1e-12, 'SCE');
a = M.anova(M.JEU_PROCHE); pr(a.F, 2.633355540750607, 1e-9, 'F proche'); pr(a.p, 0.1432969056291378, 1e-7, 'p proche'); assert.ok(!a.signif);
// cas limites
assert.equal(M.anova([{ nom: 'a', v: [1, 2] }]), null);
assert.equal(M.anova([{ nom: 'a', v: [1] }, { nom: 'b', v: [2, 3] }]), null);
const egal = M.anova([{ nom: 'a', v: [5, 5, 5] }, { nom: 'b', v: [5, 5, 5] }]); assert.equal(egal.F, 0); assert.ok(!egal.signif);
const inf = M.anova([{ nom: 'a', v: [5, 5, 5] }, { nom: 'b', v: [6, 6, 6] }]); assert.equal(inf.F, Infinity); assert.ok(inf.signif); assert.equal(inf.p, 0);
// puissance exacte (scipy.stats.ncf)
[[5, 2, 1, 0.7905423779725714], [5, 1, 2, 0.10768598979755592], [10, 1.5, 1, 0.8869702022546694], [20, 2, 2, 0.8689530277239899]]
  .forEach(([n, b, s, v]) => pr(M.puissance(n, b, s), v, 1e-7, `puissance ${n},${b},${s}`));
pr(M.puissance(7, 0, 2), 0.05, 1e-7, 'puissance sans écart = α');
assert.equal(M.nMinPuissance(2, 1, 0.8), 6);
// répétitions : 5 % de fausses alarmes sans écart réel, puissance attendue avec écart
const r0 = M.repeter(4000, 5, 0, 2, M.mulberry32(1)); assert.ok(Math.abs(r0.part - 0.05) < 0.015, `fausses alarmes ${r0.part}`);
const r1 = M.repeter(4000, 5, 2, 1, M.mulberry32(2)); assert.ok(Math.abs(r1.part - M.puissance(5, 2, 1)) < 0.03, `puissance simulée ${r1.part}`);
// lecture de données collées (bloc G:H du classeur, virgule ou point, tabulation ou point-virgule)
const tab = 'Méthode\tc (mmol/L)\nManuel colorimétrique\t4,98\nManuel colorimétrique\t5,02\n\nAutomatisé\t5,10\nAutomatisé\t5.07\n';
let l = M.lireDonnees(tab); assert.deepEqual(l.groupes.map(g => g.nom), ['Manuel colorimétrique', 'Automatisé']);
assert.deepEqual(l.groupes[1].v, [5.10, 5.07]); assert.ok(M.diagnosticDonnees(l).ok);
l = M.lireDonnees('Manuel;4,98\nManuel;5,02\nAuto;5,1\nAuto;5,07'); assert.equal(l.groupes.length, 2);
l = M.lireDonnees('Manuel colorimétrique 4,98\nManuel colorimétrique 5,02\nAutomatisé 5,10'); assert.equal(l.groupes.length, 2); assert.equal(l.groupes[0].nom, 'Manuel colorimétrique');
assert.ok(!M.diagnosticDonnees(M.lireDonnees('')).ok); assert.ok(!M.diagnosticDonnees(M.lireDonnees('A;1\nA;2')).ok); assert.ok(!M.diagnosticDonnees(M.lireDonnees('A;1\nB;2\nB;3')).ok);
assert.equal(M.lireDonnees('A;abc\nA;−1\nA;0').groupes.length, 0);
// défis : toujours un tirage cohérent
for (let i = 0; i < 300; i++) {
  const d = M.tirageDefiEssais(M.mulberry32(i)); assert.ok(d.nmin >= 2 && d.nmin <= 60); assert.ok(M.puissance(d.nmin, d.biais, d.disp) >= 0.8); assert.ok(M.puissance(d.nmin - 1, d.biais, d.disp) < 0.8);
  const v = M.tirageDefiVerdict(M.mulberry32(i)); assert.ok(['ecart', 'pasEcart', 'douteux'].includes(v.bonne)); assert.ok(Number.isFinite(v.a.F) || v.a.F === Infinity);
  assert.ok(M.diagDefiVerdict({ ...v, rep: v.bonne }).ok);
}
console.log('compMethodesModele : OK');
