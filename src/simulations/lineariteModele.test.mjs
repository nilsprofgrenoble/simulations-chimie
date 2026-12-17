// Tests du modèle de la simulation « Linéarité d'une méthode » (node src/simulations/lineariteModele.test.mjs)
import * as M from './lineariteModele.js';
let ok = 0, ko = 0;
const t = (cond, msg) => { if (cond) ok++; else { ko++; console.log('ÉCHEC :', msg); } };
const proche = (a, b, tol) => Math.abs(a - b) <= tol;

// 1. Loi de Fisher : valeurs de la table (risque 5 %), quantile 0,95
for (const [d1, d2, v] of [[1, 10, 4.96], [3, 10, 3.71], [4, 12, 3.26], [5, 14, 2.96], [6, 16, 2.74], [6, 8, 3.58], [6, 24, 2.51], [4, 8, 3.84], [6, 40, 2.34]])
  t(proche(M.fTable(d1, d2), v, 0.006), `Ftable(${d1};${d2}) = ${M.fTable(d1, d2)} au lieu de ${v}`);
t(proche(M.fTable(6, 16, 0.01), 4.20, 0.01), 'Ftable 1 % (6;16) ≈ 4,20');

// 2. Beer-Lambert et lumière parasite
t(M.absorbance(5, 0) === M.PENTE * 5, 'sans lumière parasite : A = k × C');
t(M.absorbance(8, 0.005) < M.PENTE * 8 && M.absorbance(8, 0.005) > 1.4, 'lumière parasite : courbure vers le bas, A(8) ≈ 1,52');
t(proche(M.absorbance(1, 0.005), M.PENTE, 0.003), 'aux faibles absorbances, effet négligeable');
t(proche(M.PENTE, 11100 / 55845, 0.001), 'k = ε / M(Fe)');

// 3. Analyse de variance : identités et cas limites
const g = M.JEU_COURBE, A = M.analyse(g.x, g.y);
t(proche(A.SCEres, A.SCElin + A.SCErep, 1e-12), 'SCE_rés = SCE_lin + SCE_rep');
t(A.ddlLin === 6 && A.ddlRep === 16 && A.N === 24 && A.p === 8, 'ddl : p − 2 = 6 ; N − p = 16');
t(proche(A.test.F, A.s2lin / A.s2rep, 1e-12), 'Fexp = s²lin / s²rep');
const u = M.analyse(M.JEU_UNE.x, M.JEU_UNE.y);
t(u && u.test === null && /répétition/.test(u.raison), 'une seule fiole par niveau : test impossible');
t(M.analyse([1, 1, 1], [0.2, 0.21, 0.2]) === null, 'un seul niveau : pas de droite');
const deux = M.analyse([1, 1, 2, 2], [0.2, 0.21, 0.4, 0.41]);
t(deux && deux.test === null, 'deux niveaux : pas de test');
// régression exacte sur une droite parfaite
const xs = [1, 2, 3, 4], ys = [0.3, 0.5, 0.7, 0.9], R = M.analyse(xs, ys);
t(proche(R.a, 0.2, 1e-12) && proche(R.b, 0.1, 1e-12) && proche(R.R2, 1, 1e-12), 'droite parfaite');
// petit jeu calculé à la main : niveaux 1,2,3 ; deux répétitions
const H = M.analyse([1, 1, 2, 2, 3, 3], [1.0, 1.2, 2.1, 2.3, 2.9, 3.1]);
// moyennes 1,1 ; 2,2 ; 3,0 ; droite des moyennes (même que sur tous les points) : a = 0,95, b = 0,2 ; ŷ = 1,15 ; 2,10 ; 3,05
// SCErep = 3 × 0,02 = 0,06 ; SCElin = 2 × (0,05² + 0,1² + 0,05²) = 0,03 ; F = (0,03/1)/(0,06/3) = 1,5
t(proche(H.a, 0.95, 1e-12) && proche(H.b, 0.2, 1e-12), 'jeu à la main : a = 0,95, b = 0,2');
t(proche(H.SCErep, 0.06, 1e-12) && proche(H.SCElin, 0.03, 1e-12) && proche(H.test.F, 1.5, 1e-9), 'jeu à la main : F = 1,5');

// 4. Jeux du parcours guidé (valeurs citées dans les textes)
t(A.test.rejet && A.test.F > 10, `jeu courbé : rejet net (F = ${A.test.F})`);
t(A.R2 > 0.999, `jeu courbé : R² > 0,999 (${A.R2})`);
const e = A.niveaux.map(n => n.ecart);
t(e[0] < 0 && e[7] < 0 && e[3] > 0 && e[4] > 0, 'résidus en arche');
t(M.nbs(A.s2lin, 2) === '0,00040' && M.nbs(A.s2rep, 2) === '0,000025', `s² arrondies (${M.nbs(A.s2lin, 2)} ; ${M.nbs(A.s2rep, 2)})`);
t(M.sci(A.s2lin) === '4,0 × 10⁻⁴' && M.sci(A.s2rep) === '2,5 × 10⁻⁵', `notation scientifique (${M.sci(A.s2lin)} ; ${M.sci(A.s2rep)})`);
t(M.domaineLineaire(g.x, g.y) === 6, 'domaine de linéarité du jeu courbé : 1 à 6 mg/L');
const F = M.analyse(M.JEU_FORT.x, M.JEU_FORT.y);
t(!F.test.rejet && F.R2 < A.R2 - 0.002, `jeu dispersé : pas de rejet et R² plus petit (F = ${F.test.F}, R² = ${F.R2})`);
t(M.JEU_UNE.x.length === 8, 'jeu à une fiole : 8 mesures');

// 5. Taux de rejet : risque α et puissance
const lin = M.tauxRejet({ n: 3, sigma: 0.006, s: 0 }, 2000, M.rng(5)).taux;
t(lin > 0.035 && lin < 0.065, `méthode linéaire : ≈ 5 % de rejets à tort (${lin})`);
const lin1 = M.tauxRejet({ n: 3, sigma: 0.006, s: 0, alpha: 0.01 }, 2000, M.rng(6)).taux;
t(lin1 > 0.003 && lin1 < 0.02, `risque 1 % : ≈ 1 % (${lin1})`);
const fortT = M.tauxRejet({ n: 3, sigma: M.SIG_FORT, s: M.S_PARASITE }, 1000, M.rng(7)).taux;
const faibleT = M.tauxRejet({ n: 3, sigma: M.SIG_FAIBLE, s: M.S_PARASITE }, 1000, M.rng(7)).taux;
t(faibleT > 0.97 && fortT < 0.25, `puissance : faible dispersion ${faibleT}, forte ${fortT}`);

// 6. Défis
let nD = 0, okD = 0;
for (let k = 0; k < 300; k++) {
  const d = M.tirageDomaine(M.rng(100 + k));
  nD++;
  const ds = M.domaines(d.x, d.y);
  const bon = ds.filter(e2 => e2.cMax <= d.L).every(e2 => !e2.A.test.rejet) && ds.filter(e2 => e2.cMax > d.L).every(e2 => e2.A.test.rejet);
  if (bon && d.L >= 5 && d.L <= 8) okD++;
}
t(okD === nD, `défi domaine : ${okD}/${nD} tirages cohérents`);
let nR = 0, okR = 0, t0 = Date.now();
for (let k = 0; k < 12; k++) {
  const d = M.tirageRepetitions(M.rng(500 + k));
  if (!d) continue;
  nR++;
  const i = M.CHOIX_N.indexOf(d.nBon);
  if (i > 0 && d.taux[i] >= M.CIBLE && d.taux.slice(0, i).every(x => x < M.CIBLE - 0.05)) okR++;
}
t(nR >= 10 && okR === nR, `défi répétitions : ${okR}/${nR} (${Date.now() - t0} ms pour 12 tirages)`);
// la puissance augmente avec n (même scénario)
const d2 = M.tirageRepetitions(M.rng(900));
t(d2 && d2.taux.every((x, i) => i === 0 || x >= d2.taux[i - 1] - 0.03), 'puissance croissante avec n');

// 7. Mise en forme
t(M.nbs(0.99946, 4) === '0,9995' && M.nbf(-0.012, 3) === '−0,012', 'nombres');
t(M.sci(3.6e-5) === '3,6 × 10⁻⁵' && M.sci(9.96e-5) === '1,0 × 10⁻⁴', 'sci arrondi');
console.log(`${ok} vérifications réussies, ${ko} échec(s).`);
if (ko) process.exit(1);
