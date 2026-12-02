// Modèle pur de la simulation 346 « Lire un disque optique : codage et interférences » (TSTL, SPCL, Ondes, séquence 17).
//  Un faisceau laser éclaire une piste faite de creux et de plats. Quand le spot est à cheval sur le bord d’un creux, une moitié du faisceau est réfléchie sur le plat, l’autre au fond du creux : les deux faisceaux interfèrent.
//  Le faisceau du creux fait un aller-retour supplémentaire de 2p dans le milieu d’indice n : différence de chemin δ = 2p ; longueur d’onde dans le milieu λm = λ / n.
//  Deux ondes d’amplitudes égales : I / I_max = cos²(π δ / λm) = cos²(2π p / λm). Profondeur idéale (extinction) : p = λm / 4 = λ / (4 n).
//  Convention de la simulation : spot entièrement sur un plat ou sur un creux → signal fort → bit « 0 » ; spot sur un bord (interférence destructive) → signal faible → bit « 1 ».
//  Hypothèses : deux faisceaux de même amplitude (spot centré sur le bord), incidence normale, lumière monochromatique, aucun déphasage supplémentaire à la réflexion ; valeurs de λ, n et p fictives.
export const fr = (v, d = 0) => v.toFixed(d).replace('.', ',');
export const LAMBDAS = [450, 500, 600, 700];      // nm, dans le vide
export const INDICES = [1.45, 1.5, 1.6];
export const lamMilieu = (lam, n) => lam / n;
export const ecartChemin = p => 2 * p;
export const phase = (lam, n, p) => 2 * Math.PI * ecartChemin(p) / lamMilieu(lam, n);      // déphasage des deux faisceaux (rad)
export const intensiteBord = (lam, n, p) => Math.cos(phase(lam, n, p) / 2) ** 2;           // spot centré sur le bord, 1 = signal maximal
export const profondeurIdeale = (lam, n) => lam / (4 * n);
export const statut = I => (I > 0.85 ? 'forte' : I < 0.15 ? 'faible' : 'moyenne');
export const bitDe = I => (I < 0.5 ? 1 : 0);
// Intensité en un point quelconque : f = fraction du spot située sur un creux (0 à 1).
export const intensiteSpot = (f, lam, n, p) => (1 - f) ** 2 + f ** 2 + 2 * f * (1 - f) * Math.cos(phase(lam, n, p));
// Piste : niveaux[i] = 0 (plat) ou 1 (creux), une case par bit-cell. Le bit lu à la frontière i|i+1 vaut 1 si le niveau change.
export const bitsDe = niv => niv.slice(1).map((v, i) => (v !== niv[i] ? 1 : 0));
export const fractionCreux = (niv, pos, rayon) => {                    // pos en cases (centre du spot), rayon en cases
  let s = 0; const a = pos - rayon, b = pos + rayon;
  niv.forEach((v, i) => { if (v) { const lo = Math.max(a, i), hi = Math.min(b, i + 1); if (hi > lo) s += hi - lo; } });
  return s / (2 * rayon);
};
// ---------- Défi 1 : profondeur à graver ----------
export const TOL_P = 0.08;
export function tirageDefiProf() { const lam = LAMBDAS[Math.floor(Math.random() * 4)], n = INDICES[Math.floor(Math.random() * 3)]; return { lam, n, rep: profondeurIdeale(lam, n), cle: Math.random() }; }
export function diagDefiProf(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la profondeur du creux, en nm.' };
  if (ok(rep, d.rep, TOL_P)) return { ok: true, msg: '' };
  if (ok(rep, d.lam / 4, 0.03)) return { ok: false, msg: 'Vous avez utilisé la longueur d’onde dans le vide : elle est plus courte dans le milieu d’indice n (λm = λ / n).' };
  if (ok(rep, d.lam / (2 * d.n), 0.03)) return { ok: false, msg: 'Cette profondeur donne une différence de chemin égale à λm : les faisceaux sont en phase, pas d’extinction. Il faut 2p = λm / 2.' };
  if (ok(rep, d.lam / d.n / 2, 0.03)) return { ok: false, msg: 'Il faut 2p = λm / 2 : divisez λm par 4, pas par 2.' };
  return { ok: false, msg: 'Pour l’extinction, la différence de chemin 2p vaut λm / 2, avec λm = λ / n : donc p = λ / (4 n).' };
}
// ---------- Défi 2 : lire une séquence de bits ----------
export function tirageDefiBits() {
  for (;;) { const niv = Array.from({ length: 7 }, () => (Math.random() < 0.5 ? 1 : 0)), b = bitsDe(niv), u = b.reduce((s, x) => s + x, 0); if (u >= 2 && u <= 4) return { niv, bits: b, cle: Math.random() }; }
}
export function diagDefiBits(d, rep) {
  const faux = d.bits.filter((b, i) => rep[i] !== b).length;
  if (!faux) return { ok: true, msg: '' };
  return { ok: false, msg: `${faux} bit${faux > 1 ? 's sont faux' : ' est faux'}. Un bit vaut 1 quand le spot passe d’un plat à un creux ou d’un creux à un plat ; sinon il vaut 0.` };
}
