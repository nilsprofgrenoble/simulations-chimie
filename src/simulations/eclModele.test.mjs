import * as M from './eclModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1e-300, Math.abs(b));
// Efficacité du rayonnement d’un corps chaud : valeurs de référence (≈ 15 lm/W à 2 800 K, ≈ 92 lm/W à 5 800 K, maximum ≈ 95 lm/W vers 6 600 K)
ok(Math.abs(M.efficaciteRayonnement(2800) - 14.9) < 0.6 && Math.abs(M.efficaciteRayonnement(5800) - 92.3) < 1.5 && Math.abs(M.efficaciteRayonnement(6600) - 95.5) < 1.5, 'valeurs de référence');
let prev = -1, max = 0, tmax = 0; for (let T = 1500; T <= 8000; T += 50) { const k = M.efficaciteRayonnement(T); ok(k > 0 && k < 683, 'Kr dans ]0 ; 683['); if (T <= 6000) ok(k >= prev, `Kr croissante jusqu’à 6 000 K (${T})`); prev = k; if (k > max) { max = k; tmax = T; } }
ok(tmax >= 6200 && tmax <= 7200 && max < 100, 'maximum vers 6 600 K, sous 100 lm/W');
ok(M.efficaciteRayonnement(2800) < 0.2 * M.efficaciteRayonnement(6600), 'incandescence ≪ maximum');
ok(pres(M.etaLum(800, 10), 80) && pres(M.puissanceNecessaire(800, 80), 10) && pres(M.energieKWh(12, 1000), 12), 'formules');
ok(M.categorieTc(2700) === 'blanc chaud' && M.categorieTc(4000) === 'blanc neutre' && M.categorieTc(6500) === 'blanc froid' && M.categorieTc(3300) === 'blanc neutre' && M.categorieTc(5300) === 'blanc neutre', 'catégories');
ok(Math.abs(M.lambdaMaxNm(4000) - 724.5) < 0.1, 'Wien');
const a = M.couleurTc(2700), b = M.couleurTc(6500); ok(a[0] === 255 && b[2] > 245 && a[2] < b[2], 'couleurs chaud/froid');
for (let i = 0; i < 400; i++) { const d = M.tirageDimension(); ok(d.P >= 4 && d.P <= 140 && M.diagDimension(d, d.P).ok && M.diagDimension(d, d.P * 1.08).ok && !M.diagDimension(d, d.P * 1.25).ok && !M.diagDimension(d, d.P * 0.75).ok, 'défi 1'); ok(Math.abs(d.phi * d.techno.eta / d.P - 1) > 0.3 || d.techno.eta === 1, 'piège distinct'); }
for (const [phi, P, Tc] of M.DOCS) { const d = { phi, P, Tc, eta: phi / P }; ok(M.diagDoc(d, String(d.eta)).ok && M.diagDoc(d, String(d.eta * 1.06)).ok && !M.diagDoc(d, String(d.eta * 1.3)).ok && !M.diagDoc(d, 'x').ok, 'défi 2'); ok(/inversé/.test(M.diagDoc(d, String(P / phi)).msg) || Math.abs(P / phi / d.eta - 1) <= 0.08, 'inversion'); ok(d.eta >= 8 && d.eta <= 110, 'η plausible'); ok(Math.abs(Tc / d.eta - 1) > 0.15, 'Tc ≠ η'); ok(Math.abs(phi * P / d.eta - 1) > 0.15, 'produit ≠ η'); }
console.log(`eclModele OK (${n} vérifications)`);
