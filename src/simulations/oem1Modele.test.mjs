import * as M from './oem1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; if (ko < 15) console.log('ÉCHEC', m); } };
const near = (a, b, r = 1e-3) => Math.abs(a - b) <= r * Math.max(1e-300, Math.abs(b));
t(near(M.longueurOnde(1e8), 3), 'FM 3 m'); t(near(M.frequence(532e-9), 5.639e14), 'f vert');
t(near(M.energieJ(M.frequence(532e-9)), 3.739e-19), 'E J'); t(near(M.energieEV(M.frequence(532e-9)), 2.337), 'E eV');
t(near(M.HC_EVNM, 1243.1), 'hc');
t(M.domaine(3).id === 'radio' && M.domaine(0.122).id === 'mo' && M.domaine(550e-9).id === 'visible' && M.domaine(10e-6).id === 'ir' && M.domaine(250e-9).id === 'uv' && M.domaine(1e-10).id === 'x' && M.domaine(1e-13).id === 'gamma', 'domaines');
t(M.sci(3e8) === '3,00 × 10⁸' && M.sci(5.639e14, 3) === '5,64 × 10¹⁴' && M.sci(3.739e-19, 3) === '3,74 × 10⁻¹⁹' && M.sci(9.99e5, 2) === '1,0 × 10⁶', 'sci ' + M.sci(9.99e5, 2));
t(M.lamTexte(0.122) === '12,20 cm' || M.lamTexte(0.122) === '12,2 cm', 'lamTexte ' + M.lamTexte(0.122)); t(M.lamTexte(532e-9) === '532 nm', 'lamTexte nm');
for (let l = 380; l <= 800; l += 1) { const c = M.couleurLam(l); t(/^#[0-9a-f]{6}$/.test(c), 'couleur ' + l); for (const s of M.SOURCES) { const i = M.intensite(s, l); t(i >= 0 && i <= 1.0001 && Number.isFinite(i), 'I ' + s.id + l); } for (const s of M.SOLUTIONS) { const T = M.transmission(s, l); t(T > 0 && T <= 1, 'T'); } }
// transmission minimale au maximum d'absorption, couleur vue complémentaire
for (const s of M.SOLUTIONS) t(M.transmission(s, s.max) < 0.05 && M.transmission(s, s.max + 150 > 780 ? s.max - 150 : s.max + 150) > 0.9, 'abs ' + s.id);
// potassium : raies visibles ≈ 772 et 406 nm, les autres dans l'IR
const vis = M.RAIES_K.filter(r => M.visible(r.lamNm)).map(r => Math.round(r.lamNm)).sort((a, b) => a - b);
t(vis.length === 2 && Math.abs(vis[0] - 406) <= 2 && Math.abs(vis[1] - 772) <= 2, 'raies K ' + vis);
t(M.RAIES_K.every(r => r.dE > 0 && r.lamNm > 0), 'raies positives');
t(near(M.transition(2, 1).dE, 1.61) && near(M.transition(5, 1).lamNm, 406.2, 2e-3), 'transitions');
for (let i = 0; i < 4000; i++) {
  let q = M.tirageLambdaEM(); const v = M.attenduLambdaEM(q); t(v > 0 && Number.isFinite(v), 'lam>0');
  const q0 = q; q = { ...q0, repDom: M.domaine(M.attenduLambdaEM(q0)).id };
  t(!M.diagLambdaEM(q0, M.attenduLambdaEM(q0)).ok && !M.diagLambdaEM({ ...q0, repDom: q.repDom === 'radio' ? 'mo' : 'radio' }, M.attenduLambdaEM(q0)).ok, 'domaine exigé ' + q0.t);
  t(M.diagLambdaEM(q, v).ok && M.diagLambdaEM(q, v * 1.02).ok && !M.diagLambdaEM(q, v * 1.1).ok && !M.diagLambdaEM(q, NaN).ok && !M.diagLambdaEM(q, v * 1e9).ok, 'diag lam ' + q.t);
  // arrondi à 2 chiffres significatifs accepté
  const a2 = Number(v.toPrecision(2)); t(M.diagLambdaEM(q, a2).ok, 'lam 2cs ' + q.t);
  const p = M.tiragePhoton(), e = M.attenduPhoton(p); t(e > 0.5 && e < 5, 'E plage');
  t(M.diagPhoton(p, e).ok && M.diagPhoton(p, Number(e.toPrecision(2))).ok && !M.diagPhoton(p, e * 1.1).ok && !M.diagPhoton(p, e * M.EV).ok && !M.diagPhoton(p, -1).ok, 'diag E ' + p.lamNm);
}
console.log(`${ok} réussis, ${ko} échecs`);
