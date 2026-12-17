// Images des documents rangées à part (supabase/80-images-documents.sql), sans accès au réseau ici (fichier utilisable par les tests).
// Dans le document, une image rangée à part s'écrit « img:<dossier de l'auteur>/<32 caractères aléatoires>.jpg ». Le dossier est privé :
// pour l'afficher, le site demande au serveur un lien valable un jour (réservé aux utilisateurs connectés), gardé en mémoire ici.
// Les anciennes images (« data:image/… », gardées dans le document) restent valables et s'affichent comme avant.
export const RE_IMAGE_DOC = /^img:[0-9a-f-]{36}\/[0-9a-f]{32}\.jpg$/;
export const estImageDoc = src => typeof src === 'string' && RE_IMAGE_DOC.test(src);
export const cheminImageDoc = src => src.slice(4);
export const PIXEL_VIDE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

const liens = new Map();   // chemin → { url, fin } (lien signé et son heure d'expiration, en ms)
export function lienImageDoc(src) {
  const x = estImageDoc(src) && liens.get(cheminImageDoc(src));
  return x && x.fin > Date.now() ? x.url : '';
}
export function retenirLien(chemin, url, dureeS) { liens.set(chemin, { url, fin: Date.now() + Math.max(60, dureeS - 600) * 1000 }); }

// adresse à mettre dans <img src> : l'image elle-même (ancienne image), son lien signé s'il est connu, sinon un pixel vide en attendant
export const srcAffichable = src => (estImageDoc(src) ? lienImageDoc(src) || PIXEL_VIDE : src);

// Après chaque affichage du document, le site demande les liens manquants (fonction branchée par texteImagesReseau.js)
let remplisseur = null;
export const brancherRemplisseur = f => { remplisseur = f; };
export const demanderImages = racine => { if (remplisseur && racine) remplisseur(racine); };
