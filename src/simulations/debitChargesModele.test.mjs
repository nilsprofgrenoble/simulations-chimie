// node src/simulations/debitChargesModele.test.mjs
import * as M from './debitChargesModele.js';
let ko = 0; const vrai = (n, c) => { if (!c) ko++; console.log(`${c ? 'ok' : 'ÉCHEC'} : ${n}`); }, pres = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.abs(b);
vrai('I = Q / Δt : 6,0 C en 4,0 s → 1,5 A', pres(M.intensite(6, 4), 1.5));
vrai('Q = I × Δt : 2,0 A pendant 600 s → 1 200 C', pres(M.charge(2, 600), 1200));
vrai('N pour 2,0 C → 1,25·10¹⁹', pres(M.electrons(2), 1.25e19));
vrai('1 mA·h = 3,6 C : 4 000 mA·h → 14 400 C', pres(M.coulombs(4000), 14400));
vrai('autonomie 4 000 mA·h à 250 mA → 16 h', pres(M.autonomie(4000, 250), 16));
vrai('même autonomie calculée en coulombs et en ampères', pres(M.coulombs(4000) / 0.25 / 3600, 16));
vrai('vitesse des électrons, 1 A dans 1,5 mm² : 0,05 mm/s environ', pres(M.vitesseMmS(1, 1.5), 0.049, 0.02));
vrai('compteur : charge affichée = I × Δt pour tous les réglages', [0.5, 1, 1.5, 2, 2.5, 3].every(I => [2, 4, 6, 8, 10].every(t => pres(M.paquets(I, t) * M.PAQUET, I * t))));
vrai('compteur à 0 au départ', M.paquets(3, 0) === 0);
vrai('sci', M.sci(1.25e19, 3) === '1,25\u00a0×\u00a010¹⁹' && M.sci(1.6e-19) === '1,6\u00a0×\u00a010⁻¹⁹');
vrai('nb', M.nb(1.5) === '1,5' && M.nb(16) === '16' && M.nb(14400, 3) === '14\u202f400' && M.nb(0.5) === '0,50');
let ok = true;
for (let i = 0; i < 3000; i++) {
  const a = M.tirerCharge(null), b = M.tirerElectrons(null), c = M.tirerAutonomie(null);
  if (![a, b, c].every(d => isFinite(d.vrai) && d.vrai > 0)) ok = false;
  if (!pres(a.Q, a.I * a.min * 60)) ok = false;
  // l'erreur « minutes non converties » et l'inversion ne doivent jamais tomber sur la bonne réponse
  if (a.cas === 'Q' ? pres(a.I * a.min, a.vrai, 0.06) : pres(a.Q / a.min, a.vrai, 0.06)) ok = false;
  if (c.cas === 'h' && pres(c.mA / c.mAh, c.vrai, 0.06)) ok = false;
  // un résultat arrondi à 2 chiffres significatifs est accepté (tolérance 5 %)
  if ([a, b, c].some(d => !pres(Number(d.vrai.toPrecision(2)), d.vrai, 0.05))) ok = false;
}
vrai('défis : 3 000 tirages cohérents', ok);
console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nTout est bon.'); process.exit(ko ? 1 : 0);
