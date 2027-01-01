// Plans de départ, enregistrement, partage et export de l'outil « Plan de mélange ». Sans interface.
import { nouvelId, versLien } from './planOutilDonnees.js';
import { FERMETE, NOTE } from './planMelangeModele.js';
import { essais, domaine, reel } from './planMelangeOutilModele.js';
import { fmt } from './planOutilFormat.js';

export { versLien };
export const CLE = 'plan-melange-outil-v1';
export const reponse = (nom = '', unite = '', mini = '', maxi = '') => ({ id: nouvelId(), nom, unite, mini, maxi });
const base = () => ({ v: 1, titre: '', noms: ['', '', ''], mins: ['', '', ''], masse: '', n: 7, reponses: [], cases: {}, refait: {}, modele: {}, controle: {}, notes: {} });
export const planVide = () => ({ ...base(), reponses: [reponse()] });

function rempli(p, mesures, refait) {
  const q = { ...base(), ...p, exemple: true };
  q.reponses.forEach((r, i) => { q.cases[r.id] = Object.fromEntries(mesures[i].map((m, j) => [j + 1, String(m).replace(/\./g, ',')])); if (refait) q.refait[r.id] = true; });
  return q;
}
export const planCocktail = () => rempli({ titre: 'Cocktail de jus (valeurs inventées pour apprendre)', noms: ['Jus de mangue', 'Jus de kiwi', 'Jus de myrtille'], masse: '200', n: 7, reponses: [reponse('Note du jury', '/10', '7')] },
  [['5,4 ; 5,8', '3,1 ; 2,7', '4,4', '4,9', '7,6 ; 8,1', '4,4', '6,2 ; 5,8']], true);
// Données réelles du TP « rouge à lèvres » (les mêmes que la leçon guidée sur le plan de mélange)
export const planRouge = () => rempli({ titre: 'Rouge à lèvres', noms: ['Cire de candelilla', 'Huile de ricin', 'Cire d’abeille'], mins: ['12', '0', '22'], masse: '3,2', n: 7, reponses: [reponse('Fermeté', 'g', '300', '450'), reponse('Note du jury', '/10')] }, [FERMETE, NOTE]);
// Exemple publié : NIST/SEMATECH e-Handbook of Statistical Methods, section 5.5.4.2
export const planFil = () => rempli({ titre: 'Fil textile de trois polymères', noms: ['Polyéthylène', 'Polystyrène', 'Polypropylène'], masse: '100', n: 6, reponses: [reponse('Allongement du fil', '', '15')] },
  [['11 ; 12,4', '8,8 ; 10', '16,8 ; 16', '15 ; 14,8 ; 16,1', '17,7 ; 16,4 ; 16,6', '10 ; 9,7 ; 11,8']], true);

export const aDesMesures = p => Object.values(p.cases).some(c => Object.values(c).some(v => String(v).trim()));
export const aDuContenu = p => aDesMesures(p) || p.noms.some(n => n.trim()) || p.mins.some(n => n.trim()) || p.reponses.some(r => r.nom.trim());
export function planGarde() { try { const p = valide(JSON.parse(window.localStorage.getItem(CLE))); return p && aDuContenu(p) ? p : null; } catch { return null; } }
export function depuisLien(s) {
  try { return valide(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); } catch { return null; }
}
export function valide(p) {
  const t = v => typeof v === 'string' && v.length <= 200, objet = o => o == null || (typeof o === 'object' && !Array.isArray(o));
  if (!p || p.v !== 1 || ![6, 7, 10].includes(p.n)) return null;
  if (![p.noms, p.mins].every(L => Array.isArray(L) && L.length === 3 && L.every(t)) || !t(p.titre) || !t(p.masse)) return null;
  if (!Array.isArray(p.reponses) || !p.reponses.length || p.reponses.length > 8 || !p.reponses.every(r => r && [r.id, r.nom, r.unite, r.mini, r.maxi].every(t))) return null;
  if (!['cases', 'refait', 'modele', 'controle', 'notes'].every(c => objet(p[c]))) return null;
  if (!Object.values(p.cases || {}).every(c => objet(c) && c && Object.values(c).every(t)) || !Object.values(p.notes || {}).every(n => typeof n === 'string' && n.length <= 800)) return null;
  if (!Object.values(p.controle || {}).every(c => c && t(c.v) && Array.isArray(c.z) && c.z.length === 3 && c.z.every(Number.isFinite))) return null;
  return { ...base(), ...p };
}
export function csv(p) {
  const dom = domaine(p.mins) || { L: [0, 0, 0], s: 1 };
  // une cellule lue comme une formule par le tableur est neutralisée
  const c = s => { const t = String(s ?? ''), u = /^[=+@\t\r]|^-(?![\d.,])/.test(t) ? `'${t}` : t; return /[;"\n]/.test(u) ? `"${u.replace(/"/g, '""')}"` : u; };
  const L = [['Essai', ...p.noms.map((n, i) => `${n || 'ABC'[i]} (%)`), ...p.reponses.map(r => `${r.nom || 'Réponse'}${r.unite ? ` (${r.unite})` : ''}`)],
    ...essais(p.n).map(e => [e.n, ...reel(e.z, dom).map(v => fmt(100 * v)), ...p.reponses.map(r => p.cases[r.id]?.[e.n] ?? '')])];
  return '\ufeff' + L.map(l => l.map(c).join(';')).join('\r\n');
}
