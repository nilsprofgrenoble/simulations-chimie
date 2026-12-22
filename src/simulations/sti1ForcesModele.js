// Sim 469 « Forces, travail et énergie d'un véhicule » (première STI2D, chapitre « Énergie mécanique »).
// Capacités (BO, annexe 2, « Énergie mécanique ») : représentation d'une force par un vecteur ; inventaire des actions ; bilan quantitatif de forces
// en translation rectiligne uniforme ; travail d'une force constante ; énergie cinétique ; variation d'Ec et travail des forces ; travail et puissance
// moyenne ; puissance pour maintenir une vitesse en présence de frottements ; énergie potentielle de pesanteur ; énergie mécanique, conservation ou non.
// Aucune loi « ΣF = m a » (programme de terminale).
// Modèle : voiture = un point de masse M. Roulage : frottements f(v) = a + k v² (air surtout). Freinage : force de freinage constante, frottements de
// l'air négligés. Descente : moteur coupé, frottements constants, départ arrêté. Formules évaluées directement (testées par sti1ForcesModele.test.mjs).
export const NB = '\u00a0';
export const G = 9.81, M = 1200, V_ROULE = 20, D_ROULE = 1000, F_SEC = 6000, F_MOUILLE = 4000, H_GUIDE = 20, F_DESC = 300, PENTE = 12;
export const VOITURE = { a: 100, k: 0.5 };
export const nbf = (v, d = 1) => {
  const s = Number(v).toFixed(d);
  const [e, dec] = (Number(s) === 0 ? s.replace('-', '') : s).split('.');
  const ent = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return (dec ? `${ent},${dec}` : ent).replace('-', '−');
};
export const nbc = v => nbf(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : Math.abs(10 * v - Math.round(10 * v)) < 1e-9 ? 1 : 2);

export const poids = (m = M) => m * G;
export const frott = (v, c = VOITURE) => c.a + c.k * v * v;
export const travail = (F, d, alpha = 0) => F * d * Math.cos(alpha * Math.PI / 180);
export const puissance = (v, c = VOITURE) => frott(v, c) * v;          // W, à vitesse constante
export const ec = (v, m = M) => 0.5 * m * v * v;                       // J
export const ep = (z, m = M) => m * G * z;                             // J

// Freinage depuis v0 avec une force constante F
export function freinage(v0, F = F_SEC, m = M) {
  const d = ec(v0, m) / F, T = F > 0 && v0 > 0 ? 2 * d / v0 : 0;
  return { v0, F, m, d, T };
}
export function freinageA(fr, t) {
  const u = Math.min(Math.max(t, 0), fr.T), a = fr.F / fr.m;
  const v = Math.max(0, fr.v0 - a * u), x = fr.v0 * u - a * u * u / 2;
  return { x, v };
}
// Descente d'une hauteur h (pente de longueur L = PENTE·h), moteur coupé, départ arrêté, frottements constants f
export function descente(h, f = 0, m = M) {
  const L = PENTE * h, force = m * G * h / L - f;          // force « utile » le long de la pente
  const vBas = force > 0 ? Math.sqrt(2 * force * L / m) : 0;
  const T = vBas > 0 ? 2 * L / vBas : 0;
  return { h, f, m, L, vBas, T };
}
export function descenteA(de, t) {
  const u = de.T > 0 ? Math.min(Math.max(t, 0), de.T) / de.T : 0;
  const s = de.L * u * u, v = de.vBas * u, z = de.h * (1 - u * u);
  const Ec = ec(v, de.m), Ep = ep(z, de.m);
  return { s, v, z, part: u * u, Ec, Ep, Em: Ec + Ep, Q: de.f * s };
}

// Défis : valeurs tirées dans des listes ; les lectures tombent sur le quadrillage (50 N)
const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'puissance') {
    const c = { a: choisir([100, 150, 200], r), k: choisir([0.5, 1], r) }, v = choisir([10, 20, 30], r);
    return { genre, c, v, vrai: puissance(v, c) / 1000, unite: 'kW' };
  }
  if (genre === 'freinage') {
    const m = choisir([900, 1200, 1500], r), v = choisir([10, 15, 20, 25, 30], r), F = choisir([4000, 5000, 6000], r);
    return { genre, m, v, F, vrai: ec(v, m) / F, unite: 'm' };
  }
  const m = choisir([900, 1200, 1500], r), h = choisir([5, 10, 15, 25, 30], r);
  return { genre: 'hauteur', m, h, vrai: ep(h, m) / 1000, unite: 'kJ' };
}
