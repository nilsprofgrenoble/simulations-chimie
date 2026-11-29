// Tirages de défis des anciennes simulations, sortis de leurs composants pour pouvoir être contrôlés automatiquement
// (voir tiragesDefis.test.mjs). Le comportement est identique à celui d'avant : seul l'emplacement du code a changé.
import { TM, volumeMere } from './solutionsModele';
import { chute, SITUATIONS } from './chuteModele';
import { ecin } from './travailModele';
import * as ML from './lentilleMinceModele';

const alea = l => l[Math.floor(Math.random() * l.length)];

// ── Dilution (solutions de permanganate) ──
export const MYSTERES_DILUTION = [0.006, 0.015, 0.03, 0.06];
export const TYPES_DEFI_DILUTION = ['volume', 'regler', 'encadrer'];
export function nouveauDefiDilution(type) {
  const base = { type, reps: {}, verifie: false, solution: false };
  if (type === 'volume') { const [tf, Vf] = alea([[0.08, 100], [0.04, 200], [0.02, 250], [0.2, 50], [0.1, 100], [0.05, 200], [0.04, 100], [0.01, 100], [0.004, 250]]); return { ...base, tf, Vf, Vm: volumeMere(TM, tf, Vf) }; }
  if (type === 'regler') return { ...base, tf: alea([0.01, 0.02, 0.04, 0.08]) };
  return { ...base, mystere: alea(MYSTERES_DILUTION) };
}

// ── Chute libre (sim « variation du vecteur vitesse ») ──
export const TAUS_CHUTE_LIBRE = [0.1, 0.2, 0.3, 0.4, 0.5];
export const TYPES_DEFI_CHUTELIBRE = ['prevoir', 'construire', 'vitesse'];
export function nouveauDefiChuteLibre(type, prec) {
  const base = { type, reps: {}, verifie: false, solution: false };
  if (type === 'prevoir') { let s; do { s = alea(SITUATIONS); } while (prec && prec.type === 'prevoir' && prec.id === s.id); return { ...base, id: s.id }; }
  if (type === 'construire') { const tau = alea(TAUS_CHUTE_LIBRE), v1 = Math.round((Math.random() * 12 - 4) * 10) / 10, v2 = Math.round((v1 - 9.8 * tau) * 10) / 10; return { ...base, tau, v1, v2, vrai: Math.round((v2 - v1) * 10) / 10 }; }
  const tau = alea(TAUS_CHUTE_LIBRE), i = 2 + Math.floor(Math.random() * 5), d = chute({ v0: alea([0, 0, 3, 5]), g: 9.8, tau });
  const dist = Math.round(Math.abs(d.y[i + 1] - d.y[i - 1]) * 100) / 100, dur = Math.round(2 * tau * 10) / 10;
  return { ...base, tau, dist, dur, vrai: dist / dur };
}

// ── Travail d'une force (plan incliné avec frottement, chariot arrêté par une force) ──
export const nouveauDefiFrottTravail = () => { let alpha, m, f;
  do { alpha = alea([10, 12, 15, 18, 20]); m = alea([0.15, 0.2, 0.25, 0.3]); f = alea([0.1, 0.15, 0.2, 0.25, 0.3, 0.35]); } while (9.8 * Math.sin(alpha * Math.PI / 180) - f / m < 1);   // le mobile doit descendre nettement (a ≥ 1 m/s²)
  return { type: 'frott', p: { alpha, m, f }, vrai: f, reps: {}, verifie: false }; };
export const nouveauDefiArretTravail = () => { const combis = []; [1.5, 2, 2.5, 3].forEach(m => [3, 4, 5].forEach(vA => [4, 5, 6, 8].forEach(F => { if (ecin(m, vA) / F <= 5.5) combis.push([m, vA, F]); })));   // d ≤ AB = 6 m : le chariot reste dans le cadre
  const [m, vA, F] = alea(combis);
  return { type: 'arret', p: { m, F, theta: 180, AB: 6, vA }, vrai: ecin(m, vA) / F, reps: {}, verifie: false }; };

// ── Lentille mince (défis : retrouver f′, prévoir la position de l'image, régler f′) ──
export const PUBLIC_D_LENTILLE = [20, 24, 30], PUBLIC_F_LENTILLE = [6, 7, 8, 9, 10, 12, 14, 15];
export const TYPES_DEFI_LENTILLE = ['focale', 'position', 'focvar'];
export function nouveauDefiLentille(type) {
  const c = [];
  if (type === 'focale') { PUBLIC_D_LENTILLE.forEach(d => PUBLIC_F_LENTILLE.forEach(f => { if (d > f) { const o = d * f / (d - f); if (o >= 6 && o <= 45) c.push([d, f]); } })); const [d, f] = alea(c); return { type: 'focale', p: { d, f, s: 5 }, reps: {}, verifie: false }; }
  if (type === 'position') { [12, 15, 18, 20, 24, 30].forEach(d => [6, 8, 10, 12, 15].forEach(f => { if (d > f) { const o = d * f / (d - f); if (o >= 6 && o <= 45) c.push([d, f]); } })); const [d, f] = alea(c); return { type: 'position', p: { d, f, s: 5 }, reps: {}, verifie: false }; }
  PUBLIC_D_LENTILLE.forEach(d => PUBLIC_F_LENTILLE.forEach(f => { if (d > f) { const s = Math.round(d * f / (d - f) * 10) / 10; if (s >= 6 && s <= 45) c.push([d, f, s]); } }));
  const [d, f, s] = alea(c); return { type: 'focvar', p: { d, f: ML.F_MIN, s }, cible: f, reps: {}, verifie: false };
}

// ── Titrage direct (Lugol : concentration relative t du Lugol à contrôler) ──
export const TYPES_DEFI_LUGOL = ['autre', 'controle'];
export function nouveauDefiLugol(type) {
  const r = Math.random();
  const t = type === 'autre' ? Math.round((0.5 + r * 1.0) * 100) / 100 : [0.88, 0.92, 0.97, 0.99, 1.00, 1.02, 1.04, 1.09, 1.13][Math.floor(r * 9)];
  return { type, t, reps: {}, verifie: false, Vmes: null };
}
