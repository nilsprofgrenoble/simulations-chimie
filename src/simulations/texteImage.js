// Réduction d'une image importée (traitement de texte) : l'image est redimensionnée et recompressée EN JPEG sur l'appareil avant d'être gardée dans le document,
// pour rester sous PHOTO_MAX caractères (le document entier est limité). Aucun envoi à un tiers. Hypothèse : fond blanc pour les images transparentes.
import { PHOTO_MAX } from "./texteDoc";
export const IMAGE_FICHIER_MAX = 15 * 1024 * 1024;
async function charger(fichier) {
  if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(fichier); } catch { /* repli ci-dessous */ } }
  const url = URL.createObjectURL(fichier);
  try {
    return await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Image illisible.')); i.src = url; });
  } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
export async function reduireImage(fichier, max = PHOTO_MAX, cote0 = 720) {   // max : taille finale (caractères) ; cote0 : plus grand côté de départ (px)
  if (!fichier || !/^image\/(png|jpeg|webp|gif|bmp)$/.test(fichier.type)) throw new Error('Format non pris en charge : utilisez une image PNG ou JPEG.');
  if (fichier.size > IMAGE_FICHIER_MAX) throw new Error('Cette image est trop lourde (15 Mo au plus).');
  const img = await charger(fichier), l0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
  if (!l0 || !h0) throw new Error('Image illisible.');
  let cote = Math.min(1, cote0 / Math.max(l0, h0));
  for (let essai = 0; essai < 8; essai++) {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(l0 * cote)); c.height = Math.max(1, Math.round(h0 * cote));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [0.8, 0.65, 0.5]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= max) return d; }
    cote *= 0.75;
  }
  throw new Error('Impossible de réduire cette image assez : essayez une image plus simple ou plus petite.');
}
