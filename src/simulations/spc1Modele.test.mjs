// Tests du modèle de la sim 412 (node src/simulations/spc1Modele.test.mjs)
import * as M from './spc1Modele.js';
let n = 0, ko = 0; const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
ok(M.lambdaMax('e133') === 630 && M.lambdaMax('e102') === 427 && M.lambdaMax('e129') === 504, 'λmax');
ok(Math.abs(M.absorbanceVraie('e133', 1e-5, 630) - 1.3) < 0.01, 'Beer-Lambert E133');
ok(Math.abs(M.absorbanceVraie('e133', 1e-5, 630, 2) - 2.6) < 0.02, 'cuve double');
ok(Math.abs(M.absorbanceLue(0.5) - 0.5) < 0.01 && M.absorbanceLue(3) < 2.6, 'lumière parasite');
for (let A = 0; A < 5; A += 0.01) ok(Number.isFinite(M.absorbanceLue(A)) && M.absorbanceLue(A) <= A + 1e-9, 'A lue ≤ A vraie ' + A);
ok(M.complementaire(630).percue === 'bleu' && M.complementaire(430).percue === 'jaune-vert', 'couleurs');
const g = M.mesureGamme(); ok(Math.abs(M.penteOrigine(g) - 0.129) < 0.002, 'pente gamme');
for (const m of M.MOLECULES_IR) for (let s = 500; s <= 4000; s += 10) { const t = M.transmittanceIR(m, s); ok(t > 0 && t <= 100, 'T IR ' + m.id); }
ok(M.transmittanceIR('propanone', 1715) < 20 && M.transmittanceIR('propanone', 3350) > 80, 'propanone : C=O sans O–H');
ok(M.transmittanceIR('propanoate', 3000) > 50 && M.transmittanceIR('propanoique', 3000) < 30, 'ester sans O–H, acide avec');
for (let k = 0; k < 3000; k++) { const d = M.tirageDefi(); const c = M.colorant(d.c), lm = M.lambdaMax(c);
  const gD = d.gamme.map(C => [C, M.absorbanceLue(M.absorbanceVraie(c, C * 1e-6, lm))]); const p = M.penteOrigine(gD);
  const Ax = M.absorbanceLue(M.absorbanceVraie(c, d.Cmu * 1e-6, lm));
  ok(d.Cmu >= d.gamme[0] * 0.9 && d.Cmu <= d.gamme[4] * 1.01, 'défi dans la gamme ' + JSON.stringify(d));
  ok(Math.abs(Ax / p / d.Cmu - 1) < 0.03, 'défi : Ax/pente ≈ C ' + JSON.stringify(d)); }
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1);
