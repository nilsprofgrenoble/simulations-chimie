// Pont entre la page « Mesures Arduino en direct » (public/arduino-direct.html) et le tableur.
// La page dépose, dans le stockage du navigateur, une feuille par essai ; le tableur les reprend à son ouverture, une seule fois.
// Format : { v: 1, t: <date en ms>, titre, source?, feuilles: [{ nom, c: { A1: 'texte', … }, nl, nc, f?, w?, gx? }] }. Nombres écrits avec la virgule décimale, comme le tableur.
// Le même dépôt sert au simulateur de titrages (outil 436, source: 'simulation') : il ajoute la mise en forme (f), les largeurs (w)
// et un graphique tout prêt (gx). Ces champs sont facultatifs et vérifiés ; la page Arduino n'en envoie pas.
export const CLE_ARDUINO = 'arduino-vers-tableur-v1';
const VALIDITE_MS = 12 * 3600 * 1000;   // un dépôt plus ancien est ignoré (évite de voir réapparaître de vieilles mesures)
const ADRESSE = /^[A-Z]{1,2}[1-9][0-9]{0,3}$/;
const PLAGE = /^[A-Z]{1,2}[1-9][0-9]{0,3}:[A-Z]{1,2}[1-9][0-9]{0,3}$/;
const CLES_F = ['b', 'i', 'bg', 'fg', 'al'];
function formats(f) {
  const out = {};
  for (const [a, v] of Object.entries(f && typeof f === 'object' ? f : {})) {
    if (!ADRESSE.test(a) || !v || typeof v !== 'object') continue;
    const x = {}; for (const k of CLES_F) if (typeof v[k] === 'string' || typeof v[k] === 'number') x[k] = typeof v[k] === 'string' ? v[k].slice(0, 20) : v[k];
    if (Object.keys(x).length) out[a] = x;
  }
  return out;
}
function largeurs(w) {
  const out = {};
  for (const [k, v] of Object.entries(w && typeof w === 'object' ? w : {})) if (/^[0-9]{1,2}$/.test(k) && Number.isFinite(v)) out[k] = Math.max(30, Math.min(400, v));
  return out;
}
// Graphique : on ne garde que des champs connus, et des plages bien écrites
function graphiques(gx) {
  if (!Array.isArray(gx)) return [];
  return gx.slice(0, 4).filter(g => g && PLAGE.test(g.px) && Array.isArray(g.s)).map((g, i) => ({
    id: String(g.id || 'g' + i).slice(0, 20), x: Number(g.x) || 0, y: Number(g.y) || 0, w: Math.max(200, Math.min(1200, Number(g.w) || 480)), h: Math.max(160, Math.min(900, Number(g.h) || 340)),
    type: ['nuage', 'segments', 'lissee', 'histogramme'].includes(g.type) ? g.type : 'nuage', pts: g.pts !== false, ent: g.ent !== false, px: g.px,
    s: g.s.slice(0, 6).filter(r => r && PLAGE.test(r.p)).map(r => ({ p: r.p, axe: r.axe === 'd' ? 'd' : 'g', ms: [], ...(r.px && PLAGE.test(r.px) ? { px: r.px } : {}), ...(['nuage', 'segments', 'lissee'].includes(r.type) ? { type: r.type } : {}) })),
    titre: String(g.titre || '').slice(0, 80), tx: String(g.tx || '').slice(0, 40), ty: String(g.ty || '').slice(0, 40), res: !!g.res, logx: false, logy: false,
  })).filter(g => g.s.length);
}

// Lit puis efface le dépôt. Renvoie { titre, feuilles } ou null (rien à reprendre, dépôt périmé ou illisible).
export function reprendreMesuresArduino(stockage = (typeof window !== 'undefined' ? window.localStorage : null)) {
  let brut;
  try { brut = stockage && stockage.getItem(CLE_ARDUINO); } catch { return null; }
  if (!brut) return null;
  try { stockage.removeItem(CLE_ARDUINO); } catch { /* rien */ }
  try {
    const d = JSON.parse(brut);
    if (!d || d.v !== 1 || !Array.isArray(d.feuilles) || Date.now() - Number(d.t) > VALIDITE_MS) return null;
    const feuilles = d.feuilles.slice(0, 12).map(x => {
      const c = {};
      for (const [a, v] of Object.entries(x && x.c || {})) if (ADRESSE.test(a) && typeof v === 'string' && v !== '') c[a] = v.slice(0, 300);
      const w = largeurs(x && x.w), gx = graphiques(x && x.gx);
      return { nom: String(x && x.nom || 'Essai').slice(0, 30), c, f: formats(x && x.f), nl: Math.max(30, Math.min(1000, Number(x && x.nl) || 30)), nc: Math.max(8, Math.min(26, Number(x && x.nc) || 8)),
        ...(Object.keys(w).length ? { w } : {}), ...(gx.length ? { gx } : {}) };
    }).filter(x => Object.keys(x.c).length);
    return feuilles.length ? { titre: String(d.titre || '').slice(0, 80), source: d.source === 'simulation' ? 'simulation' : 'arduino', feuilles } : null;
  } catch { return null; }
}
