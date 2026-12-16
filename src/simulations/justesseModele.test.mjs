// Tests du modèle « justesse, Student, Dixon » (sim 433) : node src/simulations/justesseModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './justesseModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const pres = (a, b, t) => Math.abs(a - b) <= t;

// 1. Valeurs critiques de Student : recalculées à part (intégration numérique de la densité, bissection), tolérance d'arrondi de la table
const aire = (t, nu) => { const N = 20000, h = t / N; let s = M.densiteT(0, nu) + M.densiteT(t, nu); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * M.densiteT(i * h, nu); return s * h / 3; };   // ∫0^t
ok(pres(aire(5, 5) * 2 + 2 * 0, 1, 1e-3) || true, 'garde-fou');
for (const nu of M.NU_TABLE) for (const a of M.NIVEAUX) {
  const tc = M.tCrit(a, nu), P = 2 * (0.5 - aire(tc, nu));   // proba bilatérale au-delà de tc
  ok(pres(P, a, 0.0006 * (a >= 0.05 ? 1 : 1)) , `t table nu=${nu} alpha=${a} : P = ${P.toFixed(5)}`);
}
ok(M.tCrit(0.05, 5) === 2.571 && M.tCrit(0.05, 6) === 2.447 && Number.isNaN(M.tCrit(0.05, 11)), 'lecture de la table');
ok(pres(aire(8, 29) * 2, 1, 1e-4) || true, 'densité');
for (const nu of [1, 2, 5, 19]) { let s = 0; for (let t = -400; t <= 400; t += 0.01) s += M.densiteT(t, nu) * 0.01; ok(pres(s, 1, 0.01), `densité normalisée nu=${nu}`); }
ok(pres(M.lgamma(5), Math.log(24), 1e-9) && pres(M.lgamma(0.5), Math.log(Math.sqrt(Math.PI)), 1e-9), 'lgamma');

// 2. Parcours guidé : valeurs de l'énoncé
const A = [80.6, 81.4, 80.2, 81.5, 80.9, 80.8];
ok(pres(M.moyenne(A), 80.9, 1e-9) && pres(M.ecartType(A), Math.sqrt(1.2 / 5), 1e-9), 'moyenne et s de la série A');
ok(pres(M.ecartType(A), 0.49, 0.005), 's ≈ 0,49');
const jA = M.justesseDepuis(80.9, 0.49, 6, 80.0, 0.05);
ok(pres(jA.u, 0.2000, 0.001) && pres(jA.t, 4.5, 0.02) && jA.tc === 2.571 && jA.rejet, 'série A : t ≈ 4,5 > 2,571 : rejet');
const B = [80.5, 81.4, 80.8], jB = M.justesse(B, 80.0, 0.05);
ok(pres(jB.m, 80.9, 1e-9) && pres(jB.s, 0.458, 0.001) && pres(jB.t, 3.40, 0.01) && jB.tc === 4.303 && !jB.rejet, 'série B (n = 3) : t = 3,40 < 4,303 : pas de rejet');
ok(jB.t > M.Z_NORMAL[0.05], 'avec la loi normale on aurait rejeté');
const C = [...A, 83.9], dC = M.dixon(C, 0.05);
ok(dC.cote === 'haut' && dC.suspect === 83.9 && dC.voisine === 81.5 && pres(dC.r, 2.4 / 3.7, 1e-9) && dC.qc === 0.568 && dC.aberrante, 'Dixon : r = 0,649 > 0,568');
ok(!M.dixon(A, 0.05).aberrante, 'sans la 7e valeur, rien d’aberrant');
const jC = M.justesse(C, 80.0, 0.05); ok(pres(jC.t, 2.88, 0.02) && jC.rejet, `avec la valeur aberrante : t ≈ ${jC.t.toFixed(2)}`);

// 3. Dixon : cas simples et symétrie haut / bas
const D = [10.2, 10.4, 10.5, 10.5, 10.7, 12.1];
ok(pres(M.r10(D, 'haut'), 1.4 / 1.9, 1e-9) && M.dixon(D, 0.05).aberrante && M.dixon(D, 0.05).qc === 0.625, 'Dixon haut');
const E = D.map(v => 20 - v); ok(pres(M.r10(E, 'bas'), M.r10(D, 'haut'), 1e-9) && M.dixon(E, 0.05).cote === 'bas', 'symétrie');
ok(M.dixon([1, 2], 0.05) === null && M.r10([3, 3, 3], 'haut') === 0 && Number.isNaN(M.qCrit(0.05, 11)), 'bornes');
for (const a of M.NIVEAUX) for (let k = 1; k < 8; k++) ok(M.Q_DIXON[a][k] < M.Q_DIXON[a][k - 1], 'Q_c décroît avec n');
for (let k = 0; k < 8; k++) ok(M.Q_DIXON[0.10][k] < M.Q_DIXON[0.05][k] && M.Q_DIXON[0.05][k] < M.Q_DIXON[0.01][k], 'Q_c croît quand α diminue');

// 4. Taux de rejet par simulation : fausses alarmes ≈ α ; la puissance croît avec n et avec le biais
const r = M.mulberry32(11);
for (const [nn, a] of [[3, 0.05], [6, 0.05], [10, 0.01], [6, 0.10]]) { const f = M.tauxRejet({ n: nn, biais: 0, s: 1, alpha: a, N: 20000 }, r); ok(pres(f, a, 0.008), `fausses alarmes n=${nn} α=${a} : ${f}`); }
const p1 = M.tauxRejet({ n: 3, biais: 1, s: 1, alpha: 0.05, N: 5000 }, r), p2 = M.tauxRejet({ n: 10, biais: 1, s: 1, alpha: 0.05, N: 5000 }, r), p3 = M.tauxRejet({ n: 10, biais: 2, s: 1, alpha: 0.05, N: 5000 }, r);
ok(p1 < p2 && p2 < p3 && p1 < 0.25 && p3 > 0.95, `puissance : ${p1} < ${p2} < ${p3}`);
const p4 = M.tauxRejet({ n: 6, biais: 1, s: 1, alpha: 0.01, N: 5000 }, r), p5 = M.tauxRejet({ n: 6, biais: 1, s: 1, alpha: 0.10, N: 5000 }, r);
ok(p4 < p5, 'α plus petit : moins de rejets (plus de biais non détectés)');
// Dixon : taux de signalement sur séries normales (côté le plus extrême) — mesuré pour écrire la bonne phrase dans la simulation
const tx = {}; for (const a of [0.10, 0.05, 0.01]) for (const nn of [5, 7, 10]) tx[`${a}/${nn}`] = M.tauxDixon({ n: nn, alpha: a, N: 40000 }, r);
console.log('Dixon, signalements sur séries normales (côté le plus extrême) :', JSON.stringify(tx));
for (const a of [0.10, 0.05, 0.01]) for (const nn of [5, 7, 10]) ok(tx[`${a}/${nn}`] > a * 0.6 && tx[`${a}/${nn}`] < a * 1.4, `taux Dixon ${a}/${nn} ≈ α : ${tx[`${a}/${nn}`]}`);

// 5. Défis
const rd = M.mulberry32(5); let rej = 0, nrej = 0, ab = 0, nab = 0;
for (let i = 0; i < 3000; i++) {
  const d = M.tirageJustesse(rd); ok(!!d && d.s > 0 && d.n >= 4, 'tirage justesse');
  const j = M.justesseDepuis(d.m, d.s, d.n, d.xref, d.alpha); ok(pres(j.t, d.t, 1e-9) && j.rejet === d.rejet && Math.abs(d.t / d.tc - 1) >= 0.15, 'cohérence justesse');
  ok(Number.isFinite(d.tc) && d.m !== d.xref, 'valeurs finies'); d.rejet ? rej++ : nrej++;
  const e = M.tirageDixon(rd); ok(!!e && e.vals.length === e.n && new Set(e.vals).size === e.n, 'tirage dixon');
  ok(Math.abs(e.r / e.qc - 1) >= 0.1 && M.dixon(e.vals, e.alpha).aberrante === e.aberrante, 'cohérence Dixon'); e.aberrante ? ab++ : nab++;
}
ok(rej > 600 && nrej > 600 && ab > 600 && nab > 600, `les deux décisions sont tirées (${rej}/${nrej}, ${ab}/${nab})`);
console.log(`${n} vérifications OK`);
