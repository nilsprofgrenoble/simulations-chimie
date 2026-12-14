// Tests du modèle de la simulation 429 : node src/simulations/torTstlModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './torTstlModele.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const run = (regle, P = 40) => { const sim = M.simuler({ P, regle }); return { sim, b: M.bilan(sim) }; };

// ── valeurs utilisées dans le parcours guidé (écrites en dur dans la simulation : à garder cohérentes) ──
const un = run({ type: 'un', c: 30 }), d1 = run({ type: 'deux', bas: 29, haut: 31 }), d05 = run({ type: 'deux', bas: 29.5, haut: 30.5 });
const d2 = run({ type: 'deux', bas: 28, haut: 32 }), dnc = run({ type: 'deux', bas: 30, haut: 32 });
const p80 = run({ type: 'deux', bas: 29, haut: 31 }, 80), p25 = run({ type: 'deux', bas: 29, haut: 31 }, 25);
// un seuil : relais qui claque (plusieurs centaines de mises en marche par heure), température très proche du seuil
ok(un.b.parHeure > 100, `un seuil : beaucoup de mises en marche (${un.b.parHeure})`);
ok(un.b.amplitude < 0.5, 'un seuil : oscillation très petite');
// deux seuils : très peu de mises en marche, oscillation plus grande ; elle croît avec l'écart des seuils
ok(d1.b.parHeure < 15 && d05.b.parHeure < 30, 'deux seuils : peu de mises en marche');
ok(d05.b.amplitude < d1.b.amplitude && d1.b.amplitude < d2.b.amplitude, 'amplitude croissante avec l’écart');
ok(d05.b.parHeure > d1.b.parHeure && d1.b.parHeure >= d2.b.parHeure, 'mises en marche décroissantes avec l’écart');
// retard de la sonde : l'enceinte dépasse le seuil haut et passe sous le seuil bas
ok(d1.b.Tmax > 31 && d1.b.Tmin < 29, 'dépassements dus à l’inertie de la lampe');
// seuils centrés : moyenne ≈ consigne (± 0,3) ; seuils non centrés : moyenne décalée vers le haut
ok(Math.abs(d1.b.Tmoy - 30) < 0.3, `seuils centrés : moyenne ${d1.b.Tmoy}`);
ok(dnc.b.Tmoy > 30.8, `seuils 30 et 32 : moyenne ${dnc.b.Tmoy}`);
// puissance : montée plus rapide, dépassement plus grand
ok(M.dateAtteinte(p80.sim, 29) < M.dateAtteinte(d1.sim, 29) && M.dateAtteinte(d1.sim, 29) < M.dateAtteinte(p25.sim, 29), 'montée plus rapide avec la puissance');
ok(p80.b.Tmax - 31 > d1.b.Tmax - 31 && d1.b.Tmax >= p25.b.Tmax, 'dépassement croissant avec la puissance');
// la lampe de 25 W et de 40 W atteignent bien 30 °C ; une température d'équilibre impossible n'est pas proposée
ok(M.TA + 25 / M.KP > 35, 'P = 25 W peut maintenir 35 °C');
// la période mesurée est cohérente avec le nombre de mises en marche
ok(Math.abs(d1.b.periode - 3600 / d1.b.parHeure) / d1.b.periode < 0.35, 'période ≈ 3 600 / N par heure');

// ── robustesse ──
ok(M.regleValide('un', NaN, 0, 0) === null && M.regleValide('un', 30) !== null && M.regleValide('un', 90) === null, 'règle à un seuil');
ok(M.regleValide('deux', 0, 31, 29) === null && M.regleValide('deux', 0, 29, 31) !== null && M.regleValide('deux', 0, 10, 31) === null, 'règle à deux seuils');
ok(M.lireNb('29,5') === 29.5 && M.lireNb('') !== M.lireNb('0') && Number.isNaN(M.lireNb('abc')), 'lecture des nombres (virgule)');
for (const r of [d1, un, p80]) ok(r.sim.images.every(f => Number.isFinite(f.T) && Number.isFinite(f.m) && (f.y === 0 || f.y === 1)), 'pas de NaN, commande 0 ou 1');

// ── défi : 300 tirages, tous faisables ; le diagnostic distingue les cas ──
let cas = { ok: 0, bande: 0, commute: 0, deux: 0 };
for (let i = 0; i < 300; i++) {
  const d = M.tirageDefi(Math.random);
  const s = M.solutionCentree(d);
  ok(s && s.r.parHeure <= d.maxH, 'tirage faisable');
  const bon = M.diagDefi({ ...d, bas: s.bas, haut: s.haut });
  ok(bon.ok, `la solution proposée est acceptée (${JSON.stringify(d)})`);
  cas.ok++;
}
const d = { c: 30, tol: 1, maxH: 12, P: 40, bas: NaN, haut: NaN };
ok(!M.diagDefi(d).ok && /deux seuils/.test(M.diagDefi(d).msg), 'seuils non écrits');
ok(/supérieur/.test(M.diagDefi({ ...d, bas: 31, haut: 29 }).msg), 'seuils inversés');
const trop = M.diagDefi({ ...d, bas: 29.9, haut: 30.1 }); ok(!trop.ok && /écartez/.test(trop.msg), 'seuils trop proches : trop de mises en marche');
const large = M.diagDefi({ ...d, bas: 26, haut: 34 }); ok(!large.ok && /sort de la bande/.test(large.msg), 'seuils trop écartés : hors bande');
// pire cas : un élève qui écrit 29,0 et 31,0 pour c = 30, tol = 1, P = 25 est accepté ou non selon la simulation, jamais d'erreur
ok(typeof M.diagDefi({ ...d, bas: 29, haut: 31 }).ok === 'boolean', 'diagnostic défini');
console.log(`torTstlModele : ${n} vérifications OK`);
