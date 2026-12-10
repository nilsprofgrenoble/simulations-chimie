// Tests de l'encart du tableur : node src/simulations/budgetDosageTableur.test.mjs
import assert from 'node:assert/strict';
import { regression } from './etalonnageModele.js';
import * as M from './budgetEtalonnageModele.js';
import * as T from './budgetDosageTableur.js';

let nb = 0; const ok = (c, m) => { assert.ok(c, m); nb++; };
const proche = (x, v, t) => Math.abs(x - v) <= t;
const REG = M.REG, F = M.F_DIL * M.V_FIOLE;
const base = { a: REG.a, b: REG.b, sr: REG.syx, n: 6, xb: REG.mx, sxx: REG.Sxx, xmin: 0.5, xmax: 4, A: M.A0, F };

// 1. Mêmes nombres que la simulation 401 sur les données de la classe (toutes les combinaisons de la simulation)
for (const n of [4, 6, 8]) for (const p of [1, 2, 3]) for (const mere of ['pesee', 'certifiee']) for (const pip of ['graduee', 'jaugee']) for (const k of ['deux', 'student']) {
  const ref = M.budget({ n, p, mere, pipette: pip, k });
  const xs = M.GAMMES[n], r = T.budgetDosage({ ...base, n: 6, p, urMere: M.MERES[mere].urel, urDil: M.urelDilution(pip), k, ...(n === 6 ? {} : { nAlt: n, xmin: xs[0], xmax: xs[n - 1] }) });
  ok(proche(r.R, ref.m, 1e-9) && proche(r.U, ref.U, 1e-9) && r.nuEff === ref.nuEff && proche(r.k, ref.k, 1e-9), `n=${n} p=${p} ${mere} ${pip} ${k} : ${r.U} / ${ref.U}`);
  ref.comps.forEach(c => ok(proche(r.comps.find(x => x.id === c.id).part, c.part, 1e-9), 'parts'));
}
// Et si : n identique, régulier ou non — gamme à 6 étalons réels = gamme régulière 0,5…4 ? (0,5 ; 1 ; 1,5 ; 2 ; 3 ; 4 n'est PAS régulière)
{
  const reel = T.budgetDosage({ ...base, p: 1, urMere: 0.006, urDil: 0.004 });
  const reg = T.budgetDosage({ ...base, p: 1, urMere: 0.006, urDil: 0.004, nAlt: 6 });
  ok(Math.abs(reel.U / reg.U - 1) < 0.05, 'gamme réelle ≈ gamme régulière');
}

// 2. Exemple Eurachem (cadmium) : u(c₀) = 0,018 avec 2 préparations
{
  const xs = [0.1, 0.3, 0.5, 0.7, 0.9].flatMap(x => [x, x, x]);
  const ys = [0.028, 0.029, 0.029, 0.084, 0.083, 0.081, 0.135, 0.131, 0.133, 0.180, 0.181, 0.183, 0.215, 0.230, 0.216];
  const r = regression(xs, ys);
  const B = T.budgetDosage({ a: r.a, b: r.b, sr: r.syx, n: 15, xb: r.mx, sxx: r.Sxx, xmin: 0.1, xmax: 0.9, A: (0.0712 + 0.0716) / 2, p: 2 });
  ok(proche(B.c0, 0.260, 0.001) && proche(B.uc, 0.018, 0.0006), `Eurachem : ${B.c0} ± ${B.uc}`);
  ok(!B.hors && B.comps.length === 2, 'pas de source non renseignée');
}

// 3. Sources non renseignées : absentes ; sources renseignées : présentes ; somme des parts = 1
{
  const r = T.budgetDosage({ ...base, p: 2, urMere: 0, urDil: 0 });
  ok(r.comps.map(c => c.id).join() === 'ech,droite', 'seules droite et échantillon');
  const r2 = T.budgetDosage({ ...base, p: 2, urMere: 0.01, urDil: 0.005 });
  ok(proche(r2.comps.reduce((t, c) => t + c.part, 0), 1, 1e-12) && r2.comps.length === 4, 'parts');
  ok(r2.U > r.U, 'plus de sources, plus d’incertitude');
  // plus de préparations ou plus d’étalons ne font jamais augmenter U
  ok(T.budgetDosage({ ...base, p: 4 }).U < T.budgetDosage({ ...base, p: 1 }).U, 'p');
  ok(T.budgetDosage({ ...base, p: 1, nAlt: 10 }).U < T.budgetDosage({ ...base, p: 1, nAlt: 4 }).U, 'n');
  ok(T.budgetDosage({ ...base, p: 1, k: 'student' }).k > 2, 'Student > 2 pour ν petit');
}

// 4. Cas limites : jamais NaN, null si calcul impossible
{
  ok(T.budgetDosage({ ...base, A: base.b - 0.1 }) === null, 'c₀ négatif');
  ok(T.budgetDosage({ ...base, a: 0 }) === null && T.budgetDosage({ ...base, a: -1 }) === null, 'pente nulle ou négative');
  ok(T.budgetDosage({ ...base, n: 2 }) === null, '2 étalons');
  ok(T.budgetDosage({ ...base, sr: NaN }) === null, 's inconnu');
  ok(T.budgetDosage({ ...base, sr: 0 }) === null, 'dispersion nulle et aucune autre source : pas d’incertitude à calculer');
  const z = T.budgetDosage({ ...base, sr: 0, urMere: 0.01 });
  ok(z && Number.isFinite(z.U) && Number.isFinite(z.nuEff), 'dispersion nulle avec une source saisie');
  ok(T.budgetDosage({ ...base, A: 5 }).hors === true, 'extrapolation signalée');
  ok(T.budgetDosage({ ...base, F: -3, p: 0 }).F === 1, 'F invalide → 1 ; p < 1 → 1');
}

// 5. Lecture des saisies
{
  ok(T.lireListe('0,537 ; 0,540\n0,533').valeurs.join() === '0.537,0.54,0.533', 'liste virgule décimale');
  ok(T.lireListe('0,537 x').erreur !== '' && T.lireListe('').erreur === '', 'liste invalide / vide');
  ok(T.lirePourcent('0,6').v === 0.006 && T.lirePourcent('').v === 0 && T.lirePourcent('-2').erreur !== '' && T.lirePourcent('abc').erreur !== '', 'pourcentages');
  ok(T.lireFacteur('20').v === 20 && T.lireFacteur('').v === 1 && T.lireFacteur('0').erreur !== '', 'facteur');
}

// 6. Couverture : Monte-Carlo du protocole complet de la simulation 401 (le calcul de l'encart doit couvrir ≈ 95 %)
{
  const gs = M.groupes(20000, { n: 6, p: 3, pipette: 'jaugee', mere: 'certifiee', k: 'student' }, 7);
  const c = M.partCouverte(gs);
  ok(c > 0.92 && c < 0.97, `couverture ${c}`);
}
console.log(`OK : ${nb} vérifications`);
