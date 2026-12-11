// Modèle de la simulation 424 « Cinétique : vitesse, temps de demi-réaction et catalyse » (première STL, PCM).
// Réaction suivie : décoloration du cristal violet par les ions hydroxyde, CV⁺(aq) + HO⁻(aq) → CVOH(aq), suivie par spectrophotométrie.
// Modèle (non affiché comme loi : la loi de vitesse est au programme de terminale) : [CV](t) = c₀ · exp(−k t),
// k proportionnel à [HO⁻] (en large excès) et croissant avec la température (loi d'Arrhenius, Ea ≈ 55 kJ/mol). Valeurs : ordres de grandeur.
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const C0 = 20;                  // µmol·L⁻¹ de cristal violet au départ
export const K_REF = 2.5e-3;           // s⁻¹ pour [HO⁻] = 0,010 mol·L⁻¹ à 25 °C
export const EA = 55000, R = 8.314;    // J/mol, J/(mol·K)

export function kDe(hoMol = 0.010, T = 25) {
  const h = Math.min(0.1, Math.max(0.001, hoMol)), Tk = Math.min(60, Math.max(0, T)) + 273.15;
  return K_REF * (h / 0.010) * Math.exp(-EA / R * (1 / Tk - 1 / 298.15));
}
export const conc = (t, k, c0 = C0) => c0 * Math.exp(-k * Math.max(0, t));        // réactif
export const produit = (t, k, c0 = C0) => c0 - conc(t, k, c0);                    // produit CVOH
export const vitesse = (t, k, c0 = C0) => k * conc(t, k, c0);                      // vitesse de disparition (µmol·L⁻¹·s⁻¹)
export const tDemi = k => Math.log(2) / k;
// tangente au point t : coupe l'axe des temps en t + 1/k (propriété de l'exponentielle)
export const tangente = (t, k, c0 = C0) => ({ t0: t, c: conc(t, k, c0), tFin: t + 1 / k, pente: -vitesse(t, k, c0) });
// tableau de mesures (arrondi à 3 chiffres significatifs, comme un tableur de TP)
export const arr3 = v => (v === 0 ? 0 : Number(v.toPrecision(3)));
export function tableau(k, dt = 60, n = 11, c0 = C0) { return Array.from({ length: n }, (_, i) => [i * dt, arr3(conc(i * dt, k, c0))]); }
export function vitesseApprochee(tab, i) {          // −(c(t+Δt) − c(t)) / Δt, à partir des valeurs affichées
  if (i < 0 || i >= tab.length - 1) return NaN;
  return -(tab[i + 1][1] - tab[i][1]) / (tab[i + 1][0] - tab[i][0]);
}

// ---------- catalyse : dismutation de l'eau oxygénée 2 H₂O₂ → 2 H₂O + O₂ ----------
export const CATAS = [
  { id: 'aucun', nom: 'sans catalyseur', phase: '—', type: null, kRel: 0.0002 },
  { id: 'fer', nom: 'ions fer(III) Fe³⁺ (solution)', phase: 'liquide (dissous)', type: 'homogène', kRel: 0.35 },
  { id: 'platine', nom: 'fil de platine', phase: 'solide', type: 'hétérogène', kRel: 0.6 },
  { id: 'catalase', nom: 'catalase (enzyme d’un extrait de pomme de terre)', phase: 'protéine', type: 'enzymatique', kRel: 1 },
];
export const cata = id => CATAS.find(c => c.id === id) || CATAS[0];
// volume de dioxygène dégagé (mL) au cours du temps pour 10 mL d'eau oxygénée, Vmax ≈ 50 mL ; k en min⁻¹
export const VMAX = 50;
export const volumeO2 = (tMin, c) => VMAX * (1 - Math.exp(-c.kRel * Math.max(0, tMin)));

// ---------- défis ----------
export function tirageDemi(R = Math.random) {
  const ho = [0.005, 0.010, 0.015, 0.020][Math.floor(R() * 4)], T = [15, 20, 25, 30, 35][Math.floor(R() * 5)];
  return { ho, T, k: kDe(ho, T), rep: '' };
}
export function diagDemi(d, x) {
  const v = tDemi(d.k);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Entrez une durée positive, en secondes.' };
  if (Math.abs(x - v) <= 0.1 * v) return { ok: true, msg: `✓ t½ ≈ ${Math.round(v)} s : la concentration vaut alors 10 µmol·L⁻¹, la moitié de 20 µmol·L⁻¹.` };
  if (Math.abs(x - 1 / d.k) <= 0.1 / d.k) return { ok: false, msg: 'Vous avez lu le point où la tangente à l’origine coupe l’axe des temps : cherchez plutôt la date où la concentration vaut la moitié de sa valeur initiale.' };
  if (Math.abs(x - 2 * v) <= 0.15 * v) return { ok: false, msg: 'À cette date, il ne reste qu’un quart du réactif : t½ correspond à la moitié.' };
  return { ok: false, msg: x > v ? 'Trop grand : à cette date, il reste moins de la moitié du réactif.' : 'Trop petit : à cette date, il reste plus de la moitié du réactif.' };
}
export const SITUATIONS = [
  { txt: 'Des ions fer(III) dissous accélèrent la décomposition de l’eau oxygénée en solution aqueuse.', bon: 'homogène' },
  { txt: 'Un fil de platine plongé dans l’eau oxygénée provoque un dégagement de dioxygène.', bon: 'hétérogène' },
  { txt: 'Un extrait de pomme de terre (catalase) fait mousser l’eau oxygénée.', bon: 'enzymatique' },
  { txt: 'Dans un pot catalytique, des gaz d’échappement réagissent au contact de grains de métal.', bon: 'hétérogène' },
  { txt: 'La salive contient l’amylase, une protéine qui accélère la dégradation de l’amidon.', bon: 'enzymatique' },
  { txt: 'Quelques gouttes d’acide sulfurique, dissous dans le mélange liquide, accélèrent une synthèse organique.', bon: 'homogène' },
  { txt: 'De la poudre de nickel accélère l’hydrogénation d’une huile (liquide) par le dihydrogène (gaz).', bon: 'hétérogène' },
  { txt: 'La lactase, une enzyme, accélère la dégradation du lactose du lait.', bon: 'enzymatique' },
];
export function tirageCata(R = Math.random, avant = null) { let k = Math.floor(R() * SITUATIONS.length); if (k === avant) k = (k + 1) % SITUATIONS.length; return { k, rep: '' }; }
export function diagCata(d) {
  const s = SITUATIONS[d.k];
  if (!d.rep) return { ok: false, msg: 'Choisissez un type de catalyse.' };
  if (d.rep === s.bon) return { ok: true, msg: s.bon === 'enzymatique' ? '✓ Enzymatique : le catalyseur est une enzyme (une protéine).' : s.bon === 'homogène' ? '✓ Homogène : catalyseur et réactifs dans la même phase.' : '✓ Hétérogène : catalyseur dans une autre phase que les réactifs (souvent un solide).' };
  if (s.bon === 'enzymatique') return { ok: false, msg: 'Regardez la nature du catalyseur : c’est une protéine (une enzyme).' };
  return { ok: false, msg: 'Comparez la phase du catalyseur (solide, liquide, gaz, dissous) à celle des réactifs.' };
}
