// Test du modèle de la sim 371 : statistiques de série, type B, compatibilité, générateur.
import * as M from './jfiModele.js';
const ok = (c, m) => { if (!c) { console.log('ÉCHEC', m); process.exitCode = 1; } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} au lieu de ${b}`);
const A = M.stats(M.SERIE_A), B = M.stats(M.SERIE_B);
pr(A.m, 4.055, 1e-9, 'moyenne A'); pr(A.s, Math.sqrt(0.0018 / 7), 1e-9, 's A'); pr(A.u, A.s / Math.sqrt(8), 1e-12, 'u A');
ok(!M.compatible(A.m, M.REF_PH, A.u), 'A est fidèle mais pas juste : incompatible'); ok(A.s < 0.02, 'A fidèle');
pr(B.m, 4.0, 1e-9, 'moyenne B'); pr(B.s, 0.06, 1e-9, 's B'); ok(M.compatible(B.m, M.REF_PH, B.u), 'B compatible'); ok(B.s > 3 * A.s, 'B moins fidèle');
// effet de n : u / 2 quand n × 4 à s constant
pr(A.s / Math.sqrt(32), A.u / 2, 1e-12, 'u avec n = 32');
// type B
const a = M.demiEtendueNotice(146.3, 1.5, 2, 0.1); pr(a, 2.3945, 1e-9, 'demi-étendue'); pr(M.uTypeB(a), 1.38253, 1e-4, 'u type B');
pr(M.demiEtendueNotice(146, 1.5, 2, 1), 4.19, 1e-9, 'calibre 2000'); pr(M.uTypeB(4.19), 2.4192, 1e-3, 'u calibre 2000');
pr(M.uLecture(0.1), 0.0288675, 1e-6, 'u pipette graduée (graduation 0,1 mL)'); ok(M.compatible(146.3, 147.0, M.uTypeB(a)), 'conductimètre compatible avec la référence');
pr(M.uTypeB(M.demiEtendueNotice(146.3, 0.5, 1, 0.1)), 0.48007, 1e-4, 'instrument plus précis');
// générateur reproductible, arrondi à q
const s1 = M.serie({ ref: 7, biais: 0.02, sigma: 0.03, n: 10, graine: 5 }), s2 = M.serie({ ref: 7, biais: 0.02, sigma: 0.03, n: 10, graine: 5 });
ok(JSON.stringify(s1) === JSON.stringify(s2), 'série reproductible'); ok(s1.every(v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6), 'arrondi au centième');
// lecture de nombres
pr(M.lireNb('2,5'), 2.5, 0, 'virgule'); pr(M.lireNb('−0,05'), -0.05, 0, 'signe moins');
if (!process.exitCode) console.log('jfiModele : OK');
