// node src/simulations/bcinModele.test.mjs
import * as M from './bcinModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));

// loi intégrée : vérification par intégration numérique (Runge-Kutta 4)
for (const [a, b, Tc] of [[0.1, 0.005, 25], [0.05, 0.005, 15], [0.01, 0.01, 35], [0.005, 0.01, 45], [0.2, 0.005, 40]]) {
  const k = M.kDe(Tc); let x = 0; const h = 0.01;
  const f = y => k * (a - y) * (b - y);
  for (let t = 0; t < 200 - 1e-9; t += h) { const k1 = f(x), k2 = f(x + h * k1 / 2), k3 = f(x + h * k2 / 2), k4 = f(x + h * k3); x += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; }
  ok(proche(M.avancement(a, b, k, 200), x, 1e-6), `avancement ${a} ${b} ${Tc}`);
  const t12 = M.tDemi(a, b, k);
  ok(proche(M.ho(a, b, k, t12), Math.min(a, b) === b ? b / 2 : NaN, 1e-9) || a < b, `t½ ${a} ${b}`);
}
// Arrhenius
ok(proche(M.kDe(25), 0.11), 'k(25)');
ok(M.kDe(35) / M.kDe(25) > 1.7 && M.kDe(35) / M.kDe(25) < 1.9, 'facteur 10 °C ≈ 1,8 pour 45 kJ/mol');
ok(proche(M.eaDeDeux(20, M.kDe(20), 40, M.kDe(40)), M.EA, 1e-9), 'Ea retrouvée');
// parcours
const t12 = M.parcT12();
ok(t12 > 60 && t12 < 68, `t½ du parcours ≈ 64 s (${t12})`);
ok(Math.abs(M.LN2 / t12 / M.PARC.a - M.K25) / M.K25 < 0.05, 'k retrouvé à moins de 5 % par la dégénérescence');
// conductivité : σ₀ ≈ 1,24 mS/cm, σ∞ ≈ 0,455 mS/cm ; relation inverse
ok(proche(M.sigma(0.1, 0.005, M.K25, 0), 1.2405, 1e-3), 'σ0');
ok(proche(M.hoDeSigma(M.sigma(0.1, 0.005, M.K25, 40), 0.005), M.ho(0.1, 0.005, M.K25, 40), 1e-9), 'σ → [HO⁻]');
// robustesse
ok(M.avancement(0.1, 0.005, M.K25, 1e9) <= 0.005 && Number.isFinite(M.avancement(0.2, 0.005, M.kDe(45), 1e7)), 'grand t');
ok(M.avancement(0, 0.005, 0.1, 10) === 0 && Number.isNaN(M.tFraction(0.1, 0.005, 0.1, 0)), 'cas limites');
ok(M.cs(0.0108, 2) === '0,011' && M.cs(426, 2) === '430' && M.cs(1.24, 3) === '1,24', 'cs');
// défis : bornes et tolérance
const r = M.hasard(7);
for (let i = 0; i < 500; i++) {
  const d = M.tirageLoi(r);
  ok(d.t12 > 10 && d.t12 < 600 && Number.isFinite(M.reponseLoi(d)), 'tirage loi');
  // lecture décalée de 5 % : la réponse reste à moins de 10 % (tolérance du défi)
  const v = M.reponseLoi(d), v2 = M.reponseLoi(d, d.t12 * 1.05);
  ok(Math.abs(v2 - v) / v < 0.1, 'tolérance lecture');
  const A = M.tirageArr(r);
  ok(Math.abs(A.vrai * 1000 - A.Ea) / A.Ea < 0.01, `Ea défi ${A.Ea} ${A.vrai}`);
  // calcul avec deux points extrêmes (arrondis à 3 CS) : à moins de 3 %
  const e2 = M.eaDeDeux(A.pts[0].T, A.pts[0].k, A.pts[3].T, A.pts[3].k) / 1000;
  ok(Math.abs(e2 - A.vrai) / A.vrai < 0.03, 'Ea deux points');
}
console.log(`${n - ko} / ${n} vérifications OK`);
if (ko) process.exit(1);
