import * as M from './ostModele.js';
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const proche = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m} : ${a} vs ${b}`);
const { L, v, a, delta } = M.REGLAGES, f1 = M.F1();
proche(f1, 2.5, 1e-12, 'f1'); ok(M.nbModes() === 5, 'cinq modes dans la plage');
// conditions aux limites : la main impose a cos(ωt) en x = 0, le mur impose y = 0 en x = L, pour toute fréquence
for (const f of [0.7, 1.3, 2.5, 3.9, 5, 7.5, 9.1, 12.5]) for (const t of [0, 0.037, 0.21, 0.5]) {
  const e0 = M.elongations(0, t, f), eL = M.elongations(L, t, f);
  proche(e0.res, a * Math.cos(2 * Math.PI * f * t), 1e-9, `main f=${f} t=${t}`); ok(Math.abs(eL.res) < 1e-9, 'mur immobile');
  for (const x of [0.3, 1, 1.7]) { const e = M.elongations(x, t, f); proche(e.inc + e.ref, e.res, 1e-9, 'somme incidente + réfléchie'); }
  // à l’extrémité fixe, l’onde réfléchie est l’opposée de l’onde incidente
  proche(eL.inc, -eL.ref, 1e-9, 'inversion à la réflexion');
}
// pics de résonance : en f_n = n·f1, de même hauteur pour tous les n, égale à a / sinh δ
const pic = a / Math.sinh(delta); proche(M.ampPic(), pic, 1e-12, 'ampPic');
for (let k = 1; k <= 5; k++) {
  const fk = M.fMode(k); proche(M.ampMax(fk), pic, 0.02, `hauteur du pic ${k}`);
  let best = 0, fb = 0; for (let f = fk - 0.6; f <= fk + 0.6; f += 0.005) { const A = M.ampMax(f); if (A > best) { best = A; fb = f; } }
  proche(fb, fk, 4e-3, `position du pic ${k}`);
  ok(M.ampMax(fk + 0.5 * f1) < 0.4 * pic, 'entre deux pics l’amplitude reste faible');
}
ok(M.ampMax(0.5) < 3 * a, 'amplitude basse fréquence modérée');
// nœuds et ventres à la résonance : positions, espacement λ/2, immobilité des nœuds
for (let k = 1; k <= 5; k++) {
  const fk = M.fMode(k), lam = M.lambdaDe(fk); proche(lam, 2 * L / k, 1e-12, 'λ = 2L/n');
  const nds = M.noeuds(k), vts = M.ventres(k);
  ok(nds.length === k + 1 && vts.length === k, 'nombres de nœuds et de ventres');
  for (let i = 1; i < nds.length; i++) proche(nds[i] - nds[i - 1], lam / 2, 1e-9, 'distance entre nœuds = λ/2');
  for (const xn of nds) ok(M.enveloppe(xn, fk) < 0.15 * pic + (xn === 0 ? a : 0), `nœud immobile x=${xn} mode ${k} (${M.enveloppe(xn, fk)})`);
  for (const xv of vts) ok(M.enveloppe(xv, fk) > 0.85 * pic, `ventre ample x=${xv} mode ${k}`);
}
// onde progressive : même profil décalé de v·Δt, de période 1/f et d’amplitude constante
for (const f of [1, 2.5, 6]) { const T = 1 / f; proche(M.progressive(0.4, 0.13 + T, f), M.progressive(0.4, 0.13, f), 1e-9, 'période'); proche(M.progressive(0.4 + v * 0.05, 0.13 + 0.05, f), M.progressive(0.4, 0.13, f), 1e-9, 'propagation à la célérité v'); }
// modeProche : reconnaît la résonance, avec le bon rang
for (let k = 1; k <= 5; k++) { const m = M.modeProche(M.fMode(k)); ok(m.ok && m.n === k, 'mode ' + k); ok(!M.modeProche(M.fMode(k) + 0.5 * f1).ok, 'hors résonance'); }
// défi 1 : réalisable au pas du curseur (0,05 Hz), tous les tirages
for (const { f1: F, n: nn } of M.COMBOS_VENTRES) {
  const d = { f1: F, n: nn, L, v: 2 * L * F }, cible = nn * F, pas = Math.round(cible / M.REGLAGES.pas) * M.REGLAGES.pas;
  ok(cible <= M.REGLAGES.fMax, 'mode dans la plage'); ok(M.diagVentres(d, pas).ok, `réglage au pas f1=${F} n=${nn}`);
  const voisin = pas + M.REGLAGES.pas; ok(M.diagVentres(d, cible + 0.5 * F).ok === false, 'hors résonance refusé');
  ok(M.diagVentres(d, nn === 4 ? 3 * F : (nn + 1) * F).msg.includes('ventres') || (nn + 1) * F > 13, 'mauvais nombre de ventres signalé'); void voisin;
}
// défi 2 : valeur exacte acceptée, imprécision de pointé de 5 % acceptée, confusions diagnostiquées
for (let i = 0; i < 600; i++) {
  const d = M.tirageLambda(); ok(d.d * d.n === d.Lcm || Math.abs(d.d * d.n - d.Lcm) <= d.n, 'd = L / n'); proche(d.lam, 2 * d.d, 1e-12, 'λ = 2d');
  ok(M.diagLambda(d, String(d.lam), 0, d.d).ok, 'valeur exacte'); ok(M.diagLambda(d, String(d.lam * 1.05).replace('.', ','), 0, d.d).ok, 'pointé +5 %'); ok(M.diagLambda(d, String(d.lam * 0.95), 0, d.d).ok, 'pointé −5 %');
  ok(M.diagLambda(d, String(d.d), 0, d.d).msg.includes('double'), 'confusion λ = d'); ok(!M.diagLambda(d, 'abc', 0, d.d).ok, 'non-nombre'); ok(!M.diagLambda(d, '-3', 0, d.d).ok, 'négatif');
  ok(M.diagLambda(d, String(d.lam), 0, d.d).ok && !M.diagLambda(d, String(d.d / 2), 0, d.d).ok, 'λ/2 refusé');
}
console.log(`ostModele OK (${n} vérifications)`);
