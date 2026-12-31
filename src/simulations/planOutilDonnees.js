// Plans de départ, enregistrement, partage par lien et export de l'outil « Plan factoriel ». Sans interface.
import { LETTRES, matrice } from './planOutilModele.js';

export const CLE = 'plan-factoriel-outil-v1';
export const cleEssai = x => x.map(v => (v > 0 ? '+' : '-')).join('');
let compteur = 0;
export const nouvelId = () => `r${Date.now().toString(36)}${(compteur++).toString(36)}`;

const facteur = (nom = '', unite = '', bas = '', haut = '') => ({ nom, unite, bas, haut });
export const reponse = (nom = '', unite = '', but = 'aucun') => ({ id: nouvelId(), nom, unite, but, cible: '', poids: 1 });
const base = () => ({ v: 1, titre: '', facteurs: [], reponses: [], ordre: 'AC', cases: {}, gardes: {}, methode: {}, sigma: {}, verif: {} });

export const planVide = () => ({ ...base(), facteurs: [facteur(), facteur(), facteur()], reponses: [reponse()] });

export function planLasure() {
  return { ...base(), titre: 'Lasure alkyde : plan 2³',
    facteurs: [facteur('Siccatif 141 Z', 'g', '1', '2'), facteur('Anti-peau 0444', 'g', '0', '0,3'), facteur('White spirit (extrait sec ↑)', 'g', '85', '46,4')],
    reponses: [reponse('Dureté Persoz à 24 h', 's'), reponse('Dureté Persoz à 21 jours', 's'), reponse('Brillance', 'UB'), reponse('Opacité', '%'), reponse('Écart de couleur ΔE*', ''), reponse('Angle de l’eau à 5 min', '°')] };
}

// Données réelles du TP « flan au chocolat » (les mêmes que la simulation guidée sur les plans factoriels)
export function planFlan() {
  const p = { ...base(), titre: 'Exemple : flan au chocolat',
    facteurs: [facteur('Recette', '', 'animale', 'végétale'), facteur('Température de travail', '°C', '75', '102'), facteur('Refroidissement', '', 'lent', 'rapide')],
    reponses: [reponse('Note du jury', '/10', 'max'), reponse('Viscosité à bas gradient', 'u.a.')] };
  const y = [['6,5', '6', '7', '5,5', '2', '2', '2,5', '3'], ['2476', '3070', '5403', '4883', '212', '187', '5863', '5089']];
  p.reponses.forEach((r, i) => { p.cases[r.id] = Object.fromEntries(matrice(3, 'AC').map((x, j) => [cleEssai(x), y[i][j]])); });
  return p;
}

export const aDesMesures = p => Object.values(p.cases).some(c => Object.values(c).some(v => String(v).trim()));

// ---------- partage : tout le plan dans le lien (après #), rien n'est envoyé à un serveur ----------
export const versLien = p => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(p)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function depuisLien(s) {
  try {
    const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return valide(JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))));
  } catch { return null; }
}
// Un plan lu (lien, appareil) doit avoir la bonne forme, sinon il est ignoré
export function valide(p) {
  const texte = v => typeof v === 'string' && v.length <= 200;
  if (!p || p.v !== 1 || !Array.isArray(p.facteurs) || p.facteurs.length < 2 || p.facteurs.length > 5 || !Array.isArray(p.reponses) || !p.reponses.length || p.reponses.length > 12) return null;
  if (!p.facteurs.every(f => f && [f.nom, f.unite, f.bas, f.haut].every(texte))) return null;
  if (!p.reponses.every(r => r && [r.id, r.nom, r.unite, r.but].every(texte))) return null;
  for (const k of ['cases', 'gardes', 'methode', 'sigma', 'verif']) if (p[k] != null && typeof p[k] !== 'object') return null;
  return { ...base(), ...p, ordre: p.ordre === 'CA' ? 'CA' : 'AC' };
}

// ---------- export CSV (séparateur « ; », virgule décimale : ouvert directement par un tableur en français) ----------
export function csv(p) {
  const X = matrice(p.facteurs.length, p.ordre);
  // une cellule qui commence par = + @ ou par un tiret suivi d'un texte serait lue comme une formule par le tableur
  const c = s => { const t = String(s ?? ''); const sur = /^[=+@\t\r]|^-(?![\d.,])/.test(t) ? `'${t}` : t; return /[;"\n]/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur; };
  const tete = ['Essai', ...p.facteurs.map((f, i) => `${LETTRES[i]} codé`), ...p.facteurs.map((f, i) => `${LETTRES[i]} : ${f.nom}${f.unite ? ` (${f.unite})` : ''}`), ...p.reponses.map(r => `${r.nom || 'Réponse'}${r.unite ? ` (${r.unite})` : ''}`)];
  const lignes = X.map((x, i) => [i + 1, ...x, ...x.map((v, j) => (v > 0 ? p.facteurs[j].haut : p.facteurs[j].bas)), ...p.reponses.map(r => p.cases[r.id]?.[cleEssai(x)] ?? '')]);
  return '﻿' + [tete, ...lignes].map(l => l.map(c).join(';')).join('\r\n');
}
