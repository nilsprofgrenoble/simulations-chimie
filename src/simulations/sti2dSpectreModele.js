// Sim 474 « Spectre d'un signal périodique : fondamental, harmoniques et timbre » (Tle STI2D, « Notion d'onde » et « Ondes sonores »).
// Capacités (BO, annexe 3) : décomposer un signal périodique en composante continue et sinusoïdes ; fondamental ; exploiter un spectre d'amplitude (valeur absolue
// de la composante continue, amplitude et fréquence du fondamental et des harmoniques) ; rang d'un harmonique ; intervalle de fréquences nécessaire pour transmettre
// un signal ; spectre d'un son ; timbre et hauteur. Repère : deux signaux de formes différentes peuvent avoir le même spectre d'amplitude. Aucun décibel ici.
// Un son = { f1, dc, a: [amplitudes des rangs 1 à 5, en volts], av: [avance de chaque sinusoïde, en part de SA période] }.
import { NB, nbf } from './sti1SignauxModele.js';
export { NB, nbf };

export const RANGS = 5;
const ZERO = [0, 0, 0, 0, 0];
export const son = (f1, a, dc = 0, av = ZERO) => ({ f1, dc, a: [...a, ...ZERO].slice(0, RANGS), av });
export const AMP = [1, 0.6, 0.4, 0.2, 0.1];                       // la note du synthétiseur (V)
export const AVANCE = [0, 0.25, 0, 0.25, 0];                      // rangs 2 et 4 avancés d'un quart de leur période
export const F1 = 250, DC = 2;
export const NOTE = son(F1, AMP), NOTE_DC = son(F1, AMP, DC), NOTE_DECALEE = son(F1, AMP, 0, AVANCE);
export const PUR = son(F1, [1]), AIGUE = son(2 * F1, AMP);
export const TIMBRE_B = son(F1, [0.3, 1, 0.6, 0.3, 0.1]);         // même note, autre timbre, fondamental plus faible que le rang 2

export const u = (s, t) => s.a.reduce((x, a, i) => (a ? x + a * Math.sin(2 * Math.PI * ((i + 1) * s.f1 * t + s.av[i])) : x), s.dc);
export const sinusoide = (s, n) => ({ ...s, dc: 0, a: s.a.map((a, i) => (i === n - 1 ? a : 0)) });
export const trace = (s, tmax, n = 400) => Array.from({ length: n + 1 }, (_, i) => [i * tmax / n, u(s, i * tmax / n)]);
export function extremes(s, n = 2000) { let min = Infinity, max = -Infinity; for (let i = 0; i < n; i++) { const v = u(s, i / n / s.f1); min = Math.min(min, v); max = Math.max(max, v); } return { min, max }; }
export const raies = s => s.a.map((a, i) => ({ n: i + 1, f: (i + 1) * s.f1, a })).filter(r => r.a > 1e-9);
// Fréquence du signal : la plus grande dont toutes les raies présentes sont des multiples (le fondamental peut manquer, comme après le téléphone)
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
export const frequence = s => { const r = raies(s); return r.length ? s.f1 * r.reduce((g, x) => pgcd(g, x.n), 0) : null; };
export const estPur = s => raies(s).length === 1;
// Ce que mesure un analyseur : amplitudes retrouvées par calcul numérique sur une période
export function analyser(s, n = 1024) {
  const v = Array.from({ length: n }, (_, i) => u(s, i / n / s.f1));
  return { dc: Math.abs(v.reduce((x, y) => x + y, 0) / n), a: ZERO.map((_, k) => { let c = 0, d = 0; v.forEach((x, i) => { const p = 2 * Math.PI * (k + 1) * i / n; c += x * Math.cos(p); d += x * Math.sin(p); }); return 2 / n * Math.hypot(c, d); }) };
}
// Transmission : seules les raies comprises dans l'intervalle passent (coupure supposée nette) ; la composante continue ne passe que si l'intervalle part de 0
export const passe = (f, min, max) => f >= min - 1e-9 && f <= max + 1e-9;
export const transmettre = (s, min, max) => ({ ...s, dc: min <= 0 ? s.dc : 0, a: s.a.map((a, i) => (passe((i + 1) * s.f1, min, max) ? a : 0)) });
export const intervalle = s => { const r = raies(s); return r.length ? [r[0].f, r[r.length - 1].f] : null; };
export const TELEPHONE = [300, 3400], VOIX_HD = [50, 7000];

// Touches du clavier : fréquences usuelles (la₃ = 440 Hz), arrondies au hertz ; les deux « si » sont arrondis à 250 et 500 Hz
export const TOUCHES = [['si₂', 250], ['do₃', 262], ['do♯₃', 277, 1], ['ré₃', 294], ['ré♯₃', 311, 1], ['mi₃', 330], ['fa₃', 349], ['fa♯₃', 370, 1], ['sol₃', 392], ['sol♯₃', 415, 1], ['la₃', 440], ['la♯₃', 466, 1], ['si₃', 500]]
  .map(([nom, f, noire]) => ({ nom, f, noire: !!noire }));
export const TIMBRES = {
  synthe: ['note du synthétiseur', AMP], pur: ['son pur', [1, 0, 0, 0, 0]], creux: ['rangs impairs seulement', [1, 0, 0.5, 0, 0.3]],
  faible: ['fondamental faible', [0.3, 1, 0.6, 0.3, 0.1]], riche: ['harmoniques forts', [1, 0.9, 0.8, 0.6, 0.5]],
};
// Pour l'écoute : les cinq rangs, toujours dans le même ordre, avec leur avance (la composante continue ne s'entend pas)
export const pourEcoute = s => s.a.map((a, i) => ({ f: (i + 1) * s.f1, a, av: s.av[i] }));

// ---------- défis ----------
const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
const melanger = (l, r) => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const FORMES = [AMP, [1, 0, 0.5, 0, 0.3], [1, 0.5, 0, 0, 0], [1, 0.7, 0.3, 0.2, 0]];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'frequence') {
    const T = choisir([2, 2.5, 4, 5, 8], r), s = son(1000 / T, choisir(FORMES, r));
    return { genre, s, T, tmax: T <= 2.5 ? 10 : 20, vrai: 1000 / T, unite: 'Hz' };
  }
  if (genre === 'spectre') {
    const f1 = choisir([100, 200, 250], r), a = [1, choisir([0.6, 0.8, 1.4], r), choisir([0.4, 0.6], r), choisir([0.3, 0.5], r), 0.2], dc = choisir([0.5, 1.2, 1.5, 1.8], r), s = son(f1, a, dc);
    if (r() < 0.5) return { genre, quoi: 'continue', s, fMax: 6 * f1, vrai: dc, unite: 'V' };
    const n = choisir([3, 4, 5], r);
    return { genre, quoi: 'rang', n, s, fMax: 6 * f1, vrai: n, unite: '' };
  }
  const f = choisir([125, 200, 250], r), forme = choisir([AMP, [1, 0, 0.5, 0, 0.3]], r);
  const cas = { pur: son(f, [1]), complexe: son(f, forme), purAigu: son(2 * f, [1]), complexeAigu: son(2 * f, forme), decale: son(f, [1], 1) };
  const bon = choisir(Object.keys(cas), r), autres = melanger(Object.keys(cas).filter(k => k !== bon), r).slice(0, 2);
  const ordre = melanger([bon, ...autres], r);
  return { genre: 'associer', f, bon, choix: ordre.map(k => ({ k, s: cas[k] })), s: cas[bon], vrai: ordre.indexOf(bon), unite: '' };
}
