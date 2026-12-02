// Modèle pur de la simulation 338 « Signal numérique et débit binaire » (TSTL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Signal numérique : suite de bits (0 ou 1) codés par deux niveaux de tension ; octet = 8 bits ; débit binaire D = N / Δt (bit/s).
//  Bruit : le bruit s’ajoute au signal à chaque tronçon ; un récepteur numérique décide « 0 » ou « 1 » par un seuil placé à mi-hauteur (A / 2).
//  Un répéteur régénérateur redécide à chaque relais et ré-émet des niveaux propres ; un amplificateur analogique amplifie le signal ET son bruit.
//  Propagation d’une impulsion : célérité v = d / τ (τ : retard), v < c dans un câble.
//  Convention : 1 Mo = 10⁶ octets (préfixes du Système international), annoncée dans les hypothèses. Valeurs choisies par la simulation : niveaux 0 V et 4,0 V.
import { fr } from './attModele.js';
export { fr };
export const C = 3.00e8;                          // m/s
export const A_NIV = 4.0;                         // V, niveau haut
export const OCTET = 8;
export const bitsDepuisOctets = o => OCTET * o;
export const octetsDepuisBits = b => b / OCTET;
export const debit = (N, dt) => N / dt;           // bit/s
export const duree = (N, D) => N / D;             // s
export const taille = (D, dt) => D * dt;          // bit
export const seuil = A => A / 2;
export const celerite = (d, tau) => d / tau;
export const retard = (d, v) => d / v;
export const rapportC = v => v / C;
// ---- bruit : fonction d’erreur complémentaire (Abramowitz-Stegun 7.1.26) et probabilités d’erreur ----
export function erfc(x) {
  const s = x < 0 ? -1 : 1, z = Math.abs(x), t = 1 / (1 + 0.3275911 * z);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return s > 0 ? 1 - y : 1 + y;
}
export const Q = x => 0.5 * erfc(x / Math.SQRT2);
export const pErrTroncon = rsb => Q(rsb / 2);                               // rsb = A / σ pour un tronçon
export const pErrAnalogique = (n, rsb) => Q(rsb / (2 * Math.sqrt(n)));     // le bruit s’accumule : σ√n
export const pErrRegenere = (n, rsb) => (1 - Math.pow(1 - 2 * pErrTroncon(rsb), n)) / 2;
// ---- tirage reproductible d’une suite de bits bruitée ----
export function prng(graine) { let s = graine >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = a => { const u = Math.max(1e-12, a()), v = a(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
export function suiteBits(graine, n = 16) { const a = prng(graine); const b = []; for (let k = 0; k < n; k++) b.push(a() < 0.5 ? 0 : 1); return b; }
// Transmission de n tronçons : bruit σ = A / rsb par tronçon. Retourne, pour chaque bit : valeur analogique reçue (bruit cumulé) et bit régénéré.
export function transmettre(bits, n, rsb, graine) {
  const a = prng(graine * 7919 + 13), sig = A_NIV / rsb, ana = bits.map(b => b * A_NIV), num = bits.slice(), bruitNum = [];
  for (let t = 0; t < n; t++) for (let k = 0; k < bits.length; k++) {
    ana[k] += sig * gauss(a);
    const v = num[k] * A_NIV + sig * gauss(a); num[k] = v > seuil(A_NIV) ? 1 : 0; bruitNum[k] = v;
  }
  return { ana, anaBits: ana.map(v => (v > seuil(A_NIV) ? 1 : 0)), num, erreursAna: ana.filter((v, k) => (v > seuil(A_NIV) ? 1 : 0) !== bits[k]).length, erreursNum: num.filter((v, k) => v !== bits[k]).length };
}
// ---------- Défi 1 : durée ou débit minimal d’un transfert ----------
export const TOL_DEBIT = 0.03;
export function tirageDefiDebit() {
  const Mo = [24, 45, 60, 90, 150, 240][Math.floor(Math.random() * 6)], D = [8, 16, 24, 40, 50][Math.floor(Math.random() * 5)] * 1e6;
  const genre = Math.random() < 0.5 ? 'duree' : 'debitmin', N = bitsDepuisOctets(Mo * 1e6), T = genre === 'duree' ? duree(N, D) : [10, 20, 30, 40, 60][Math.floor(Math.random() * 5)];
  return { genre, Mo, N, D: genre === 'duree' ? D : null, T, rep: genre === 'duree' ? T : debit(N, T), cle: Math.random() };
}
export function diagDefiDebit(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez une valeur positive.' };
  const unite = d.genre === 'duree' ? 's' : 'Mbit/s', att = d.genre === 'duree' ? d.rep : d.rep / 1e6;
  if (ok(rep, att, TOL_DEBIT)) return { ok: true, msg: '' };
  if (ok(rep, att / 8, TOL_DEBIT) || ok(rep, att * 8, TOL_DEBIT)) return { ok: false, msg: 'Il y a un facteur 8 d’écart : 1 octet = 8 bits, et le débit se compte en bits par seconde.' };
  if (d.genre === 'duree' ? ok(rep, att / 1000, TOL_DEBIT) || ok(rep, att * 1000, TOL_DEBIT) : false) return { ok: false, msg: 'Vérifiez les préfixes : méga = 10⁶, kilo = 10³.' };
  return { ok: false, msg: d.genre === 'duree' ? 'Durée = nombre de bits ÷ débit : convertissez d’abord la taille en bits (× 8), en gardant les mêmes unités que le débit.' : 'Débit minimal = nombre de bits ÷ durée : convertissez d’abord la taille en bits (× 8), puis exprimez en Mbit/s.' + ` (unité attendue : ${unite})` };
}
// ---------- Défi 2 : célérité d’une impulsion (lecture du retard sur l’oscillogramme) ----------
export const TOL_RETARD = 0.10;
export function tirageDefiRetard() {
  const v = [1.9, 2.0, 2.1, 2.2, 2.3][Math.floor(Math.random() * 5)] * 1e8, d = [80, 120, 160, 200, 250, 300][Math.floor(Math.random() * 6)];
  return { v, d, tau: retard(d, v), cle: Math.random() };
}
export function diagDefiRetard(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la célérité en m/s (par exemple 2,0 × 10⁸ ; écrivez 2e8).' };
  if (ok(rep, d.v, TOL_RETARD)) return { ok: true, msg: '' };
  if (ok(rep, d.v * 1e-6, TOL_RETARD) || ok(rep, d.v * 1e6, TOL_RETARD)) return { ok: false, msg: 'Le retard se lit en microsecondes : 1 µs = 10⁻⁶ s. Convertissez avant de diviser.' };
  if (rep > C) return { ok: false, msg: 'Une onde dans un câble ne peut pas dépasser c = 3,00 × 10⁸ m/s : revérifiez la lecture du retard et les unités.' };
  return { ok: false, msg: 'v = d / τ : lisez le retard τ entre l’impulsion émise et l’impulsion reçue (déplacez le repère), puis divisez la longueur du câble par τ en secondes.' };
}
