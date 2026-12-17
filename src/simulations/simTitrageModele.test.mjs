// Tests du solveur du simulateur de titrages (outil 436) : node src/simulations/simTitrageModele.test.mjs
import * as M from './simTitrageModele.js';
import * as C from './simTitrageCatalogue.js';
import * as A from './acidesBasesModele.js';
import * as T from './titragePhModele.js';

let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const pr = (x, y, t, m) => ok(Math.abs(x - y) <= t, `${m} : ${x} au lieu de ${y}`);

// ── catalogue ──
for (const e of C.ESPECES) ok(Math.abs(C.chargeEspece(e)) < 1e-12, `espèce non neutre : ${e.id}`);
ok(new Set(C.ESPECES.map(e => e.id)).size === C.ESPECES.length, 'identifiants d’espèces uniques');
ok(new Set(C.SYSTEMES.map(s => s.id)).size === C.SYSTEMES.length, 'identifiants de couples uniques');
for (const s of C.SYSTEMES) {
  ok(C.SOURCES[s.src], `source manquante : ${s.id}`);
  ok(s.pKas.every((x, i) => i === 0 || x >= s.pKas[i - 1]), `pKa non croissants : ${s.id}`);
  ok(s.h0 >= s.pKas.length, `pas assez de H : ${s.id}`);
  if (s.noms) ok(s.noms.length === s.pKas.length + 1, `noms des formes : ${s.id}`);
}
ok(C.ESPECES.length > 150, `bibliothèque : ${C.ESPECES.length} espèces`);
ok(C.formuleForme(C.systeme('phosphorique'), 1) === 'H₂PO₄⁻', 'formule H₂PO₄⁻');
ok(C.formuleForme(C.systeme('phosphorique'), 3) === 'PO₄³⁻', 'formule PO₄³⁻');
ok(C.formuleForme(C.systeme('ammonium'), 0) === 'NH₄⁺', 'formule NH₄⁺');
ok(C.formuleForme(C.systeme('glycine'), 1) === 'HGly', 'formule HGly');
ok(C.espece('phosphorique-2').formule === 'Na₂HPO₄', 'Na₂HPO₄ : ' + C.espece('phosphorique-2').formule);
ok(C.espece('phosphorique-1').nom === 'dihydrogénophosphate de sodium', 'nom NaH₂PO₄');
ok(C.espece('ammonium-0').formule === 'NH₄Cl' && C.espece('ammonium-0').nom === 'chlorure d’ammonium', 'NH₄Cl');
ok(C.espece('phtalique-1').formule === 'KHC₈H₄O₄', 'hydrogénophtalate de potassium : ' + C.espece('phtalique-1').formule);
ok(C.trouver('phosphate').length >= 3, 'recherche « phosphate »');
ok(C.trouver('H2PO4').some(e => e.id === 'phosphorique-1'), 'recherche par formule sans indices');
ok(C.trouver('acide ethanoique').some(e => e.id === 'acetique-0'), 'recherche sans accents');

// ── fractions ──
const f = M.fractions(10 ** -7.199, [2.148, 7.199, 12.35]); pr(f[1], f[2], 1e-9, 'pH = pKa2 : H₂PO₄⁻ = HPO₄²⁻');
pr(M.fractions(1e-20, [-3, 1.99]).reduce((a, b) => a + b, 0), 1, 1e-12, 'fractions sommées à 1 même à pH 20');
ok(M.fractions(10, [0, 1.5, 2, 2.66, 6.16, 10.24]).every(Number.isFinite), 'fractions finies à pH −1');

// ── cas calculables à la main ──
pr(M.pH([]), 7, 1e-9, 'eau pure');
pr(M.pH([{ id: 'hcl', c: 1e-2 }]), 2, 1e-3, 'HCl 0,01');
pr(M.pH([{ id: 'hcl', c: 1e-8 }]), 6.978, 2e-3, 'HCl 1e-8 (eau)');
pr(M.pH([{ id: 'naoh', c: 1 }]), 14, 1e-6, 'NaOH 1 mol/L');
pr(M.pH([{ id: 'hcl', c: 1 }]), 0, 1e-6, 'HCl 1 mol/L');
pr(M.pH([{ id: 'acetique-0', c: 0.1 }]), 2.88, 0.01, 'acide éthanoïque 0,1');
pr(M.pH([{ id: 'acetique-0', c: 0.05 }, { id: 'acetique-1', c: 0.05 }]), 4.757, 0.01, 'tampon équimolaire');
pr(M.pH([{ id: 'ammonium-0', c: 0.1 }]), 0.5 * (9.244 + 1), 0.01, 'NH₄Cl 0,1');
pr(M.pH([{ id: 'ammonium-1', c: 0.1 }]), 0.5 * (14 + 9.244 - 1), 0.01, 'NH₃ 0,1');
pr(M.pH([{ id: 'carbonique-1', c: 0.1 }]), 0.5 * (6.352 + 10.329), 0.02, 'NaHCO₃ : ½(pKa1 + pKa2)');
pr(M.pH([{ id: 'phosphorique-1', c: 0.1 }]), 0.5 * (2.148 + 7.199), 0.12, 'NaH₂PO₄ ≈ ½(pKa1 + pKa2)');
pr(M.pH([{ id: 'acetique-0', c: 1e-10 }]), 7, 1e-3, 'dilution extrême');
pr(M.pH([{ id: 'h2so4', c: 0.01 }]), 1.84, 0.02, 'H₂SO₄ 0,01 (2e acidité partielle)');
pr(M.pH([{ id: 'glycine-1', c: 0.1 }]), 0.5 * (2.350 + 9.778), 0.05, 'glycine : point isoélectrique');

// ── accord avec les modèles existants du site ──
for (const ph of [1e-1, 1e-3, 1e-6]) {
  pr(M.pH([{ id: 'acetique-0', c: ph }]), A.pH({ C: ph, pKas: [4.757] }), 1e-6, `accord acidesBasesModele ${ph}`);
  pr(M.pH([{ id: 'phosphorique-0', c: ph }, { id: 'naoh', c: ph / 3 }]), A.pH({ C: ph, pKas: [2.148, 7.199, 12.35], cb: ph / 3 }), 1e-6, `accord polyacide ${ph}`);
}
const corresp = { hcl: 'hcl', benz: 'benzoique', etha: 'acetique', form: 'formique' };
for (const [cle, id] of Object.entries(corresp)) {
  const pT = { acide: cle, C0: 0.1, V0: 10, Cb: 0.1 }, pS = { becher: [{ id: id === 'hcl' ? 'hcl' : id + '-0', c: 0.1 }], V0: 10, Veau: 0, burette: { id: 'naoh', c: 0.1 } };
  const sysPka = id === 'hcl' ? null : C.systeme(id).pKas[0], pk = T.ACIDES[cle].pKas[0];
  let max = 0;
  for (let V = 0; V <= 25; V += 0.25) {
    const ref = sysPka == null ? T.pHa(pT, V) : A.pHTitrage({ C0: 0.1, V0: 0.01, pKas: [sysPka], Cb: 0.1, Vb: V * 1e-3 });
    max = Math.max(max, Math.abs(M.pHTitrage(pS, V) - ref));
  }
  ok(max < 1e-6, `accord titragePhModele (${cle}) : écart ${max}`);
  if (sysPka != null) ok(Math.abs(sysPka - pk) < 0.1, `pKa voisin de la sim 119 (${cle})`);
}

// ── titrages ──
const phos = { becher: [{ id: 'phosphorique-0', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
const sP = M.sauts(M.courbe(phos, 25, 1000));
ok(sP.length === 2, `H₃PO₄ : 2 sauts visibles (${sP.map(v => v.toFixed(2))})`);
pr(sP[0], 5, 0.25, 'H₃PO₄ : 1er saut vers 5 mL'); pr(sP[1], 10, 0.25, 'H₃PO₄ : 2e saut vers 10 mL');
const cit = { becher: [{ id: 'citrique-0', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
const sC = M.sauts(M.courbe(cit, 25, 1000));
ok(sC.length === 1, `acide citrique : un seul saut (pKa rapprochés) (${sC.map(v => v.toFixed(2))})`); pr(sC[0], 15, 0.3, 'acide citrique : saut à 3 acidités');
const mel = { becher: [{ id: 'hcl', c: 0.05 }, { id: 'acetique-0', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
const sM = M.sauts(M.courbe(mel, 25, 1000));
ok(sM.length === 2, `HCl + acide éthanoïque : 2 sauts (${sM.map(v => v.toFixed(2))})`);
const nh3 = { becher: [{ id: 'ammonium-1', c: 0.1 }], V0: 10, Veau: 0, burette: { id: 'hcl', c: 0.1 } };
const cN = M.courbe(nh3, 20, 400);
ok(cN[0].pH > 10 && cN[cN.length - 1].pH < 3, 'NH₃ par HCl : pH décroissant');
pr(M.sauts(cN)[0], 10, 0.2, 'NH₃ par HCl : saut à 10 mL');
// somme des % et neutralité en chaque point
for (const q of M.courbe(phos, 25, 50)) for (const id in q.pct) pr(q.pct[id].reduce((a, b) => a + b, 0), 100, 1e-9, 'somme des % = 100');
for (const V of [0, 3, 5, 7.5, 12, 25]) {
  const g = M.regrouper(M.melange(phos, V)), h = 10 ** -M.pHTitrage(phos, V);
  let q = h - M.KE / h + g.Q; for (const x of g.sys) q += x.C * (x.s.z0 - M.fractions(h, x.s.pKas).reduce((s, a, i) => s + i * a, 0));
  ok(Math.abs(q) < 1e-12, `électroneutralité à ${V} mL (${q})`);
}
// diagnostic de la burette
ok(M.diagnosticBurette(phos, 25).ok, 'diagnostic : saut dans la burette');
ok(M.diagnosticBurette({ ...phos, becher: [{ id: 'phosphorique-0', c: 0.5 }] }, 25).raison === 'au-dela', 'diagnostic : saut au-delà de la burette');
ok(M.diagnosticBurette({ becher: [{ id: 'phenol-0', c: 1e-4 }], V0: 10, Veau: 0, burette: { id: 'naoh', c: 0.1 } }, 25).raison === 'aucun', 'diagnostic : aucun saut (phénol très dilué)');
// performance : une courbe de 500 points avec 4 espèces en moins de 300 ms
const t0 = Date.now(); M.courbe({ becher: [{ id: 'phosphorique-0', c: 0.05 }, { id: 'citrique-0', c: 0.02 }, { id: 'ammonium-0', c: 0.01 }, { id: 'edta-2', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } }, 25, 500);
ok(Date.now() - t0 < 300, `rapidité : ${Date.now() - t0} ms`);

// ── conductimétrie ──
const eau = { becher: [], V0: 10, Veau: 0, burette: { id: 'naoh', c: 0.1 } };
pr(M.conductivite(eau, 0).sigma * 1000, 0.0547, 0.002, 'eau pure : 0,055 µS/cm');
pr(M.conductivite({ becher: [{ id: 'hcl', c: 0.01 }, { id: 'naoh', c: 0.01 }], V0: 10, Veau: 0, burette: { id: 'naoh', c: 0.1 } }, 0).sigma, 0.01 * (50.0 + 76.2), 1e-4, 'NaCl 0,01 mol/L : 1,262 mS/cm');
const hclS = { becher: [{ id: 'hcl', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } };
const cH = M.courbe(hclS, 4, 400, { sigma: true });
ok(cH.manquants.length === 0, 'HCl par NaOH : toutes les λ connues');
let iMin = 0; cH.forEach((q, i) => { if (q.sigma < cH[iMin].sigma) iMin = i; });
pr(cH[iMin].V, 2, 0.02, 'HCl par NaOH : minimum de σ à l’équivalence (2 mL)');
ok(cH[0].sigma > cH[iMin].sigma && cH[400].sigma > cH[iMin].sigma, 'HCl par NaOH : courbe en V');
const acS = { becher: [{ id: 'acetique-0', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } };
const cA = M.courbe(acS, 4, 400, { sigma: true });
const pente = (a, b) => (cA[b].sigma - cA[a].sigma) / (cA[b].V - cA[a].V);
ok(pente(100, 180) > 0 && pente(260, 380) > 2 * pente(100, 180), 'acide éthanoïque par NaOH : σ croît, pente plus forte après l’équivalence');
const citS = M.courbe({ becher: [{ id: 'citrique-0', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } }, 10, 50, { sigma: true });
ok(citS.manquants.includes('C₆H₆O₇²⁻') && citS.every(q => q.sigma === null), 'acide citrique : λ de HCit²⁻ manquante, pas de σ inventée');
ok(M.courbe({ becher: [{ id: 'glycine-1', c: 0.01 }], V0: 20, Veau: 0, burette: { id: 'hcl', c: 0.1 } }, 5, 10, { sigma: true }).manquants.length > 0, 'acide aminé : λ manquante signalée');
const phS = M.courbe({ becher: [{ id: 'phosphorique-0', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } }, 6, 60, { sigma: true });
ok(phS.manquants.length === 0 && phS.every(q => q.sigma > 0), 'acide phosphorique : σ simulée');

{ // relecture du 17 déc. : un nom par espèce, sels organiques à la française
  const noms = C.ESPECES.map(e => e.nom); ok(new Set(noms).size === noms.length, 'chaque espèce versable a un nom différent');
  ok(C.espece('acetique-1').formule === 'CH₃COONa' && C.espece('phenol-1').formule === 'C₆H₅ONa' && C.espece('phosphorique-1').formule === 'NaH₂PO₄', 'formules des sels');
}
console.log(`${n - ko} / ${n} vérifications réussies`);
if (ko) process.exit(1);
