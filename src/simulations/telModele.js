// Modèle pur de la simulation 342 « Le télescope de Newton : modèle optique, mise au point et grossissement » (TSTL, SPCL, Ondes, séquence 15 : le télescope).
//  Objectif = miroir sphérique concave (sommet S, distance focale f1′) ; un miroir plan incliné à 45°, en H sur l’axe à SH de S, renvoie le faisceau vers le côté du tube ;
//  l’oculaire (lentille mince convergente, f2′) est en O à HO du miroir plan, sur la perpendiculaire à l’axe.
//  Objet à l’infini, de diamètre apparent θ0 : image intermédiaire A1B1 dans le plan focal du miroir, à f1′ de S le long du trajet de la lumière, soit f1′ − SH du miroir plan : A1B1 = f1′ θ0.
//  Mise au point « afocale » : A1 en F2, donc (f1′ − SH) + f2′ = HO, c’est-à-dire SH + HO = f1′ + f2′ ; l’image définitive est alors à l’infini (œil au repos).
//  Alors θ′ = A1B1 / f2′ et G = θ′/θ0 = f1′/f2′. Cercle oculaire (diamètre du faisceau à la sortie de l’oculaire) : D/G, D étant le diamètre du miroir.
//  Hypothèses : miroirs parfaits, lentille mince, approximation de Gauss, petits angles, lumière monochromatique ; l’obstruction du miroir plan est ignorée.
//  Réutilise, sans les modifier, les relations de lunetteModele.js (sim 120) : tailleA1B1, theta2, grossissement, vergenceSortie.
import { tailleA1B1, theta2, grossissement, vergenceSortie } from './lunetteModele.js';
export { tailleA1B1, theta2, grossissement };
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const F1S = [600, 800, 1000];       // distances focales du miroir (mm)
export const F2S = [10, 20, 25];           // distances focales de l’oculaire (mm)
export const DIAM = 200;                   // diamètre du miroir (mm)
export const distA1 = (f1, SH) => f1 - SH;                                  // distance miroir plan – A1B1 (mm)
export const HOnet = (f1, f2, SH) => f1 + f2 - SH;                          // position de l’oculaire pour la mise au point afocale (mm)
export const pOculaire = (f1, SH, HO) => HO - (f1 - SH);                    // distance de A1 à l’oculaire (mm)
export const vergence = (f1, f2, SH, HO) => vergenceSortie(SH + HO, f1, f2);  // vergence de sortie (δ) ; 0 si afocal
export const afocal = (f1, f2, SH, HO) => Math.abs(vergence(f1, f2, SH, HO)) <= 1;
export const pupille = (D, G) => D / G;                                     // cercle oculaire (mm)
export const longueurTotale = (f1, f2) => f1 + f2;                          // SH + HO à la mise au point
export const thetaImage = (f1, f2, th0) => grossissement(f1, f2) * th0;     // mrad
// ---------- Défi 1 : mise au point ----------
export const TOL_MAP = 0.02;
export function tirageDefiMap() {
  const f1 = F1S[Math.floor(Math.random() * 3)], f2 = F2S[Math.floor(Math.random() * 3)], SH = f1 - [120, 140, 160, 180, 200, 220, 240][Math.floor(Math.random() * 7)];
  return { f1, f2, SH, HO: HOnet(f1, f2, SH), cle: Math.random() };
}
export function diagDefiMap(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la distance HO entre le miroir plan et l’oculaire, en millimètres.' };
  if (ok(rep, d.HO, TOL_MAP)) return { ok: true, msg: '' };
  if (ok(rep, d.f1 + d.f2, 0.02)) return { ok: false, msg: 'C’est la somme SH + HO : il faut retrancher SH pour avoir HO.' };
  if (ok(rep, d.f1 - d.SH, 0.02)) return { ok: false, msg: 'C’est la distance du miroir plan à A1B1 : l’oculaire doit être placé plus loin, de f2′ de plus.' };
  if (ok(rep, d.f1 - d.SH - d.f2, 0.05)) return { ok: false, msg: 'Vous avez retranché f2′ : A1B1 doit être au foyer de l’oculaire, donc l’oculaire est plus loin que A1B1.' };
  return { ok: false, msg: 'A1B1 est à f1′ − SH du miroir plan ; l’oculaire doit être à f2′ de plus : HO = f1′ − SH + f2′.' };
}
// ---------- Défi 2 : choisir l’oculaire pour un grossissement ----------
export const TOL_OC = 0.03;
export function tirageDefiOc() {
  const f1 = F1S[Math.floor(Math.random() * 3)], G = [30, 40, 50, 60, 75][Math.floor(Math.random() * 5)];
  return { f1, G, f2: f1 / G, cle: Math.random() };
}
export function diagDefiOc(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la distance focale de l’oculaire, en millimètres.' };
  if (ok(rep, d.f2, TOL_OC)) return { ok: true, msg: '' };
  if (ok(rep, d.f1 * d.G, 0.03)) return { ok: false, msg: 'Vous avez multiplié : G = f1′ / f2′, donc f2′ = f1′ / G.' };
  if (ok(rep, d.G, 0.03)) return { ok: false, msg: 'C’est le grossissement demandé, non la focale de l’oculaire.' };
  return { ok: false, msg: 'Le grossissement est G = f1′ / f2′ : isolez f2′ = f1′ / G.' };
}
