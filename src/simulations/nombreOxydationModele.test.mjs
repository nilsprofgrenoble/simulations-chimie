// Test du modèle de la simulation 378. Lancer : node src/simulations/nombreOxydationModele.test.mjs
import * as M from './nombreOxydationModele.js';
let n = 0, ko = 0; const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const attendu = { NH3: -3, NH4: -3, N2: 0, N2O: 1, NO: 2, NO2m: 3, NO2: 4, NO3: 5, H2S: -2, S: 0, SO2: 4, SO3: 4, SO4: 6, S2O3: 2, HCl: -1, Cl2: 0, Clm: -1, ClO: 1, ClO2m: 3, ClO4: 7,
  Brm: -1, Br2: 0, BrO3: 5, Im: -1, I2: 0, IO3: 5, CH4: -4, CO: 2, CO2: 4, Fe: 0, Fe2: 2, Fe3: 3, Fe2O3: 3, VO2p: 5, VOp: 4, CrO4: 6, Cr3: 3, H2PO4: 5, PO4: 5, H2: 0, Hp: 1, O2: 0 };
for (const [id, v] of Object.entries(attendu)) ok(M.no(M.ESPECES[id]) === v, `n.o de ${id} : ${M.no(M.ESPECES[id])} au lieu de ${v}`);
ok(M.no(M.ESPECES.H2O2, 'O') === -1 && M.no(M.ESPECES.H2O, 'O') === -2, 'peroxyde');
ok(M.ROMAIN(5) === '+V' && M.ROMAIN(-3) === '−III' && M.ROMAIN(0) === '0', 'chiffres romains');
// chaque demi-équation est équilibrée et e⁻ = variation du n.o × atomes
for (const id of Object.keys(M.DEMI)) {
  ok(M.bilanDemi(id).ok, `demi-équation ${id} équilibrée`);
  const v = M.variation(id); ok(v.parAtome * v.atomes === M.DEMI[id].e, `${id} : e⁻ = Δn.o × atomes (${v.parAtome} × ${v.atomes} vs ${M.DEMI[id].e})`);
  ok(v.parAtome > 0, `${id} : l'oxydant a le n.o le plus grand`);
}
// chaque réaction : multiplicateurs, combinaison équilibrée, plus d'électrons
for (const r of M.REACTIONS) {
  const m = M.multiplicateurs(r), eq = M.combiner(r, m.k1, m.k2);
  ok(M.bilan(eq).ok, `réaction ${r.id} équilibrée : ${M.ecrireEq(eq)}`);
  ok(!eq.G.e && !eq.D.e, `réaction ${r.id} sans électrons`);
  ok(m.k1 * M.DEMI[r.d1].e === m.k2 * M.DEMI[r.d2].e, `${r.id} électrons égaux`);
  // de mauvais multiplicateurs laissent des électrons
  const faux = M.combiner(r, m.k1 + 1, m.k2); ok(faux.G.e || faux.D.e, `${r.id} : multiplicateurs faux → électrons restants`);
  console.log(r.id.padEnd(10), M.ecrireEq(eq));
}
for (let i = 0; i < 2000; i++) { const d = M.tirageDefiNo(); ok(Number.isInteger(d.no), 'défi n.o entier'); const x = M.tirageDefiReaction(); ok(x.coefRed > 0 && Number.isInteger(x.neEq) && x.neEq > 0, 'défi réaction'); }
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1);
