// Tests du modèle de la simulation 435 : node src/simulations/chateauLaboModele.test.mjs
import assert from 'node:assert/strict';
import * as M from './chateauLaboModele.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const proche = (a, b, rel, m) => ok(Math.abs(a - b) <= rel * Math.abs(b), `${m} (${a} contre ${b})`);
const base = { S: 400, Qp: 30, sortie: 'torricelli', k: 5, Q0: 15, hR: 0, robinet: true };

// 1. débit de sortie
ok(M.debitSortie(16, { ...base }) === 20, 'Torricelli : k√h = 5 × 4');
ok(M.debitSortie(16, { ...base, robinet: false }) === 0, 'robinet fermé : 0');
ok(M.debitSortie(-1, base) === 0, 'pas d’eau : 0');
ok(M.debitSortie(3, { ...base, hR: 4 }) === 0, 'eau sous le robinet : 0');
ok(M.debitSortie(8, { ...base, sortie: 'constant' }) === 15, 'débit constant');

// 2. robinet fermé, pompe en marche : droite de pente Qp / S, à tout instant
{
  const p = { ...base, robinet: false };
  const s = M.simuler(p, { h0: 4, duree: 200, commande: 'marche' });
  s.t.forEach((t, i) => proche(s.h[i], 4 + 30 / 400 * t, 1e-9, 'remplissage en droite'));
  proche(M.dureeRemplissage(4, 19, p), 200, 1e-12, 'durée de remplissage S·Δh / Qp');
}
// 3. débit de sortie constant (pompe arrêtée) : droite de pente −Q0 / S
{
  const p = { ...base, sortie: 'constant' };
  const s = M.simuler(p, { h0: 20, duree: 300, commande: 'arret' });
  s.t.forEach((t, i) => proche(s.h[i], 20 - 15 / 400 * t, 1e-9, 'vidange à débit constant en droite'));
  const s2 = M.simuler(p, { h0: 5, duree: 400, commande: 'arret' });
  ok(Math.min(...s2.h) >= 0 && s2.h[s2.h.length - 1] === 0, 'débit constant : la vidange s’arrête à la hauteur du robinet, jamais négative');
}
// 4. vidange seule par le robinet : √h linéaire en t, de pente −k / (2S) ; durée = 2S(√h1 − √h2)/k
{
  const p = { ...base, k: 4.2 };
  const s = M.simuler(p, { h0: 24, duree: 700, commande: 'arret' });
  s.t.forEach((t, i) => proche(Math.sqrt(s.h[i]), Math.sqrt(24) - 4.2 / 800 * t, 1e-7, '√h linéaire'));
  // h lui-même n'est pas en droite : la pente diminue
  const p1 = (s.h[0] - s.h[100]) / 50, p2 = (s.h[800] - s.h[900]) / 50;
  ok(p2 < 0.7 * p1, 'h n’est pas une droite (la vidange ralentit)');
  const t5 = M.dureeVidange(24, 5, p), i5 = s.h.findIndex(x => x <= 5);
  proche(s.t[i5], t5, 0.01, 'durée de vidange de 24 à 5 cm');
  // robinet plus haut que le zéro : la vidange s'arrête à hR
  const s3 = M.simuler({ ...p, hR: 2 }, { h0: 10, duree: 3000, commande: 'arret' });
  ok(Math.abs(s3.h[s3.h.length - 1] - 2) < 0.05 && Math.min(...s3.h) >= 2 - 1e-9, 'la vidange s’arrête à la hauteur du robinet');
}
// 5. équilibre naturel : h_éq = (Qp/k)² (+ hR), atteint depuis le bas et depuis le haut
{
  for (const [Qp, k, hR] of [[30, 7.5, 0], [31, 7.8, 0], [25, 6, 1.5]]) {
    const p = { ...base, Qp, k, hR }, he = M.hEquilibre(p);
    proche(he, hR + (Qp / k) ** 2, 1e-12, 'h_éq = hR + (Qp/k)²');
    const bas = M.simuler(p, { h0: 2, duree: 6000, commande: 'marche' }), haut = M.simuler(p, { h0: 30, duree: 6000, commande: 'marche' });
    proche(bas.h[bas.h.length - 1], he, 0.01, 'équilibre atteint par le bas');
    proche(haut.h[haut.h.length - 1], he, 0.01, 'équilibre atteint par le haut');
    ok(bas.h.every((x, i) => !i || x >= bas.h[i - 1] - 1e-9) && Math.max(...bas.h) <= he + 1e-6, 'montée monotone sans dépasser h_éq');
  }
  ok(M.hEquilibre({ ...base, sortie: 'constant' }) === null, 'débit constant : pas d’équilibre');
  ok(M.hEquilibre({ ...base, robinet: false }) === null, 'robinet fermé : pas d’équilibre');
}
// 6. bilan de volume conservé : S·(h_fin − h_0) = Σ (Qp·u − Qs)·dt
{
  const p = { ...base, k: 4 };
  const s = M.simuler(p, { h0: 6, duree: 1500, commande: 'tor', bas: 8, haut: 20, pas: 0.05 });
  let vol = 0;
  for (let i = 1; i < s.t.length; i++) {
    const dt = s.t[i] - s.t[i - 1], hm = (s.h[i] + s.h[i - 1]) / 2;
    vol += (p.Qp * s.u[i - 1] - M.debitSortie(hm, p)) * dt;
  }
  proche(p.S * (s.h[s.h.length - 1] - s.h[0]), vol, 0.002, 'bilan de volume');
}
// 7. TOR : commutations aux bons seuils (décision toutes les 0,5 s)
{
  const p = { ...base, k: 4 };
  const s = M.simuler(p, { h0: 6, duree: 3000, commande: 'tor', bas: 10, haut: 18 });
  let nM = 0, nA = 0;
  for (let i = 1; i < s.t.length; i++) {
    if (s.u[i] === 1 && s.u[i - 1] === 0) { nM++; ok(s.h[i] < 10 && s.h[i] > 10 - 0.05, `mise en marche juste sous 10 cm (${s.h[i]})`); }
    if (s.u[i] === 0 && s.u[i - 1] === 1) { nA++; ok(s.h[i] > 18 && s.h[i] < 18 + 0.05, `arrêt juste au-dessus de 18 cm (${s.h[i]})`); }
  }
  ok(nM >= 3 && nA >= 3, 'plusieurs cycles');
  ok(s.marches.length === nM, 'instants de mise en marche');
  // remplissage et vidange ne durent pas le même temps
  const tM = s.marches, tA = s.t.filter((t, i) => i && s.u[i] === 0 && s.u[i - 1] === 1);
  const dRemp = tA[1] - tM[1], dVid = tM[2] - tA[1];
  ok(Math.abs(dRemp - dVid) > 0.1 * dVid, `durées différentes (remplissage ${dRemp} s, vidange ${dVid} s)`);
  // seuils plus écartés : période plus longue
  const s2 = M.simuler(p, { h0: 6, duree: 3000, commande: 'tor', bas: 8, haut: 20 });
  ok((s2.marches[2] - s2.marches[1]) > (tM[2] - tM[1]), 'seuils écartés : période plus longue');
  // équilibre sous le seuil haut : la pompe ne s'arrête jamais
  const p3 = { ...base, k: 9 };   // h_éq = (30/9)² ≈ 11 cm
  const s3 = M.simuler(p3, { h0: 4, duree: 2000, commande: 'tor', bas: 10, haut: 18 });
  ok(s3.u.slice(5).every(x => x === 1) && Math.abs(s3.h[s3.h.length - 1] - M.hEquilibre(p3)) < 0.05, 'h_éq < seuil haut : la pompe ne s’arrête jamais');
  // un seul seuil : commande qui bascule à presque chaque mesure une fois le seuil atteint (bruit de la vraie mesure)
  const L = M.simulerPoste({ h0: 4, bas: 15, haut: 15, evenements: [{ t: 0, k: 4.2 }], duree: 700, rnd: M.graine(3) });
  let c = 0; for (let i = 1; i < L.length; i++) if (L[i][4] !== L[i - 1][4]) c++;
  ok(c > 60, `un seuil : le relais claque (${c} commutations)`);
}
// 8. commande « comme la vraie pompe »
{
  const s = M.simuler({ ...base, robinet: false }, { h0: 0, duree: 100, commande: 'mesure', uDe: t => (t < 50 ? 1 : 0) });
  proche(s.h[s.h.length - 1], 30 / 400 * 50, 0.02, 'la pompe du modèle suit la mesure');
}
// 9. essais de démonstration : forme attendue, déterministes, valeurs cachées retrouvables
{
  const E = M.essaisDemo(), E2 = M.essaisDemo();
  ok(E.length === 3 && JSON.stringify(E) === JSON.stringify(E2), 'démonstration déterministe');
  const col = M.colonnes(M.TITRES_DEMO);
  ok(col.t === 0 && col.h === 3 && col.pompe === 4 && col.bas === 1 && col.haut === 2, 'colonnes reconnues');
  const s1 = M.serieDepuis(E[0], col);
  // pente du remplissage (robinet fermé, 50 s → 200 s) × S = Qp à 2 % près
  const i1 = s1.t.indexOf(50), i2 = s1.t.indexOf(200);
  proche((s1.h[i2] - s1.h[i1]) / 150 * 400, M.DEMO_POSTE.Qp, 0.03, 'démo : Qp retrouvé par la pente');
  ok(Math.max(...s1.h) < 24.6 && Math.max(...s1.h) > 23.8, 'démo : arrêt au seuil haut 24 cm');
  ok(s1.h.every(x => x > -0.5 && x < M.H_MAX), 'démo : hauteurs plausibles');
  const s2 = M.serieDepuis(E[1], col), fin = s2.h.slice(-100).reduce((a, b) => a + b, 0) / 100;
  proche(fin, (M.DEMO_POSTE.Qp / M.DEMO_POSTE.k2) ** 2, 0.03, 'démo : équilibre naturel');
}
// 10. défi : valeurs bornées, mesures cohérentes, Qp retrouvable
for (let i = 0; i < 300; i++) {
  const d = M.tirageDefi(M.graine(i + 1));
  ok(d.Qp >= 22 && d.Qp <= 40 && d.k >= 3 && d.k <= 8, 'défi borné');
  const col = M.colonnes(M.TITRES_DEMO), s = M.serieDepuis({ lignes: d.lignes }, col);
  ok(Math.max(...s.h) <= d.haut + 0.6 && Math.min(...s.h) >= 0, 'défi : niveau entre 0 et le seuil haut');
  ok(s.h[s.h.length - 1] < 4, 'défi : la vidange va jusqu’en bas');
}
// 11. lecture d'un fichier CSV de la page (BOM, « ; », virgule décimale, deux essais)
{
  const f = M.lireFichier('﻿t (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1)\n0,0;5,0;24,0;4,10;1\n0,5;5,0;24,0;4,15;1\nt (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1)\n0;5;24;10;0\n');
  ok(f.essais.length === 2 && f.essais[0].lignes[1][3] === 4.15 && M.colonnes(f.titres).h === 3, 'fichier lu');
}
ok(Number.isNaN(M.lireNb('abc')) && M.lireNb('2,5') === 2.5 && M.lireNb('2e-3') === 0.002 && M.lireNb('2×10^-3') === 0.002, 'saisies');
console.log(`chateauLaboModele : ${n} vérifications OK`);
