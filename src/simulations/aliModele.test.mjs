// Tests du modèle de la simulation 410 (ALI). Lancer : node src/simulations/aliModele.test.mjs
import * as M from './aliModele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));

t(proche(M.gain(1, 4.7), 5.7), 'A = 1 + R2/R1');
t(Number.isNaN(M.gain(0, 4.7)), 'R1 nul refusé');
t(M.vs(2, 11) === 11 && M.vs(-2, 11) === -11 && proche(M.vs(0.5, 5.7), 2.85), 'saturation ± 11 V');
t(proche(M.veMaxSansSat(11), 11 / 11), 'Ve max sans saturer');
t(M.sature(1.5, 11) && !M.sature(0.9, 11), 'détection de la saturation');
// conditionneur de l'étape : capteur 0 – 0,40 V
t(proche(M.aMaxCan(0.4), 12.5), 'A max CAN');
t(M.meilleurR2(0.4) === 10, 'R2 = 10 kΩ pour 0,40 V');
// défi de choix : jamais d'ambiguïté (le meilleur reste sous 5 V avec 1 % de marge, le suivant dépasse de plus de 1 %)
for (const u of [0.17, 0.24, 0.3, 0.36, 0.45, 0.52, 0.62, 0.75, 0.42, 0.28]) {
  const r = M.meilleurR2(u), i = M.E12.indexOf(r), suiv = M.E12[i + 1];
  t(r !== null, `meilleur R2 existe pour ${u}`);
  t(M.gain(1, r) * u <= 4.95, `marge basse ${u} (R2 = ${r}, Vs = ${M.gain(1, r) * u})`);
  t(suiv === undefined || M.gain(1, suiv) * u >= 5.05, `marge haute ${u} (R2 suivant = ${suiv}, Vs = ${M.gain(1, suiv) * u})`);
  t(M.diagDefiChoix({ umax: u, R2: r, rep: r }).ok, `diag juste ${u}`);
  if (suiv) t(!M.diagDefiChoix({ umax: u, R2: suiv, rep: r }).ok, `diag trop grand ${u}`);
  t(!M.diagDefiChoix({ umax: u, R2: M.E12[Math.max(0, i - 1)], rep: r }).ok || i === 0, `diag trop petit ${u}`);
}
// défi de mesure : lisible, sans saturation, diagnostics
let rnd = 0.001;
const R = () => { rnd = (rnd * 9301 + 0.49297) % 1; return rnd; };
for (let k = 0; k < 2000; k++) {
  const d = M.tirageDefiMesure(R);
  t(!M.sature(d.ve, d.A), 'pas de saturation dans le défi');
  t(d.ve / d.c1 <= 4 + 1e-9 && d.A * d.ve / d.c2 <= 4 + 1e-9, `amplitudes dans l'écran (${d.ve}, ${d.A * d.ve}, ${d.c1}, ${d.c2})`);
  t(d.ve / d.c1 >= 1 && d.A * d.ve / d.c2 >= 1, 'amplitudes lisibles (au moins 1 division)');
  t(M.diagDefiMesure({ ...d, txt: String(d.A).replace('.', ',') }).ok, 'réponse exacte acceptée');
  t(M.diagDefiMesure({ ...d, txt: String(d.A * 1.08) }).ok, 'lecture à 8 % acceptée');
  t(!M.diagDefiMesure({ ...d, txt: String(1 / d.A) }).ok, 'rapport inversé refusé');
  t(!M.diagDefiMesure({ ...d, txt: 'abc' }).ok, 'texte refusé');
}
t(M.lireNombre('2,5') === 2.5 && M.lireNombre('2e-3') === 0.002 && Number.isNaN(M.lireNombre('')), 'lecture des nombres');
t(M.nbf(Infinity) === '—', 'pas d’infini affiché');
console.log(`aliModele : ${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
