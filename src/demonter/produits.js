// ═══════════════════════════════════════════════════════════════════
//  Les produits formulés à démonter (BTS). Un produit = un fichier de ce dossier : { cle, nom, theme, vue, macro(clé, t), I, lecon, mt, mx }.
//    macro(clé de l'ingrédient retiré ou null, t de 0 à 1) dessine le produit obtenu ;
//    I = lignes [clé, nom, avec article, dessin, rôle court, défaut, pourquoi, loupe avec, loupe sans, légende avec, légende sans] ;
//    lecon.f(t, avec) dessine le film, lecon.txt(t, avec) donne [titre, phrase].
//  Pour en ajouter un : écrire le fichier, l'ajouter ici, puis node src/demonter/produits.test.mjs. Écran : Demonter.jsx.
// ═══════════════════════════════════════════════════════════════════
import peinture from './peinture.js';
import creme from './creme.js';
import dentifrice from './dentifrice.js';
import shampoing from './shampoing.js';
import ciment from './ciment.js';
import comprime from './comprime.js';
import solaire from './solaire.js';
import flan from './flan.js';

const CHAMPS = ['cle', 'nom', 'article', 'dessin', 'role', 'defaut', 'pourquoi', 'avec', 'sans', 'legAvec', 'legSans'];
export const PRODUITS = [peinture, creme, dentifrice, shampoing, ciment, comprime, solaire, flan]
  .map(p => ({ ...p, I: p.I.map(l => Object.fromEntries(CHAMPS.map((c, i) => [c, l[i]]))) }));

// Produits proposés en haut de chaque chapitre de formulation (le premier est ouvert d'abord ; les autres restent accessibles)
export const PAR_CHAPITRE = {
  'bts-fabrication': ['comprime', 'flan', 'ciment', 'dentifrice'],
  'bts-milieux-disperses': ['creme', 'peinture', 'flan'],
  'bts-tensioactifs': ['shampoing', 'creme'],
  'bts-rheologie': ['dentifrice', 'flan', 'shampoing'],
  'bts-films': ['peinture', 'solaire', 'comprime'],
  'bts-materiaux': ['ciment'],
  'bts-durabilite': ['creme', 'solaire', 'ciment'],
};
