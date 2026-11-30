// Ouvrir directement une fenêtre précise (copie de devoir, fenêtre partagée) dans un outil, depuis la page « Mes documents ».
// L'identifiant passe par le stockage de session le temps du changement de page ; l'outil le lit à son ouverture puis l'efface.
const CLE = 'ouvrir-fenetre-v1';
export function demanderOuverture(id) { try { window.sessionStorage.setItem(CLE, String(id)); } catch { /* rien */ } }
export function lireOuverture() { try { const v = window.sessionStorage.getItem(CLE); return v && /^[0-9a-f-]{36}$/i.test(v) ? v : null; } catch { return null; } }
export function effacerOuverture() { try { window.sessionStorage.removeItem(CLE); } catch { /* rien */ } }
export const IDS_OUTILS = { grapheur: 124, tableur: 324, texte: 325 };
export function aller(outil, id) {
  if (id) demanderOuverture(id);
  const u = new URL(window.location.href); u.searchParams.set('sim', String(IDS_OUTILS[outil])); u.searchParams.delete('ex');
  window.location.assign(u.toString());
}
