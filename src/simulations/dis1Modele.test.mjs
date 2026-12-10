import * as D from './dis1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
t(Math.abs(D.sKNO3(20) - 31.6) < 1e-9 && Math.abs(D.sKNO3(25) - 38.7) < 1e-9 && D.sKNO3(-5) === 13.3 && D.sKNO3(95) === 169, 'interpolation');
for (let T = 0; T < 80; T += 1) t(D.sKNO3(T + 1) > D.sKNO3(T), 'croissante ' + T);
t(Math.abs(D.sMolaire(20) - 316 / 101.1) < 1e-9, 'molaire');
const e = D.etat(50, 100, 20); t(e.sature && Math.abs(e.depot - 18.4) < 1e-9 && Math.abs(e.dissous - 31.6) < 1e-9, 'état saturé');
t(!D.etat(50, 100, 40).sature, 'non saturé à 40');
t(Math.abs(D.cristaux(100, 60, 20) - 78.4) < 1e-9 && D.cristaux(100, 20, 60) === 0, 'cristaux');
const c = D.concentrationsIons(D.solute('k2so4'), 0.02, 0.25); t(Math.abs(c[0][1] - 0.16) < 1e-12 && Math.abs(c[1][1] - 0.08) < 1e-12, 'bilan K2SO4');
t(D.sedissout(D.solute('kcl'), D.solvant('eau')) && !D.sedissout(D.solute('kcl'), D.solvant('heptane')) && D.sedissout(D.solute('saccharose'), D.solvant('eau')) && !D.sedissout(D.solute('saccharose'), D.solvant('heptane')), 'dissolution qualitative');
t(Math.abs(D.sSali(D.SALI.pKa) - 2 * D.SALI.s0) < 1e-9 && D.sSali(1) < 2.3 && D.sSali(7) === D.SALI.sMax, 'salicylique');
for (let p = 0; p < 9; p += 0.5) t(D.sSali(p + 0.5) >= D.sSali(p), 'pH croissant');
t(Math.abs(D.fractionBasique(3) - 0.5) < 1e-12, 'fraction');
for (let k = 0; k < 4000; k++) {
  const d = D.tirageDefi(), e2 = D.etat(d.m, d.V, d.T), bon = e2.depot > 0 ? 'sature' : 'non';
  if (bon === 'non') { t(D.diagDefi({ ...d, rep: 'non' }, NaN).ok, 'non ok'); t(!D.diagDefi({ ...d, rep: 'sature' }, NaN).ok, 'faux'); }
  else { t(D.diagDefi({ ...d, rep: 'sature' }, Number(e2.depot.toFixed(1))).ok, 'dépôt ok ' + JSON.stringify(d)); t(!D.diagDefi({ ...d, rep: 'sature' }, e2.max).ok || Math.abs(e2.max - e2.depot) < 0.5, 'piège max'); t(!D.diagDefi({ ...d, rep: 'non' }, NaN).ok, 'faux2'); }
}
console.log(`${ok} réussis, ${ko} échecs`);
let ok2 = 0;
for (let k = 0; k < 2000; k++) { const d = D.tirageSolvant(); const s = D.SOLUTES_DEFI[d.k]; if (D.diagSolvant({ ...d, rep: s.bon }).ok && !D.diagSolvant({ ...d, rep: s.bon === 'eau' ? 'heptane' : 'eau' }).ok && !D.diagSolvant(d).ok) ok2++; }
console.log('solvant', ok2 === 2000 ? 'OK' : 'ÉCHEC');
