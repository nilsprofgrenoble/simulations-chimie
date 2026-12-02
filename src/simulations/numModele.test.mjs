import * as M from './numModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.bitsDepuisOctets(3.2e6), 25.6e6, 1, 'octets'); pr(M.debit(8 * 36e6, 12), 24e6, 1, 'D'); pr(M.duree(8 * 450e6, 60e6), 60, 1e-9, 'durée'); pr(M.taille(10e6, 4), 40e6, 1, 'taille');
pr(M.celerite(115, 0.5e-6), 2.3e8, 1, 'v'); pr(M.retard(3200, 2e8), 16e-6, 1e-12, 'τ'); pr(M.rapportC(2.3e8), 0.76667, 1e-4, 'v/c');
pr(M.Q(0), 0.5, 1e-6, 'Q0'); pr(M.Q(1.96), 0.025, 1e-4, 'Q(1,96)'); pr(M.Q(3), 0.00135, 1e-5, 'Q3'); pr(M.erfc(-1) + M.erfc(1), 2, 1e-6, 'erfc symétrie');
ok(M.pErrAnalogique(9, 8) > M.pErrAnalogique(1, 8) && M.pErrAnalogique(1, 8) === M.pErrRegenere(1, 8) || Math.abs(M.pErrAnalogique(1, 8) - M.pErrRegenere(1, 8)) < 1e-9, 'n = 1 identique');
ok(M.pErrRegenere(12, 8) < M.pErrAnalogique(12, 8), 'régénéré meilleur que analogique pour rsb 8, n 12');
// Monte-Carlo : fréquence d’erreurs ≈ probabilité théorique
{ const rsb = 4, n = 4, N = 20000, b = M.suiteBits(5, N), r = M.transmettre(b, n, rsb, 11);
  pr(r.erreursAna / N, M.pErrAnalogique(n, rsb), 0.01, 'MC analogique'); pr(r.erreursNum / N, M.pErrRegenere(n, rsb), 0.01, 'MC régénéré'); }
ok(JSON.stringify(M.suiteBits(3)) === JSON.stringify(M.suiteBits(3)), 'reproductible');
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
let g = 0; for (let k = 0; k < 800; k++) {
  const d = M.tirageDefiDebit(); ok(d.rep > 0 && isFinite(d.rep), 'rep'); const att = d.genre === 'duree' ? d.rep : d.rep / 1e6;
  ok(d.genre === 'duree' ? att >= 3 && att <= 250 : att >= 3 && att <= 250, 'plage ' + d.genre + att); ok(M.diagDefiDebit(d, att * 1.02, okR).ok && !M.diagDefiDebit(d, att / 8, okR).ok && !M.diagDefiDebit(d, att * 1.2, okR).ok, 'diag débit'); if (d.genre === 'duree') g++;
  const e = M.tirageDefiRetard(); ok(e.tau > 3e-7 && e.tau < 2e-6, 'τ ' + e.tau); ok(M.diagDefiRetard(e, e.v * 1.05, okR).ok && !M.diagDefiRetard(e, e.v * 1.3, okR).ok && !M.diagDefiRetard(e, e.v * 1e6, okR).ok, 'diag retard');
}
ok(g > 250 && g < 550, 'équilibre ' + g);
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`); process.exit(ko ? 1 : 0);
