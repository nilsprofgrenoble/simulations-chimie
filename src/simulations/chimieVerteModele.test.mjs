import * as M from './chimieVerteModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const ex = (a, b, t) => Math.abs(a - b) / Math.abs(b) <= t;
const near = (a, b, e) => Math.abs(a - b) <= e;
ok(near(M.UA(M.VOIES.acide), 86.57, 0.05) && near(M.UA(M.VOIES.chlorure), 76.11, 0.05) && near(M.UA(M.VOIES.anhydride), 56.87, 0.05), 'UA esters');
ok(near(M.UA(M.VOIES.hydrog), 100, 0.1) && near(M.UA(M.VOIES.elim), 60.89, 0.05), 'UA addition et élimination');
// conservation de la masse : masse des réactifs = masse du produit + masse des sous-produits
for (const id of M.IDS) { const v = M.VOIES[id], sous = v.sous.reduce((s, [k, c]) => s + c * M.ESPECES[k].M, 0); ok(near(M.masseReactifs(v), M.masseProduit(v) + sous, 0.15), `bilan de masse ${id}`); }
ok(near(M.reactifsPour(M.VOIES.acide, 10), 11.55, 0.01) && near(M.dechetsPour(M.VOIES.anhydride, 10), 7.585, 0.01), 'réactifs et déchets');
ok(M.dechetsPour(M.VOIES.acide, 10, 50) > M.dechetsPour(M.VOIES.acide, 10, 100), 'un rendement faible augmente les déchets');
ok(M.dechetsPour(M.VOIES.hydrog, 10, 100) < 0.01, 'addition sans déchet à 100 %');
for (let k = 0; k < 500; k++) { const d = M.tirageUA(); ok(M.diagUA(d, d.rep, ex).ok && !M.diagUA(d, d.rep * 100, ex).ok, 'défi UA');
  const a = M.tirageAffirmation(); ok(a.options.length === 4 && new Set(a.options).size === 4 && a.options.includes(a.p), 'défi principe'); }
ok(M.PRINCIPES.length === 12 && M.PRINCIPES.every((p, i) => p[0] === i + 1), '12 principes');
console.log(`chimieVerteModele OK (${n} vérifications)`);
