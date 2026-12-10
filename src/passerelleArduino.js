// Pont entre la page « Mesures Arduino en direct » (public/arduino-direct.html) et le tableur.
// La page dépose, dans le stockage du navigateur, une feuille par essai ; le tableur les reprend à son ouverture, une seule fois.
// Format : { v: 1, t: <date en ms>, titre, feuilles: [{ nom, c: { A1: 'texte', … }, nl, nc }] }. Nombres écrits avec la virgule décimale, comme le tableur.
export const CLE_ARDUINO = 'arduino-vers-tableur-v1';
const VALIDITE_MS = 12 * 3600 * 1000;   // un dépôt plus ancien est ignoré (évite de voir réapparaître de vieilles mesures)
const ADRESSE = /^[A-Z]{1,2}[1-9][0-9]{0,3}$/;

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
      return { nom: String(x && x.nom || 'Essai').slice(0, 30), c, f: {}, nl: Math.max(30, Math.min(1000, Number(x && x.nl) || 30)), nc: Math.max(8, Math.min(26, Number(x && x.nc) || 8)) };
    }).filter(x => Object.keys(x.c).length);
    return feuilles.length ? { titre: String(d.titre || '').slice(0, 80), feuilles } : null;
  } catch { return null; }
}
