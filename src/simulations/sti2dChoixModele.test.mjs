import * as M from './sti2dChoixModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.error('✗', m); } };
const pr = (a, b, t = 0.01) => Math.abs(a - b) <= t * Math.abs(b);
const attendu = { alcaline: [36, 10, 360, 2.2, 163, false], plomb: [36, 12, 432, 12, 36, false], nimh: [36, 11.4, 410, 4.9, 84, false], nmc: [36, 11, 396, 2.5, 158, true], lfp: [38.4, 10, 384, 3.5, 110, true] };
for (const [t, [U, Q, E, m, em, conv]] of Object.entries(attendu)) {
  const b = M.solution(t), v = M.verifier(b, M.CAHIERS.velo);
  ok(pr(b.U, U) && pr(b.Q, Q) && pr(b.E, E) && pr(b.m, m), `${t} valeurs`);
  ok(pr(M.massique(b.E, b.m), em), `${t} énergie massique ${M.massique(b.E, b.m)}`);
  ok(v.convient === conv, `${t} verdict`);
}
ok(M.solution('alcaline').n === 96, '96 piles');
ok(M.coulombs(11) === 39600 && M.joules(396) === 1425600, 'conversions');
ok(pr(M.volumeL(360, 104), 3.46), 'volume plomb');
for (const d of M.CHOIX) ok(Object.entries(d.sols).filter(([, s]) => M.convientSol(s, d)).map(x => x[0]).join() === d.bonne, `choix ${d.objet}`);
for (let i = 0; i < 500; i++) for (const g of ['etiquette', 'capacite']) { const d = M.tirageDefi(g); ok(isFinite(d.vrai) && d.vrai > 0, g); for (const [p] of M.piegesDefi(d)) ok(Math.abs(p - d.vrai) > 0.05 * d.vrai, `${g} piège ${d.objet}`); }
console.log(ko ? `${ko} échecs sur ${n}` : `OK : ${n} vérifications`);
process.exit(ko ? 1 : 0);
