import * as M from './dopModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
for (const lam of M.LAMBDAS) for (const ind of M.INDICES) {
  const pi = M.profondeurIdeale(lam, ind); ok(M.intensiteBord(lam, ind, pi) < 1e-9, 'extinction à λ/4n'); ok(M.intensiteBord(lam, ind, 2 * pi) > 1 - 1e-9, 'p = λm/2 : en phase'); ok(M.intensiteBord(lam, ind, 0) > 1 - 1e-9, 'p=0');
  ok(Math.abs(M.lamMilieu(lam, ind) - lam / ind) < 1e-9, 'λm'); ok(Math.abs(M.ecartChemin(pi) - M.lamMilieu(lam, ind) / 2) < 1e-9, 'δ = λm/2');
  ok(M.statut(M.intensiteBord(lam, ind, pi)) === 'faible' && M.bitDe(M.intensiteBord(lam, ind, pi)) === 1, 'bit 1'); ok(M.bitDe(M.intensiteBord(lam, ind, 2 * pi)) === 0, 'bit 0 mal gravé');
  ok(Math.abs(M.intensiteSpot(0.5, lam, ind, pi) - M.intensiteBord(lam, ind, pi)) < 1e-9, 'spot au bord = bord'); ok(Math.abs(M.intensiteSpot(0, lam, ind, pi) - 1) < 1e-9 && Math.abs(M.intensiteSpot(1, lam, ind, pi) - 1) < 1e-9, 'plat ou creux seul');
  for (let p = 0; p <= 300; p += 5) { const I = M.intensiteBord(lam, ind, p); ok(I >= -1e-12 && I <= 1 + 1e-12, 'borne'); }
  ok(pi > 70 && pi < 130, 'profondeur plausible ' + pi);
}
ok(JSON.stringify(M.bitsDe([0, 0, 1, 1, 0, 1, 1])) === '[0,1,0,1,1,0]', 'bitsDe');
ok(Math.abs(M.fractionCreux([0, 1], 1, 0.5) - 0.5) < 1e-9 && Math.abs(M.fractionCreux([0, 1], 1.5, 0.3) - 1) < 1e-9 && M.fractionCreux([0, 1], 0.5, 0.3) === 0, 'fraction');
const ex = (a, b, t) => Math.abs(a - b) / b <= t;
for (let k = 0; k < 500; k++) { const d = M.tirageDefiProf(); ok(M.diagDefiProf(d, d.rep, ex).ok && M.diagDefiProf(d, d.rep * 1.05, ex).ok && !M.diagDefiProf(d, d.lam / 4, ex).ok && !M.diagDefiProf(d, d.lam / (2 * d.n), ex).ok, 'défi prof');
  const b = M.tirageDefiBits(); ok(M.diagDefiBits(b, b.bits).ok && !M.diagDefiBits(b, b.bits.map((x, i) => (i ? x : 1 - x))).ok && b.niv.length === 7 && b.bits.length === 6, 'défi bits'); }
console.log(`dopModele OK (${n} vérifications)`);
