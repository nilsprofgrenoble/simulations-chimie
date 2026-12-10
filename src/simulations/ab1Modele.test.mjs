// Tests du modèle de la simulation 419 (acides et bases, 1STL PCM). Lancer : node src/simulations/ab1Modele.test.mjs
import * as M from './ab1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const pres = (a, b, e = 0.05) => Math.abs(a - b) <= e;

// acides et bases forts : pH = −log C ; pH = 14 + log C
t(pres(M.pHSolution(M.espece('hno3'), 5e-3), 2.30), 'HNO₃ 5,0 mmol/L : pH 2,3');
t(pres(M.pHSolution(M.espece('naoh'), 0.05), 12.70), 'soude 0,050 mol/L : pH 12,7');
t(pres(M.pHSolution(M.espece('h2so4'), 0.005), 2.0), 'H₂SO₄ diacide 5 mmol/L : pH 2,0');
// acides et bases faibles : pH plus éloigné de 7 que… non : plus proche de 7 que le fort à même concentration
for (const id of ['ch3cooh', 'h3po4', 'co2', 'nh4']) for (const C of [0.05, 0.005]) {
  const p = M.pHSolution(M.espece(id), C); t(p > -Math.log10(C) + 0.05 && p < 7, `${id} ${C} : faible (${p})`);
}
for (const id of ['nh3', 'co3']) for (const C of [0.05, 0.005]) {
  const p = M.pHSolution(M.espece(id), C); t(p < 14 + Math.log10(C) - 0.05 && p > 7, `${id} ${C} : faible (${p})`);
}
t(pres(M.pHSolution(M.espece('ch3cooh'), 5e-3), 3.6, 0.1), 'acide éthanoïque 5 mmol/L ≈ 3,6');
t(pres(M.pHSolution(M.espece('co3'), 0.05), 11.5, 0.1), 'carbonate 0,050 mol/L ≈ 11,5');
// dilution : le pH se rapproche de 7
for (const e of M.ESPECES) { const a = M.pHSolution(e, 0.01), b = M.pHSolution(e, 0.001); t(Math.abs(b - 7) < Math.abs(a - 7), `dilution ${e.id}`); }
// Ke
t(pres(M.pHdeH(1e-7), 7, 1e-9) && pres(M.ohDeH(1e-12), 1e-2, 1e-12), 'Ke et eau pure');
t(M.sci(2.5e-3) === '2,5 × 10⁻³' && M.sci(9.99e-3) === '1,0 × 10⁻²' && M.sci(0.5) === '5,0 × 10⁻¹', `sci ${M.sci(2.5e-3)} ${M.sci(9.99e-3)}`);
// prédominance
t(M.predominante(3, 4.8) === 'acide' && M.predominante(6, 4.8) === 'base' && M.predominante(4.8, 4.8) === 'egal', 'prédominance');
t(M.formeAmine(1, M.ACIDES_AMINES.ser) === 'cation' && M.formeAmine(6, M.ACIDES_AMINES.ser) === 'amphion' && M.formeAmine(12, M.ACIDES_AMINES.ser) === 'anion', 'acide α-aminé');
// tampon : pH ≈ pKa, varie peu avec un ajout, beaucoup dans l'eau
for (const tp of M.TAMPONS) {
  const p0 = M.pHApresAjout({ tampon: tp }), p1 = M.pHApresAjout({ tampon: tp, nmmol: 0.5 }), p2 = M.pHApresAjout({ tampon: tp, nmmol: -0.5 });
  t(pres(p0, tp.pKa, 0.05) && Math.abs(p1 - p0) < 0.15 && Math.abs(p2 - p0) < 0.15, `tampon ${tp.id} ${p0} ${p1} ${p2}`);
}
const e0 = M.pHApresAjout({}), e1 = M.pHApresAjout({ nmmol: 0.5 }), e2 = M.pHApresAjout({ nmmol: -0.5 });
t(pres(e0, 7, 0.01) && e1 < 3 && e2 > 11, `eau ${e0} ${e1} ${e2}`);
t(pres(M.pHMelangeTampon(8.1, 50, 50), 8.1, 0.05) && M.pHMelangeTampon(8.1, 75, 25) < 8.1, 'mélange tampon');
// pH-mètre : étalonné, il lit juste
t(pres(M.pHLu(4, { t7: true, t4: true }), 4, 1e-9) && Math.abs(M.pHLu(4, {}) - 4) > 0.3, 'étalonnage');
// défis
let s = 0.37; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; };
for (let k = 0; k < 3000; k++) {
  const d = M.tirageDefiForce(R), e = M.espece(d.e);
  t(M.diagDefiForce({ ...d, rep: M.bonneForce(d) }).ok, 'force : bonne réponse');
  t(!M.diagDefiForce({ ...d, rep: `${e.type}-${e.force === 'fort' ? 'faible' : 'fort'}` }).ok, 'force : mauvaise refusée');
  t(Number.isFinite(d.pHm) && d.pHm > 0 && d.pHm < 14, 'force : pH fini');
  if (e.force === 'faible') { const f = e.type === 'acide' ? -Math.log10(d.C) : 14 + Math.log10(d.C); t(Math.abs(d.pHm - f) >= 0.45, `force : écart net ${e.id} ${d.C}`); }
  const p = M.tirageDefiPred(R);
  t(M.diagDefiPred({ ...p, rep: M.bonnePred(p) }).ok, 'pred : bonne réponse');
  t(p.pH > 0 && p.pH < 14, 'pred : pH plausible');
}
console.log(`${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
