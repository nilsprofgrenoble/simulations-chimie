import assert from 'node:assert/strict';
import * as M from './ajoutsDosesModele.js';
const pr = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} : ${a} ≠ ${b}`);

// conversions teneur ↔ concentration de la fiole
pr(M.c0DeTeneur(1450, 0.7), 10.15, 1e-12, 'C0');
pr(M.teneurDeC0(10.15, 0.7), 1450, 1e-12, 'teneur');
// sans perturbation ni bruit, les ajouts retrouvent C0 à 0,1 mV de résolution près
const C0 = M.c0DeTeneur(1450, 0.7);
let r = M.deuxMethodes({ teneur: 1450, m: 0.7 });
pr(r.ppmAjouts, 1450, 0.01, 'ajouts sans perturbation'); pr(r.ppmEtal, 1450, 0.01, 'étalonnage sans perturbation');
assert.ok(Math.abs(r.aj.rapportB - 1) < 0.03, `ordonnée / Vtot,i ${r.aj.rapportB}`);
// matrice proportionnelle (f) : l’étalonnage externe est faux de (1 − f), les ajouts restent justes
r = M.deuxMethodes({ teneur: 1450, m: 0.7, f: 0.3 });
pr(r.ppmEtal, 1450 * 0.7, 0.01, 'étalonnage avec matrice'); pr(r.ppmAjouts, 1450, 0.02, 'ajouts avec matrice');
// espèce invisible (g) : les deux méthodes donnent (1 − g) ; l’hydrolyse corrige
r = M.deuxMethodes({ teneur: 2500, m: 0.4, g: 0.4 });
pr(r.ppmEtal, 1500, 0.01, 'étalonnage espèce invisible'); pr(r.ppmAjouts, 1500, 0.02, 'ajouts espèce invisible');
r = M.deuxMethodes({ teneur: 2500, m: 0.4, g: 0.4, hydrolyse: true });
pr(r.ppmEtal, 2500, 0.01, 'étalonnage hydrolysé'); pr(r.ppmAjouts, 2500, 0.02, 'ajouts hydrolysé');
// ordre de grandeur : ΔE pour doubler la concentration = S·log 2
const e1 = M.potentiel(5), e2 = M.potentiel(10);
pr(e2 - e1, M.S_DEF * Math.log10(2), 1e-12, 'doublement');
assert.ok(M.potentiel(10) < M.potentiel(5), 'E diminue quand [F-] augmente');
// valeurs de la série du guidé (sans bruit) : E décroît strictement
const Es = M.serieAjouts({ C0, vets: M.VETS_GUIDE }); for (let i = 1; i < Es.length; i++) assert.ok(Es[i] < Es[i - 1]);
// jeu de données de la correction 2025-26 (Fluocaril, pente −57,71 de l’étalonnage) : 2351 ppm
const vets = [0, 0.1, 0.35, 0.65, 1.3], Ef = [72, 55, 35, 23, 7];
const af = M.analyseAjouts(vets, Ef, { S: -57.708 }); pr(M.teneurDeC0(af.C0, 0.4184), 2351.26, 2e-4, 'Fluocaril 2025-26');
pr(af.rapportB, 0.9156, 1e-3, 'rapport b / Vtot,i');
const ap = M.analyseAjouts(vets, [70, 54, 34, 22, 7], { S: -57.708 }); pr(M.teneurDeC0(ap.C0, 0.7206), 1484.4, 2e-4, 'Parodontax 2025-26');
// robustesse
assert.equal(M.analyseAjouts([0, 1], [1, 2]), null);
assert.equal(M.analyseAjouts([0, 0.1, 0.2], [70, 60, 50], { S: 58 }), null);
assert.equal(M.analyseAjouts([0, 0.1, 0.2], [70, 70, 70]), null);
// bruit : dispersion plausible, moyenne autour de la valeur
const rnd = M.mulberry32(3); let s = 0; const N = 400;
for (let i = 0; i < N; i++) s += M.deuxMethodes({ teneur: 1450, m: 0.7, bruit: 0.15, rnd }).ppmAjouts;
pr(s / N, 1450, 0.01, 'moyenne avec bruit');
// défi diagnostic : le diagnostic jugé sur les valeurs affichées retrouve le cas, sur 3000 tirages
const rd = M.mulberry32(11); const cmp = { ok: 0, matrice: 0, invisible: 0 };
for (let i = 0; i < 3000; i++) { const d = M.tirageDefiDiagnostic(rd); assert.equal(M.diagnostic(d), d.cas, JSON.stringify(d)); cmp[d.cas]++; }
assert.ok(cmp.ok > 400 && cmp.matrice > 400 && cmp.invisible > 400, JSON.stringify(cmp));
// défi teneur : la valeur attendue est proche de la vraie teneur (< 5 %, bruit de 0,15 mV ; la pente affichée est arrondie à 3 chiffres significatifs)
for (let i = 0; i < 2000; i++) { const d = M.tirageDefiTeneur(rd); assert.ok(Math.abs(d.vrai / d.teneur - 1) < 0.05, `défi teneur ${d.vrai} / ${d.teneur}`); assert.ok(d.Es.every(Number.isFinite)); }
// lecture du bloc du classeur
const bloc = 'Vet (mL)\tE (mV)\n0\t72\n0,1\t55\n0,35\t35\n0,65\t23\n1,3\t7\n\nParamètre\tValeur\nVech (mL)\t10\nVtampon (mL)\t10\nCet (mg/L)\t1000,03\nS (mV par décade)\t-57,71\nMasse de dentifrice (g)\t0,4184\nVolume de la fiole (mL)\t100\n';
const l = M.lireBloc(bloc);
assert.deepEqual(l.vets, [0, 0.1, 0.35, 0.65, 1.3]); assert.deepEqual(l.Es, [72, 55, 35, 23, 7]);
assert.equal(l.param.Vech, 10); assert.equal(l.param.Cet, 1000.03); assert.equal(l.param.S, -57.71); assert.equal(l.param.m, 0.4184); assert.equal(l.param.Vfiole, 100);
assert.ok(M.diagnosticBloc(l).ok);
assert.ok(!M.diagnosticBloc(M.lireBloc('0\t70\n0,1\t60')).ok);
assert.ok(!M.diagnosticBloc(M.lireBloc('0,1\t70\n0,2\t60\n0,3\t50')).ok);
assert.ok(!M.diagnosticBloc(M.lireBloc('0\t70\n0,3\t60\n0,2\t50')).ok);
assert.ok(!M.diagnosticBloc(M.lireBloc('0\t50\n0,1\t60\n0,2\t70')).ok);
console.log('ajoutsDosesModele : tout est juste');
