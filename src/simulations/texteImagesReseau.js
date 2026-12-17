// Images des documents rangées à part : envoi, liens d'affichage, impression et export (voir texteImagesDoc.js et supabase/80).
import { envoyerImageDocument, signerImagesDocuments, getSession, DUREE_LIEN_IMAGE } from "../serveur";
import { estImageDoc, cheminImageDoc, lienImageDoc, retenirLien, brancherRemplisseur } from "./texteImagesDoc";
import { reduireImage } from "./texteImage";

export const IMAGE_A_PART_MAX = 300000;   // octets (limite du dossier sur le serveur)
const versBlob = dataUrl => { const [t, b64] = dataUrl.split(','), bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: /image\/(\w+)/.exec(t)?.[0] || 'image/jpeg' }); };
const enDataUrl = blob => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(new Error('Image illisible.')); r.readAsDataURL(blob); });

// Image collée ou importée : utilisateur connecté → réduite (un peu plus nette qu'avant : 1000 px) puis rangée à part, renvoie « img:… » ;
// sans compte, ou si l'envoi échoue (hors ligne…) → gardée dans le document comme avant (data:…).
export async function preparerImage(fichier) {
  if (getSession()?.user?.id) {
    try {
      const d = await reduireImage(fichier, Math.floor(IMAGE_A_PART_MAX * 4 / 3) - 100, 1000);
      const chemin = await envoyerImageDocument(versBlob(d));
      if (chemin) { retenirLien(chemin, d, DUREE_LIEN_IMAGE * 30); return 'img:' + chemin; }   // affichée tout de suite, sans aller-retour
    } catch { /* repli : image gardée dans le document */ }
  }
  return reduireImage(fichier);
}

// Liens d'affichage manquants : demandés en une fois au serveur, puis posés sur les images (attente de 2 s avant de réessayer en cas d'échec)
const enAttente = new Set();
async function obtenirLiens(srcs) {
  const manquants = [...new Set(srcs.filter(s => estImageDoc(s) && !lienImageDoc(s)).map(cheminImageDoc))].filter(c => !enAttente.has(c));
  if (!manquants.length) return;
  manquants.forEach(c => enAttente.add(c));
  try { (await signerImagesDocuments(manquants)).forEach(x => retenirLien(x.chemin, x.url, DUREE_LIEN_IMAGE)); }
  catch { /* réessayé au prochain affichage */ }
  finally { setTimeout(() => manquants.forEach(c => enAttente.delete(c)), 2000); }
}
export async function remplirImages(racine) {
  const imgs = [...racine.querySelectorAll('img[data-img-doc]')];
  const sans = imgs.filter(i => !lienImageDoc(i.getAttribute('data-img-doc')) || i.src !== lienImageDoc(i.getAttribute('data-img-doc')));
  if (!sans.length) return;
  await obtenirLiens(sans.map(i => i.getAttribute('data-img-doc')));
  sans.forEach(i => { const u = lienImageDoc(i.getAttribute('data-img-doc')); if (u && i.src !== u) i.src = u; });
}
brancherRemplisseur(racine => { remplirImages(racine); });

// HTML d'impression ou d'export (versHtml) : liens posés (incorporer : images mises DANS le fichier, pour Word, qui ne doit rien télécharger)
export async function resoudreImagesHtml(html, { incorporer = false } = {}) {
  const srcs = [...html.matchAll(/data-img-doc="(img:[^"]+)"/g)].map(m => m[1]);
  if (!srcs.length) return html;
  await obtenirLiens(srcs);
  const sorties = new Map();
  for (const s of new Set(srcs)) {
    const u = lienImageDoc(s); if (!u) continue;
    if (!incorporer || u.startsWith('data:')) { sorties.set(s, u); continue; }
    try { const r = await fetch(u); if (r.ok) sorties.set(s, await enDataUrl(await r.blob())); } catch { /* image absente du fichier */ }
  }
  return html.replace(/<img src="[^"]*" data-img-doc="(img:[^"]+)"/g, (m, s) => (sorties.has(s) ? `<img src="${sorties.get(s)}" data-img-doc="${s}"` : m));
}

// Ancienne image gardée dans le document (data:…) → rangée à part ; renvoie « img:… », ou null si impossible (sans compte, hors ligne)
export async function rangerImageAPart(dataUrl) {
  if (!getSession()?.user?.id || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return null;
  try {
    const b = dataUrl.startsWith('data:image/jpeg') ? versBlob(dataUrl) : versBlob(await reduireImage(versBlob(dataUrl), Math.floor(IMAGE_A_PART_MAX * 4 / 3) - 100, 1000));
    const chemin = await envoyerImageDocument(b);
    if (!chemin) return null;
    retenirLien(chemin, dataUrl, DUREE_LIEN_IMAGE * 30);
    return 'img:' + chemin;
  } catch { return null; }
}
