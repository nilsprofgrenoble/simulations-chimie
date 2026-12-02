import * as M from './mirModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('KO', m); } };
const pr = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m} : ${a} vs ${b}`);
pr(M.focale(56), 28, 1e-12, 'f'); pr(M.posImage(56, 28), 56, 1e-9, 'objet en C → image en C'); pr(M.grandissement(56, 28), -1, 1e-9, 'γ en C');
pr(M.posImage(84, 28), 42, 1e-9, 'p = 3f'); pr(M.grandissement(84, 28), -0.5, 1e-9, 'γ(3f)'); ok(M.posImage(28, 28) === Infinity, 'objet en F'); pr(M.posImage(14, 28), -28, 1e-9, 'p = f/2'); pr(M.grandissement(14, 28), 2, 1e-9, 'γ = 2 virtuel droit');
ok(M.nature(84, 28) === 'reelle' && M.nature(14, 28) === 'virtuelle' && M.nature(28, 28) === 'infini', 'nature');
ok(M.sens(84, 28) === 'renversee' && M.sens(14, 28) === 'droite', 'sens'); ok(M.taille(84, 28) === 'reduite' && M.taille(40, 28) === 'agrandie' && M.taille(56, 28) === 'egale', 'taille');
ok(M.situation(84, 28) === 'loin' && M.situation(56, 28) === 'centre' && M.situation(40, 28) === 'entre' && M.situation(28, 28) === 'foyer' && M.situation(10, 28) === 'pres', 'situation');
// conjugaison : 1/p + 1/p' = 1/f ; γ = −p'/p
for (let k = 0; k < 500; k++) { const f = 10 + Math.random() * 30, p = 5 + Math.random() * 120; if (Math.abs(p - f) < 0.5) continue; const q = M.posImage(p, f); pr(1 / p + 1 / q, 1 / f, 1e-9, 'conjugaison'); pr(M.grandissement(p, f), -q / p, 1e-9, 'γ = −p′/p'); }
pr(M.champPlan(0.30, 0.50, 2.0), 1.50, 1e-12, 'champ'); pr(M.champPlan(0.48, 0.60, 3.0), 2.88, 1e-12, 'champ 2'); pr(M.angleAvecMiroir(35), 55, 1e-12, 'angle surface'); pr(M.tailleImageInfini(28, 9), 2.52, 1e-9, 'A′B′ = f θ');
const okR = (x, v, t) => Math.abs(x - v) <= Math.abs(v) * t;
for (let k = 0; k < 800; k++) {
  const a = M.tirageDefiRayon(); ok(M.diagDefiRayon(a, a.R * 1.05, okR).ok && !M.diagDefiRayon(a, a.R * 1.2, okR).ok && !M.diagDefiRayon(a, a.f, okR).ok, 'défi R');
  const b = M.tirageDefiChamp(); ok(b.L > b.w / 100 && b.e > b.d / 100, 'champ cohérent'); ok(M.diagDefiChamp(b, b.L * 1.02, okR).ok && !M.diagDefiChamp(b, b.L * 1.15, okR).ok, 'défi champ');
}
console.log(ko ? `${ko} échecs` : `${n} vérifications OK`); process.exit(ko ? 1 : 0);
