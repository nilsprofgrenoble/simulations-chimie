// Modèle pur de la simulation 335 « Mesurer un indice : réfraction, angle limite et incertitude » (TSTL, SPCL, Ondes, séquence 7 : des ondes pour mesurer).
//  Montage : hémicylindre transparent d’indice n inconnu posé sur un rapporteur (face plane horizontale, centre O). Deux méthodes :
//   1) réfraction air → milieu : n = sin i / sin r (le rayon entre par la face plane, sort par la face courbe sans déviation, car il est radial) ;
//   2) angle limite : la lumière entre par la face courbe (radiale), arrive en O sur la face plane depuis le milieu ; n = 1 / sin i_lim.
//  Hypothèses de métrologie : lecture d’un angle au rapporteur gradué au degré = intervalle de demi-largeur a = 0,5°, loi rectangulaire (type B) u = a/√3 ≈ 0,29° ;
//  propagation quadratique des incertitudes (grandeurs indépendantes, incertitudes relatives petites) ; compatibilité de deux résultats : z = |n₁ − n₂| / √(u₁² + u₂²) ≤ 2.
import { refraction, angleLimite } from './optiqueModele.js';
export { refraction, angleLimite };

const RAD = Math.PI / 180;
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const PAS_RAPPORTEUR = 1;                        // graduation du rapporteur, en degrés
export const DEMI = PAS_RAPPORTEUR / 2;                 // demi-largeur de l’intervalle de lecture a = 0,5°
export const uAngle = (a = DEMI) => a / Math.sqrt(3);   // incertitude-type de type B sur une lecture d’angle (degrés)
// Lecture au rapporteur : l’angle exact est arrondi à la graduation la plus proche
export const lire = (x, pas = PAS_RAPPORTEUR) => Math.round(x / pas) * pas;

// ---------- Méthode 1 : réfraction ----------
export const nRefraction = (i, r) => Math.sin(i * RAD) / Math.sin(r * RAD);
// u(n)/n = √[ (u_i / tan i)² + (u_r / tan r)² ], avec les incertitudes en radians
export const uRelRefraction = (i, r, ui = uAngle(), ur = uAngle()) => Math.sqrt((ui * RAD / Math.tan(i * RAD)) ** 2 + (ur * RAD / Math.tan(r * RAD)) ** 2);
export const uRefraction = (i, r, ui, ur) => nRefraction(i, r) * uRelRefraction(i, r, ui, ur);
// Mesure simulée : le milieu d’indice vrai nVrai est vu sous l’incidence i ; r est lu au rapporteur (arrondi à la graduation).
// dec = décalage systématique de la lecture de l’incidence (rapporteur mal placé), en degrés ; il biaise n, pas son incertitude de type B.
export function mesureRefraction(nVrai, i, dec = 0) {
  const rVrai = refraction(1, nVrai, i), rLu = lire(rVrai), iLu = i + dec, n = nRefraction(iLu, rLu);
  return { i, iLu, rVrai, rLu, n, u: uRefraction(iLu, rLu) };
}

// ---------- Méthode 2 : angle limite ----------
export const nLimite = il => 1 / Math.sin(il * RAD);
export const uRelLimite = (il, u = uAngle()) => u * RAD / Math.tan(il * RAD);
export const uLimite = (il, u) => nLimite(il) * uRelLimite(il, u);
export function mesureLimite(nVrai, decalage = 0) {
  const ilVrai = angleLimite(nVrai, 1), ilLu = lire(ilVrai + decalage), n = nLimite(ilLu);
  return { ilVrai, ilLu, n, u: uLimite(ilLu) };
}

// ---------- Compatibilité ----------
export const zScore = (n1, u1, n2, u2) => Math.abs(n1 - n2) / Math.sqrt(u1 * u1 + u2 * u2);
export const compatibles = (z, seuil = 2) => z <= seuil;

// ---------- Défi 1 : mesurer l’indice d’un milieu inconnu, avec une incertitude inférieure à 0,02 ----------
export const U_MAX = 0.02;
export const INDICES_INCONNUS = [1.36, 1.41, 1.44, 1.49, 1.53, 1.57, 1.61, 1.65];
export function tirageDefiMesure() {
  return { nVrai: INDICES_INCONNUS[Math.floor(Math.random() * INDICES_INCONNUS.length)], cle: Math.random() };
}
export const TOL_N = 0.012;    // tolérance relative sur n saisi
export const TOL_U = 0.1;      // tolérance relative sur u(n) saisi
export function diagDefiMesure(d, i, nSaisi, uSaisi, okN, okU) {
  const m = mesureRefraction(d.nVrai, i);
  if (m.u > U_MAX) return { ok: false, etape: 'angle', msg: `Avec i = ${fr(i, 0)}°, l’incertitude u(n) vaut environ ${fr(m.u, 3)} : elle dépasse ${fr(U_MAX, 2)}. Choisissez une incidence plus grande.`, ...m };
  if (!isFinite(nSaisi) || !okN(nSaisi, m.n, TOL_N)) {
    const inv = 1 / m.n;
    const rad = Math.sin(i) / Math.sin(m.rLu);
    if (isFinite(nSaisi) && Math.abs(nSaisi - inv) < 0.02) return { ok: false, etape: 'n', msg: 'Vous avez inversé le rapport : n = sin i / sin r (le sinus de l’angle dans l’air au numérateur).', ...m };
    if (isFinite(nSaisi) && Math.abs(nSaisi - rad) < 0.05) return { ok: false, etape: 'n', msg: 'La calculatrice semble réglée en radians : passez-la en degrés.', ...m };
    return { ok: false, etape: 'n', msg: 'La valeur de n ne correspond pas à vos lectures : n = sin i / sin r, avec i et r lus sur le rapporteur.', ...m };
  }
  if (!isFinite(uSaisi) || !okU(uSaisi, m.u, TOL_U)) {
    const ua = uAngle(), a = DEMI;
    const sansRac = m.n * Math.sqrt((a * RAD / Math.tan(i * RAD)) ** 2 + (a * RAD / Math.tan(m.rLu * RAD)) ** 2);
    if (isFinite(uSaisi) && Math.abs(uSaisi - sansRac) < 0.1 * sansRac) return { ok: false, etape: 'u', msg: 'Vous avez pris a = 0,5° comme incertitude-type : il faut diviser par √3 (loi rectangulaire, type B).', ...m };
    if (isFinite(uSaisi) && Math.abs(uSaisi - m.u / m.n) < 0.1 * (m.u / m.n)) return { ok: false, etape: 'u', msg: 'Vous avez donné l’incertitude relative u(n)/n : il faut la multiplier par n.', ...m };
    return { ok: false, etape: 'u', msg: `L’incertitude u(n) n’est pas correcte : u(n)/n = √[(u(i)/tan i)² + (u(r)/tan r)²], avec u(i) = u(r) = ${fr(ua, 2)}° converti en radians.`, ...m };
  }
  return { ok: true, etape: '', msg: '', ...m };
}

// ---------- Défi 2 : deux méthodes sur le même milieu, résultats compatibles ou non ? ----------
export const SOURCES_ECART = ['rapporteur décalé', 'normale mal tracée'];
export function tirageDefiCompat() {
  for (let essai = 0; essai < 200; essai++) {
    const nVrai = INDICES_INCONNUS[Math.floor(Math.random() * INDICES_INCONNUS.length)];
    const i = [40, 45, 50, 55, 60, 65][Math.floor(Math.random() * 6)];
    const biais = Math.random() < 0.5;
    const dec = biais ? [2, 3, -2, -3][Math.floor(Math.random() * 4)] : 0;
    const m1 = mesureRefraction(nVrai, i), m2 = mesureLimite(nVrai, dec);
    const z = zScore(m1.n, m1.u, m2.n, m2.u);
    if (z < 1.5 || z > 3) return { nVrai, i, dec, m1, m2, z, cle: Math.random() };
  }
  const m1 = mesureRefraction(1.49, 50), m2 = mesureLimite(1.49, 0);
  return { nVrai: 1.49, i: 50, dec: 0, m1, m2, z: zScore(m1.n, m1.u, m2.n, m2.u), cle: Math.random() };
}
export function diagDefiCompat(d, reponse) {
  const ok = compatibles(d.z) === (reponse === 'oui');
  if (ok) return { ok: true, msg: '' };
  return { ok: false, msg: d.z <= 2 ? `z = ${fr(d.z, 2)} ≤ 2 : l’écart est assez petit devant les incertitudes, les deux résultats sont compatibles.` : `z = ${fr(d.z, 2)} > 2 : l’écart est trop grand devant les incertitudes, les deux résultats ne sont pas compatibles (suspectez une erreur systématique).` };
}

// ---------- Dispersion (modèle de Cauchy, verre type crown) : n(λ) = A + B/λ², λ en nm ----------
export const CAUCHY = { A: 1.5030, B: 4200 };
export const nLambda = l => CAUCHY.A + CAUCHY.B / (l * l);
export const LASERS = [['rouge', 650], ['vert', 532], ['bleu', 450]];
