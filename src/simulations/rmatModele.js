// ====================================================
//  Modèle de la simulation 449 « Résistance mécanique : courbe de traction, module élastique et dureté » (BTS Métiers de la chimie, Formulation).
//  Essai de traction conventionnel : éprouvette de longueur utile L₀ et de section initiale S₀ ;
//    contrainte σ = F / S₀ (MPa = N/mm²), déformation ε = ΔL / L₀ (sans unité, souvent en %), loi de Hooke σ = E·ε dans le domaine élastique.
//  COURBES SIMPLIFIÉES, par morceaux, à partir de valeurs usuelles arrondies (ordres de grandeur des tables de matériaux) :
//    • « fragile » : droite σ = E·ε jusqu’à la rupture ;
//    • « ductile » : droite jusqu’à la limite d’élasticité σE, domaine plastique jusqu’au maximum σm (résistance à la traction),
//      puis striction (la contrainte conventionnelle baisse) jusqu’à la rupture (allongement à la rupture εR) ;
//    • « élastomère » : grande déformation réversible jusqu’à la rupture (hystérésis négligée).
//  Polymères : trois états selon l’écart à la température de transition vitreuse Tg (seuil de ± 15 °C choisi, simplification) :
//    vitreux (T < Tg − 15 °C), zone de transition, caoutchoutique (T > Tg + 15 °C). Un métal n’a pas de transition vitreuse.
//  Dureté Shore (duromètre) : l’indenteur dépasse de 2,5 mm ; lecture H = 100 − p / 0,025 mm (p : enfoncement en mm) ;
//    Shore A pour les matériaux souples, Shore D pour les rigides ; valeurs Shore indicatives.
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

// nombre lisible : 3 chiffres significatifs au plus, espace des milliers
export const nbs = v => {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v), d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  const t = Number(v.toFixed(d)).toString().replace('.', ',');
  const [ent, dec] = t.split(',');
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (dec ? `,${dec}` : '');
};

export const L0 = 50;            // longueur utile de l’éprouvette (mm)
export const S0 = 40;            // section initiale (mm²) : 10 mm × 4 mm
export const TEMPERATURES = [-40, 20, 100];

// E et σ en MPa ; ε sans unité (0,01 = 1 %)
export const MATERIAUX = {
  acier: { nom: 'acier doux', court: 'acier', Tg: null, couleur: '#475569',
    etats: { unique: { type: 'ductile', E: 210000, sE: 250, sm: 400, em: 0.20, eR: 0.30, sR: 300, A: null, D: null } }, vickers: 130 },
  ps: { nom: 'polystyrène (PS)', court: 'PS', Tg: 100, couleur: '#0369a1',
    etats: { vitreux: { type: 'fragile', E: 3200, sR: 45, A: 100, D: 85 },
      transition: { type: 'ductile', E: 300, sE: 8, sm: 10, em: 0.08, eR: 0.60, sR: 7, A: 95, D: 48 },
      caout: { type: 'elasto', E: 3, sR: 9, eR: 3, A: 55, D: 12 } } },
  pvc: { nom: 'PVC rigide', court: 'PVC rigide', Tg: 80, couleur: '#7c3aed',
    etats: { vitreux: { type: 'ductile', E: 3000, sE: 45, sm: 52, em: 0.04, eR: 0.40, sR: 40, A: 100, D: 80 },
      transition: { type: 'ductile', E: 200, sE: 6, sm: 9, em: 0.10, eR: 1.2, sR: 8, A: 92, D: 45 },
      caout: { type: 'elasto', E: 4, sR: 10, eR: 2.5, A: 78, D: 28 } } },
  pvcp: { nom: 'PVC plastifié', court: 'PVC plastifié', Tg: -10, couleur: '#15803d',
    etats: { vitreux: { type: 'ductile', E: 2000, sE: 35, sm: 40, em: 0.03, eR: 0.10, sR: 38, A: 99, D: 65 },
      transition: { type: 'ductile', E: 100, sE: 5, sm: 12, em: 0.5, eR: 1.5, sR: 11, A: 90, D: 40 },
      caout: { type: 'elasto', E: 6, sR: 18, eR: 3, A: 80, D: 30 } } },
  caou: { nom: 'caoutchouc vulcanisé', court: 'caoutchouc', Tg: -60, couleur: '#b45309',
    etats: { vitreux: { type: 'fragile', E: 2500, sR: 50, A: 100, D: 80 },
      transition: { type: 'ductile', E: 80, sE: 4, sm: 8, em: 0.4, eR: 1.5, sR: 7, A: 90, D: 40 },
      caout: { type: 'elasto', E: 2, sR: 20, eR: 6, A: 60, D: 15 } } },
};
export const ORDRE_MAT = ['acier', 'ps', 'pvc', 'pvcp', 'caou'];
export const NOM_ETAT = { vitreux: 'vitreux (T < Tg)', transition: 'au voisinage de Tg', caout: 'caoutchoutique (T > Tg)', unique: 'métal' };

export function nomEtat(mat, T) {
  const m = MATERIAUX[mat];
  if (m.Tg == null) return 'unique';
  const d = T - m.Tg;
  return d < -15 ? 'vitreux' : d > 15 ? 'caout' : 'transition';
}
// paramètres complets d’un matériau à une température
export function etat(mat, T = 20) {
  const k = nomEtat(mat, T), p = MATERIAUX[mat].etats[k];
  const q = { ...p, etat: k };
  if (p.type === 'fragile') { q.eR = p.sR / p.E; q.sm = p.sR; q.sE = null; q.em = q.eR; }
  if (p.type === 'elasto') { q.sm = p.sR; q.sE = null; q.em = p.eR; q.a = (p.sR / (p.E * p.eR) - 1) / (p.eR * p.eR); }
  if (p.type === 'ductile') q.eE = p.sE / p.E;
  return q;
}
// contrainte conventionnelle σ (MPa) pour une déformation ε (sans unité) en charge ; NaN au-delà de la rupture
export function sigma(q, e) {
  if (!(e >= 0)) return 0;
  if (e > q.eR + 1e-12) return NaN;
  if (q.type === 'fragile') return q.E * e;
  if (q.type === 'elasto') return q.E * e * (1 + q.a * e * e);
  if (e <= q.eE) return q.E * e;
  if (e <= q.em) { const u = (e - q.eE) / (q.em - q.eE); return q.sE + (q.sm - q.sE) * (1 - (1 - u) * (1 - u)); }
  const v = (e - q.em) / (q.eR - q.em); return q.sm - (q.sm - q.sR) * v * v;
}
// déformation permanente après décharge depuis ε (sans unité) : décharge parallèle à la droite élastique (ductile) ; retour à 0 sinon
export function residuelle(q, e) {
  if (q.type !== 'ductile' || e <= q.eE) return 0;
  return Math.max(0, e - sigma(q, e) / q.E);
}
export function domaine(q, e) {
  if (e > q.eR + 1e-12) return 'rupture';
  if (q.type !== 'ductile') return 'élastique';
  if (e <= q.eE) return 'élastique';
  return e <= q.em ? 'plastique' : 'striction';
}
// courbe complète (points ε, σ) jusqu’à εmax (≤ εR)
export function courbe(q, eMax = q.eR, n = 240) {
  const fin = Math.min(eMax, q.eR), pts = [];
  // points serrés au début pour bien voir la droite élastique
  for (let i = 0; i <= n; i++) { const e = fin * Math.pow(i / n, 1.6); pts.push({ e, s: sigma(q, e) }); }
  if (q.type === 'ductile' && q.eE < fin) pts.push({ e: q.eE, s: q.sE });
  if (q.type === 'ductile' && q.em < fin) pts.push({ e: q.em, s: q.sm });
  return pts.sort((a, b) => a.e - b.e);
}
// grandeurs lues sur la courbe
export const grandeurs = q => ({ E: q.E, sE: q.sE, sm: q.sm, eR: q.eR, sR: q.sR });
// comportement
export function comportement(q) {
  if (q.type === 'fragile') return 'fragile';
  if (q.type === 'elasto') return 'élastomère';
  return 'ductile';
}

// ---------- calculs de base ----------
export const sigmaDeF = (F, S = S0) => F / S;                  // N et mm² → MPa
export const epsDeDL = (dL, L = L0) => dL / L;
export const moduleE = (F, dL, S = S0, L = L0) => (F / S) / (dL / L); // MPa
// parcours : éprouvette de PVC rigide, 10 mm × 4 mm, L₀ = 50 mm
export const PARC = { F: 1200, dL: 0.5, F2: 2080 };
export const parcSigma = () => sigmaDeF(PARC.F);              // 30 MPa
export const parcE = () => moduleE(PARC.F, PARC.dL) / 1000;   // 3,0 GPa

// ---------- dureté Shore ----------
export const P_MAX = 2.5;                                       // course de l’indenteur (mm)
export const enfoncement = H => (100 - H) * P_MAX / 100;        // mm
export const lectureShore = p => 100 - p / (P_MAX / 100);
// échelle conseillée : A si D < 20, D si A > 90 ; null pour un métal (Vickers)
export function shore(mat, T, echelle) {
  const q = etat(mat, T);
  if (q.A == null) return { ok: false, metal: true, H: null };
  const H = echelle === 'A' ? q.A : q.D;
  const hors = echelle === 'A' ? H > 90 : H < 20;
  return { ok: !hors, metal: false, H, hors };
}

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « module » : F et ΔL lus dans le domaine élastique, section a × b, L₀ ; réponse E (GPa) calculée avec les valeurs affichées
export function tirageModule(r) {
  const E = pick(r, [1200, 1600, 2000, 2400, 2800, 3200, 3600]), a = pick(r, [10, 12, 15]), b = pick(r, [2, 4, 5]), L = pick(r, [50, 80, 100]);
  const eps = pick(r, [0.004, 0.005, 0.006, 0.008]);
  const S = a * b, F = Math.round(E * eps * S / 10) * 10, dL = Math.round(eps * L * 100) / 100;
  return { a, b, S, L, F, dL, vrai: moduleE(F, dL, S, L) / 1000 };
}
// défi « lecture » : courbe ductile tirée au hasard, on lit σm (MPa) et εR (%)
export function tirageLecture(r) {
  const E = pick(r, [1500, 2000, 2500, 3000]), sm = pick(r, [30, 35, 40, 45, 50, 55, 60]), sE = Math.round(sm * pick(r, [0.8, 0.85, 0.9]));
  const em = pick(r, [0.04, 0.05, 0.06]), eR = pick(r, [0.15, 0.2, 0.25, 0.3, 0.4, 0.5]), sR = Math.round(sm * pick(r, [0.7, 0.8, 0.85]));
  const q = { type: 'ductile', E, sE, sm, em, eR, sR, eE: sE / E };
  return { q, vraiSm: sm, vraiER: eR * 100 };
}
