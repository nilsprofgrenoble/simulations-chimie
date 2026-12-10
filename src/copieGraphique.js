// ═════════════════════════════════════════════════════════════════
//  COPIER UN GRAPHIQUE DU TABLEUR (Ctrl+C ou menu « Copier ») ET LE COLLER (Ctrl+V) DANS LE COMPTE RENDU (Texte)
//  Geste spontané des élèves (demande de Nils) : copier le graphique puis le coller dans leur document.
//  Le presse-papiers reçoit :
//   • du HTML portant la figure du site (attribut data-paillasse-fig, figure en JSON encodé en base64) : collée dans le Texte du site,
//     elle redevient une vraie figure (même rendu que « Au compte rendu ») ;
//   • une image PNG (quand le navigateur le permet) : collée dans Word, Google Docs, une messagerie… elle arrive en image ;
//   • un texte court (le nom du graphique) pour les logiciels qui ne prennent que du texte.
// ═════════════════════════════════════════════════════════════════
import { avecTaille } from './simulations/texteDoc.js';
export const MARQUE_FIG = 'data-paillasse-fig';
const versB64 = s => { const o = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < o.length; i += 0x8000) b += String.fromCharCode(...o.subarray(i, i + 0x8000)); return btoa(b); };
const depuisB64 = b => new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function htmlFigure(f, nom = '') {
  const img = f.k === 'img' ? `<img src="data:image/svg+xml;base64,${versB64(avecTaille(f.svg))}" alt="${esc(nom || 'Graphique')}">` : esc(nom || 'Figure');
  return `<div ${MARQUE_FIG}="${versB64(JSON.stringify({ ...f, leg: f.leg || nom || '' }))}">${img}</div>`;
}
// Figure copiée depuis le site, retrouvée dans le HTML collé (null sinon). La figure est ensuite re-contrôlée par figSure (texteDoc.js).
export function figureCollee(html) {
  const m = new RegExp(`${MARQUE_FIG}="([A-Za-z0-9+/=]+)"`).exec(String(html || ''));
  if (!m) return null;
  try { const f = JSON.parse(depuisB64(m[1])); return f && typeof f === 'object' ? f : null; } catch { return null; }
}
// SVG → PNG (×2 pour la netteté), fond blanc
export function svgEnPng(svg, echelle = 2) {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = Math.max(1, Math.round((img.naturalWidth || 600) * echelle)), h = Math.max(1, Math.round((img.naturalHeight || 400) * echelle));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
        c.toBlob(b => (b ? ok(b) : ko(new Error('PNG impossible'))), 'image/png');
      } catch (e) { ko(e); }
    };
    img.onerror = () => ko(new Error('Image illisible'));
    img.src = 'data:image/svg+xml;base64,' + versB64(avecTaille(svg));
  });
}
// Écrit le graphique dans le presse-papiers. ev : l'événement « copy » s'il y en a un (écriture immédiate, toujours possible) ;
// puis, si le navigateur le permet, une version enrichie avec l'image PNG. Renvoie une promesse (vrai si quelque chose a été copié).
export async function copierFigure(f, nom, ev = null) {
  const html = htmlFigure(f, nom), texte = nom || 'Graphique';
  let fait = false;
  if (ev && ev.clipboardData) { ev.clipboardData.setData('text/html', html); ev.clipboardData.setData('text/plain', texte); ev.preventDefault(); fait = true; }
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard && navigator.clipboard.write) {
      const items = { 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([texte], { type: 'text/plain' }) };
      if (f.k === 'img') items['image/png'] = svgEnPng(f.svg);
      try { await navigator.clipboard.write([new ClipboardItem(items)]); return true; }
      catch { delete items['image/png']; if (!fait) { await navigator.clipboard.write([new ClipboardItem(items)]); return true; } }
    }
  } catch { /* presse-papiers enrichi refusé : la version simple suffit */ }
  return fait;
}
