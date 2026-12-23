// node src/simulations/puissanceJouleModele.test.mjs
import * as M from './puissanceJouleModele.js';
let ko = 0; const vrai = (n, c) => { if (!c) ko++; console.log(`${c ? 'ok' : 'ÉCHEC'} : ${n}`); }, pres = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.abs(b);
vrai('2 000 W pendant 180 s → 360 000 J', M.energieJ(2000, 180) === 360000);
vrai('1 500 W pendant 4 h → 6 kWh, 1,20 €', M.kWh(1500, 4) === 6 && pres(M.cout(6), 1.2));
vrai('P = U I et P = R I²', pres(M.puissance(12, 2), 24) && pres(M.joule(10, 2), 40));
const e = M.etatEau(2, 300);
vrai('eau : W = R I² Δt', pres(e.W, 6 * 4 * 300));
vrai('eau : Q = m C Δθ < W, rendement entre 0,85 et 0,98', pres(e.Q, 0.2 * M.C_EAU * (e.th - 20)) && e.Q / e.W > 0.85 && e.Q / e.W < 0.98);
vrai('courant doublé : énergie reçue × 4', pres(M.etatEau(2, 100).W, 4 * M.etatEau(1, 100).W));
const t = M.treuil(0.4);
vrai('treuil : η = utile / reçu = 0,65', pres(t.utile / t.recu, 0.65) && t.P === 3);
const l1 = M.ligne(100, 100, 200), l4 = M.ligne(100, 400, 200);
vrai('ligne : tension × 4 → pertes ÷ 16', pres(l1.perte, 16 * l4.perte));
let ok = true;
for (let i = 0; i < 3000; i++) {
  const a = M.tirerCout(null), b = M.tirerJoule(null), c = M.tirerLigne(null), d = M.tirerRendement(null);
  if (![a, b, c, d].every(x => isFinite(x.vrai) && x.vrai > 0)) ok = false;
  if (pres(b.R * b.I * b.s, b.vrai, 0.06)) ok = false;          // oubli du carré jamais accepté
  if ([a, b, c, d].some(x => !pres(Number(x.vrai.toPrecision(2)), x.vrai, 0.05))) ok = false;
  if (c.part >= 0.4) ok = false;
}
vrai('défis : 3 000 tirages cohérents', ok);
console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nTout est bon.'); process.exit(ko ? 1 : 0);
