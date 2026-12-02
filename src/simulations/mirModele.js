// Modèle pur de la simulation 341 « Miroirs plan et sphérique concave : images, foyer et construction » (TSTL, SPCL, Ondes, séquence 15 : le télescope).
//  Optique géométrique : rayons rectilignes, miroirs parfaits, lumière monochromatique, approximation de Gauss (rayons peu inclinés, peu éloignés de l’axe).
//  Loi de la réflexion : i′ = i (angles mesurés avec la normale). Miroir plan : l’image A′ d’un point A est son symétrique par rapport au plan du miroir (image virtuelle).
//  Champ de vision d’un miroir plan : l’œil E voit le symétrique de ce qui est derrière lui à travers la « fenêtre » du miroir ; observateur à d du miroir, mur à e du miroir (e > d) :
//  largeur de mur vue = w (e + d) / d (symétrie de l’œil et du mur par rapport au miroir, puis théorème de Thalès).
//  Miroir sphérique concave de rayon R : sommet S, centre C, foyer F au milieu de CS, f′ = R/2. Constructions : rayon parallèle à l’axe → passe par F ; rayon passant par C → revient sur lui-même ; rayon passant par F → parallèle à l’axe.
//  Position de l’image (utilisée pour le dessin et pour classer les situations ; la relation de conjugaison n’est pas demandée à l’élève) : SA′ = p f′ / (p − f′), γ = −SA′/SA (SA = p > 0 devant le miroir).
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const focale = R => R / 2;
export const posImage = (p, f) => (Math.abs(p - f) < 1e-9 ? Infinity : p * f / (p - f));              // SA′ algébrique : > 0 réelle (devant), < 0 virtuelle (derrière)
export const grandissement = (p, f) => (Math.abs(p - f) < 1e-9 ? Infinity : -f / (p - f));            // γ = A′B′ / AB (algébrique : < 0 renversée)
export const nature = (p, f) => (Math.abs(p - f) < 1e-9 ? 'infini' : p > f ? 'reelle' : 'virtuelle');
export const sens = (p, f) => (grandissement(p, f) < 0 ? 'renversee' : 'droite');
export const taille = (p, f) => { const g = Math.abs(grandissement(p, f)); return Math.abs(g - 1) < 1e-9 ? 'egale' : g > 1 ? 'agrandie' : 'reduite'; };
export const situation = (p, f) => (Math.abs(p - f) < 1e-9 ? 'foyer' : Math.abs(p - 2 * f) < 1e-9 ? 'centre' : p > 2 * f ? 'loin' : p > f ? 'entre' : 'pres');
export const champPlan = (w, d, e) => w * (e + d) / d;                                               // même unité que w
export const angleAvecMiroir = i => 90 - i;                                                         // angle rayon réfléchi / surface du miroir
export const tailleImageInfini = (fCm, thetaMrad) => fCm * 10 * thetaMrad / 1000;                    // mm : A′B′ = f′ θ pour un objet à l’infini de diamètre apparent θ
// ---------- Défi 1 : rayon de courbure (lecture de SF sur une règle graduée, puis R = 2 SF) ----------
export const TOL_R = 0.10;
export function tirageDefiRayon() { const R = [30, 36, 44, 52, 60, 68, 76][Math.floor(Math.random() * 7)]; return { R, f: R / 2, cle: Math.random() }; }
export function diagDefiRayon(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le rayon de courbure en centimètres.' };
  if (ok(rep, d.R, TOL_R)) return { ok: true, msg: '' };
  if (ok(rep, d.f, 0.12)) return { ok: false, msg: 'Vous avez donné la distance focale SF : le rayon de courbure est le double, R = SC = 2 SF.' };
  if (ok(rep, 4 * d.f, 0.08)) return { ok: false, msg: 'Vous avez multiplié par 4 : F est au milieu de SC, donc R = 2 SF (et non 4 SF).' };
  return { ok: false, msg: 'Repérez le point où les rayons parallèles se croisent (le foyer F) et lisez SF sur la règle ; R = 2 × SF.' };
}
// ---------- Défi 2 : champ de vision d’un miroir plan ----------
export const TOL_CH = 0.03;
export function tirageDefiChamp() {
  const w = [24, 30, 36, 48, 60][Math.floor(Math.random() * 5)], d = [40, 50, 60, 80][Math.floor(Math.random() * 4)], e = [2.0, 2.5, 3.0, 3.5][Math.floor(Math.random() * 4)];
  return { w, d, e, L: champPlan(w / 100, d / 100, e), cle: Math.random() };                           // L en m
}
export function diagDefiChamp(dd, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la largeur de mur vue, en mètres.' };
  if (ok(rep, dd.L, TOL_CH)) return { ok: true, msg: '' };
  const w = dd.w / 100, d = dd.d / 100;
  if (ok(rep, w * dd.e / d, 0.03)) return { ok: false, msg: 'Vous avez pris la distance e entre le mur et le miroir : l’image de l’œil est à d derrière le miroir : il faut e + d.' };
  if (ok(rep, w * (dd.e - d) / d, 0.03)) return { ok: false, msg: 'Le mur est du même côté que l’observateur : la distance utile est celle de E′ au mur, soit e + d, et non e − d.' };
  if (ok(rep, w, 0.03)) return { ok: false, msg: 'La largeur vue sur le mur est plus grande que le miroir : le champ s’élargit avec la distance (théorème de Thalès).' };
  return { ok: false, msg: 'Symétrie : l’œil E′ est à d derrière le miroir ; les rayons réfléchis semblent partir de E′, à e + d du mur ; Thalès donne w (e + d) / d.' };
}
