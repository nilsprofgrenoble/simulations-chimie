// node src/simulations/rmatModele.test.mjs
import * as M from './rmatModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
ok(proche(M.parcSigma(), 30), 'σ parcours 30 MPa');
ok(proche(M.parcE(), 3.0), 'E parcours 3,0 GPa');
ok(M.etat('pvc', 20).sE > M.parcSigma(), 'point du parcours dans le domaine élastique du PVC rigide');
ok(proche(M.sigma(M.etat('pvc', 20), M.PARC.dL / M.L0), 30), 'modèle PVC : σ(1 %) = 30 MPa');
// états selon Tg
ok(M.nomEtat('ps', 20) === 'vitreux' && M.nomEtat('ps', 100) === 'transition', 'PS');
ok(M.nomEtat('pvc', 100) === 'caout' && M.nomEtat('pvcp', -40) === 'vitreux' && M.nomEtat('pvcp', 20) === 'caout', 'PVC');
ok(M.nomEtat('caou', -40) === 'caout' && M.nomEtat('acier', -40) === 'unique', 'caoutchouc, acier');
for (const mat of M.ORDRE_MAT) for (const T of M.TEMPERATURES) for (const k of Object.keys(M.MATERIAUX[mat].etats)) {
  const p = M.MATERIAUX[mat].etats[k]; const q = { ...M.etat(mat, T) };
  // on teste chaque état directement
  const qq = (() => { const r = { ...p, etat: k }; if (p.type === 'fragile') { r.eR = p.sR / p.E; r.sm = p.sR; r.em = r.eR; } if (p.type === 'elasto') { r.sm = p.sR; r.em = p.eR; r.a = (p.sR / (p.E * p.eR) - 1) / (p.eR * p.eR); } if (p.type === 'ductile') r.eE = p.sE / p.E; return r; })();
  for (const Q of [q, qq]) {
    let prec = -1, max = 0, okc = true;
    for (let i = 0; i <= 2000; i++) { const e = Q.eR * i / 2000, s = M.sigma(Q, e); if (!Number.isFinite(s) || s < 0) okc = false; if (e <= Q.em + 1e-12 && s < prec - 1e-9) okc = false; prec = s; max = Math.max(max, s); }
    ok(okc, `${mat} ${k} courbe finie, croissante jusqu’au maximum`);
    ok(proche(max, Q.sm, 1e-6), `${mat} ${k} maximum = σm`);
    ok(proche(M.sigma(Q, Q.eR), Q.type === 'fragile' ? Q.sR : Q.sR, 1e-9), `${mat} ${k} σ(εR) = σR`);
    ok(Number.isNaN(M.sigma(Q, Q.eR * 1.01)), `${mat} ${k} rompue au-delà de εR`);
    if (Q.type === 'ductile') { ok(Q.eE < Q.em && Q.em < Q.eR && Q.sE < Q.sm && Q.sR < Q.sm, `${mat} ${k} ordre`); ok(M.residuelle(Q, Q.eE * 0.9) === 0 && M.residuelle(Q, Q.em) > 0, `${mat} ${k} résiduelle`); }
    else ok(M.residuelle(Q, Q.eR * 0.9) === 0, `${mat} ${k} retour à 0`);
    ok(M.courbe(Q).every(p => Number.isFinite(p.s)), `${mat} ${k} courbe`);
  }
}
// Tg : au-dessus de Tg le module chute d’au moins un facteur 100
ok(M.etat('pvcp', -40).E / M.etat('pvcp', 20).E >= 100, 'PVC plastifié : chute du module au passage de Tg');
ok(M.etat('pvc', 20).E / M.etat('pvc', 100).E >= 100, 'PVC rigide : chute du module au-dessus de Tg');
// Shore
ok(proche(M.enfoncement(80), 0.5) && proche(M.lectureShore(0.5), 80) && proche(M.lectureShore(2.5), 0), 'Shore');
ok(M.shore('pvc', 20, 'A').hors && M.shore('pvc', 20, 'D').ok && M.shore('caou', 20, 'D').hors && M.shore('caou', 20, 'A').ok && M.shore('acier', 20, 'A').metal, 'échelles Shore');
for (const mat of M.ORDRE_MAT) for (const T of M.TEMPERATURES) { const q = M.etat(mat, T); if (q.A != null) ok(q.A >= q.D, `${mat} ${T} A ≥ D`); }
// défis
const r = M.hasard(12345);
for (let i = 0; i < 3000; i++) {
  const d = M.tirageModule(r); ok(d.F > 0 && d.dL > 0 && Number.isFinite(d.vrai) && d.vrai > 0.9 && d.vrai < 4.5, 'défi module');
  const t = M.tirageLecture(r); ok(t.q.eE < t.q.em && t.q.sE < t.q.sm && t.q.sR < t.q.sm, 'défi lecture : courbe valide');
  ok(Math.abs(Math.max(...M.courbe(t.q, t.q.eR, 400).map(p => p.s)) - t.vraiSm) < 1e-6, 'défi lecture : maximum');
}
console.log(`${n - ko}/${n} OK`);
if (ko) process.exit(1);
