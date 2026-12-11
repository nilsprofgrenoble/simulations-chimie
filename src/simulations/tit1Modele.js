// Modèle de la simulation 411 « Titrage direct : équivalence, courbe pH-métrique et choix de la méthode » (première STL, SPCL).
// Acide (faible ou fort) titré par une solution d'hydroxyde de sodium (soude), réaction support totale : AH + HO⁻ → A⁻ + H₂O.
// pH calculé par la conservation des charges (eau comprise), solutions diluées à 25 °C : activités = concentrations.
export const NB = ' ';
export const KE = 1.0e-14;
export const VMAX = 25; // mL : capacité de la burette
export const nbf = (v, d) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const sci = (v, d = 1) => {
  if (!Number.isFinite(v) || v <= 0) return '—';
  const e = Math.floor(Math.log10(v) + 1e-12), m = v / 10 ** e;
  const mm = Number(m.toFixed(d)); if (mm >= 10) return sci(v * 1.0000001, d);
  return `${nbf(mm, d)} × 10${String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`;
};

// Acides proposés (pKa usuels à 25 °C arrondis au dixième ; null = acide fort)
export const ACIDES = [
  { id: 'lactique', nom: 'acide lactique', f: 'C₃H₆O₃', AH: 'C₃H₆O₃', A: 'C₃H₅O₃⁻', pKa: 3.9 },
  { id: 'methanoique', nom: 'acide méthanoïque', f: 'HCOOH', AH: 'HCOOH', A: 'HCOO⁻', pKa: 3.8 },
  { id: 'propanoique', nom: 'acide propanoïque', f: 'C₂H₅COOH', AH: 'C₂H₅COOH', A: 'C₂H₅COO⁻', pKa: 4.9 },
  { id: 'ammonium', nom: 'ion ammonium', f: 'NH₄⁺', AH: 'NH₄⁺', A: 'NH₃', pKa: 9.2 },
  { id: 'nitrique', nom: 'acide nitrique', f: 'HNO₃', AH: 'H₃O⁺', A: 'H₂O', pKa: null },
];
export const acide = id => ACIDES.find(a => a.id === id) || ACIDES[0];

// Indicateurs colorés : zone de virage [a, b], teinte acide et teinte basique
export const INDICATEURS = [
  { id: 'aucun', nom: 'sans indicateur', a: null, b: null, ca: '#f8fafc', cb: '#f8fafc' },
  { id: 'bbp', nom: 'bleu de bromophénol', a: 3.0, b: 4.6, ca: '#fde047', cb: '#6d28d9' },
  { id: 'rm', nom: 'rouge de méthyle', a: 4.2, b: 6.2, ca: '#ef4444', cb: '#facc15' },
  { id: 'bbt', nom: 'bleu de bromothymol', a: 6.0, b: 7.6, ca: '#facc15', cb: '#2563eb' },
  { id: 'php', nom: 'phénolphtaléine', a: 8.2, b: 10.0, ca: '#f8fafc', cb: '#ec4899' },
  { id: 'jar', nom: 'jaune d’alizarine R', a: 10.1, b: 12.0, ca: '#fde047', cb: '#dc2626' },
];
export const indicateur = id => INDICATEURS.find(i => i.id === id) || INDICATEURS[0];

const hex = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
const mix = (c1, c2, t) => { const a = hex(c1), b = hex(c2); return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, '0')).join(''); };
// Teinte de la solution : proportion de forme basique de l'indicateur (pKa indicateur au milieu de la zone)
export function teinte(pH, ind) {
  const I = typeof ind === 'string' ? indicateur(ind) : ind;
  if (I.a == null || !Number.isFinite(pH)) return '#e0f2fe';
  const pKi = (I.a + I.b) / 2, frac = 1 / (1 + 10 ** (pKi - pH));
  return mix(I.ca, I.cb, frac);
}
// Zone de l'indicateur où se trouve un pH : 'acide' (avant la zone), 'zone' (dans la zone de virage), 'basique' (après)
export function cote(pH, ind) { const I = typeof ind === 'string' ? indicateur(ind) : ind; if (I.a == null) return null; return pH < I.a ? 'acide' : pH > I.b ? 'basique' : 'zone'; }

// pH du mélange : Ca (mol/L), Va et Vb (mL), Cb (mol/L), pKa (null = acide fort)
export function pH({ Ca, Va, Cb, Vb, pKa }) {
  const Vt = Va + Vb; if (!(Vt > 0) || !(Ca >= 0) || !(Cb >= 0) || !(Vb >= 0)) return NaN;
  const Na = Cb * Vb / Vt, Ct = Ca * Va / Vt;
  const Ka = pKa == null ? null : 10 ** -pKa;
  const f = lh => { const h = 10 ** lh, A = Ka == null ? Ct : Ct * Ka / (Ka + h); return Na + h - A - KE / h; };
  let lo = -14.5, hi = 1; // log10 h
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return -(lo + hi) / 2;
}
export const volumeEquivalence = ({ Ca, Va, Cb }) => (Cb > 0 ? Ca * Va / Cb : NaN);

// Courbe pH = f(Vb), pas en mL
export function courbe(p, Vfin = VMAX, pas = 0.1) {
  const pts = []; const n = Math.round(Vfin / pas);
  for (let k = 0; k <= n; k++) { const Vb = Math.round(k * pas * 1000) / 1000; pts.push([Vb, pH({ ...p, Vb })]); }
  return pts;
}
// Dérivée dpH/dV (différences centrées) : [V, dpH/dV]
export function derivee(pts) {
  const d = [];
  for (let k = 1; k < pts.length - 1; k++) d.push([pts[k][0], (pts[k + 1][1] - pts[k - 1][1]) / (pts[k + 1][0] - pts[k - 1][0])]);
  return d;
}
export function vMaxDerivee(pts) { const d = derivee(pts); let m = d[0]; for (const x of d) if (x[1] > m[1]) m = x; return m[0]; }

// Quantités (mmol) dans le milieu réactionnel, réaction totale AH + HO⁻ → A⁻ + H₂O
export function quantites({ Ca, Va, Cb, Vb }) {
  const n0 = Ca * Va, nB = Cb * Vb; // mol/L × mL = mmol
  if (nB <= n0) return { n0, nB, AH: n0 - nB, A: nB, OH: 0, Na: nB, xmax: nB, avant: nB < n0 - 1e-12, eq: Math.abs(nB - n0) < 1e-12 };
  return { n0, nB, AH: 0, A: n0, OH: nB - n0, Na: nB, xmax: n0, avant: false, eq: false };
}

// Générateur pseudo-aléatoire reproductible (séries des parcours) et loi normale (Box-Muller)
export function rng(graine) { let s = graine >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + 0.5) / 4294967296; }; }
export function normale(r) { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
export const moyenne = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
export const ecartType = xs => { const m = moyenne(xs); return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1)); };

// Séries de volumes équivalents obtenues par 10 binômes (lectures arrondies à 0,05 mL pour la burette)
// pH-métrique : peu dispersée ; indicateur coloré : virage perçu un peu tard et plus ou moins tôt selon l'œil.
export function series(VE, graine = 411, n = 10) {
  const r = rng(graine), rond = v => Math.round(v * 20) / 20;
  const ph = [], ind = [];
  for (let k = 0; k < n; k++) { ph.push(rond(VE + 0.05 * normale(r))); ind.push(rond(VE + 0.10 + 0.15 * normale(r))); }
  return { ph, ind };
}
export const stats = xs => { const m = moyenne(xs), s = ecartType(xs), u = s / Math.sqrt(xs.length); return { n: xs.length, m, s, u }; };

// Défi : un acide faible inconnu de concentration inconnue
export function tirageDefi(r = Math.random) {
  const pKa = Math.round((3.4 + r() * 1.6) * 10) / 10;            // 3,4 à 5,0
  const Va = [10.0, 20.0][Math.floor(r() * 2)];
  const Cb = 0.100;
  const VE = Math.round((9 + r() * 12) * 10) / 10;                   // 9,0 à 21,0 mL
  const Ca = Cb * VE / Va;
  return { pKa, Va, Cb, Ca, VE };
}
