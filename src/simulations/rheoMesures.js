// ====================================================================================
//  Lecture des mesures d'un viscosimètre (ex. Lamy RM 100+, export .xlsx ou .csv à deux lignes d'en-tête : noms puis unités)
//  ou d'un tableau collé (deux colonnes γ̇ et τ, avec ou sans titres). Modèle pur, testé par rheoMesures.test.mjs.
//  Rampe aller-retour : l'aller va jusqu'au premier palier de gradient maximal, le retour suit ; les points du retour sont rangés
//  en face du gradient de l'aller qui leur est égal (à 1 % près). Plusieurs mesures par palier : voir lireMesuresRheo.
// ====================================================================================
const num = s => {
  if (typeof s === 'number') return s;
  const t = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.');
  return /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t) ? Number(t) : NaN;
};
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Feuille du tableur importée ({ c: { A1: '…' } }) → tableau de lignes
export function lignesDeFeuille(f) {
  const L = [];
  for (const [a, v] of Object.entries((f && f.c) || {})) {
    const m = /^([A-Z]+)(\d+)$/.exec(a); if (!m) continue;
    let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64;
    const l = Number(m[2]) - 1; (L[l] = L[l] || [])[c - 1] = v;
  }
  return Array.from({ length: L.length }, (_, i) => L[i] || []);
}

// Lignes → { g, aller, retour, nAller, nRetour, nMesures, ignores, colG, colT } ou { erreur }
// Le viscosimètre enregistre souvent PLUSIEURS mesures par palier de gradient (2 par palier, davantage au sommet de la rampe).
// Les mesures consécutives au même gradient (à 1 % près) forment un palier ; on retient la DERNIÈRE mesure de chaque palier
// (régime le plus stabilisé). Au palier du sommet : la première mesure clôt l'aller, la dernière ouvre le retour.
export function lireMesuresRheo(lignes) {
  let iG = -1, iT = -1, debut = 0;
  for (let l = 0; l < Math.min(lignes.length, 10); l++) {
    const r = lignes[l] || [];
    const g = r.findIndex(x => /gradient|cisaillement|shear|γ|ɣ|gamma/.test(norm(x)));
    const t = r.findIndex(x => /contrainte|stress|τ|tau/.test(norm(x)));
    if (g >= 0 && t >= 0) { iG = g; iT = t; debut = l + 1; break; }
  }
  if (iG < 0) { iG = 0; iT = 1; debut = 0; }   // pas de titres : deux colonnes γ̇ puis τ
  const pts = [];
  let ignores = 0;
  for (let l = debut; l < lignes.length; l++) {
    const r = lignes[l] || []; const g = num(r[iG]), t = num(r[iT]);
    if (Number.isFinite(g) && Number.isFinite(t)) { if (g > 0 && t > 0) pts.push([g, t]); else ignores++; }
    else if (Number.isFinite(g) || Number.isFinite(t)) ignores++;   // ligne de titres ou d'unités : ignorée sans le signaler
  }
  if (pts.length < 3) return { erreur: 'Moins de 3 points lus. Il faut une colonne de gradient (« Gradient » ou « γ̇ », en s⁻¹) et une colonne de contrainte (« Contrainte » ou « Tau », en Pa), ou deux colonnes de nombres γ̇ puis τ.' };
  const meme = (a, b) => Math.abs(a / b - 1) <= 0.01;
  const paliers = [];   // { g, premier, dernier, n }
  pts.forEach(([g, t]) => { const p = paliers[paliers.length - 1]; if (p && meme(g, p.g)) { p.dernier = t; p.n++; } else paliers.push({ g, premier: t, dernier: t, n: 1 }); });
  let iMax = 0; paliers.forEach((p, i) => { if (p.g > paliers[iMax].g * (1 + 1e-9)) iMax = i; });
  const montee = paliers.slice(0, iMax + 1), descente = paliers.slice(iMax + 1);
  for (let i = 1; i < montee.length; i++) if (!(montee[i].g > montee[i - 1].g)) return { erreur: 'À l’aller, le gradient doit augmenter d’un palier à l’autre.' };
  const g = montee.map(p => p.g), taus = montee.map((p, i) => i === iMax ? p.premier : p.dernier), retour = g.map(() => null);
  let nRetour = 0;
  const sommet = paliers[iMax];
  if (sommet.n > 1) { retour[iMax] = sommet.dernier; nRetour++; }
  descente.forEach(({ g: gr, dernier: t }) => { const k = g.findIndex(x => meme(x, gr)); if (k >= 0 && retour[k] == null) { retour[k] = t; nRetour++; } else ignores++; });
  return { g, aller: taus, retour, nAller: g.length, nRetour, nMesures: pts.length, ignores, colG: iG, colT: iT };
}
