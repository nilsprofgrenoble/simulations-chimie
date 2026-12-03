// ====================================================
//  Modèle de la simulation 376 « Loi de vitesse : ordre 0, ordre 1 et temps de demi-réaction » (TSTL, enseignement PCM, séquence 5).
//  Réaction A + autres réactifs en excès → produits ; seule la concentration de A influe sur la vitesse.
//    ordre 0 : v_disp = −d[A]/dt = k        ⇒ [A](t) = [A]₀ − k t (jusqu'à l'épuisement, t = [A]₀ / k), t½ = [A]₀ / (2k)
//    ordre 1 : v_disp = −d[A]/dt = k [A]    ⇒ [A](t) = [A]₀ e^(−k t), t½ = ln 2 / k (indépendant de [A]₀)
//  Situations (valeurs inventées pour la simulation, annoncées dans le panneau d'hypothèses) :
//    ordre 0 : hydrolyse de l'urée catalysée par l'uréase SATURÉE (urée en grand excès devant l'enzyme) ;
//    ordre 1 : décoloration du bleu patenté (colorant alimentaire) par les ions hypochlorite (eau de Javel) en grand excès (pseudo-ordre 1).
//  Unités : concentrations en mol/L ; temps en min ; k en mol·L⁻¹·min⁻¹ (ordre 0) ou min⁻¹ (ordre 1).
// ====================================================

export const LN2 = Math.LN2;

// ---------- lois ----------
export const conc0 = (c0, k, t) => Math.max(c0 - k * t, 0);
export const conc1 = (c0, k, t) => c0 * Math.exp(-k * t);
export const conc = (ordre, c0, k, t) => (ordre === 0 ? conc0(c0, k, t) : conc1(c0, k, t));
export const vitesse = (ordre, c0, k, t) => (ordre === 0 ? (conc0(c0, k, t) > 0 ? k : 0) : k * conc1(c0, k, t));
export const demiVie = (ordre, c0, k) => (ordre === 0 ? c0 / (2 * k) : LN2 / k);
export const tEpuise = (c0, k) => c0 / k;                                   // ordre 0 seulement
export const tPourFraction = (ordre, c0, k, f) => (ordre === 0 ? (1 - f) * c0 / k : Math.log(1 / f) / k);
export const kDeDeuxPoints0 = (t1, c1, t2, c2) => -(c2 - c1) / (t2 - t1);   // k = − pente de la droite [A](t)
export const unitesK = ordre => (ordre === 0 ? 'mol·L⁻¹·min⁻¹' : 'min⁻¹');

// ---------- valeurs du parcours guidé ----------
export const UREE = { nom: 'urée', c0: 0.200, k: 4.0e-3 };           // ordre 0 : t½ = 25 min, épuisement à 50 min
export const UREE2 = { c0: 0.200, k: 4.5e-3, tLu: 20 };             // autre préparation (plus d'uréase) : droite à lire
export const COLO = { nom: 'bleu patenté', c0: 2.0e-5, k: 0.040 };   // ordre 1 : t½ = 17,3 min
export const PG = {
  t4: 30, c4: conc0(UREE.c0, UREE.k, 30),                       // [urée] à 30 min = 0,080 mol/L
  cLu5: conc0(UREE2.c0, UREE2.k, UREE2.tLu),                    // 0,110 mol/L à 20 min
  k5: UREE2.k,
  th0: demiVie(0, UREE.c0, UREE.k),                             // 25 min
  t8: 30, c8: conc1(COLO.c0, COLO.k, 30),                       // 6,0 × 10⁻⁶ mol/L
  th1: demiVie(1, COLO.c0, COLO.k),                             // 17,3 min
  tEp: tEpuise(UREE.c0, UREE.k),                                // 50 min
};

// ---------- exploration : bornes des réglages ----------
export const EXPLO = {
  tMax: 80,                                                       // min
  ure: { cMin: 0.050, cMax: 0.300, k: [2.5e-3, 4.0e-3, 6.0e-3] },
  col: { cMin: 0.5e-5, cMax: 3.0e-5, k: [0.025, 0.040, 0.060] },
};

// Entités dessinées dans un bécher : nombre affiché proportionnel à la concentration (au plus nMax pour cMax).
export const nbEntites = (c, cMax, nMax) => Math.max(0, Math.min(nMax, Math.round((nMax * c) / cMax)));

// Générateur pseudo-aléatoire reproductible (positions des entités)
export function prng(graine) {
  let s = graine >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- défis ----------
const tire = (t, r = Math.random) => t[Math.floor(r() * t.length)];
export const tolDefi = { c: 0.05, th: 0.05, k: 0.05 };
// Défi « loi » : une réaction d'ordre donné ; on demande [A] à une date et t½.
export function tirageDefiLoi(r = Math.random) {
  for (;;) {
    const ordre = tire([0, 1], r);
    const c0 = ordre === 0 ? tire([0.100, 0.150, 0.200, 0.250], r) : tire([1.0e-5, 2.0e-5, 4.0e-5], r);
    const k = ordre === 0 ? tire([2.0e-3, 2.5e-3, 3.0e-3, 5.0e-3], r) : tire([0.020, 0.030, 0.050, 0.080], r);
    const th = demiVie(ordre, c0, k);
    const t = tire([5, 10, 15, 20, 25, 40], r);
    const c = conc(ordre, c0, k, t);
    // la date ne doit pas tomber sur t½ ni après l'épuisement, et [A] doit rester nettement non nulle
    if (Math.abs(t - th) / th < 0.15 || c < 0.15 * c0) continue;
    return { ordre, c0, k, t, c, th };
  }
}
// Défi « prévoir » : on connaît t½ pour une concentration initiale ; on demande k puis t½ pour une autre concentration initiale.
export function tirageDefiPrevoir(r = Math.random) {
  for (;;) {
    const ordre = tire([0, 1], r);
    const c0 = ordre === 0 ? tire([0.100, 0.200], r) : tire([1.0e-5, 2.0e-5], r);
    const th = tire([8, 12, 15, 20, 30], r);
    const f = tire([0.5, 1.5, 2, 3], r);
    const k = ordre === 0 ? c0 / (2 * th) : LN2 / th;
    const c0b = c0 * f, thb = demiVie(ordre, c0b, k);
    if (Math.abs(thb - th) < 1e-9 && ordre === 0) continue;
    return { ordre, c0, th, k, c0b, thb, f };
  }
}
