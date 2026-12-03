import assert from 'node:assert/strict';
import * as C from './capteurModele.js';
const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const { A, B } = C.CAPTEURS;

// seringue : 30 mL à 100 kPa
close(C.pDeV(30), 100); close(C.pDeV(15), 200); close(C.pDeV(100), 30); close(C.vDeP(70), 3000 / 70);

// caractéristique affine dans l'étendue, valeurs du parcours
close(C.tension(A, 20), 0.60); close(C.tension(A, 120), 4.60); close(C.tension(A, 70), 2.60); close(C.tension(A, 86), 3.24);
close(C.tension(A, 40), 1.40); close(C.tension(A, 100), 3.80);
close(C.pDeU(A, 2.60), 70); close(C.pDeU(A, 3.24), 86);
close(C.tension(B, 0), 0.10); close(C.tension(B, 220), 4.50); close(C.tension(B, 150), 3.10);
// saturation : continue, croissante, bornée
for (const c of [A, B]) {
  let prev = -Infinity;
  for (let p = 0; p <= 260; p += 0.5) { const u = C.tension(c, p); assert.ok(u > prev, `croissante ${c.id} ${p}`); prev = u; assert.ok(u <= C.lineaire(c, c.pMax) + c.margeH + 1e-9); }
  close(C.tension(c, c.pMax + 1e-7), C.tension(c, c.pMax), 1e-6);
}
assert.ok(C.tension(A, 200) < 4.80 && C.tension(A, 200) > 4.75, 'A sature vers 4,8 V');
assert.ok(C.tension(A, 160) - C.tension(A, 120) < 0.2, 'au-delà de 120 kPa la sortie ne monte presque plus');
// incertitudes du parcours
close(C.uP(0.010, A.a), 0.25); close(C.uP(0.010, B.a), 0.50);

// bruit borné, lecture au centième
for (let p = 0; p <= 220; p += 0.37) { assert.ok(Math.abs(C.bruit(p)) <= 0.006 + 1e-12); const l = C.lectureU(A, p); close(l, Math.round(l * 100) / 100, 1e-12); }
// droite des moindres carrés sur un relevé : sensibilité retrouvée à 1 % près
const rel = [35, 50, 65, 80, 95, 110].map(p => ({ p, u: C.lectureU(A, p) }));
const d = C.droite(rel); assert.ok(Math.abs(d.a - 0.040) < 0.0004 && Math.abs(d.b + 0.20) < 0.03, JSON.stringify(d));
assert.equal(C.droite([{ p: 1, u: 1 }]), null);
assert.ok(C.releveSuffisant(rel)); assert.ok(!C.releveSuffisant(rel.slice(0, 4))); assert.ok(!C.releveSuffisant([40, 45, 50, 55, 60].map(p => ({ p, u: 0 }))));
assert.equal(C.RELEVE_DEFAUT.length, 6);

// défi 1 : 5 000 tirages, données cohérentes et diagnostics
const N = Number(process.env.TIRAGES_N || 5000);
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < N; i++) {
  const t = C.tirageDefiP(rnd);
  assert.ok(t.u1 >= 0.1 && t.u2 <= 4.8 && t.u > t.u1 && t.u < t.u2, JSON.stringify(t));
  assert.ok(t.p > t.p1 && t.p < t.p2);
  // la réponse arrondie à 3 chiffres significatifs est acceptée ; les pièges sont refusés
  const r3 = v => Number(v.toPrecision(3));
  for (const k of ['sens', 'p', 'up']) assert.ok(C.diagDefiP({ ...t, rep: { [k]: String(r3(t[k])) } }, k).ok, `${k} ${t[k]}`);
  // un élève qui arrondit la sensibilité à 2 CS (exacte ici) puis calcule P est jugé juste
  const s2 = Number(t.sens.toPrecision(2)); assert.ok(C.accepteRel(t.p1 + (t.u - t.u1) / s2, t.p, C.TOL_DEFI.p));
  assert.ok(!C.diagDefiP({ ...t, rep: { sens: String(1 / t.sens) } }, 'sens').ok);
  assert.ok(!C.diagDefiP({ ...t, rep: { up: String(t.uU * t.sens) } }, 'up').ok);
  assert.ok(!C.diagDefiP({ ...t, rep: { p: String(t.u / t.sens) } }, 'p').ok || C.accepteRel(t.u / t.sens, t.p, C.TOL_DEFI.p) === true);
  assert.ok(!C.diagDefiP({ ...t, rep: { p: 'abc' } }, 'p').ok);
}
// défi 2 : un seul capteur convient, les deux autres échouent chacun pour une raison
for (let i = 0; i < N; i++) {
  const t = C.tirageDefiChoix(rnd);
  const bons = t.capteurs.filter(c => c.pMax >= t.pb && c.pMin <= t.pa && t.uU / c.s <= t.umax + 1e-9);
  assert.equal(bons.length, 1, JSON.stringify(t)); assert.ok(bons[0].ok);
  for (const c of t.capteurs) { assert.ok(c.s * c.pMax <= 5000 && c.s * c.pMax >= 3000); assert.ok(C.diagDefiChoix({ ...t, choix: c.lettre }).ok === c.ok); }
  assert.ok(!C.diagDefiChoix({ ...t, choix: null }).ok);
}
// lecture des nombres
assert.equal(C.lireNb('2,5'), 2.5); assert.equal(C.lireNb('2e-3'), 0.002); assert.equal(C.lireNb('2×10^-3'), 0.002); assert.ok(isNaN(C.lireNb('')));
console.log('capteurModele : OK');
