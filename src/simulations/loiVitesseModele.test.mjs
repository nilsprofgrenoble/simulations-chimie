// Test du modèle de la simulation 376 (loi de vitesse, ordres 0 et 1). Lancer : node src/simulations/loiVitesseModele.test.mjs
import * as M from './loiVitesseModele.js';
let n = 0, ko = 0;
const ok = (cond, msg) => { n++; if (!cond) { ko++; console.log('ÉCHEC :', msg); } };
const pres = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// valeurs du parcours
ok(pres(M.PG.c4, 0.080), 'urée à 30 min = 0,080 mol/L');
ok(pres(M.PG.cLu5, 0.110), 'autre préparation : 0,110 mol/L à 20 min');
ok(pres(M.PG.th0, 25), 't½ ordre 0 = 25 min');
ok(pres(M.PG.tEp, 50), 'épuisement à 50 min');
ok(pres(M.PG.th1, Math.LN2 / 0.040), 't½ ordre 1 = ln2/0,040');
ok(Math.abs(M.PG.th1 - 17.33) < 0.01, 't½ ordre 1 ≈ 17,3 min');
ok(Math.abs(M.PG.c8 / 6.02e-6 - 1) < 0.01, 'colorant à 30 min ≈ 6,0e-6 mol/L');
ok(pres(M.kDeDeuxPoints0(0, 0.200, 20, 0.110), 4.5e-3), 'k = − pente');

// propriétés des lois sur une grille de paramètres
for (const c0 of [0.05, 0.1, 0.2, 0.3, 1e-5, 3e-5]) for (const k of [1e-3, 4e-3, 0.02, 0.06]) {
  for (const ordre of [0, 1]) {
    const th = M.demiVie(ordre, c0, k);
    ok(pres(M.conc(ordre, c0, k, th), c0 / 2, 1e-12), `c(t½) = c0/2 (ordre ${ordre})`);
    ok(pres(M.conc(ordre, c0, k, 0), c0), 'c(0) = c0');
    // dérivée numérique : −dc/dt = v
    const t = th * 0.6, h = th * 1e-6;
    const deriv = -(M.conc(ordre, c0, k, t + h) - M.conc(ordre, c0, k, t - h)) / (2 * h);
    ok(Math.abs(deriv - M.vitesse(ordre, c0, k, t)) <= 1e-6 * Math.max(M.vitesse(ordre, c0, k, t), 1e-12) + 1e-12, `−dc/dt = v (ordre ${ordre})`);
    // décroissance
    let prec = Infinity; for (let i = 0; i <= 50; i++) { const c = M.conc(ordre, c0, k, i * th / 10); ok(c <= prec + 1e-15 && c >= 0, 'décroissante et positive'); prec = c; }
    // fraction
    for (const f of [0.1, 0.25, 0.5, 0.8]) ok(pres(M.conc(ordre, c0, k, M.tPourFraction(ordre, c0, k, f)), f * c0, 1e-9), 'tPourFraction');
  }
  ok(pres(M.demiVie(0, 2 * c0, k), 2 * M.demiVie(0, c0, k)), 'ordre 0 : t½ proportionnel à c0');
  ok(pres(M.demiVie(1, 2 * c0, k), M.demiVie(1, c0, k)), 'ordre 1 : t½ indépendant de c0');
  ok(M.conc0(c0, k, M.tEpuise(c0, k) * 1.5) === 0, 'ordre 0 : nul après épuisement, jamais négatif');
  ok(M.vitesse(0, c0, k, M.tEpuise(c0, k) * 1.5) === 0, 'ordre 0 : vitesse nulle après épuisement');
  ok(M.conc1(c0, k, 1e4) > 0, 'ordre 1 : jamais nul en un temps fini');
}

// entités dessinées
ok(M.nbEntites(0.3, 0.3, 40) === 40 && M.nbEntites(0, 0.3, 40) === 0 && M.nbEntites(0.6, 0.3, 40) === 40, 'nbEntites borné');

// défis : 5000 tirages
for (let i = 0; i < 5000; i++) {
  const d = M.tirageDefiLoi();
  ok(Number.isFinite(d.c) && d.c > 0 && Number.isFinite(d.th) && d.th > 0, 'défi loi fini');
  ok(Math.abs(d.t - d.th) / d.th >= 0.15, 'date éloignée de t½');
  ok(d.c >= 0.15 * d.c0, 'concentration non négligeable');
  const p = M.tirageDefiPrevoir();
  ok(p.k > 0 && p.thb > 0 && Number.isFinite(p.thb), 'défi prévoir fini');
  ok(p.ordre === 1 ? pres(p.thb, p.th) : pres(p.thb, p.th * p.f), 'défi prévoir cohérent');
}
console.log(`${n} vérifications, ${ko} échec(s)`);
if (ko) process.exit(1);
