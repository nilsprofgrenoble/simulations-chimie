// Test du modèle de la sim 383 : node src/simulations/ondeSinModele.test.mjs
import * as M from './ondeSinModele.js';
let n = 0, ko = 0;
const ok = (c, msg) => { n++; if (!c) { ko++; console.log('ÉCHEC :', msg); } };
const proche = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// relations de base
ok(proche(M.periode(2.5), 0.4), 'T = 1/f');
ok(proche(M.longueurOnde(2.0, 2.5), 0.8), 'λ = v/f');
ok(proche(M.celerite(0.8, 0.4), 2.0), 'v = λ/T');
ok(proche(M.longueurOnde(343, 1000), 0.343), 'son 1 kHz dans l’air');
ok(proche(M.longueurOnde(M.C, 6.00e14), 5.00e-7), 'λ lumière = c/f');
ok(proche(M.energiePhoton(6.00e14), 3.978e-19, 1e-6), 'E = h f');
ok(proche(M.enEV(M.energiePhoton(6.00e14)), 2.486, 1e-3), 'photon en eV');

// double périodicité : périodique en t (x fixé) et en x (t fixé), une fois l'onde établie
for (const [A, T, lam] of [[2, 0.4, 0.8], [1, 1.0, 0.2], [3, 0.2, 1.2], [1.5, 0.6, 0.6]]) {
  const v = lam / T;
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * 3, t = x / v + Math.random() * 5;
    ok(proche(M.signal(A, T, lam, x, t), M.signal(A, T, lam, x, t + T), 1e-9), 'périodicité temporelle');
    const x2 = x + lam, t2 = (x2 + lam) / v + Math.random() * 5;
    ok(proche(M.signal(A, T, lam, x2, t2), M.signal(A, T, lam, x2 + lam, t2), 1e-9), 'périodicité spatiale');
    ok(Math.abs(M.signal(A, T, lam, x, t)) <= A + 1e-12, 'borné par A');
  }
  ok(M.signal(A, T, lam, 1.0, 1.0 / v - 1e-6) === 0, 'avant l’arrivée de l’onde le point est au repos');
  // le point à x = k λ oscille comme la source avec un retard k T : même signal qu'à x = 0 (une fois arrivée)
  for (const k of [1, 2, 3]) { const t = k * T + 0.37; ok(proche(M.signal(A, T, lam, k * lam, t), M.signal(A, T, lam, 0, t), 1e-9), 'en phase à kλ'); }
  // en opposition à (k + ½) λ
  const t = 5 * T + 0.11; ok(proche(M.signal(A, T, lam, 2.5 * lam, t), -M.signal(A, T, lam, 0, t), 1e-9), 'opposition à (k+½)λ');
  // crêtes : espacées de λ, valeur A
  const cs = M.cretes(T, lam, 6 * T, 4 * lam);
  for (let i = 0; i < cs.length; i++) ok(proche(M.signal(A, T, lam, cs[i], 6 * T), A, 1e-9), 'crête = A');
  for (let i = 1; i < cs.length; i++) ok(proche(cs[i] - cs[i - 1], lam, 1e-9), 'crêtes espacées de λ');
  const ct = M.cretesTemps(T, lam, 0.5 * lam, 6 * T);
  for (const tc of ct) ok(proche(M.signal(A, T, lam, 0.5 * lam, tc), A, 1e-9), 'crête temporelle = A');
  for (let i = 1; i < ct.length; i++) ok(proche(ct[i] - ct[i - 1], T, 1e-9), 'crêtes espacées de T');
}

// puissance : moyenne de s² = A²/2, proportionnelle à A²
for (const A of [0.5, 1, 1.5, 2, 3, 4]) ok(proche(M.moyenneCarre(A), A * A / 2, 1e-6), 'moyenne de s² = A²/2');
ok(proche(M.moyenneCarre(3) / M.moyenneCarre(1), 9, 1e-6), 'A ×3 → ⟨s²⟩ ×9');
ok(proche(M.rapportPuissance(2, 1), 4) && proche(M.rapportPuissance(3, 1), 9) && proche(M.rapportPuissance(0.5, 1), 0.25), 'rapport des puissances');
const P1 = M.puissanceCorde(0.01, 2.5, 2.0), P2 = M.puissanceCorde(0.02, 2.5, 2.0), P3 = M.puissanceCorde(0.03, 2.5, 2.0);
ok(proche(P1 * 1e3, 1.2337, 1e-3), 'P(1 cm) ≈ 1,23 mW');
ok(proche(P2 / P1, 4) && proche(P3 / P1, 9), 'corde : P ∝ A²');
ok(proche(P2 * 1e3, 4.9348, 1e-3) && proche(P3 * 1e3, 11.103, 1e-3), 'P(2 cm), P(3 cm)');
ok(proche(M.puissanceCorde(0.025, 2.5, 2.0) * 1e3, 7.7106, 1e-3), 'P(2,5 cm)');

// domaines des sons et états relatifs
ok(M.domaineSon(15) === 'infrason' && M.domaineSon(20) === 'son audible' && M.domaineSon(20000) === 'son audible' && M.domaineSon(25000) === 'ultrason', 'domaines');
ok(M.etatRelatif(1.6, 0.8) === 'en phase' && M.etatRelatif(1.0, 0.8) === 'décalé' && M.etatRelatif(0.2, 0.8) === 'décalé', 'état relatif');
ok(M.etatRelatif(0.4, 0.8) === 'en opposition' && M.etatRelatif(2.0, 0.8) === 'en opposition' && M.etatRelatif(1.2, 0.8) === 'en opposition', 'opposition');

// tirages des défis
for (let i = 0; i < 3000; i++) {
  const d = M.tirageDefiLecture();
  ok(proche(d.v, d.lam / d.T) && d.v >= 0.4 && d.v <= 4.01, 'défi lecture : vitesse');
  const q = M.tirageDefiPuissance();
  ok(proche(q.P2, q.P1 * (q.A2 / q.A1) ** 2, 1e-3), 'défi puissance : P2 = P1 (A2/A1)²');
  ok(q.A2 > 0 && q.P2 > 0, 'défi puissance : valeurs positives');
}
// valeurs du parcours guidé
ok(proche(M.V_CORDE, 0.8 / 0.4), 'v du parcours = λ/T');

console.log(ko === 0 ? `Modèle ondeSin : ${n} vérifications, aucune erreur.` : `${ko} ÉCHEC(S) sur ${n}`);
process.exit(ko === 0 ? 0 : 1);
