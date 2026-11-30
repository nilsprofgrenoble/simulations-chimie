// Passerelle vers le rapport : le tableur et le grapheur déposent un tableau ou un graphique « à insérer », le traitement de texte les propose (même appareil).
// Les dix derniers sont gardés dans le navigateur. Chaque figure est re-contrôlée par figSure (texteDoc.js) au dépôt et à l'insertion.
import { figSure, nouvelId } from './simulations/texteDoc.js';
const CLE = 'rapport-insertions-v1', MAX = 10;
const lire = () => { try { const l = JSON.parse(window.localStorage.getItem(CLE) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
const ecrire = l => { try { window.localStorage.setItem(CLE, JSON.stringify(l)); return true; } catch { return false; } };
export function deposerFigure(f, nom) {
  const s = figSure(f); if (!s) return { ok: false, raison: 'vide' };
  const l = [{ id: nouvelId(), nom: String(nom || (s.k === 'img' ? 'Graphique' : 'Tableau')).slice(0, 60), le: Date.now(), f: s }, ...lire()].slice(0, MAX);
  while (l.length > 1 && JSON.stringify(l).length > 1500000) l.pop();
  return ecrire(l) ? { ok: true } : { ok: false, raison: 'stockage' };
}
export const lireFigures = () => lire().map(x => ({ ...x, f: figSure(x.f) })).filter(x => x.f);
export function retirerFigure(id) { ecrire(lire().filter(x => x.id !== id)); }
