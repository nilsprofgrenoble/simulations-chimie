// Passerelle vers le rapport : le tableur et le grapheur déposent un tableau ou un graphique « à insérer », le traitement de texte les propose (même appareil).
// Les dix derniers sont gardés dans le navigateur. Chaque figure est re-contrôlée par figSure (texteDoc.js) au dépôt et à l'insertion.
import { figSure, nouvelId } from './simulations/texteDoc.js';
const CLE = 'rapport-insertions-v1', MAX = 10;
const lire = () => { try { const l = JSON.parse(window.localStorage.getItem(CLE) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
const ecrire = l => { try { window.localStorage.setItem(CLE, JSON.stringify(l)); return true; } catch { return false; } };
export function deposerFigure(f, nom) {
  const s = figSure(f); if (!s) return { ok: false, raison: 'vide' };
  const id = nouvelId();
  const l = [{ id, nom: String(nom || (s.k === 'img' ? 'Graphique' : 'Tableau')).slice(0, 60), le: Date.now(), f: s }, ...lire()].slice(0, MAX);
  while (l.length > 1 && JSON.stringify(l).length > 1500000) l.pop();
  return ecrire(l) ? { ok: true, id } : { ok: false, raison: 'stockage' };
}
export const lireFigures = () => lire().map(x => ({ ...x, f: figSure(x.f) })).filter(x => x.f);
export function retirerFigure(id) { ecrire(lire().filter(x => x.id !== id)); }

// « Insérer dans mon rapport » en un clic : l'outil d'origine dépose la figure puis ouvre le traitement de texte, qui la pose tout de suite à la fin du document.
const CLE_AUTO = 'rapport-insertion-auto-v1';
export const demanderInsertionAuto = id => { try { window.sessionStorage.setItem(CLE_AUTO, String(id)); } catch { /* sans mémorisation : la figure reste proposée dans la liste */ } };
export const lireInsertionAuto = () => { try { return window.sessionStorage.getItem(CLE_AUTO); } catch { return null; } };
export const effacerInsertionAuto = () => { try { window.sessionStorage.removeItem(CLE_AUTO); } catch { /* rien */ } };
