// Test du modèle de la sim 380 : node src/simulations/hessModele.test.mjs
import * as M from './hessModele.js';
let n = 0, ko = 0;
const ok = (c, msg) => { n++; if (!c) { ko++; console.log('ÉCHEC :', msg); } };
const proche = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} : ${a} au lieu de ${b}`);
// conservation des éléments dans chaque réaction
const ATOMES = { C2H2: { C: 2, H: 2 }, C5H12: { C: 5, H: 12 }, H2: { H: 2 }, O2: { O: 2 }, N2: { N: 2 }, CO2: { C: 1, O: 2 }, H2Og: { H: 2, O: 1 }, H2Ol: { H: 2, O: 1 }, CaCO3: { Ca: 1, C: 1, O: 3 }, CaO: { Ca: 1, O: 1 }, NH3: { N: 1, H: 3 }, AcOH: { C: 2, H: 4, O: 2 }, EtOH: { C: 2, H: 6, O: 1 }, AcOEt: { C: 4, H: 8, O: 2 } };
const bilan = L => { const b = {}; for (const [e, k] of L) for (const [a, x] of Object.entries(ATOMES[e])) b[a] = (b[a] || 0) + k * x; return JSON.stringify(Object.keys(b).sort().map(a => [a, b[a]])); };
for (const r of M.REACTIONS) ok(bilan(r.R) === bilan(r.P), `équilibre ${r.id}`);
// valeurs attendues (calculées à la main à partir des tables)
proche(M.drH(M.REAC.ethyne), -1255.5, 0.05, 'ΔrH éthyne');
proche(M.drH(M.REAC.pentane), -3244.8, 0.05, 'ΔrH pentane');
proche(M.drH(M.REAC.hydrogene), -241.8, 1e-9, 'ΔrH dihydrogène');
proche(M.drH(M.REAC.calcaire), 178.5, 0.05, 'ΔrH calcaire');
proche(M.drH(M.REAC.ammoniac), -91.8, 0.05, 'ΔrH ammoniac');
proche(M.drH(M.REAC.ester), -2.6, 0.05, 'ΔrH estérification');
ok(M.caractere(M.drH(M.REAC.ester)) === 'athermique', 'estérification athermique');
ok(M.caractere(M.drH(M.REAC.calcaire)) === 'endothermique', 'calcaire endothermique');
ok(M.caractere(M.drH(M.REAC.ethyne)) === 'exothermique', 'éthyne exothermique');
proche(M.pc(M.REAC.ethyne), 48.21, 0.01, 'PC éthyne');
proche(M.pc(M.REAC.pentane), 44.97, 0.01, 'PC pentane');
proche(M.pc(M.REAC.hydrogene), 119.94, 0.01, 'PC dihydrogène');
// valeurs tabulées de comparaison (enthalpies de combustion avec eau liquide) : pentane −3509 kJ/mol
proche(M.drH(M.REAC.pentane) + 6 * (M.ESP.H2Ol.dfH - M.ESP.H2Og.dfH), -3508.8, 0.5, 'pentane avec eau liquide');
// expérience
const e = M.experience(600, 0.2, 18);
proche(e.dm, 1.2, 1e-9, 'masse brûlée en 10 min'); proche(e.PC, M.BOUGIE.PCref * M.BOUGIE.rend, 1e-9, 'PC estimé'); ok(e.T > 18 && e.T < 60, 'température plausible');
ok(M.experience(600, 0.2, 18, true).PC > e.PC, 'écran : meilleure estimation');
// défis
for (let i = 0; i < 3000; i++) { const d = M.tirageDefiPc(); proche(d.T1 - d.T0, d.dT, 1e-6, 'ΔT affichée'); ok(d.PC > 8 && d.PC < 25, `PC estimé ${d.PC}`); ok(d.dT > 3 && d.dT < 50, `ΔT ${d.dT}`); }
for (let i = 0; i < 500; i++) { const d = M.tirageDefiHess(); ok(Number.isFinite(d.dH) && d.dH !== 0, 'ΔrH défi'); }
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1);
