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
const p = { S: 400, Qp: 30, sortie: 'torricelli', k: 5, hR: 0, robinet: false };
const pente = S => { const s = M.simuler({ ...p, S }, { h0: 2, duree: 100, commande: 'marche' }); return (s.h[200] - s.h[0]) / 100; };
ok(pres(pente(800), pente(400) / 2, 1e-9), 'ANA section : section double, montée deux fois moins rapide');
const pv = { ...p, robinet: true, k: 4 };
const t1 = M.dureeVidange(20, 10, pv), t2 = M.dureeVidange(10, 0, pv);
ok(t2 > t1 && pres(t2 / t1, Math.sqrt(10) / (Math.sqrt(20) - Math.sqrt(10)), 1e-9), `ANA vidange : t₂ > t₁ (${t2.toFixed(0)} s contre ${t1.toFixed(0)} s)`);
ok(M.hEquilibre({ ...pv, Qp: 30, k: 30 / 4 }) === 16 && M.hEquilibre({ ...pv, Qp: 30, k: 9 }) < 16, 'ANA équilibre : robinet plus ouvert, équilibre plus bas (16 cm au départ)');
{ const a = M.simuler({ ...pv, Qp: 30, k: 4 }, { h0: 5, duree: 6000, commande: 'tor', bas: 10, haut: 20 }), b = M.simuler({ ...pv, Qp: 30, k: 4 }, { h0: 5, duree: 6000, commande: 'tor', bas: 8, haut: 22 });
  ok(b.marches.length < a.marches.length, `ANA seuils : seuils écartés, moins de mises en marche (${b.marches.length} contre ${a.marches.length})`); }
// VAL : chiffres des énoncés
ok(pres(400 * (16.0 - 4.0), 4800, 1e-9) && pres(4800 / 150, 32, 1e-9) && pres((16.0 - 4.0) / 150, 0.08, 1e-9), 'VAL débit : 4 800 mL, 32 mL/s, 0,08 cm/s');
{ const k = 30 / Math.sqrt(18), s = M.simuler({ ...pv, Qp: 30, k }, { h0: 5, duree: 4000, commande: 'tor', bas: 10, haut: 22 });
  ok(Math.max(...s.h) < 18.01 && s.u.slice(2).every(x => x === 1), 'VAL TOR : équilibre à 18 cm sous le seuil haut de 22 cm, la pompe ne s’arrête jamais'); }
// S'APP : 400 tirages par énoncé
for (let i = 0; i < 400; i++) {
  for (const it of CHL_SAPP) {
    const q = it.gen();
    for (const k of [0, 1]) { const bb = it.build(q, k); ok(Number.isFinite(bb.solution.val) && bb.solution.val > 0, 'solution finie et positive'); ok(bb.utiles.every(u => bb.tokens[u]), 'utiles présents'); ok(Object.keys(bb.tokens).every(t => bb.utiles.includes(t) || bb.raisons[t]), 'chaque donnée inutile a sa raison'); }
  }
  const a = CHL_SAPP[0].gen(), S = a.L * a.l, Qp = S * (a.h2 - a.h1) / (a.t2 - a.t1);
  ok(pres(CHL_SAPP[0].build(a, 0).solution.val, Qp, 1e-9) && Qp > 20 && Qp < 45 && a.h2 < a.haut && a.haut < a.H, 'S’APP débit : valeurs plausibles');
  ok(pres(CHL_SAPP[0].build(a, 1).solution.val, S * (a.haut - a.h2) / Qp, 1e-9), 'S’APP durée');
  const b = CHL_SAPP[1].gen(), kk = b.Qs / Math.sqrt(b.h), he = (b.Qp / kk) ** 2;
  ok(pres(kk, b.k, 1e-9) && pres(CHL_SAPP[1].build(b, 1).solution.val, he, 1e-9) && he > 5 && he < 30, `S’APP équilibre : h_éq plausible (${he.toFixed(1)} cm)`);
}
console.log(`chateauLaboExos : ${n} vérifications OK`);
