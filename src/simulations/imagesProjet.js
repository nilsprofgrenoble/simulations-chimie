// Réduction d'une photo avant envoi : JPEG, côté le plus long de 1000 px au plus, 150 000 caractères au plus (limite du serveur : 160 000).
// Rien n'est envoyé tant que l'élève n'a pas choisi la photo ; l'image d'origine n'est jamais conservée.
export const NB_IMAGES_MAX = 4;
const ESSAIS = [[1000, 0.72], [900, 0.62], [800, 0.55], [700, 0.5], [600, 0.45], [500, 0.4]];

export async function reduireImage(fichier, maxCaracteres = 150000) {
  if (!fichier || !/^image\//.test(fichier.type || '')) throw new Error('Choisis une image (une photo).');
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Cette image ne peut pas être lue : essaie une photo au format JPEG ou PNG.')); i.src = url; });
    const L = img.naturalWidth, H = img.naturalHeight;
    if (!L || !H) throw new Error('Cette image est vide.');
    for (const [cote, qualite] of ESSAIS) {
      const k = Math.min(1, cote / Math.max(L, H));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(L * k)); c.height = Math.max(1, Math.round(H * k));
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);   // fond blanc : un PNG transparent ne devient pas noir
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const d = c.toDataURL('image/jpeg', qualite);
      if (d.length <= maxCaracteres) return d;
    }
    throw new Error('Cette image est trop lourde, même réduite : choisis-en une autre.');
  } finally { URL.revokeObjectURL(url); }
}
