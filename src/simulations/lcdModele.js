// Modèle pur de la simulation 345 « Afficheur à cristaux liquides » (TSTL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Cellule « nématique en hélice » (TN) placée entre un polariseur et un analyseur, éclairée par l’arrière (lumière naturelle).
//  Angles en degrés, depuis la verticale, dans le sens des aiguilles d’une montre ; une direction est définie modulo 180°.
//  Sans tension : les molécules forment une hélice, la direction de polarisation de la lumière tourne de 90° dans la cellule.
//  Sous tension : les molécules s’alignent avec le champ électrique, la polarisation n’est plus tournée.
//  Hypothèses : filtres idéaux, lumière monochromatique, épaisseur de cellule telle que la rotation est exactement de 90° ; la loi de Malus (hors programme) ne sert qu’à rendre l’éclairement progressif pendant l’animation.
export const fr = (v, d = 0) => v.toFixed(d).replace('.', ',');
export const mod180 = a => ((a % 180) + 180) % 180;
export const ecart = (a, b) => { const d = mod180(a - b); return Math.min(d, 180 - d); };
export const rotationCellule = tension => (tension ? 0 : 90);
// Chaîne : lumière naturelle → polariseur (angleP) → cellule (rotation rot) → analyseur (angleA) → écran.
export function chaine({ angleP, angleA, rot, cristal = true }) {
  const sortie = mod180(angleP + (cristal ? rot : 0)), e = ecart(sortie, angleA), I = 0.5 * Math.cos(e * Math.PI / 180) ** 2;
  return { sortie, e, I, statut: e < 4 ? 'claire' : e > 86 ? 'sombre' : 'intermediaire' };
}
export const etatZone = (angleP, angleA, tension) => chaine({ angleP, angleA, rot: rotationCellule(tension) }).statut;   // 'claire' | 'sombre'
// ---------- Afficheur à sept segments ----------
export const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
export const CHIFFRES = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export const segmentsDe = d => CHIFFRES[d].split('');
export const nbSegments = d => CHIFFRES[d].length;
// ---------- Défi 1 : écrire un chiffre ----------
export function tirageDefiSeg() { const d = [0, 1, 2, 3, 4, 5, 7][Math.floor(Math.random() * 7)]; return { d, cle: Math.random() }; }
export function diagDefiSeg(d, actifs) {
  const bons = new Set(segmentsDe(d.d)), a = new Set(actifs), manque = [...bons].filter(s => !a.has(s)), trop = [...a].filter(s => !bons.has(s));
  if (!manque.length && !trop.length) return { ok: true, msg: '' };
  if (!a.size) return { ok: false, msg: 'Aucun segment n’est sous tension : l’afficheur est entièrement clair. Cliquez sur les segments qui doivent devenir sombres.' };
  const p = [];
  if (manque.length) p.push(`il manque ${manque.length} segment${manque.length > 1 ? 's' : ''} sous tension`);
  if (trop.length) p.push(`${trop.length} segment${trop.length > 1 ? 's sont' : ' est'} sous tension en trop`);
  return { ok: false, msg: `Pas encore : ${p.join(' et ')}.` };
}
// ---------- Défi 2 : filtres parallèles, zone sans tension sombre ----------
export const TOL_ANG = 8;
export function tirageDefiAna() { const th = [20, 35, 50, 65, 110, 125, 140, 155][Math.floor(Math.random() * 8)]; return { th, rep: th, A0: mod180(th + 90), cle: Math.random() }; }
export function diagDefiAna(d, rep) {
  if (!isFinite(rep)) return { ok: false, msg: 'Donnez l’angle de l’axe de l’analyseur, en degrés.' };
  if (ecart(rep, d.rep) <= TOL_ANG) return { ok: true, msg: '' };
  if (ecart(rep, d.th + 90) <= TOL_ANG) return { ok: false, msg: 'Avec cet angle, les filtres sont croisés : la zone sans tension est claire. Pour qu’elle soit sombre, les filtres doivent être parallèles.' };
  return { ok: false, msg: 'Sans tension, le cristal fait tourner la polarisation de 90°. La lumière est éteinte si l’analyseur est perpendiculaire à cette nouvelle direction : donc parallèle au polariseur.' };
}
