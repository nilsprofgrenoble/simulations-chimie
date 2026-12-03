import assert from 'node:assert/strict';
import * as M from './torModele.js';
const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

// capteur et CAN (quantum = pleine échelle / (2ⁿ − 1))
close(M.Q, 3.3 / 4095); close(M.uDeT(8), 0.58); assert.equal(M.nDeT(8), 720);
assert.ok(Math.abs(M.tDeN(720) - 8.02) < 0.005);
assert.ok(Math.abs(M.Q / M.S_T - 0.0806) < 0.0001);            // résolution en température ≈ 0,08 °C
assert.equal(M.nDeU(-1), 0); assert.equal(M.nDeU(10), 4095);
assert.ok(M.alarme(8.2, 8) && !M.alarme(7.8, 8));
for (let s = 0; s < 500; s += 0.37) assert.ok(Math.abs(M.bruit(s)) <= 0.13 + 1e-9);

// bain : montée, régulation à un seuil (beaucoup de commutations), à deux seuils (moins de commutations, oscillation plus grande)
const un = M.simuler({ P: 500, regle: { type: 'un', c: 37 }, duree: 2400 }), b1 = M.bilan(un, 900);
const d5 = M.simuler({ P: 500, regle: { type: 'deux', bas: 36.5, haut: 37.5 }, duree: 2400 }), b2 = M.bilan(d5, 900);
const d10 = M.simuler({ P: 500, regle: { type: 'deux', bas: 36, haut: 38 }, duree: 2400 }), b3 = M.bilan(d10, 900);
assert.ok(b1.parHeure > 200 && b1.amplitude < 0.5, `un seuil ${b1.parHeure} ${b1.amplitude}`);
assert.ok(b2.parHeure < 40 && b2.parHeure > 20 && b2.amplitude > 1.2, `±0,5 ${b2.parHeure} ${b2.amplitude}`);
assert.ok(b3.parHeure < b2.parHeure && b3.amplitude > b2.amplitude);
assert.ok(b2.Tmax > 37.5 && b2.Tmin < 36.5 + 0.1, 'dépassement dû au retard de la sonde');
// plus de puissance : montée plus rapide, dépassement plus grand
const p1000 = M.bilan(M.simuler({ P: 1000, regle: { type: 'deux', bas: 36.5, haut: 37.5 }, duree: 2400 }), 900);
assert.ok(M.dateAtteinte(M.simuler({ P: 1000, regle: { type: 'un', c: 37 } }), 37) < M.dateAtteinte(un, 37));
assert.ok(p1000.Tmax > b2.Tmax + 0.4);
// consigne plus haute : l'eau refroidit plus vite, le relais se remet en marche plus souvent
const c45 = M.bilan(M.simuler({ P: 500, regle: { type: 'deux', bas: 44.5, haut: 45.5 }, duree: 2400 }), 900);
assert.ok(c45.parHeure > b2.parHeure);
// montée de 20 à 37 °C : C ΔT / P ≈ 142 s (pertes faibles), un peu plus avec les pertes
const t37 = M.dateAtteinte(un, 37); assert.ok(t37 > 140 && t37 < 170, `${t37}`);

// défi 1
let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 2000; i++) {
  const d = M.tirageDefiN(rnd);
  assert.ok(d.n > 0 && d.n < 4095);
  assert.ok(M.diagDefiN({ ...d, rep: String(Math.round(d.n)) }).ok);
  assert.ok(!M.diagDefiN({ ...d, rep: String(d.u) }).ok);
  assert.ok(!M.diagDefiN({ ...d, rep: String(Math.round(d.u * 4095 / 5)) }).ok);
  assert.ok(!M.diagDefiN({ ...d, rep: 'x' }).ok);
}
// défi 2 : chaque tirage a au moins une solution, et des seuils centrés trop écartés échouent
for (let i = 0; i < Number(process.env.TIRAGES_N ? 20 : 60); i++) {
  const d = M.tirageDefiSeuils(rnd);
  let trouve = null;
  for (let e = 0.2; e <= 2 * d.tol && !trouve; e += 0.2) { const bas = Math.round((d.c - e / 2) * 10) / 10, haut = Math.round((d.c + e / 2) * 10) / 10; if (M.diagDefiSeuils({ ...d, bas, haut }).ok) trouve = [bas, haut]; }
  assert.ok(trouve, JSON.stringify(d));
  assert.ok(!M.diagDefiSeuils({ ...d, bas: d.c - 3 * d.tol, haut: d.c + 3 * d.tol }).ok);
  assert.ok(!M.diagDefiSeuils({ ...d, bas: d.c + 1, haut: d.c }).ok);
}
console.log('torModele : OK');
