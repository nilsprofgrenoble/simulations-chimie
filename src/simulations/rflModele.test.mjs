import * as M from './rflModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-3) => Math.abs(a - b) <= e * Math.abs(b);
// valeurs citées dans les étapes
ok(pres(M.refraction(1.00, 1.33, 50), 35.16, 2e-3), 'Snell air → eau 50°');
ok(pres(M.refractionLimite(1.00, 1.47), 42.86, 2e-3), 'réfraction limite air → glycérol');
ok(pres(M.angleLimite(1.62, 1.00), 38.11, 2e-3), 'angle limite flint → air');
ok(pres(M.angleLimite(1.33, 1.00), 48.75, 2e-3) && M.refraction(1.33, 1.00, 55) === null && M.refraction(1.33, 1.00, 40) > 55, 'eau → air');
ok(pres(M.angleLimite(1.47, 1.33), 64.8, 3e-3), 'glycérol → eau');
ok(M.angleLimite(1.00, 1.33) === null && M.refractionLimite(1.62, 1.00) === null, 'cas impossibles');
ok(pres(M.angleLimite(2.42, 1.00), 24.4, 3e-3) && M.angleLimite(2.42, 1) < M.angleLimite(1.62, 1) && M.angleLimite(1.62, 1) < M.angleLimite(1.52, 1) && M.angleLimite(1.52, 1) < M.angleLimite(1.33, 1), 'plus n est grand, plus l’angle limite est petit');
// réciprocité : r_lim (air → milieu) = i_lim (milieu → air)
for (const m of M.MILIEUX) if (m.n > 1) ok(pres(M.refractionLimite(1, m.n), M.angleLimite(m.n, 1), 1e-9), 'réciprocité ' + m.id);
// Fresnel : conservation, réflexion totale, incidence normale
for (const a of M.MILIEUX) for (const b of M.MILIEUX) for (let i = 0; i < 90; i += 2.5) { const f = M.fresnel(a.n, b.n, i); ok(f.R >= 0 && f.R <= 1 && pres(f.R + f.T, 1, 1e-9), 'Fresnel borné'); const r = M.rayons(a.n, b.n, i); ok(r.total === (a.n * Math.sin(i * Math.PI / 180) / b.n > 1) && (!r.total || f.R === 1), 'total ⇔ R = 1'); }
ok(pres(M.fresnel(1, 1.5, 0).R, 0.04, 1e-2) && M.fresnel(1.5, 1.5, 30).R < 1e-12, 'Fresnel incidence normale 4 %');
{ const lim = M.angleLimite(1.33, 1); ok(M.fresnel(1.33, 1, lim - 0.01).R > 0.85 && M.fresnel(1.33, 1, 5).R < 0.03, 'R tend vers 1 à l’angle limite'); }
// défis
for (let k = 0; k < 300; k++) {
  const d = M.tirageDefiLimite(); ok(d.m1.n > d.m2.n && d.lim > 20 && d.lim < 70, 'défi limite : paire');
  ok(M.diagDefiLimite(d, d.lim).ok && M.diagDefiLimite(d, d.lim + 0.9 * M.TOL_LIM(d.lim)).ok && !M.diagDefiLimite(d, d.lim + 1.6 * M.TOL_LIM(d.lim)).ok && !M.diagDefiLimite(d, d.lim - 1.6 * M.TOL_LIM(d.lim)).ok, 'défi limite : tolérance');
  ok(d.lim + 1.6 * M.TOL_LIM(d.lim) < 89 && d.lim - 1.6 * M.TOL_LIM(d.lim) > 0, 'défi limite : marges dans le curseur');
  ok(/réfracté/.test(M.diagDefiLimite(d, d.lim - 2 * M.TOL_LIM(d.lim)).msg) && /totalement/.test(M.diagDefiLimite(d, d.lim + 2 * M.TOL_LIM(d.lim)).msg), 'défi limite : retour diagnostique');
  const e = M.tirageDefiIndice(); ok(e.n2 >= 1.05 && e.n2 <= 1.85 && e.n2 < e.n1, 'défi indice : n′ dans le curseur 1,00–2,00 ' + JSON.stringify(e));
  ok(M.diagDefiIndice(e, e.n2).ok && M.diagDefiIndice(e, e.n2 + 0.04).ok && !M.diagDefiIndice(e, e.n2 + 0.12).ok && !M.diagDefiIndice(e, e.n2 - 0.12).ok, 'défi indice : tolérance');
  ok(M.diagDefiIndice(e, e.n2 + 0.12).msg.includes('réfracté') && M.diagDefiIndice(e, e.n2 - 0.12).msg.includes('totalement'), 'défi indice : retour');
  ok(M.diagDefiIndice(e, e.n1 + 0.1).msg.includes('jamais'), 'défi indice : n′ > n');
}
console.log(`rflModele OK (${n} vérifications)`);
