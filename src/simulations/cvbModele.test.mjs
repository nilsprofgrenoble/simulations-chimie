import * as M from './cvbModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
ok(pres(M.celerite(90, 1), 300), 'v = racine(T/mu)'); ok(pres(M.celerite(160, 4), 200), 'v grosse corde'); ok(pres(M.celerite(40, 0.5), Math.sqrt(80000)), 'v fine');
ok(pres(M.f1De(0.6, 300), 250), 'f1'); ok(pres(M.fMode(3, 0.6, 300), 750), 'f3 = 3 f1'); ok(pres(M.lambdaMode(2, 0.6), 0.6), 'lambda2 = L');
for (const L of [0.3, 0.6, 0.8]) for (const v of [200, 300]) for (let k = 1; k <= 6; k++) ok(pres(M.fMode(k, L, v) * M.lambdaMode(k, L), v), 'v = lambda f');
ok(M.f1De(0.3, 300) > M.f1De(0.6, 300) && M.f1De(0.6, 300) > M.f1De(0.6, 200), 'f1 augmente quand L diminue ou T augmente');
ok(M.celerite(90, 4) < M.celerite(90, 1), 'corde plus grosse : v plus petite');
// corde pincée : conditions aux limites, forme initiale triangulaire, périodicité
for (const p of [0.15, 0.25, 0.5]) {
  const o = { L: 0.6, v: 300, p, h: 2 };
  ok(Math.abs(M.pincee(0, 0.003, o, 60)) < 1e-9 && Math.abs(M.pincee(0.6, 0.003, o, 60)) < 1e-9, 'extrémités fixes');
  ok(Math.abs(M.pincee(p * 0.6, 0, o, 400) - 2) < 0.02, 'sommet du triangle à p·L, hauteur h');
  const T1 = 1 / M.f1De(0.6, 300); for (const x of [0.1, 0.27, 0.45]) ok(Math.abs(M.pincee(x, 0.37 * T1, o) - M.pincee(x, 0.37 * T1 + T1, o)) < 1e-9, 'périodique de période 1/f1');
}
// spectre : pincer au milieu supprime les harmoniques pairs ; pincer au tiers supprime le rang 3
const s5 = M.spectre(0.5, 8); ok(s5[1] < 1e-9 && s5[3] < 1e-9 && s5[0] > s5[2], 'milieu : rangs pairs absents'); const s3 = M.spectre(1 / 3, 8); ok(s3[2] < 1e-9, 'tiers : rang 3 absent');
ok(M.spectre(0.12, 8)[1] > 0.1 * M.spectre(0.12, 8)[0], 'près du bout : harmonique 2 présent');
// défis
for (const c of M.COMBOS_CHEVALET) { const L = c.v / (2 * c.f); ok(L >= 0.2 && L <= 0.8, `L du défi 1 dans la plage ${c.v}/${c.f}`); const d = { ...c, Lcm: Math.round(100 * L) }; ok(M.diagChevalet(d, d.Lcm).ok, 'bonne valeur acceptée'); ok(M.diagChevalet(d, Math.round(d.Lcm * 1.06)).ok === (Math.abs(Math.round(d.Lcm * 1.06) / (100 * L) - 1) <= 0.06), 'tolérance'); ok(!M.diagChevalet(d, Math.round(d.Lcm * 1.3)).ok, 'trop long refusé'); ok(!M.diagChevalet(d, Math.round(d.Lcm * 0.7)).ok, 'trop court refusé'); }
for (let i = 0; i < 300; i++) { const t = M.tirageFuseaux(); ok(t.f <= 2000 && t.f1 * t.n === t.f && Math.abs(t.v - 2 * t.L * t.f1) < 1e-9, 'tirage fuseaux'); ok(M.diagF1(t, String(t.f1).replace('.', ',')).ok, 'f1 accepté'); ok(M.diagF1(t, String(t.f)).ok === false, 'f refusé'); ok(M.diagF1(t, String(t.f1 * 1.025)).ok, 'tolérance 3 %'); ok(!M.diagF1(t, String(t.f1 * t.n * t.n)).ok, 'f1 × n refusé'); }
for (let i = 0; i < 100; i++) { const t = M.tirageChevalet(); ok(M.COMBOS_CHEVALET.some(c => c.v === t.v && c.f === t.f), 'tirage chevalet'); }
// la résonance de 327 est bien aux f_n du monocorde (réutilisation du modèle)
import * as O from './ostModele.js'; const o = { L: 0.6, v: 300 };
for (const k of [1, 2, 3, 4]) { const m = O.modeProche(M.fMode(k, 0.6, 300), o); ok(m.ok && m.n === k, `mode ${k} reconnu`); }
console.log(`cvbModele OK (${n} vérifications)`);
