// Modèle de la sim 371 « Mesurer et évaluer l'incertitude » (1STL, SPCL). Fonctions pures : statistiques d'une série (type A), notice constructeur (type B), critère de compatibilité.
// Hypothèses : mesures indépendantes ; u(x̄) = s/√n (n ≥ 2) ; intervalle d'une notice à loi uniforme : u = a/√3 ; valeur de référence supposée exacte ;
// compatibilité : |x − x_réf| < 2 u (convention retenue pour la simulation).
export const NB = ' '; // espace insécable fine
export const nbf = (v, d = 2) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const lireNb = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.').replace('−', '-'));
export const moyenne = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
export const ecartType = xs => { if (xs.length < 2) return NaN; const m = moyenne(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - m) * (x - m), 0) / (xs.length - 1)); };
export const uMoyenne = xs => ecartType(xs) / Math.sqrt(xs.length);
export const stats = xs => ({ n: xs.length, m: moyenne(xs), s: ecartType(xs), u: uMoyenne(xs), min: Math.min(...xs), max: Math.max(...xs) });
export const compatible = (x, ref, u) => Math.abs(x - ref) < 2 * u;
export const verdict = (x, ref, u) => { const e = Math.abs(x - ref), r = e / u; return { ecart: e, rapport: r, ok: e < 2 * u }; };
// notice « ± (p % de la lecture + n digits) », q = valeur d'un digit (quantum de l'affichage sur le calibre)
export const demiEtendueNotice = (lecture, pct, nDigits, q) => pct / 100 * Math.abs(lecture) + nDigits * q;
export const uTypeB = a => a / Math.sqrt(3);
// erreur de lecture sur une graduation d : demi-étendue d/2, u = d / (2√3)
export const demiEtendueLecture = d => d / 2;
export const uLecture = d => uTypeB(demiEtendueLecture(d));
// générateur pseudo-aléatoire reproductible (mulberry32) et loi normale (Box-Muller)
export const rng = graine => { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
// série simulée : valeur de référence + défaut de justesse + dispersion, arrondie à la résolution q
export const serie = ({ ref, biais = 0, sigma = 0.03, n = 8, q = 0.01, graine = 1 }) => { const r = rng(graine); return Array.from({ length: n }, () => Math.round((ref + biais + sigma * gauss(r)) / q) * q).map(v => Number(v.toFixed(6))); };
// séries du parcours guidé (valeurs choisies à la main, pH-mètre dans une solution tampon certifiée à 4,00)
export const REF_PH = 4.00;
export const SERIE_A = [4.06, 4.03, 4.07, 4.05, 4.04, 4.08, 4.05, 4.06]; // fidèle, pas juste
export const SERIE_B = [3.93, 4.08, 3.97, 4.06, 4.01, 3.92, 4.05, 3.98]; // juste, pas fidèle
// conductimètre : lecture et notice
export const COND = { L: 146.3, ref: 147.0, pct: 1.5, nd: 2, q: 0.1, calibreL: 146, q2: 1 };
// parcours 3 « Comparer deux méthodes » : durée de chute d'une bille lâchée de 1,00 m (valeurs inventées, annoncées dans les hypothèses)
// référence : durée mesurée image par image avec une caméra rapide ; méthode 1 : chronomètre à main (centième) ; méthode 2 : électroaimant + capteur de choc + chronomètre électronique (millième),
// avec un retard au lâcher dû à l'aimantation résiduelle (erreur systématique de +0,013 s)
export const CHUTE = { ref: 0.452, h: 1.00, n: 20,
  m1: { ref: 0.452, biais: 0.002, sigma: 0.035, n: 20, q: 0.01, graine: 78 },
  m2: { ref: 0.452, biais: 0.013, sigma: 0.002, n: 20, q: 0.001, graine: 3 } };
export const SERIE_M1 = serie(CHUTE.m1), SERIE_M2 = serie(CHUTE.m2);
