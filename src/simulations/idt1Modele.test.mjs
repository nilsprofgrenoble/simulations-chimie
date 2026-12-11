// Tests du modèle de la sim 413 (node src/simulations/idt1Modele.test.mjs)
import * as M from './idt1Modele.js';
let n = 0, ko = 0; const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
ok(M.tester('source', 'ag').length === 1 && M.tester('source', 'ba').length === 0 && M.tester('source', 'oh')[0].ion === 'fe3', 'eau de source');
ok(M.tester('eau', 'ag').length === 0 && M.tester('eau', 'oh').length === 0, 'eau distillée');
ok(M.tester('trace', 'ag').length === 0 && M.tester('nacl', 'ag').length === 1, 'limite de détection et témoin');
ok(M.tester('na2so4', 'ba').length === 1 && M.tester('nacl', 'ba').length === 0 && M.tester('cano3', 'ba').length === 0, 'témoins du sulfate');
for (const s of M.SOLUTIONS) for (const r of M.REACTIFS) { const t = M.tester(s, r.id); ok(t.length <= 1 || r.id !== 'oh' || s.temoin, 'une couleur par tube ' + s.id); for (const p of t) ok(p.abondance > 0 && p.abondance <= 1, 'abondance'); }
for (let k = 0; k < 3000; k++) { const d = M.tirageDefi(); const v = M.ionsDetectables(d); ok(v.length >= 1 && v.length <= 2, 'défi 1 ou 2 ions'); for (const r of M.REACTIFS) ok(M.tester(d, r.id).length <= 1, 'défi : un ion par réactif'); }
const c = M.chauffage('butanone', 600, 20, -0.5); ok(Math.abs(c[c.length - 1][1] - 79.5) <= 0.25 && c[0][1] === 20, 'palier butanone');
for (const L of M.LIQUIDES) { const p = M.chauffage(L); for (let i = 1; i < p.length; i++) ok(p[i][1] >= p[i - 1][1] - 0.35 && p[i][1] <= L.teb + 0.25, 'chauffage ' + L.id); }
const cand = M.LIQUIDES.filter(l => l.teb >= 78 && l.teb <= 81).map(l => l.id); ok(cand.join() === 'ethanol,butanone,cyclohexane', 'candidats');
const r = (24.53 - 16.48) / 10; ok(M.LIQUIDES.filter(l => Math.abs(l.rho - r) <= 0.004).map(l => l.id).join() === 'butanone', 'identification par ρ');
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1);
