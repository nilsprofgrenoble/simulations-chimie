import * as M from './choisirEpaississantModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.log('ÉCHEC :', m); process.exitCode = 1; } };
const pr = (() => { let s = 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
const L = (id, d, pH = 9) => M.lectures(id ? [{ id, d }] : [], pH, id ? M.produit(id).milieu : 'aqueux');

// chaque épaississant : rhéofluidifiant (ou quasi newtonien), viscosité croissante avec la dose
for (const p of M.PRODUITS) {
  let prev = Infinity;
  for (let k = -2; k <= 4; k += 0.25) { const v = M.viscosite([{ id: p.id, d: p.dref }], 10 ** k); ok(v <= prev + 1e-12, `${p.id} rhéofluidifiant`); prev = v; }
  for (const g of [2, 100, 10000]) ok(M.viscosite([{ id: p.id, d: p.dref * 1.2 }], g) > M.viscosite([{ id: p.id, d: p.dref }], g), `${p.id} croît avec la dose (${g})`);
  ok(M.contribution(p, 0, 100) === 0, `${p.id} dose nulle`);
}
// lectures du parcours (ordres de grandeur annoncés)
const base = L(null), laque = M.lectures([], 9, 'solvant'), ar = L('argile', 0.5), hec = L('hec', 0.5), a6 = L('ase', 0.5, 6), a9 = L('ase', 0.5, 9), he = L('heur', 1.0), h6 = L('hase', 0.5, 6), h9 = L('hase', 0.5, 9);
ok(base.brook < 100 && base.ici < 0.05 && base.ku < 50, 'base fluide');
ok(ar.brook > 50 * laque.brook && ar.ici - laque.ici < 0.03 && ar.ku >= 65 && ar.ku <= 78, `argile modifiée : forte au repos, presque rien à l’application ${JSON.stringify(ar)}`);
ok(hec.brook > 3000 && hec.brook < 5000 && hec.ku >= 82 && hec.ici <= 0.11, 'HEC');
ok(a6.brook < 3 * base.brook && a9.brook > 50 * a6.brook, 'ASE : pH');
ok(h6.brook < 3 * base.brook && h9.brook > 30 * h6.brook, 'HASE : pH');
ok(h9.ici > a9.ici + 0.04 && h9.ici < he.ici && h9.ku > a9.ku, 'HASE : entre ASE et HEUR à haut gradient');
ok(he.ici >= 0.18 && he.ici > Math.max(hec.ici, a9.ici, h9.ici) && he.brook < hec.brook, 'HEUR : plus forte ICI, faible au repos');
// conversion KU : passe par les valeurs de référence, croissante
for (const [c, k] of M.KU_REF) ok(Math.abs(M.versKU(c / 1000) - k) < 1e-9, `KU de référence ${c}`);
{ let pk = 0; for (let c = 28; c < 5200; c *= 1.05) { const k = M.versKU(c / 1000); ok(k > pk, 'KU croissant'); pk = k; } }
ok(he.brook / (M.viscosite([{ id: 'heur', d: 1 }], 100) * 1000) < 2.5, 'HEUR presque plat');
ok(Math.abs(M.gradientFilm(0.4, 80e-6) - 5000) < 1e-6, 'gradient du film');
// étape du cahier des charges : aucun épaississant seul ne suffit ; la combinaison oui
for (const p of M.produitsDuMilieu('aqueux')) for (let d = 0.05; d <= 3.0001; d += 0.05) ok(!M.toutConforme(L(p.id, d), M.CIBLE_GUIDE), `${p.id} seul à ${d.toFixed(2)} ne doit pas suffire`);
ok(M.solutions(M.CIBLE_GUIDE).length >= 5, 'combinaison possible');
ok(M.toutConforme(M.lecturesCombi(1.0, 0.4), M.CIBLE_GUIDE) || M.solutions(M.CIBLE_GUIDE).length > 0, 'exemple');
ok(!M.toutConforme(M.lecturesCombi(0.5, 0.2), M.CIBLE_GUIDE), 'réglage de départ non conforme');
for (const c of M.CIBLES) { ok(M.solutions(c).length >= 3, `cible « ${c.nom} » atteignable`); ok(!M.toutConforme(M.lecturesCombi(0.5, 0.2), c), `départ non conforme pour « ${c.nom} »`); }
// défi « identifier » : critères qualitatifs (pH, écart repos/pot, cône-plan) sans ambiguïté
const classer = d => {
  const r = d.ph9.brook / (d.ph9.ici * 1000);   // à partir des seules valeurs affichées
  if (d.ph9.brook > 5 * d.ph6.brook) return r > 80 ? 'ase' : 'hase';
  return r < 15 ? 'heur' : 'hec';
};
const vus = {};
for (let k = 0; k < Number(process.env.TIRAGES_N || 3000); k++) {
  const d = M.tirageIdentifier(pr); vus[d.id] = 1;
  ok(classer(d) === d.id, `défi identifier : ${d.id} ${d.d} mal classé (${classer(d)})`);
  ok(d.ph9.ku === null || Number.isFinite(d.ph9.ku), 'KU affichable');
}
ok(Object.keys(vus).length === 4, 'les quatre familles sont tirées');
console.log(`choisirEpaississantModele : ${n} vérifications, ${process.exitCode ? 'ÉCHEC' : 'OK'}`);
