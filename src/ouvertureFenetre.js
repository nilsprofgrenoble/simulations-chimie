// Ouvrir directement une fenêtre précise (copie de devoir, fenêtre partagée) dans un outil, depuis la page « Mes documents ».
// L'identifiant passe par le stockage de session le temps du changement de page ; l'outil le lit à son ouverture puis l'efface.
const CLE = 'ouvrir-fenetre-v1';
export function demanderOuverture(id) { try { window.sessionStorage.setItem(CLE, String(id)); } catch { /* rien */ } }
// Le document peut aussi être demandé dans l'adresse (?ouvrir=…) : c'est le cas d'un document ouvert dans un NOUVEL ONGLET (ouvrirOnglet).
// L'adresse le garde : un rechargement de l'onglet rouvre le même document.
const valide = v => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : null);
export function lireOuverture() {
  try { return valide(window.sessionStorage.getItem(CLE)) || valide(new URLSearchParams(window.location.search).get('ouvrir')); } catch { return null; }
}
export function effacerOuverture() { try { window.sessionStorage.removeItem(CLE); } catch { /* rien */ } }
export const IDS_OUTILS = { grapheur: 124, tableur: 324, texte: 325 };
export function aller(outil, id) {
  if (id) demanderOuverture(id); else effacerOuverture();
  // l'adresse ne garde pas le document de la page quittée (?ouvrir=…, ?copie=…) : il appartient à un autre outil (voir App.jsx, naviguer)
  const u = new URL(window.location.href); u.searchParams.set('sim', String(IDS_OUTILS[outil])); ['ex', 'ouvrir', 'copie'].forEach(k => u.searchParams.delete(k));
  if (id) u.searchParams.set('ouvrir', String(id));   // un rechargement de la page rouvre bien ce document
  window.location.assign(u.toString());
}
// Ouvrir un document dans un NOUVEL ONGLET, en présentation « document » (sans l'en-tête du site), comme un document Google.
// Depuis les listes (Mes documents, Mes devoirs, Ma classe). Fenêtre bloquée par le navigateur : ouverture dans le même onglet.
// Quand l'identifiant du document n'est connu qu'après une attente (copie de devoir à préparer), l'onglet est ouvert dès le clic
// (preparerOnglet, sinon certains navigateurs, Safari notamment, le bloquent), puis dirigé vers le document (ouvrirOnglet(outil, id, onglet)).
export function preparerOnglet() { try { return window.open('', '_blank'); } catch { return null; } }
export function fermerOnglet(w) { try { if (w && !w.closed) w.close(); } catch { /* rien */ } }
// Renvoie vrai si un nouvel onglet s'est ouvert.
export function ouvrirOnglet(outil, id, onglet) {
  const u = new URL(window.location.href); u.search = ''; u.hash = '';
  u.searchParams.set('sim', String(IDS_OUTILS[outil])); if (id) u.searchParams.set('ouvrir', String(id)); u.searchParams.set('onglet', 'document');
  let w = onglet && !onglet.closed ? onglet : null;
  try { if (w) w.location.href = u.toString(); else w = window.open(u.toString(), '_blank'); } catch { w = null; }
  if (!w) aller(outil, id);
  return !!w;   // vrai : un nouvel onglet s'est ouvert ; faux : ouverture dans le même onglet (fenêtre bloquée)
}

// Copie d'un élève vue par son professeur, dans un NOUVEL ONGLET (lecture seule, suivi en direct) : ?sim=…&copie=<id>&onglet=document.
// Paramètre distinct de « ouvrir » : la copie n'est jamais prise pour le document courant du professeur.
export function ouvrirCopie(outil, id) {
  const u = new URL(window.location.href); u.search = ''; u.hash = '';
  u.searchParams.set('sim', String(IDS_OUTILS[outil])); u.searchParams.set('copie', String(id)); u.searchParams.set('onglet', 'document');
  let w = null; try { w = window.open(u.toString(), '_blank'); } catch { w = null; }
  if (!w) window.location.assign(u.toString());
  return !!w;
}
export function lireCopie() { try { return valide(new URLSearchParams(window.location.search).get('copie')); } catch { return null; } }

// Onglet « document » : ouvert par « Nouveau » ou « Ouvrir » (nouvel onglet), présenté comme un document Google (barre fine, sans l'en-tête du site).
// Drapeau propre à l'onglet (sessionStorage) : il tient après un rechargement et n'affecte pas les autres onglets.
const CLE_ONGLET = 'onglet-document-v1';
export function ongletDocument() {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get('nouveau') || q.get('onglet') === 'document') window.sessionStorage.setItem(CLE_ONGLET, '1');
    return window.sessionStorage.getItem(CLE_ONGLET) === '1';
  } catch { return false; }
}
