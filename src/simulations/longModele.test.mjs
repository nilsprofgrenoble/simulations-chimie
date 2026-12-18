// node src/simulations/longModele.test.mjs
import * as M from './longModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
// tendances du manuel
ok(M.fPhB(4.0) === 0 && M.fPhB(7) === 1, 'bactéries inhibées sous pH 4,5');
ok(M.fPhF(3.5) > 0.7, 'champignons peu sensibles au pH');
ok(M.fAwB(0.85) === 0 && M.fAwF(0.85) > 0, 'aw basse : bactéries arrêtées avant les champignons');
ok(Math.abs(M.fractionAcide(4.76, 4.76) - 0.5) < 1e-12 && M.fractionAcide(7, 4.76) < 0.01, 'forme non dissociée');
ok(M.vitesses({ produit: 'creme', cons: 'aucun' }).nB > 0, 'sans conservateur, les bactéries se multiplient');
ok(M.vitesses({ produit: 'creme', pH: 4.5, cons: 'sorbique' }).kF > 3 * M.vitesses({ produit: 'creme', pH: 6.5, cons: 'sorbique' }).kF, 'acide sorbique : plus actif à pH bas');
ok(!M.challenge({ produit: 'creme', cons: 'aucun' }).ok, 'sans conservateur : non conforme');
ok(M.challenge({ produit: 'creme', pH: 4.5, cons: 'melange' }).ok, 'mélange à pH 4,5 : conforme');
ok(M.challenge({ produit: 'peinture', cons: 'mit' }).ok, 'isothiazolinones dans la peinture : conforme');
ok(M.verdictChallenge({ produit: 'creme', cons: 'phenoxy' }) === 'champignons', 'phénoxyéthanol seul : faible sur les champignons');
const vus = new Set();
for (const c of M.CAS_CHALLENGE) vus.add(M.verdictChallenge({ ...c, aw: M.PRODUITS[c.produit].aw }));
ok(vus.size >= 3, 'défis : plusieurs verdicts');
for (const p of M.ORDRE_PRODUITS) for (const c of M.ORDRE_CONS) for (const pH of [3, 4.5, 6, 9]) for (const aw of [0.85, 0.9, 0.95, 0.99]) for (const j of [0, 2, 7, 28, 40]) {
  const L = M.logN({ produit: p, pH, aw, cons: c }, j);
  ok(Number.isFinite(L.B) && Number.isFinite(L.F) && L.B >= 1 && L.B <= 8 && L.F >= 1 && L.F <= 8, `borné ${p} ${c} ${pH} ${aw} ${j}`);
}
// dénombrement et vieillissement
ok(Math.abs(M.denombrement(47, 0.1, 3) - 4.7e5) < 1e-6, 'N = 4,7 × 10⁵ UFC/g');
for (const a of M.ORDRE_ANTIOX) for (const T of [25, 45]) for (const l of [false, true]) for (const ch of [false, true]) {
  const o = { antiox: a, T, lumiere: l, chelatant: ch }, t = M.tLimite(o);
  ok(Number.isFinite(t) && t > 0 && Math.abs(M.indicePeroxyde(o, t) - M.IP_LIMITE) < 1e-9, `limite atteinte ${a} ${T} ${l} ${ch}`);
}
ok(M.tLimite({ antiox: 'vitE' }) > M.tLimite({ antiox: 'aucun' }), 'antioxydant : retarde');
ok(M.tLimite({ antiox: 'aucun', chelatant: true }) > M.tLimite({ antiox: 'aucun' }), 'chélatant : retarde');
ok(Math.abs(M.tLimite({ antiox: 'aucun', T: 25 }) / M.tLimite({ antiox: 'aucun', T: 45 }) - 4) < 1e-9, 'AF = 4 entre 25 et 45 °C (×2 tous les 10 °C)');
ok(M.facteurAcceleration(48, 6) === 8, 'AF parcours');
const r = M.hasard(3);
for (let i = 0; i < 300; i++) { const d = M.tirageAF(r); ok(d.tNat / d.tAcc === d.vrai, 'tirage AF'); }
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
