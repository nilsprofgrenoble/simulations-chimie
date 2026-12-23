// Modèle pur du banc « pousser ou faire tourner » (simulation des rhéogrammes, BTS) : test seuilModele.test.mjs.
// Deux façons d'interroger un fluide : imposer la contrainte τ (et regarder s'il coule), ou imposer le gradient γ̇ (viscosimètre).
import { tauHB } from './rheoCourbesModele.js';
import { ajusterLibre } from './modeleLibre.js';

// Paramètres illustratifs (ordres de grandeur), pas des données de fabricant ni des mesures.
export const BANC = {
  dentifrice: { nom: 'Dentifrice', tau0: 120, K: 55, n: 0.58, tauMax: 300, couleur: '#0e7490', fond: '#a5f3fc' },
  miel: { nom: 'Miel', tau0: 0, K: 10, n: 1, tauMax: 300, couleur: '#b45309', fond: '#fcd34d' },
  ketchup: { nom: 'Ketchup', tau0: 15, K: 3, n: 0.5, tauMax: 60, couleur: '#dc2626', fond: '#fca5a5' },
};

// Gradient obtenu sous une contrainte imposée : nul tant que τ ≤ τ₀ (modèle de Herschel-Bulkley inversé).
export const gammaSous = (tau, { tau0 = 0, K, n }) => (tau <= tau0 ? 0 : Math.pow((tau - tau0) / K, 1 / n));
export const coule = (tau, p) => gammaSous(tau, p) > 0;
export const gammaMax = (p) => gammaSous(p.tauMax, p);

// Mesures « au viscosimètre » d'un dentifrice (simulées : modèle + petit bruit), gradients de 1 à 8 s⁻¹ seulement.
export const G_MES = [1, 1.9, 2.8, 3.7, 4.6, 5.5, 6.4, 7.3, 8.2];
const BRUIT = [-0.006, 0.008, 0.004, -0.007, -0.003, 0.006, -0.004, 0.003, 0.002];
export const T_MES = G_MES.map((g, i) => Number((tauHB(g, BANC.dentifrice) * (1 + BRUIT[i])).toPrecision(3)));

// Quatre modèles ajustés sur les mêmes points : chacun prolonge la courbe à sa façon jusqu'à γ̇ = 0.
export const MODELES = [
  { id: 'hb', nom: 'Herschel-Bulkley', formule: 'τ = τ₀ + K·γ̇ⁿ', expr: 'a+b*x^c', departs: { a: 100, b: 50, c: 0.6 }, c: '#7c3aed' },
  { id: 'casson', nom: 'Casson', formule: '√τ = √τ₀ + √(η·γ̇)', expr: '(sqrt(a)+sqrt(b*x))^2', departs: { a: 100, b: 5 }, c: '#15803d' },
  { id: 'bingham', nom: 'Bingham', formule: 'τ = τ₀ + η·γ̇', expr: 'a+b*x', departs: { a: 150, b: 20 }, c: '#ea580c' },
  { id: 'expo', nom: 'Exponentielle (tableur)', formule: 'τ = y₀ − A·e^(−k·γ̇)', expr: 'a-b*exp(-c*x)', departs: { a: 400, b: 250, c: 0.15 }, c: '#be123c' },
];

// Ajuste un modèle sur des points (γ̇, τ) : { f(γ̇), seuil, params, ecart (Pa, écart quadratique moyen) } ou null.
export function ajusterModele(id, g, t) {
  const m = MODELES.find((x) => x.id === id);
  const r = ajusterLibre(m.expr, g, t, m.departs);
  if (!r || r.erreur) return null;
  const q = Object.fromEntries(r.params.map((p) => [p.nom, p.val]));
  if (id === 'expo') { q.a = Math.round(q.a); q.b = Math.round(q.b); }   // valeurs affichées dans la formule = valeurs calculées
  const f = (x) => (id === 'hb' ? q.a + q.b * Math.pow(x, q.c) : id === 'casson' ? Math.pow(Math.sqrt(q.a) + Math.sqrt(q.b * x), 2) : id === 'bingham' ? q.a + q.b * x : q.a - q.b * Math.exp(-q.c * x));
  const seuil = f(0);
  if (!Number.isFinite(seuil) || !g.every((x) => Number.isFinite(f(x)))) return null;
  const ecart = Math.sqrt(g.reduce((s, x, i) => s + (f(x) - t[i]) ** 2, 0) / g.length);
  return { id, f, seuil, q, ecart };
}
export const AJUSTEMENTS = Object.fromEntries(MODELES.map((m) => [m.id, ajusterModele(m.id, G_MES, T_MES)]));
