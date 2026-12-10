// Tests du modèle « Où se cache mon incertitude ? » : node src/simulations/budgetEtalonnageModele.test.mjs
import assert from 'node:assert/strict';
import { regression } from './etalonnageModele.js';
import * as M from './budgetEtalonnageModele.js';

let nb = 0; const ok = (c, m) => { assert.ok(c, m); nb++; };
const proche = (x, v, t) => Math.abs(x - v) <= t;

// 1. Formule de la droite sur l'exemple publié Eurachem/CITAC QUAM:2012 A5 (cadmium) : c₀ = 0,260 mg/L, u(c₀) = 0,018 mg/L
{
  const xs = [0.1, 0.3, 0.5, 0.7, 0.9].flatMap(x => [x, x, x]);
  const ys = [0.028, 0.029, 0.029, 0.084, 0.083, 0.081, 0.135, 0.131, 0.133, 0.180, 0.181, 0.183, 0.215, 0.230, 0.216];
  const r = regression(xs, ys);
  ok(proche(r.a, 0.2410, 0.0005) && proche(r.b, 0.0087, 0.0005), 'Eurachem : pente et ordonnée');
  const c0 = ((0.0712 + 0.0716) / 2 - r.b) / r.a;
  const u = r.syx / r.a * Math.sqrt(1 / 2 + 1 / 15 + (c0 - r.mx) ** 2 / r.Sxx);
  ok(proche(c0, 0.260, 0.001), `Eurachem : c₀ = ${c0}`);
  ok(proche(u, 0.018, 0.0006), `Eurachem : u(c₀) = ${u}`);
  // même calcul par budget() (composantes droite + échantillon)
  const B = M.budget({ xs, p: 2, s: r.syx, a: r.a, c0 });
  ok(proche(Math.hypot(B.comps[0].urel, B.comps[1].urel) * c0, u, 1e-9), 'budget() = formule ISO 8466-1');
}

// 2. Facteur de Student
ok(proche(M.student95(4), 2.776, 0.002), 't(4)');
ok(proche(M.student95(12), 2.179, 0.002), 't(12)');
ok(proche(M.student95(1e9), 1.960, 0.001), 't(∞)');

// 3. Situation de la classe
{
  const B = M.budget();
  ok(proche(B.m, 13.50, 0.005), `masse de la classe ${B.m}`);
  ok(proche(B.s, 0.0040, 0.0002), 's(y/x) ≈ 0,004');
  ok(Math.abs(B.comps.reduce((t, c) => t + c.part, 0) - 1) < 1e-12, 'parts = 100 %');
  const top = [...B.comps].sort((x, y) => y.part - x.part)[0].id;
  ok(top === 'ech', 'la préparation unique de l’échantillon domine');
  const P3 = M.budget({ p: 3 }), J = M.budget({ pipette: 'jaugee' }), C = M.budget({ mere: 'certifiee' });
  ok(P3.U < B.U * 0.85, 'répéter les préparations réduit nettement U');
  ok(J.U > B.U * 0.94, 'la pipette jaugée ne change presque rien');
  ok(C.U < B.U * 0.92, 'l’étalon certifié réduit U');
  ok(M.budget({ n: 8 }).U < B.U && M.budget({ n: 4 }).U > B.U, 'plus d’étalons : U un peu plus petite');
  ok(M.budget({ k: 'student' }).k > 2 && M.budget({ k: 'student' }).k < 2.6, 'Student plus grand que 2 avec peu d’étalons');
  // décision : la classe ne peut pas conclure ; avec 3 préparations et l'étalon certifié, elle le peut
  ok(M.decision(B.m, B.U) === 'indecis', `classe : indécis (U = ${B.U})`);
  const best = M.budget({ p: 3, mere: 'certifiee', pipette: 'jaugee' });
  ok(M.decision(best.m, best.U) === 'conforme', `amélioré : conforme (U = ${best.U})`);
  const bestS = M.budget({ p: 3, mere: 'certifiee', pipette: 'jaugee', n: 8, k: 'student' });
  ok(M.decision(bestS.m, bestS.U) === 'conforme', `amélioré, Student, 8 étalons : conforme (U = ${bestS.U})`);
  console.log('classe : U(k=2) =', B.U.toFixed(3), 'U(Student) =', M.budget({ k: 'student' }).U.toFixed(3), 'ν_eff =', B.nuEff, 'parts', B.comps.map(c => c.id + ' ' + (100 * c.part).toFixed(0) + ' %').join(', '));
}

// 4. Écriture du résultat
{
  const e = M.ecrire(13.4987, 0.2934);
  ok(e.texte === '13,50 ± 0,29', e.texte);
  ok(M.ecrire(13.5, 1.07).texte === '13,5 ± 1,1', 'écriture 2 CS');
  ok(M.ecrire(13.5, 0) === null && M.ecrire(NaN, 1) === null, 'écriture : cas invalides');
}

// 5. Monte-Carlo : la formule et la simulation du protocole entier s'accordent, et la couverture est proche de 95 %
{
  const o = { n: 6, p: 1, pipette: 'graduee', mere: 'pesee' };
  const gs = M.groupes(20000, o, 7);
  const ms = gs.map(g => g.m), moy = ms.reduce((t, v) => t + v, 0) / ms.length;
  const sd = Math.sqrt(ms.reduce((t, v) => t + (v - moy) ** 2, 0) / (ms.length - 1));
  // incertitude-type prévue avec la dispersion VRAIE de la simulation (s = 0,004) et la pente vraie
  const prevu = M.budget({ ...o, s: M.S_VRAI, a: M.PENTE_VRAIE, c0: M.M_VRAIE / (M.F_DIL * M.V_FIOLE) }).uc;
  ok(Math.abs(sd / prevu - 1) < 0.05, `écart-type des groupes ${sd.toFixed(4)} ≈ u prévue ${prevu.toFixed(4)}`);
  ok(Math.abs(moy - M.M_VRAIE) < 0.01, 'pas de biais moyen');
  const c2 = M.partCouverte(gs), cS = M.partCouverte(M.groupes(20000, { ...o, k: 'student' }, 8));
  ok(c2 > 0.90 && c2 < 0.955, `couverture k = 2 : ${c2}`);
  ok(cS > 0.94 && cS < 0.96, `couverture Student : ${cS}`);
  ok(cS > c2, 'Student couvre mieux que k = 2 avec peu d’étalons');
  console.log('couverture k=2', (100 * c2).toFixed(1), '% ; Student', (100 * cS).toFixed(1), '%');
  // solution mère commune : 20 groupes décalés ensemble
  const com = M.groupes(20, { ...o, mereCommune: true }, 3);
  ok(com.length === 20 && com.every(g => Number.isFinite(g.m) && g.U > 0), 'groupes : valeurs finies');
}

// 6. Robustesse
ok(M.budget({ xs: [1, 1, 1] }) === null, 'gamme dégénérée');
ok(M.budget({ c0: -1 }) === null, 'c₀ négatif refusé');
ok(M.decision(13.5, 0.1) === 'conforme' && M.decision(12, 0.3) === 'nonConforme' && M.decision(13.35, 0.2) === 'indecis', 'décision');

console.log(`budgetEtalonnageModele : ${nb} tests OK`);
