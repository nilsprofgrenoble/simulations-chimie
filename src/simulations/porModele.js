// Modèle pur de la simulation 339 « Porteuse et sélection d’une station » (TSTL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Modulation d’amplitude (qualitative) : s(t) = (1 + m cos 2π f_m t) cos 2π f_p t, la porteuse f_p ≫ f_m transporte le message ; le signal modulé occupe f_p ± f_m, soit une largeur 2 f_m.
//  Sélection : un circuit RLC série, tension aux bornes du résistor, se comporte en filtre passe-bande : f0 = 1 / (2π √(LC)), Q = (1/R) √(L/C), largeur de bande à −3 dB Δf = f0 / Q,
//  H(f) = 1 / √(1 + Q² (f/f0 − f0/f)²). Le résultat est celui d’un filtre RLC idéal (composants parfaits, source de tension idéale) ; l’idée de résonance est celle de la simulation 323, sans réutiliser son code.
//  Valeurs choisies par la simulation : bande de fréquences 450 à 1 750 kHz, inductance 150 à 470 µH, stations fictives.
import { fr } from './attModele.js';
export { fr };
export const TWO_PI = 2 * Math.PI;
export const f0 = (L, C) => 1 / (TWO_PI * Math.sqrt(L * C));
export const capaPour = (f, L) => 1 / (TWO_PI * f * TWO_PI * f * L);
export const Qserie = (L, C, R) => Math.sqrt(L / C) / R;
export const bande = (f0v, Q) => f0v / Q;
export const H = (f, f0v, Q) => 1 / Math.sqrt(1 + Q * Q * Math.pow(f / f0v - f0v / f, 2));
export const attenuationDb = (h) => -20 * Math.log10(h);
export const periode = f => 1 / f;
export const rapportFreq = (fp, fm) => fp / fm;
export const largeurAM = fm => 2 * fm;
export const QmaxMessage = (f0v, fm) => f0v / largeurAM(fm);
export const STATIONS = [{ nom: 'A', f: 594 }, { nom: 'B', f: 810 }, { nom: 'C', f: 1008 }, { nom: 'D', f: 1215 }, { nom: 'E', f: 1449 }];   // kHz, fictives
export const F_MIN = 450, F_MAX = 1750;                                                                    // kHz
// signal modulé (m : taux de modulation, ratio f_p / f_m affiché = 16, sans respecter l’échelle réelle)
export const modul = (t, m, rapport = 16) => (1 + m * Math.cos(TWO_PI * t)) * Math.cos(TWO_PI * rapport * t);
// ---------- Défi 1 : accorder le circuit sur une station ----------
export const TOL_ACCORD = 0.04;
export function tirageDefiAccord() {
  const L = [150, 220, 330, 470][Math.floor(Math.random() * 4)] * 1e-6, fs = [594, 711, 810, 954, 1062, 1215, 1350, 1494][Math.floor(Math.random() * 8)];
  return { L, fs, C: capaPour(fs * 1e3, L), cle: Math.random() };
}
export function diagDefiAccord(d, rep, ok) {
  const att = d.C * 1e12;
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la capacité en picofarads.' };
  if (ok(rep, att, TOL_ACCORD)) return { ok: true, msg: '' };
  if (ok(rep, att * TWO_PI, 0.05) || ok(rep, att / TWO_PI, 0.05)) return { ok: false, msg: 'Il y a un facteur 2π de trop ou en moins : à l’accord, f = 1 / (2π √(LC)), donc C = 1 / (4π² f² L).' };
  if (ok(rep, att * 1e3, 0.05) || ok(rep, att / 1e3, 0.05) || ok(rep, att * 1e6, 0.05)) return { ok: false, msg: 'Vérifiez les puissances de 10 : f en hertz (kHz × 10³), L en henrys (µH × 10⁻⁶), C en farads puis en picofarads (× 10¹²).' };
  return { ok: false, msg: 'À l’accord, f0 = f station : 1 / (2π √(LC)) = f. Isolez C : C = 1 / (4π² f² L), puis convertissez en pF.' };
}
// ---------- Défi 2 : une station voisine est-elle assez atténuée ? ----------
export const TOL_BROUIL = 0.05;
export function tirageDefiBrouillage() {
  const f0v = [810, 1008, 1215][Math.floor(Math.random() * 3)], Q = [40, 60, 100, 150][Math.floor(Math.random() * 4)], ecart = [14, 18, 24, 30, 36][Math.floor(Math.random() * 5)], sens = Math.random() < 0.5 ? 1 : -1;
  const fb = f0v + sens * ecart, h = H(fb, f0v, Q);
  return { f0v, Q, fb, ecart, h, cle: Math.random() };
}
export function diagDefiBrouillage(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le rapport des amplitudes (un nombre entre 0 et 1).' };
  if (ok(rep, d.h, TOL_BROUIL)) return { ok: true, msg: '' };
  if (rep > 1) return { ok: false, msg: 'Le rapport est inférieur à 1 : la station voisine est atténuée, pas amplifiée.' };
  const x = d.fb / d.f0v - d.f0v / d.fb;
  if (ok(rep, 1 / (1 + d.Q * x * d.Q * x), 0.05)) return { ok: false, msg: 'Il manque la racine carrée : H = 1 / √(1 + Q² x²).' };
  return { ok: false, msg: 'H = 1 / √(1 + Q² (f / f0 − f0 / f)²), avec f la fréquence de la station voisine et f0 celle de l’accord.' };
}
