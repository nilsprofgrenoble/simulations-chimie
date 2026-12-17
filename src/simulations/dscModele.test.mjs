// Tests du modèle de la simulation 437 : node src/simulations/dscModele.test.mjs
import assert from 'node:assert/strict';
import { polymere, LISTE, PLASTIFIANTS, tgPvc, flux, tangentes, evenements, courbe, bornesFlux, cristallinite, mobilite, etat, affaissement, tirageTg, tgJuste, tirageEvenement, mulberry32 } from './dscModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// valeurs sourcées
ok(tgPvc(0) === 76, 'PVC rigide 76 °C'); ok(Math.abs(tgPvc(18) - 32) <= 1, 'PVC 18 % ≈ 32 °C');
ok(PLASTIFIANTS.every((c, i) => i === 0 || tgPvc(c) < tgPvc(PLASTIFIANTS[i - 1])), 'le plastifiant abaisse Tg');
for (const id of [...LISTE, ...PLASTIFIANTS.map(c => `pvc-${c}`)]) {
  const p = polymere(id); ok(!!p, id);
  const c = courbe(p); ok(c.every(([T, y]) => Number.isFinite(T) && Number.isFinite(y)), `${id} : courbe finie`);
  const b = bornesFlux(p); ok(b.hi > b.lo, 'bornes');
  // méthode des tangentes : au point Tg, la courbe est à mi-hauteur entre les deux lignes de base (à 1 % du saut près, hors pics)
  const t = tangentes(p), y = flux(p, p.Tg), mi = t.mi(p.Tg);
  if (p.Tg > p.Tmin) ok(Math.abs(y - mi) < 0.01 * Math.max(0.05, t.apres(p.Tg) - t.avant(p.Tg)), `${id} : mi-hauteur à Tg`);
  // loin de Tg et des pics, la courbe suit les tangentes
  const loin = p.Tg - 6 * p.w; if (loin > p.Tmin) ok(Math.abs(flux(p, loin) - t.avant(loin)) < 0.01, `${id} : avant`);
  // pas de pic de fusion pour un amorphe, pic positif (endothermique) pour un semi-cristallin
  if (p.type === 'amorphe') ok(!p.Tf && evenements(p).every(e => e.type === 'tg'), `${id} : amorphe sans fusion`);
  else ok(flux(p, p.Tf) - t.apres(p.Tf) > 2, `${id} : pic de fusion endothermique`);
  if (p.xcc > 0) ok(t.apres(p.Tc) - flux(p, p.Tc) > 2, `${id} : pic de cristallisation exothermique`);
  // états cohérents
  ok(mobilite(p, p.Tg - 30) < 0.01 && mobilite(p, p.Tg + 30) > 0.99, `${id} : mobilité`);
  ok(etat(p, p.Tg - 30).cle === 'vitreux', `${id} : vitreux sous Tg`);
  if (p.Tf) { ok(etat(p, p.Tf + 8).cle === 'fondu', `${id} : fondu`); ok(cristallinite(p, p.Tf + 8) < 1e-9, 'cristaux fondus'); }
  for (let T = p.Tmin; T <= p.Tmax; T += 1) { const a = affaissement(p, T); ok(a >= 0 && a <= 1.0001, `${id} affaissement borné`); }
}
// PET trempé : cristallise pendant la chauffe, puis fond ; aire de fusion > aire de cristallisation (5 % de cristaux au départ)
const pt = polymere('pet-t'); ok(cristallinite(pt, 100) < 0.06 && cristallinite(pt, 160) > 0.34, 'cristallisation froide');
ok(evenements(pt).map(e => e.type).join() === 'tg,tc,tf', 'PET trempé : trois événements');
// PET lent : saut de Tg plus petit que celui du PET trempé
const pl = polymere('pet-l'), sT = tangentes(pt), sL = tangentes(pl);
ok(sL.apres(100) - sL.avant(100) < sT.apres(100) - sT.avant(100), 'saut plus petit si plus cristallin');
// défis
const r = mulberry32(437); let vus = new Set(), haut = 0;
for (let i = 0; i < 3000; i++) {
  const d = tirageTg(r); ok(d.vrai >= -21 && d.vrai <= 76 && d.p.Tmin < d.vrai - 15 && d.p.Tmax > d.vrai + 15, 'Tg du défi dans le domaine, loin des bords');
  ok(tgJuste(d.vrai + 4, d.vrai) && tgJuste(d.vrai - 5, d.vrai) && !tgJuste(d.vrai + 6, d.vrai), 'tolérance de 5 °C');
  const e = tirageEvenement(r); ok(['tg', 'tc', 'tf'].includes(e.vrai) && evenements(e.p).some(x => x.type === e.vrai), 'événement présent'); vus.add(e.vrai); if (e.endoHaut) haut++;
}
ok(vus.size === 3 && haut > 1200 && haut < 1800, 'trois types d’événements et deux conventions');
console.log(`${n} vérifications OK`);
