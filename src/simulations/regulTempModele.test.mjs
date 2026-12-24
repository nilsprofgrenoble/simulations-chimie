// node src/simulations/regulTempModele.test.mjs
import * as M from './regulTempModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const serieDe = lignes => M.serieDepuis({ lignes }, M.colonnes(M.TITRES_DEMO));

// réglages retrouvés sur des mesures produites par le modèle lui-même
const vrai = { H: 0.05, tau: 600, retard: 12, Ta: 20 };
const sim = M.simuler(vrai, { T0: 30, duree: 900, bas: 32, haut: 35 });
const s1 = serieDe(sim.t.map((t, i) => [t, 32, 35, Math.round(sim.T[i] * 100) / 100, sim.u[i]]).filter((_, i) => i % 4 === 0));
const depart = { vm: 2, vd: 1, retard: 0, Ta: 20 }, attendu = M.versReglages(vrai, 32, 35);
const r1 = M.ajuster(s1, 0, 900, depart, { Ta: true });
console.log('modèle', r1, 'attendu', attendu);
ok(Math.abs(r1.vm - attendu.vm) < 0.15 && Math.abs(r1.vd - attendu.vd) < 0.15 && Math.abs(r1.retard - 12) < 3, 'réglages retrouvés');
ok(r1.ecart < 0.15, 'courbes superposées');
// enceinte avec inertie de thermistance (exemple) : le modèle à retard suit la mesure
const s2 = serieDe(M.essaisDemo()[0].lignes), i0 = M.allumages(s2)[0];
const t = Date.now(), r2 = M.ajuster(s2, i0, s2.t[s2.t.length - 1], depart, { Ta: true });
console.log('exemple', r2, `${Date.now() - t} ms`, 'cycles', M.allumages(s2).length);
ok(r2.ecart < 0.35, 'exemple suivi');
ok(M.ajuster(serieDe(M.essaisDemo()[0].lignes.slice(0, 10)), 0, 20, depart, { Ta: true }) === null, 'mesures trop courtes');
ok(M.ajuster(s2, i0, 900, depart, { Ta: true, vd: true }).vd === 1, 'réglage bloqué inchangé');
// un seul seuil (programme A)
const c = M.colonnes('t (s);Consigne (°C);T (°C);Chauffage (0/1)');
const s3 = M.serieDepuis({ lignes: [[0, 33.5, 33, 1], [2, 33.5, 34, 0]] }, c);
ok(s3.bas === 33.5 && s3.haut === 33.5 && s3.u[1] === 0, 'un seuil lu');
console.log(`${n} vérifications, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
