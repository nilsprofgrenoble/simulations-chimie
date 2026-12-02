import * as M from './oemModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-3) => Math.abs(a - b) <= e * Math.abs(b);
ok(pres(M.energieEV(500e-9), 2.48, 5e-3) && pres(M.energieEV(1e-9), 1240, 5e-3), 'E = hc/λ');
ok(pres(M.fDeLambda(500e-9), 6.0e14, 1e-2) && pres(M.lambdaDeF(1e8), 3, 1e-2), 'f et λ');
ok(pres(M.lambdaDeEV(2.48), 500e-9, 5e-3), 'λ depuis E');
ok(M.domaineDe(550e-9).id === 'vis' && M.domaineDe(10e-6).id === 'ir' && M.domaineDe(0.1e-9).id === 'x' && M.domaineDe(3).id === 'radio' && M.domaineDe(0.12).id === 'micro' && M.domaineDe(100e-9).id === 'uv' && M.domaineDe(1e-12).id === 'gamma', 'domaines');
for (let e = -13.9; e <= 3.9; e += 0.1) { const l = 10 ** e; ok(M.domaineDe(l), 'domaine défini'); }
ok(M.DOMAINES.every((d, i) => i === 0 || pres(M.DOMAINES[i - 1].min, d.max, 1e-9)), 'domaines contigus');
ok(M.effetDe(1e-9).cat === 'ionisant' && M.effetDe(550e-9).cat === 'photochimique' && M.effetDe(10e-6).cat === 'thermique' && M.effetDe(0.12).cat === 'thermique' && M.effetDe(200e-9).cat === 'ionisant' === false, 'effets');
ok(M.ionisant(50e-9) && !M.ionisant(300e-9) && M.ionisant(1e-9), 'seuil 10 eV');
ok(pres(M.vitesse(1.5), 2.0e8, 1e-2) && pres(M.indice(2.26e8), 1.33, 1e-2) && pres(M.lambdaMilieu(600e-9, 1.33), 451e-9, 1e-2), 'indice');
for (let i = 0; i < 300; i++) { const d = M.tirageDefiPhoton(); ok(M.diagDefiPhoton(d, d.lambda).ok && M.diagDefiPhoton(d, d.lambda * 1.1).ok && !M.diagDefiPhoton(d, d.lambda * 1.3).ok && !M.diagDefiPhoton(d, d.lambda / 1.3).ok && Math.log10(d.lambda) > -10.5 && Math.log10(d.lambda) < -3, 'défi photon'); const e = M.tirageDefiMilieu(); ok(M.diagDefiMilieu(e, e.milieu.id).ok && M.MILIEUX.filter(m => m.id !== e.milieu.id).every(m => !M.diagDefiMilieu(e, m.id).ok) && e.l < e.l0, 'défi milieu'); ok(M.MILIEUX.every(m => m.id === e.milieu.id || Math.abs(e.l0 / e.l / m.n - 1) > 0.08), 'milieux discernables'); }
console.log(`oemModele OK (${n} vérifications)`);
