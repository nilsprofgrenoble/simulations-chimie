// Jeux et outils EN PRÉPARATION : réservés au professeur administrateur. Les autres enseignants et les élèves ne les voient nulle part
// (menu, cartes, liens directs, pages statiques, plan du site, catalogue téléchargeable).
//
//   • Pour masquer un nouveau jeu ou un nouvel outil : ajouter son numéro dans la bonne liste ci-dessous.
//   • Pour le publier quand il est prêt : l'en retirer (puis, pour le catalogue : node scripts/catalogue.mjs).
//
// Module pur (aucune dépendance au navigateur) : lu par l'application, par vite.config.js (pages statiques, plan du site),
// par scripts/catalogue.mjs et par le test src/brouillons.test.mjs.

// Jeux (escape games, histoires à choix, jeux d'arcade) : 81 Une journée au labo, 461 Le sapin de la Paillasse (jeu de Noël, réservé à l'administrateur le 20/12/2026 en attendant une version plus aboutie) (290 Laser Maze et 291 Urgence au labo : dilutions ont été publiés le 26/11/2026 ; Mission Kepler, Mission Aqua et Pompiers ont été supprimés le 27/11/2026).
// Leur interrupteur général est dans src/simulations/jeuxVisibles.js (le jeu 113, Percutaféine, y est ouvert à tous exprès).
export const JEUX_BROUILLON = [81, 461];

// Outils (menu « Outils », visible du seul administrateur) : 124 ancienne adresse du grapheur (retiré, hors menu), 324 Tableur, 325 Traitement de texte, 326 Mes documents.
export const OUTILS_BROUILLON = [124, 324, 325, 326];

// Parmi ces outils, ceux qui sont déjà ouverts à toute personne connectée (élèves et enseignants avec un compte) : le grapheur, le tableur, le traitement de texte et Mes documents.
// Ils restent sans page statique, hors plan du site et hors catalogue public.
export const OUTILS_COMPTES = [324, 325, 326];   // 124 (grapheur) retiré : son adresse affiche un message pour tous


export const SIMS_BROUILLON = [...JEUX_BROUILLON, ...OUTILS_BROUILLON];
