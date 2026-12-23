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
// 9. essais de démonstration : calés sur l'enregistrement réel du TP (période ≈ 23 s, niveau 18,8 à 20,2 cm), déterministes
{
  const E = M.essaisDemo(), E2 = M.essaisDemo();
  ok(E.length === 3 && JSON.stringify(E) === JSON.stringify(E2), 'démonstration déterministe');
  const col = M.colonnes(M.TITRES_DEMO);
  ok(col.t === 0 && col.h === 3 && col.pompe === 4 && col.bas === 1 && col.haut === 2, 'colonnes reconnues');
  const s1 = M.serieDepuis(E[0], col);
  const marches = s1.t.filter((t, i) => i && s1.u[i] === 1 && s1.u[i - 1] === 0);
  const per = (marches[marches.length - 1] - marches[0]) / (marches.length - 1);
  ok(per > 19 && per < 26, `démo : période comme en TP (${per.toFixed(1)} s)`);
  const apres = s1.h.slice(100);
  ok(Math.min(...apres) > 18.5 && Math.min(...apres) < 18.95 && Math.max(...apres) > 20.05 && Math.max(...apres) < 20.4, 'démo : le niveau dépasse un peu les seuils');
  // pente de descente (pompe arrêtée) ≈ 0,115 cm/s, de montée ≈ 0,11 cm/s : Qs ≈ 46 mL/s, Qp ≈ 92 mL/s
  const vd = M.DEMO_POSTE.k * Math.sqrt(19.5) / M.DEMO_POSTE.S, vm = (M.DEMO_POSTE.Qp - M.DEMO_POSTE.k * Math.sqrt(19.5)) / M.DEMO_POSTE.S;
  ok(vd > 0.105 && vd < 0.125 && vm > 0.1 && vm < 0.13, 'démo : pentes du vrai TP');
  const s3 = M.serieDepuis(E[2], col); let c = 0; for (let i = 1; i < s3.u.length; i++) if (s3.u[i] !== s3.u[i - 1]) c++;
  ok(c > 30, `démo : un seul seuil, le relais claque (${c} commutations en 2 min)`);
}
// 10. défi : valeurs bornées, plusieurs cycles, Qp et Qs retrouvables par les pentes
for (let i = 0; i < 300; i++) {
  const d = M.tirageDefi(M.graine(i + 1));
  ok(d.Qp >= 60 && d.Qp <= 110 && d.Qs >= 0.35 * d.Qp - 1 && d.Qs <= 0.6 * d.Qp + 1, 'défi borné');
  const col = M.colonnes(M.TITRES_DEMO), s = M.serieDepuis({ lignes: d.lignes }, col);
  let m = 0; for (let k = 1; k < s.u.length; k++) if (s.u[k] === 1 && s.u[k - 1] === 0) m++;
  ok(m >= 2, 'défi : au moins deux cycles');
  ok(Math.max(...s.h) < d.haut + 0.8 && Math.min(...s.h.slice(40)) > d.bas - 1.2, 'défi : niveau autour des seuils');
}
// 11. lecture d'un fichier CSV de la page (BOM, « ; », virgule décimale, deux essais)
{
  const f = M.lireFichier('﻿t (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1)\n0,0;5,0;24,0;4,10;1\n0,5;5,0;24,0;4,15;1\nt (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1)\n0;5;24;10;0\n');
  ok(f.essais.length === 2 && f.essais[0].lignes[1][3] === 4.15 && M.colonnes(f.titres).h === 3, 'fichier lu');
}
ok(Number.isNaN(M.lireNb('abc')) && M.lireNb('2,5') === 2.5 && M.lireNb('2e-3') === 0.002 && M.lireNb('2×10^-3') === 0.002, 'saisies');
console.log(`chateauLaboModele : ${n} vérifications OK`);

// ajustement automatique : le modèle reste en cadence avec la mesure, entre les seuils, sans palier ; les débits bloqués sont respectés
{
  const verifie = (nom, serie) => {
    const r = M.ajuster(serie, 400, 19, 20), d = M.durees(serie.t, M.pompeDeduite(serie, 19, 20));
    if (!r) throw new Error(`${nom} : pas d'ajustement`);
    const m = M.simuler({ S: 400, Qp: r.Qp, sortie: 'constant', Q0: r.Qs, hR: 0, robinet: true }, { h0: 19, u0: 1, duree: 120, pas: 0.1, commande: 'tor', bas: 19, haut: 20, strict: true, retard: r.tau });
    const dm = M.durees(m.t, m.u);
    if (Math.abs(dm.marche + dm.arret - d.marche - d.arret) > 0.1 * (d.marche + d.arret)) throw new Error(`${nom} : période ${dm.marche + dm.arret} au lieu de ${d.marche + d.arret}`);
    // avec retard, le modèle dépasse les seuils comme la mesure (mais pas davantage)
    const fin = m.h.slice(m.h.length / 2);
    if (r.tau > 0.1 && !(Math.max(...fin) > 20.02 && Math.min(...fin) < 18.99)) throw new Error(`${nom} : pas de dépassement`);
    if (Math.max(...fin) > Math.max(...serie.h) + 0.2 || Math.min(...fin) < Math.min(...serie.h) - 0.2) throw new Error(`${nom} : dépassement excessif`);
    console.log(`ajustement ${nom} OK`, Math.round(r.Qp * 3.6), Math.round(r.Qs * 3.6), r.tau.toFixed(2));
    return r;
  };
  const s = M.serieDepuis(M.essaisDemo()[0], M.colonnes(M.TITRES_DEMO));
  verifie('démonstration', s);
  const rp = M.ajuster(s, 400, 19, 20, { Qp: 80 }); if (rp.Qp !== 80) throw new Error('pompe bloquée modifiée');
  const rs = M.ajuster(s, 400, 19, 20, { Qs: 30 }); if (rs.Qs !== 30) throw new Error('robinet bloqué modifié');
  // mesures du poste de Nils (23 déc. 2026) : sans colonne « Pompe », pompe rapide, dépassements
  const h = '19.2 19.09 18.98 19.09 19.32 19.77 20 20.23 20.23 20.23 20.11 20 20 20 19.66 19.66 19.55 19.32 19.32 19.32 19.2 19.09 18.98 19.09 19.43 19.77 20.11 20.23 20.23 20.23 20.11 20 20 19.66 19.66 19.77 19.55 19.43 19.32 19.32 19.09 19.09 18.98 18.98 19.32'.split(' ').map(Number);
  verifie('pompe rapide', { t: h.map((_, i) => i / 2), h, u: h.map(() => NaN) });
}

// pompe bloquée à une mesure un peu fausse : la section s'adapte (± 20 %) et montées comme descentes collent
{
  const t = [], u = [];
  for (let i = 0; i <= 120; i++) { t.push(i / 2); u.push(i / 2 < 1 ? 0 : i / 2 < 24 ? 1 : i / 2 < 45.5 ? 0 : 1); }
  const serie = { t, u, h: t.map(() => 19.5) }, q = 150 / 3.6;
  const libre = M.ajuster(serie, 400, 19, 20, { Qp: q }), fixe = M.ajuster(serie, 400, 19, 20, { Qp: q, S: true });
  const temps = r => [r.S / (r.Qp - r.Qs), r.S / r.Qs];
  const [m, d] = temps(libre);
  if (Math.abs(m - 23) > 0.5 || Math.abs(d - 21.5) > 0.5 || fixe.S !== 400 || libre.S <= 400 || libre.S > 480) { console.error('section libre', libre, fixe); process.exit(1); }
  console.log('ajustement de la section OK', Math.round(libre.S), Math.round(libre.Qs * 3.6));
}
