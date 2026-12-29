// ═══════════════════════════════════════════════════════════════════
//  Les produits formulés à déformuler (BTS). Un produit = un fichier de ce dossier : { cle, nom, theme, vue, macro(clé, t), I, lecon, mt, mx }.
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
import rouge from './rouge.js';
import mousse from './mousse.js';
import vernis from './vernis.js';
import lasure from './lasure.js';
import lessive from './lessive.js';
import sirop from './sirop.js';
import encre from './encre.js';

const CHAMPS = ['cle', 'nom', 'article', 'dessin', 'role', 'defaut', 'pourquoi', 'avec', 'sans', 'legAvec', 'legSans'];
export const PRODUITS = [peinture, creme, dentifrice, shampoing, ciment, comprime, solaire, flan, rouge, mousse, vernis, lasure, lessive, sirop, encre]
  .map(p => ({ ...p, I: p.I.map(l => Object.fromEntries(CHAMPS.map((c, i) => [c, l[i]]))) }));

export const FAMILLES = [['beaute', 'Beauté et hygiène'], ['maison', 'Maison et bâtiment'], ['sante', 'Santé et aliments'], ['bureau', 'Impression et bureau']];

// Le chapitre qui rassemble tous les produits
export const CHAPITRE_PRODUITS = 'bts-produits';

// Produits proposés en haut des chapitres : [produit, ingrédient sur lequel l'ouvrir (facultatif)]
export const LIENS = {
  'bts-tensioactifs': [['shampoing', 'tensio'], ['mousse', 'tensio'], ['lessive', 'tensio'], ['creme', 'emul'], ['encre', 'tensio']],
  'bts-rheologie': [['dentifrice', 'epais'], ['vernis', 'thix'], ['flan', 'carra'], ['shampoing', 'sel']],
  'bts-films': [['lasure', 'siccatif'], ['vernis', 'nitro'], ['peinture', 'liant'], ['solaire', 'film'], ['comprime', 'ent']],
  'bts-solubilite': [['sirop', 'solub'], ['vernis', 'solv'], ['encre', 'tampon']],
  'bts-mouillage': [['encre', 'tensio'], ['lasure', 'hydro'], ['peinture', 'disp']],
  'bts-milieux-disperses': [['creme', 'emul'], ['peinture', 'disp'], ['mousse', 'gaz'], ['flan', 'amidon']],
  'bts-durabilite': [['lasure', 'uv'], ['creme', 'antiox'], ['solaire', 'stab'], ['rouge', 'antiox'], ['sirop', 'conserv']],
  'bts-materiaux': [['ciment', 'gypse'], ['vernis', 'plast']],
  'bts-fabrication': [['comprime'], ['rouge'], ['sirop'], ['flan'], ['ciment'], ['dentifrice']],
  // Lycée (liste à reporter dans CHAPITRES_LYCEE)
  '2gt-solutions': [['sirop', 'actif'], ['shampoing', 'sel']],
  '1g-cohesion': [['lessive', 'tensio'], ['creme', 'emul'], ['sirop', 'solub'], ['vernis', 'solv']],
  '1g-couleurs': [['encre', 'colorant'], ['peinture', 'pig'], ['rouge', 'pig']],
  'tstl-acides-bases': [['comprime', 'ent'], ['sirop', 'acide'], ['mousse', 'base']],
  'tstl-oxydoreduction': [['creme', 'antiox'], ['lessive', 'blanc'], ['rouge', 'antiox']],
  'tstl-solubilite': [['sirop', 'solub'], ['lessive', 'zeo']],
};
export const PAR_CHAPITRE = Object.fromEntries(Object.entries(LIENS).map(([c, l]) => [c, l.map(([p]) => p)]));

// Le chapitre qui explique le phénomène d'un ingrédient, et son nom court
const NOMS = { 'bts-tensioactifs': 'tensioactifs et émulsions', 'bts-rheologie': 'rhéologie', 'bts-films': 'films, séchage et protection', 'bts-solubilite': 'solubilité et solvants', 'bts-mouillage': 'mouillage', 'bts-milieux-disperses': 'milieux dispersés', 'bts-durabilite': 'durabilité', 'bts-materiaux': 'matériaux' };
export function chapitreDeLIngredient(produit, ingredient) {
  const c = Object.keys(NOMS).find(k => LIENS[k].some(([p, i]) => p === produit && i === ingredient));
  return c ? { id: c, nom: NOMS[c] } : null;
}
