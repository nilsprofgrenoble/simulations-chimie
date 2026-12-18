// ====================================================
//  Modèle de la simulation 446 « Suivi cinétique : loi de vitesse, constante de vitesse et loi d’Arrhenius » (BTS Métiers de la chimie, Synthèse).
//  Réaction : saponification de l’éthanoate d’éthyle par les ions hydroxyde, en solution aqueuse :
//     CH₃COOC₂H₅ + HO⁻ → CH₃COO⁻ + C₂H₅OH        loi de vitesse v = k·[E]·[HO⁻] (ordre 1 par rapport à chaque réactif)
//  Valeurs : k(25 °C) = 0,11 L·mol⁻¹·s⁻¹ et Ea = 45 kJ/mol sont des ordres de grandeur de la littérature (valeurs publiées
//  d’environ 0,10 à 0,12 L·mol⁻¹·s⁻¹ à 25 °C et de 40 à 50 kJ/mol ; travaux pratiques classiques de cinétique par conductimétrie).
//  Conductivités ioniques molaires limites à 25 °C (S·cm²·mol⁻¹, tables usuelles) : Na⁺ 50,1 ; HO⁻ 198 ; CH₃COO⁻ 40,9.
//  Loi intégrée exacte (pas d’approximation) : si a = [E]₀ et b = [HO⁻]₀ (a ≠ b), x(t) = a·b·(r − 1) / (r·a − b) avec r = exp((a − b)·k·t).
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => {
  if (!Number.isFinite(v)) return '—';
  const s = Number(v).toFixed(d).replace('.', ',').replace('-', '−');
  return s.replace(/^(−?\d+)(\d{3})(?=,|$)/, `$1${NB}$2`);
};
// écriture avec n chiffres significatifs (virgule décimale), sans notation scientifique pour 1e-4 ≤ |v| < 1e5
export const cs = (v, n = 2) => {
  if (!Number.isFinite(v) || v === 0) return Number.isFinite(v) ? '0' : '—';
  const e = Math.floor(Math.log10(Math.abs(v))), d = Math.max(0, n - 1 - e);
  return nbf(Number(v.toPrecision(n)), d);
};

export const R = 8.314;                 // J·K⁻¹·mol⁻¹
export const K25 = 0.11;                // L·mol⁻¹·s⁻¹ à 25 °C
export const EA = 45000;                // J/mol
export const LAMBDA = { Na: 50.1, HO: 198, AcO: 40.9 };   // S·cm²·mol⁻¹
export const LN2 = Math.log(2);

export const kelvin = Tc => Tc + 273.15;
// constante de vitesse (L·mol⁻¹·s⁻¹) à la température Tc (°C), loi d’Arrhenius ; Ea en J/mol
export const kDe = (Tc, Ea = EA, k25 = K25) => k25 * Math.exp(-Ea / R * (1 / kelvin(Tc) - 1 / kelvin(25)));

// avancement volumique x(t) (mol/L) ; a = [E]₀, b = [HO⁻]₀ (mol/L), k (L·mol⁻¹·s⁻¹), t (s)
export function avancement(a, b, k, t) {
  if (!(a > 0) || !(b > 0) || !(k > 0) || !(t > 0)) return 0;
  if (Math.abs(a - b) < 1e-12) return a * a * k * t / (1 + a * k * t);
  const r = Math.exp((a - b) * k * t);
  if (!Number.isFinite(r)) return Math.min(a, b);
  const x = a * b * (r - 1) / (r * a - b);
  return Math.max(0, Math.min(Math.min(a, b), x));
}
export const ho = (a, b, k, t) => b - avancement(a, b, k, t);
export const ester = (a, b, k, t) => a - avancement(a, b, k, t);

// date à laquelle il reste la fraction f (0 < f < 1) des ions hydroxyde (réactif limitant b < a)
export function tFraction(a, b, k, f) {
  if (!(f > 0 && f < 1) || !(k > 0) || !(a > 0) || !(b > 0)) return NaN;
  if (Math.abs(a - b) < 1e-12) return (1 / f - 1) / (a * k);
  return Math.log((a - b + b * f) / (a * f)) / ((a - b) * k);
}
export const tDemi = (a, b, k) => tFraction(a, b, k, 0.5);

// conductivité (mS/cm) : σ = Σ λ·c, λ en S·cm²·mol⁻¹, c en mol/L (σ en mS/cm = Σ λ·c)
export const sigma = (a, b, k, t) => { const x = avancement(a, b, k, t); return LAMBDA.Na * b + LAMBDA.HO * (b - x) + LAMBDA.AcO * x; };
// [HO⁻] déduite de la conductivité (relation affine entre σ et l’avancement)
export const hoDeSigma = (s, b) => b * (s - (LAMBDA.Na + LAMBDA.AcO) * b) / ((LAMBDA.HO - LAMBDA.AcO) * b);

// constante apparente (dégénérescence de l’ordre, ester en large excès) : k_app = k·[E]₀ (s⁻¹)
export const kApp = (k, a) => k * a;

// série de points (t en s, [HO⁻] en mol/L) de 0 à tMax
export function courbe(a, b, k, tMax, n = 120) {
  return Array.from({ length: n + 1 }, (_, i) => { const t = tMax * i / n; return { t, c: ho(a, b, k, t) }; });
}

// énergie d’activation d’après deux points (Tc en °C, k)
export const eaDeDeux = (T1, k1, T2, k2) => R * Math.log(k2 / k1) / (1 / kelvin(T1) - 1 / kelvin(T2));
// pente et ordonnée de la droite des moindres carrés y = p·x + o
export function droite(pts) {
  const n = pts.length; if (n < 2) return null;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n, my = pts.reduce((s, p) => s + p.y, 0) / n;
  const sxx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0); if (!(sxx > 0)) return null;
  const p = pts.reduce((s, q) => s + (q.x - mx) * (q.y - my), 0) / sxx;
  return { p, o: my - p * mx };
}

// ---------- vu de près : fréquence des chocs et part des chocs efficaces (illustratif) ----------
// vitesse moyenne des entités ∝ √T (théorie cinétique) ; part efficace réelle = exp(−Ea / (R·T)) (≈ 1 choc sur 10⁸ à 25 °C) :
// l’animation la multiplie par un facteur d’échelle (annoncé dans les hypothèses).
export const vitesseRel = Tc => Math.sqrt(kelvin(Tc) / kelvin(25));
export const partEfficace = (Tc, Ea = EA) => Math.exp(-Ea / (R * kelvin(Tc)));

// ---------- conditions de l’exploration ----------
export const LISTE_T = [15, 20, 25, 30, 35, 40, 45];
export const LISTE_E = [0.025, 0.05, 0.1, 0.2];
export const LISTE_HO = [0.005, 0.01];

// ---------- parcours ----------
export const PARC = { a: 0.1, b: 0.005, T: 25 };
export const parcK = () => kDe(PARC.T);
export const parcT12 = () => tDemi(PARC.a, PARC.b, parcK());

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « loi de vitesse » : lire t½, puis k ou la durée pour transformer 99 % des ions hydroxyde
export function tirageLoi(r) {
  const T = pick(r, [15, 20, 25, 30, 35]), a = pick(r, [0.05, 0.1, 0.2]), b = 0.005, k = kDe(T);
  const t12 = tDemi(a, b, k), cible = pick(r, ['k', 'duree']);
  return { T, a, b, k, t12, cible };
}
// réponse attendue à partir du t½ LU (lecture juste) : k = ln 2 / (t½·[E]₀) ; durée = ln(100) / k_app = ln(100)·t½ / ln 2 (en min)
export const reponseLoi = (d, t12lu = d.t12) => d.cible === 'k' ? LN2 / (t12lu * d.a) : Math.log(100) * t12lu / LN2 / 60;
// défi « Arrhenius » : réaction fictive, quatre constantes mesurées ; l’élève trouve Ea (kJ/mol)
export function tirageArr(r) {
  const Ea = pick(r, [40, 50, 55, 60, 70, 80]) * 1000, k25 = pick(r, [0.012, 0.03, 0.08, 0.25]);
  const Ts = [20, 30, 40, 50];
  const pts = Ts.map(T => ({ T, k: Number(kDe(T, Ea, k25).toPrecision(3)) }));
  const d = droite(pts.map(p => ({ x: 1 / kelvin(p.T), y: Math.log(p.k) })));
  return { Ea, k25, pts, vrai: -d.p * R / 1000 };
}
