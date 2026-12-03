// Modèle de la simulation 372 « Mesurer avec un capteur : caractéristique et sensibilité » (première STL, SPCL, Instrumentation : chaîne de mesure).
// Un capteur de pression (grandeur d'entrée : la pression P de l'air enfermé dans une seringue, en kPa) délivre une tension U (grandeur de sortie, en V).
// Sur son étendue de mesure, la caractéristique de transfert est affine : U = a × P + b ; la sensibilité vaut a = ΔU / ΔP (en V/kPa).
// Hors de l'étendue de mesure, la sortie sature doucement (elle n'augmente presque plus) : on ne peut plus en déduire P.
// La seringue sert seulement à produire la pression : P × V = constante (température constante), 100 kPa pour 30 mL d'air enfermé.
// Incertitudes : u(P) = u(U) divisée par la sensibilité (domaine affine, incertitude du modèle a, b négligée).
export const NB = ' ', nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- seringue ----------
export const P0 = 100, V0 = 30;            // 30 mL d'air à 100 kPa
export const V_MIN = 15, V_MAX = 100;      // volumes accessibles (mL) : de 200 kPa à 30 kPa
export const pDeV = v => P0 * V0 / v;
export const vDeP = p => P0 * V0 / p;

// ---------- capteurs ----------
// a : sensibilité (V/kPa) ; b : ordonnée à l'origine (V) ; [pMin, pMax] : étendue de mesure (kPa) ; marge : hauteur de la saturation douce (V)
export const CAPTEURS = {
  A: { id: 'A', nom: 'Capteur A', a: 0.040, b: -0.20, pMin: 20, pMax: 120, margeH: 0.20, margeB: 0.40, couleur: '#2563eb' },
  B: { id: 'B', nom: 'Capteur B', a: 0.020, b: 0.10, pMin: 0, pMax: 220, margeH: 0.30, margeB: 0.08, couleur: '#7c3aed' },
};
export const lineaire = (c, p) => c.a * p + c.b;
export const dansEtendue = (c, p) => p >= c.pMin - 1e-9 && p <= c.pMax + 1e-9;
// tension de sortie (V), avec saturation douce hors de l'étendue (dérivée continue aux bornes)
export function tension(c, p) {
  const lin = lineaire(c, p), hi = lineaire(c, c.pMax), lo = lineaire(c, c.pMin);
  if (lin > hi) return hi + c.margeH * (1 - Math.exp(-(lin - hi) / c.margeH));
  if (lin < lo) return lo - c.margeB * (1 - Math.exp(-(lo - lin) / c.margeB));
  return lin;
}
// petite dispersion reproductible des mesures (± 6 mV au plus), puis lecture du voltmètre au centième de volt
export const bruit = p => 0.006 * Math.sin(p * 1.7) * Math.cos(p * 0.37);
export const arr2 = v => Math.round(v * 100 + 1e-9) / 100;
export const arr1 = v => Math.round(v * 10 + 1e-9) / 10;
export const lectureU = (c, p) => arr2(tension(c, p) + bruit(p));
export const lectureP = p => arr1(p);
export const pDeU = (c, u) => (u - c.b) / c.a;            // lecture inverse sur la droite
export const uP = (uU, sens) => uU / sens;                  // incertitude-type sur P

// droite des moindres carrés à travers des points {p, u}
export function droite(points) {
  const n = points.length; if (n < 2) return null;
  const mx = points.reduce((s, q) => s + q.p, 0) / n, my = points.reduce((s, q) => s + q.u, 0) / n;
  let sxy = 0, sxx = 0; for (const q of points) { sxy += (q.p - mx) * (q.u - my); sxx += (q.p - mx) ** 2; }
  if (sxx < 1e-12) return null;
  const a = sxy / sxx; return { a, b: my - a * mx };
}
// le relevé de points couvre-t-il assez l'étendue ? (au moins n points, écart d'au moins ecart kPa)
export function releveSuffisant(points, n = 5, ecart = 60) {
  if (points.length < n) return false;
  const ps = points.map(q => q.p); return Math.max(...ps) - Math.min(...ps) >= ecart - 1e-9;
}
// points de remplacement (si l'élève revient sur le parcours sans ses mesures)
export const RELEVE_DEFAUT = [35, 50, 65, 80, 95, 110].map(p => ({ p: lectureP(p), u: lectureU(CAPTEURS.A, p) }));

// ---------- défis ----------
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
// Défi 1 : deux points d'étalonnage (P1, U1) et (P2, U2), une tension mesurée U, l'incertitude-type u(U) : retrouver la sensibilité, P et u(P)
export function tirageDefiP(rnd = Math.random) {
  for (;;) {
    const a = tire([0.025, 0.030, 0.040, 0.050], rnd), b = tire([-0.40, -0.20, 0, 0.10, 0.20, 0.30], rnd);
    const p1 = tire([20, 30, 40], rnd), p2 = tire([100, 110, 120], rnd);
    const u1 = arr2(a * p1 + b), u2 = arr2(a * p2 + b);
    if (u1 < 0.1 || u2 > 4.8) continue;
    const pv = p1 + 10 + Math.floor(rnd() * (p2 - p1 - 19));
    const u = arr2(a * pv + b);
    const uU = tire([0.01, 0.02, 0.05], rnd);
    const sens = (u2 - u1) / (p2 - p1);
    return { p1, p2, u1, u2, u, uU, sens, p: p1 + (u - u1) / sens, up: uU / sens, rep: { sens: '', p: '', up: '' } };
  }
}
// tolérances du défi 1 (relatives) : données exactes affichées ; marge pour un arrondi à 2 chiffres significatifs d'un résultat intermédiaire
export const TOL_DEFI = { sens: 0.03, p: 0.03, up: 0.06 };
export const lireNb = s => { const t = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-').replace(/[×x]10\^?/i, 'e'); return t === '' ? NaN : Number(t); };
export const accepteRel = (x, vrai, tol) => isFinite(x) && Math.abs(x - vrai) <= Math.abs(vrai) * tol + 1e-12;
// diagnostic d'une réponse du défi 1 (clé : sens, p ou up)
export function diagDefiP(d, cle) {
  const x = lireNb(d.rep[cle]);
  if (!isFinite(x)) return { ok: false, msg: 'Entrez un nombre (virgule ou point acceptés).' };
  const vrai = d[cle];
  if (accepteRel(x, vrai, TOL_DEFI[cle])) return { ok: true };
  const pres = v => accepteRel(x, v, 0.03);
  if (cle === 'sens') {
    if (pres(1 / vrai)) return { ok: false, msg: 'Vous avez divisé ΔP par ΔU : la sensibilité est la variation de la SORTIE divisée par celle de l’ENTRÉE, frac(ΔU|ΔP).' };
    if (pres(vrai * 1000)) return { ok: false, msg: 'Ce nombre correspond à des mV/kPa : la réponse est attendue en V/kPa (1 mV = 0,001 V).' };
    if (pres(d.u2 / d.p2) || pres(d.u1 / d.p1)) return { ok: false, msg: 'Vous avez divisé U par P pour un seul point : la droite ne passe pas par l’origine, il faut utiliser les variations frac(ΔU|ΔP) entre deux points.' };
    return { ok: false, msg: `Recalculez ΔU = ${nbf(d.u2, 2)} − ${nbf(d.u1, 2)} et ΔP = ${d.p2} − ${d.p1}, puis faites frac(ΔU|ΔP).` };
  }
  if (cle === 'p') {
    if (pres(d.u / d.sens)) return { ok: false, msg: 'Vous avez fait frac(U|sensibilité) : la droite ne passe pas par l’origine. Partez d’un point d’étalonnage : P = P₁ + frac(U − U₁|sensibilité).' };
    if (pres((d.u - d.u1) / d.sens)) return { ok: false, msg: 'Vous avez trouvé l’écart de pression avec le point P₁ : il faut encore lui ajouter P₁.' };
    return { ok: false, msg: 'Utilisez un point d’étalonnage et la sensibilité : P = P₁ + frac(U − U₁|sensibilité).' };
  }
  if (pres(d.uU * d.sens)) return { ok: false, msg: 'Vous avez multiplié u(U) par la sensibilité : il faut diviser, u(P) = frac(u(U)|sensibilité).' };
  if (pres(d.uU / d.sens * 1000) || pres(d.uU / d.sens / 1000)) return { ok: false, msg: 'Facteur 1 000 : gardez u(U) en V et la sensibilité en V/kPa, le résultat est en kPa.' };
  return { ok: false, msg: 'u(P) = frac(u(U)|sensibilité), avec u(U) en V et la sensibilité en V/kPa.' };
}

// Défi 2 : choisir parmi trois capteurs celui qui respecte un cahier des charges (plage de pression et incertitude-type maximale sur P)
const SENS_MV = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50];
const PMAX = [50, 60, 80, 100, 120, 150, 200, 250, 300, 400];
export function tirageDefiChoix(rnd = Math.random) {
  for (let essai = 0; essai < 2000; essai++) {
    const pb = tire([60, 90, 120, 150, 180, 250], rnd), pa = Math.round(pb * tire([0.2, 0.3, 0.4], rnd) / 10) * 10;
    const uU = tire([5, 10, 20], rnd), umax = tire([0.2, 0.5, 1, 2], rnd);   // u(U) en mV, u(P) maximale en kPa
    const sMin = uU / umax;   // sensibilité minimale (mV/kPa)
    // capteur bon : étendue [0, pMax] avec pMax ≥ pb, s × pMax ≤ 5 V, s ≥ sMin
    const bons = [];
    for (const pm of PMAX) for (const s of SENS_MV) if (pm >= pb && s * pm <= 5000 && s * pm >= 3000 && s >= sMin - 1e-9) bons.push({ pMax: pm, s });
    // trop sensible mais étendue trop petite ; étendue suffisante mais pas assez sensible
    const courts = [], mous = [];
    for (const pm of PMAX) for (const s of SENS_MV) {
      if (s * pm > 5000 || s * pm < 3000) continue;
      if (pm < pb && pm >= pa + 20 && s >= sMin) courts.push({ pMax: pm, s });
      if (pm >= pb && s < sMin - 1e-9) mous.push({ pMax: pm, s });
    }
    if (!bons.length || !courts.length || !mous.length) continue;
    const ens = [{ ...tire(bons, rnd), ok: true, raison: 'bon' }, { ...tire(courts, rnd), ok: false, raison: 'etendue' }, { ...tire(mous, rnd), ok: false, raison: 'sens' }];
    for (let i = ens.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ens[i], ens[j]] = [ens[j], ens[i]]; }
    const capteurs = ens.map((c, i) => ({ ...c, lettre: 'XYZ'[i], pMin: 0, uP: uU / c.s }));
    return { pa, pb, uU, umax, capteurs, choix: null };
  }
  throw new Error('tirage impossible');
}
export function diagDefiChoix(d) {
  const c = d.capteurs.find(x => x.lettre === d.choix);
  if (!c) return { ok: false, msg: 'Choisissez un capteur.' };
  if (c.ok) return { ok: true, msg: `✓ Correct : le capteur ${c.lettre} mesure jusqu’à ${c.pMax}${NB}kPa et donne u(P) = ${nbf(c.uP, 2)}${NB}kPa ≤ ${nbf(d.umax, 1)}${NB}kPa.` };
  if (c.pMax < d.pb) return { ok: false, msg: `Le capteur ${c.lettre} est assez sensible, mais son étendue de mesure s’arrête à ${c.pMax}${NB}kPa : au-delà, sa sortie sature et on ne peut pas mesurer jusqu’à ${d.pb}${NB}kPa.` };
  return { ok: false, msg: `Le capteur ${c.lettre} couvre bien la plage, mais il est trop peu sensible : u(P) = frac(u(U)|sensibilité) = frac(${d.uU}|${c.s}) = ${nbf(c.uP, 2)}${NB}kPa, plus grand que ${nbf(d.umax, 1)}${NB}kPa.` };
}
export const clampV = v => clamp(v, V_MIN, V_MAX);
