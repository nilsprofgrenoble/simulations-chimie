// Tests des exercices de la simulation 435 (château d'eau du labo) : node src/simulations/chateauLaboExos.test.mjs
import assert from 'node:assert/strict';
import { CHL_ANA, CHL_VAL, CHL_SAPP } from './chateauLaboExos.js';
import * as M from './chateauLaboModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const pres = (a, b, t) => Math.abs(a - b) <= t;
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
  ok(o.every(x => !/÷/.test(x[0])), `${ou} : pas de signe ÷`);
};
for (const it of CHL_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('chl-ana-'), 'préfixe'); }
for (const it of CHL_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); ok(it.id.startsWith('chl-val-'), 'préfixe'); }
const places = CHL_ANA.flatMap(it => [it.options.findIndex(x => x[1]), it.justification.options.findIndex(x => x[1])]).concat(CHL_VAL.flatMap(it => [it.options.findIndex(x => x[1]), it.estimation.options.findIndex(x => x[1])]));
ok(new Set(places).size >= 3, 'places variées');

// ANA : sens de variation affirmés, recalculés avec le modèle (indépendamment des énoncés)
const p = { S: 400, Qp: 30, sortie: 'constant', Q0: 0, hR: 0, robinet: false };
const pente = S => { const s = M.simuler({ ...p, S }, { h0: 2, duree: 100, commande: 'marche' }); return (s.h[200] - s.h[0]) / 100; };
ok(pres(pente(800), pente(400) / 2, 1e-9), 'ANA section : section double, montée deux fois moins rapide');
const pv = { ...p, robinet: true, Q0: 12 };
const cycles = (Q0, o = {}) => { const s = M.simuler({ ...pv, Q0, ...o }, { h0: 19, duree: 2000, commande: 'tor', bas: 19, haut: 20 }); const m = s.marches; const mt = [], dc = [];
  for (let i = 1; i < s.u.length; i++) { if (s.u[i] !== s.u[i - 1]) (s.u[i] ? dc : mt).push(s.t[i]); }
  // durées moyennes de montée (marche → arrêt) et de descente (arrêt → marche)
  const on = [], off = []; let last = null, etat = null;
  for (let i = 1; i < s.u.length; i++) if (s.u[i] !== s.u[i - 1]) { if (last !== null) (etat ? on : off).push(s.t[i] - last); last = s.t[i]; etat = s.u[i]; }
  const moy = a => a.slice(1).reduce((x, y) => x + y, 0) / (a.length - 1); return { m: m.length, mont: moy(on), desc: moy(off) }; };
{ const a = cycles(12), b = cycles(18);
  ok(b.mont > a.mont && b.desc < a.desc, `ANA robinet : montée plus longue (${a.mont.toFixed(1)} → ${b.mont.toFixed(1)} s), descente plus courte (${a.desc.toFixed(1)} → ${b.desc.toFixed(1)} s)`); }
{ // ANA mesure : décision toutes les 3 s au lieu de 0,5 s → dépassement plus grand (montée à 0,1 cm/s comme dans la justification)
  const d = pas => { const s = M.simuler({ ...pv, S: 400, Qp: 88, Q0: 48 }, { h0: 19.5, duree: 600, commande: 'tor', bas: 19, haut: 20, pas }); const h = s.h.filter((_, i) => s.t[i] > 60); return Math.max(...h) - 20; };
  ok(d(3) > d(0.5) + 0.1 && d(3) <= 0.3 + 1e-6, `ANA mesure : dépassement ${d(0.5).toFixed(2)} cm → ${d(3).toFixed(2)} cm (≤ 0,3 cm)`); }
{ const a = M.simuler({ ...pv, Qp: 30, Q0: 12 }, { h0: 5, duree: 6000, commande: 'tor', bas: 10, haut: 20 }), b = M.simuler({ ...pv, Qp: 30, Q0: 12 }, { h0: 5, duree: 6000, commande: 'tor', bas: 8, haut: 22 });
  ok(b.marches.length < a.marches.length, `ANA seuils : seuils écartés, moins de mises en marche (${b.marches.length} contre ${a.marches.length})`); }
// VAL : chiffres des énoncés
ok(pres(400 * (16.0 - 4.0), 4800, 1e-9) && pres(4800 / 150, 32, 1e-9) && pres((16.0 - 4.0) / 150, 0.08, 1e-9), 'VAL débit : 4 800 mL, 32 mL/s, 0,08 cm/s');
ok(pres(1 / 0.10, 10, 1e-9) && pres(1 / 0.12, 8.33, 0.01) && pres(1 / 0.10 + 1 / 0.12, 18.3, 0.05), 'VAL période : 10 s + 8 s ≈ 18 s');
// S'APP : 400 tirages par énoncé
for (let i = 0; i < 400; i++) {
  for (const it of CHL_SAPP) {
    const q = it.gen();
    for (const k of [0, 1]) { const bb = it.build(q, k); ok(Number.isFinite(bb.solution.val) && bb.solution.val > 0, 'solution finie et positive'); ok(bb.utiles.every(u => bb.tokens[u]), 'utiles présents'); ok(Object.keys(bb.tokens).every(t => bb.utiles.includes(t) || bb.raisons[t]), 'chaque donnée inutile a sa raison'); }
  }
  const a = CHL_SAPP[0].gen(), S = a.L * a.l, Qp = S * (a.h2 - a.h1) / (a.t2 - a.t1);
  ok(pres(CHL_SAPP[0].build(a, 0).solution.val, Qp, 1e-9) && Qp > 20 && Qp < 45 && a.h2 < a.haut && a.haut < a.H, 'S’APP débit : valeurs plausibles');
  ok(pres(CHL_SAPP[0].build(a, 1).solution.val, S * (a.haut - a.h2) / Qp, 1e-9), 'S’APP durée');
  const b = CHL_SAPP[1].gen(), e = b.haut - b.bas, T = e / b.vm + e / b.vd;
  ok(pres(CHL_SAPP[1].build(b, 0).solution.val, b.S * b.vd, 1e-9) && pres(CHL_SAPP[1].build(b, 1).solution.val, T, 1e-9) && T > 10 && T < 60, `S’APP cycle : Q_s et période plausibles (${T.toFixed(1)} s)`);
}
console.log(`chateauLaboExos : ${n} vérifications OK`);
