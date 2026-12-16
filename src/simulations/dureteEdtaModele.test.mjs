// Tests du modèle « dureté d'une eau par l'EDTA » (sim 431) : node src/simulations/dureteEdtaModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './dureteEdtaModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const pres = (a, b, t) => Math.abs(a - b) <= t;

// fractions
ok(pres(M.alphaY(10.24), 0.5, 0.01), 'αY = 1/2 à pH = pKa4');
ok(M.alphaY(7) < M.alphaY(8) && M.alphaY(8) < M.alphaY(10), 'αY croît avec le pH');
{ const f = M.formesIn(10); ok(pres(f[0] + f[1] + f[2], 1, 1e-12) && f[1] > 0.9, 'NET libre bleu à pH 10'); }
{ const f = M.formesIn(6.3); ok(pres(f[0], f[1], 0.02), 'H₂In⁻ = HIn²⁻ à pH 6,3'); }
{ const k = M.logKcond(10); ok(pres(k.CaY, 10.26, 0.02) && pres(k.MgY, 8.26, 0.02) && pres(k.MgIn, 5.39, 0.02), 'constantes conditionnelles à pH 10'); }
// équivalence et conservation
const p = { V0: 50, ca: 2.0e-3, mg: 0.84e-3, cE: 0.01, pH: 10 };
ok(pres(M.VEq(p), 14.2, 1e-9), 'VE = (ca + mg) V0 / cE');
ok(pres(M.TH(2.0e-3, 0.84e-3), 28.4, 1e-9), 'TH = 28,4 °f');
for (const V of [0, 3, 7.1, 14.2, 20]) {
  const e = M.etat({ ...p, V }), Vt = (50 + V) / 1000;
  const k = M.logKcond(10), CaY = e.Ca * 10 ** k.CaY * e.y, MgY = e.Mg * 10 ** k.MgY * e.y;
  ok(pres((e.Ca + CaY) * Vt, 2.0e-3 * 0.05, 1e-9), `calcium conservé à V = ${V}`);
  ok(pres(e.y + CaY + MgY, 0.01 * V / 1000 / Vt, 1e-9 + 1e-6 * 0.01 * V / 1000 / Vt), `EDTA conservé à V = ${V}`);
  ok(Number.isFinite(e.pM) && e.partLibre >= 0 && e.partLibre <= 1, 'valeurs finies');
}
// pM croissant ; saut à l'équivalence
const c = M.courbe(p, 25); for (let i = 1; i < c.length; i++) ok(c[i].pM >= c[i - 1].pM - 1e-9, 'pM croissant');
ok(M.etat({ ...p, V: 14.4 }).pM - M.etat({ ...p, V: 14.0 }).pM > 1.5, 'saut de pM à l’équivalence');
// virage
ok(pres(M.Vvirage(p, 25), 14.2, 0.1), 'virage à pH 10 à 0,1 mL de l’équivalence');
ok(M.Vvirage({ ...p, pH: 8 }, 25) < 13, 'pH 8 : virage nettement trop tôt');
ok(M.Vvirage({ ...p, pH: 7 }, 25) === 0, 'pH 7 : indicateur déjà bleu');
ok(M.Vvirage({ ...p, ca: 2.84e-3, mg: 0 }, 25) < 13.7, 'sans magnésium : virage précoce');
ok(M.nomCouleur(M.etat({ ...p, V: 5 })) === 'rose violacé' && M.nomCouleur(M.etat({ ...p, V: 16 })) === 'bleu', 'couleurs avant et après');
// défis : 2 000 tirages
let r = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
for (let i = 0; i < 2000; i++) {
  const d = M.tirageDefi(r); ok(d.VE >= 4 && d.VE <= 24 && d.th >= 8 && d.th <= 45, 'défi borné');
  ok(pres(M.Vvirage(d, 30), d.VE, 0.12), 'virage du défi à 0,12 mL de VE');
  ok(pres(M.TH(d.ca, d.mg), d.th, 1e-9), 'TH du défi');
  const g = M.tirageMg(r); ok(g.V1 > g.V2 && g.mgMasse > 0 && Number.isFinite(g.mgMasse), 'défi magnésium');
  ok(pres(g.mgMasse, g.cE * (g.V1 - g.V2) / g.V0 * 24.3 * 1000, 1e-9), 'masse de Mg');
}
console.log(`${n} vérifications OK`);
