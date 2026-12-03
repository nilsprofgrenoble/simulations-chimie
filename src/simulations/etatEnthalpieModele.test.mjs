// Test du modèle de la sim 379 : node src/simulations/etatEnthalpieModele.test.mjs
import * as M from './etatEnthalpieModele.js';
let n = 0, ko = 0;
const ok = (c, msg) => { n++; if (!c) { ko++; console.log('ÉCHEC :', msg); } };
const proche = (a, b, rel, msg) => ok(Math.abs(a - b) <= rel * Math.abs(b), `${msg} : ${a} au lieu de ${b}`);

// courbes passant par les points remarquables
proche(M.pSat(M.NH3.Tt), M.NH3.pt, 1e-9, 'pSat au point triple');
proche(M.pSat(M.NH3.Tc), M.NH3.pc, 1e-9, 'pSat au point critique');
proche(M.pSub(M.NH3.Tt), M.NH3.pt, 1e-12, 'pSub au point triple');
proche(M.TFus(M.NH3.pt), M.NH3.Tt, 1e-12, 'TFus au point triple');
// valeurs tabulées de la pression de vapeur saturante (kPa → bar)
for (const [Tc, pk] of [[-70, 10.92], [-50, 40.87], [-33.3, 101.3], [-20, 190.2], [0, 429.4], [20, 857.3], [70, 3312], [100, 6264]]) proche(M.pSat(Tc + M.K0), pk / 100, 0.03, `pSat à ${Tc} °C`);
proche(M.TEb(1.013), M.NH3.Teb, 0.003, 'ébullition sous 1 atm');
// pente de fusion : positive et de l'ordre de 10² bar/K
ok(M.penteFusion > 80 && M.penteFusion < 160, `pente de fusion ${M.penteFusion}`);
// monotonie des courbes
for (let T = 196; T < 405; T += 1) ok(M.pSat(T + 1) > M.pSat(T), `pSat croissante ${T}`);
for (let T = 160; T < 195; T += 1) ok(M.pSub(T + 1) > M.pSub(T), `pSub croissante ${T}`);
// la courbe de sublimation est plus raide (en log) que la vaporisation au point triple (ΔsubH > ΔvapH)
ok(Math.log(M.pSub(M.NH3.Tt) / M.pSub(M.NH3.Tt - 1)) > Math.log(M.pSat(M.NH3.Tt + 1) / M.pSat(M.NH3.Tt)), 'sublimation plus raide');
proche(M.TSub(M.pSub(180)), 180, 1e-9, 'TSub réciproque');
// états attendus
const E = (Tc, p) => M.etat(Tc + M.K0, p);
ok(E(20, 1) === 'gaz', '20 °C, 1 bar : gaz'); ok(E(20, 20) === 'liquide', '20 °C, 20 bar : liquide');
ok(E(-50, 1) === 'liquide', '−50 °C, 1 bar : liquide'); ok(E(-100, 1) === 'solide', '−100 °C, 1 bar : solide');
ok(E(-100, 0.001) === 'gaz', '−100 °C, 0,001 bar : gaz'); ok(E(-100, 0.01) === 'solide', '−100 °C, 0,01 bar : solide');
ok(E(150, 200) === 'super', '150 °C, 200 bar : supercritique'); ok(E(150, 50) === 'gaz', '150 °C, 50 bar : gaz');
ok(E(100, 200) === 'liquide', '100 °C, 200 bar : liquide'); ok(E(-90, 0.01) === 'gaz', '−90 °C, 0,01 bar : gaz (sublimé)');
// défis
for (let i = 0; i < 3000; i++) { const d = M.tirageDefiEtat(); ok(d.etat === E(d.Tc, d.p), 'tirage état cohérent'); ok(!M.surCourbe(d.Tc + M.K0, d.p, 0.2, 6), 'tirage loin des courbes'); }
// courbe de chauffe
const m = 0.2, [E1, E2, E3] = M.etapesChauffe(m);
proche(E1, 6360, 1e-9, 'fusion 200 g'); proche(E2, 0.2 * 1850 * 74.2, 1e-9, 'chauffage 200 g'); proche(E3, 71200, 1e-9, 'vaporisation 200 g');
ok(M.chauffe(m, E1 / 2).T === M.CY.Tfus, 'palier de fusion'); proche(M.chauffe(m, E1 / 2).l, 0.5, 1e-9, 'moitié fondue');
proche(M.chauffe(m, E1 + E2 / 2).T, (M.CY.Tfus + M.CY.Teb) / 2, 1e-9, 'mi-chauffage');
ok(M.chauffe(m, E1 + E2 + E3 / 3).T === M.CY.Teb, 'palier de vaporisation');
ok(M.chauffe(m, E1 + E2 + E3 + 1).etape === 3, 'fin');
for (let i = 0; i < 2000; i++) { const d = M.tirageDefiEnergie(); const s = d.cas.id.startsWith('liq') || d.cas.id.startsWith('refr') ? -1 : 1; ok(Math.sign(d.dH) === s, `signe ${d.cas.id}`); ok(Math.abs(d.dH) > 1, 'énergie non nulle'); }
proche(M.energieEntre(0.1, { phase: 's' }, { phase: 'l', T: 30 }), 0.1 * 31800 + 0.1 * 1850 * 23.5, 1e-9, 'fondre puis chauffer');
proche(M.energieEntre(0.1, { phase: 'g' }, { phase: 's' }), -(0.1 * (31800 + 1850 * 74.2 + 356000)), 1e-9, 'tout refroidir');
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1);
