// Modèle pur de la simulation 344 « Polariseur et analyseur » (TSTL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Angles en degrés, mesurés à partir de la verticale, dans le sens des aiguilles d’une montre (une direction est définie modulo 180°).
//  Lumière naturelle : toutes les directions de polarisation. Un polariseur ne laisse passer que la direction de son axe (la lumière devient polarisée rectilignement, d’intensité réduite de moitié si elle était naturelle).
//  Analyseur : même objet, placé après. Axes parallèles : lumière inchangée ; axes perpendiculaires : extinction ; entre les deux : lumière atténuée.
//  POUR ALLER PLUS LOIN (hors programme, balisé à l’écran) : loi de Malus, I = I₀ cos²φ, φ = angle entre la direction de polarisation et l’axe du filtre ; lumière naturelle : I = I₀ / 2 après le polariseur.
//  Hypothèses : filtres idéaux (aucune absorption de la direction transmise), lumière monochromatique, incidence normale.
export const fr = (v, d = 0) => v.toFixed(d).replace('.', ',');
export const mod180 = a => ((a % 180) + 180) % 180;
export const ecart = (a, b) => { const d = mod180(a - b); return Math.min(d, 180 - d); };        // écart entre deux directions, de 0 à 90°
export const malus = phi => Math.cos(phi * Math.PI / 180) ** 2;
// Chaîne : source → [polariseur] → [analyseur] → écran. source = { naturelle: true } ou { naturelle: false, angle }.
export function chaine({ naturelle, thetaS = 0, polariseur = false, angleP = 0, analyseur = false, angleA = 0 }) {
  let pol = naturelle ? null : mod180(thetaS), I = 1;
  const etats = [{ pol, I }];
  if (polariseur) { I = pol === null ? I / 2 : I * malus(ecart(pol, angleP)); pol = mod180(angleP); etats.push({ pol, I }); }
  if (analyseur) { const avant = I; I = pol === null ? I / 2 : I * malus(ecart(pol, angleA)); pol = mod180(angleA); etats.push({ pol, I, rapport: avant > 1e-12 ? I / avant : 0 }); }
  const dernier = etats[etats.length - 1], rapport = analyseur ? dernier.rapport : 1;
  return { etats, I, pol, rapport, statut: !analyseur ? 'aucun' : rapport > 0.995 ? 'inchangee' : rapport < 0.005 ? 'eteinte' : 'attenuee' };
}
export const angleExtinction = theta => mod180(theta + 90);
// ---------- Défi 1 : trouver l’axe de l’analyseur qui éteint la lumière ----------
export const TOL_ANG = 8;    // degrés : valeur lue sur la scène en glissant l’analyseur
export function tirageDefiExt() { const th = [20, 35, 50, 65, 110, 125, 140, 155][Math.floor(Math.random() * 8)]; return { th, rep: angleExtinction(th), A0: mod180(th + 40 + 10 * Math.floor(Math.random() * 3)), cle: Math.random() }; }
export function diagDefiExt(d, rep) {
  if (!isFinite(rep)) return { ok: false, msg: 'Donnez l’angle de l’axe de l’analyseur, en degrés.' };
  const e = ecart(rep, d.rep);
  if (e <= TOL_ANG) return { ok: true, msg: '' };
  if (ecart(rep, d.th) <= TOL_ANG) return { ok: false, msg: 'Cet angle laisse passer toute la lumière (axes parallèles). Pour éteindre, les axes doivent être perpendiculaires : ajoutez 90°.' };
  return { ok: false, msg: 'Pour l’extinction, l’axe de l’analyseur est perpendiculaire à la direction de polarisation : ajoutez 90° (ou retirez 90°) à l’angle de la lumière.' };
}
// ---------- Défi 2 (pour aller plus loin) : intensité transmise ----------
export const TOL_I = 0.04;
export function tirageDefiMalus() { const phi = [20, 30, 40, 50, 60, 70][Math.floor(Math.random() * 6)], th = [0, 20, 40][Math.floor(Math.random() * 3)]; return { phi, th, A: th + phi, I: 100 * malus(phi), cle: Math.random() }; }
export function diagDefiMalus(d, rep, ok) {
  if (!isFinite(rep) || rep < 0) return { ok: false, msg: 'Donnez le pourcentage de lumière transmise.' };
  if (ok(rep, d.I, TOL_I)) return { ok: true, msg: '' };
  if (ok(rep, 100 * Math.sin(d.phi * Math.PI / 180) ** 2, 0.03)) return { ok: false, msg: 'Vous avez pris sin² : l’intensité vaut I₀ cos² φ (axes parallèles : φ = 0 et toute la lumière passe).' };
  if (ok(rep, 100 * Math.cos(d.phi * Math.PI / 180), 0.03)) return { ok: false, msg: 'Il manque le carré : I = I₀ cos² φ.' };
  return { ok: false, msg: 'I = I₀ cos² φ, avec φ l’angle entre la direction de polarisation et l’axe de l’analyseur (calculatrice en degrés).' };
}
