import * as M from './phmModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1e-300, Math.abs(b));
// Courbes : maximum à 555 nm (diurne) et 507 nm (nocturne), valeurs entre 0 et 1, nulles hors de la plage
ok(M.V(555) === 1 && M.V(507, 'nocturne') === 1, 'maxima');
for (let nm = 350; nm <= 1000; nm += 1) for (const v of ['diurne', 'nocturne']) { const x = M.V(nm, v); ok(x >= 0 && x <= 1, `V entre 0 et 1 (${nm}, ${v})`); ok(!(nm >= 380 && nm <= 780) || x >= 0, 'plage'); }
ok(M.V(350) === 0 && M.V(1000) === 0 && M.V(950) === 0 && M.V(1000, 'nocturne') === 0, 'invisible hors de 380–780 nm');
for (let nm = 380; nm < 555; nm++) ok(M.V(nm + 1) >= M.V(nm) - 1e-12, `V croissante jusqu’à 555 (${nm})`);
for (let nm = 556; nm < 780; nm++) ok(M.V(nm + 1) <= M.V(nm) + 1e-12, `V décroissante après 555 (${nm})`);
for (let nm = 381; nm <= 506; nm++) ok(M.V(nm, 'nocturne') >= M.V(nm - 1, 'nocturne') - 1e-12, 'V′ croissante');
for (let nm = 508; nm <= 780; nm++) ok(M.V(nm, 'nocturne') <= M.V(nm - 1, 'nocturne') + 1e-12, 'V′ décroissante');
// La vision nocturne est décalée vers le bleu-vert : plus sensible que le jour (en valeur relative) en dessous de 555 nm, moins au-dessus de 600 nm
ok(M.V(470, 'nocturne') > M.V(470) && M.V(650, 'nocturne') < M.V(650), 'décalage de Purkinje');
// Valeurs de référence (CIE)
ok(pres(M.V(450), 0.038, 1e-9) && pres(M.V(600), 0.631, 1e-9) && pres(M.V(650), 0.107, 1e-9), 'valeurs tabulées');
ok(pres(M.phiLum(1, 555), 683) && pres(M.phiLum(1, 1000), 0) && pres(M.phiLum(0.001, 507, 'nocturne'), 1.7), 'flux lumineux de référence');
ok(Math.abs(M.phiLum(1, 450) - 26) < 0.5, '1 W à 450 nm : environ 26 lm');
ok(pres(M.eclairementEn(2, 0.5), 4) && pres(M.eclairementLum(1, 555, 0.5), 1366) && pres(M.eclairementLum(1, 555, 1) * 2, M.eclairementLum(1, 555, 0.5)), 'éclairements');
ok(pres(M.eclairementLum(2, 600, 4), M.eclairementEn(2, 4) * 683 * M.V(600)), 'Elum = Eén × K × V');
// Couleurs et domaines
ok(M.couleurNm(550) && M.couleurNm(300) === null && M.couleurNm(900) === null && M.couleurNm(650)[0] === 255 && M.couleurNm(450)[2] > 200, 'couleurs');
ok(M.domaineNm(350) === 'ultraviolet' && M.domaineNm(555) === 'visible' && M.domaineNm(950) === 'infrarouge', 'domaines');
let prec = -1; for (const E of [0, 1, 10, 100, 1e3, 1e4, 3e4]) { const p = M.percu(E); ok(p >= prec && p >= 0 && p <= 1, `perçue croissante ${E}`); prec = p; }
// Défi 1
for (const c of M.COMBOS_EGALER) { const p = M.puissanceEgale(c); ok(p >= 0.5 && p <= M.P_MAX, `puissance du défi dans la plage (${c.lB})`); ok(pres(M.phiLum(p, c.lB), M.phiLum(c.pA, c.lA), 1e-9), 'même flux lumineux');
  const d = { ...c, pB: p }; ok(M.diagEgaler(d, p).ok && M.diagEgaler(d, p * 1.05).ok && !M.diagEgaler(d, p * 1.2).ok && !M.diagEgaler(d, p * 0.8).ok, 'tolérance défi 1'); ok(!M.diagEgaler(d, c.pA).ok && /Même puissance/.test(M.diagEgaler(d, c.pA).msg), 'même puissance'); ok(Math.abs(p / c.pA - 1) > 0.1, 'p différente de pA'); }
for (let i = 0; i < 300; i++) { const d = M.tirageEgaler(); ok(M.diagEgaler(d, d.pB).ok && d.pB <= M.P_MAX && d.pB >= M.P_MIN, 'tirage défi 1'); }
ok(/trop lumineuse|plus lumineuse/.test(M.diagEgaler({ lA: 555, pA: 1, lB: 620, pB: 2.62 }, 4).msg) && /moins lumineuse/.test(M.diagEgaler({ lA: 555, pA: 1, lB: 620, pB: 2.62 }, 1.5).msg), 'sens de l’erreur');
// Défi 2
for (const lam of M.LAMBDAS_FLUX) for (const phi of M.PUISSANCES_FLUX) { const d = { lam, phi, V: M.V(lam), phlum: M.phiLum(phi, lam) }; ok(M.V(lam) >= 0.3, 'V lisible'); ok(M.diagFlux(d, String(d.phlum)).ok && M.diagFlux(d, String(d.phlum * 1.1)).ok && !M.diagFlux(d, String(d.phlum * 1.4)).ok && !M.diagFlux(d, 'abc').ok, 'diagFlux');
  ok(/oublié l’efficacité/.test(M.diagFlux(d, String(phi * 683)).msg) || Math.abs(phi * 683 / d.phlum - 1) <= 0.15, 'oubli de V'); ok(/facteur K/.test(M.diagFlux(d, String(phi * d.V)).msg), 'oubli de K'); }
for (let i = 0; i < 200; i++) { const d = M.tirageFlux(); ok(M.diagFlux(d, String(d.phlum)).ok, 'tirage défi 2'); }
console.log(`phmModele OK (${n} vérifications)`);
