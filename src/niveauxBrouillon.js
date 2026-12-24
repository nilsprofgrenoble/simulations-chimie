// ═══════════════════════════════════════════════════════════════════════════
//  NIVEAUX EN PRÉPARATION (20 déc. 2026) : un niveau entier (ses chapitres, ses simulations, ses exercices) visible du seul
//  professeur administrateur, tant qu'un collègue de ce niveau n'a pas relu. Premier cas : Tle STI2D (physique-chimie).
//
//  • Pour un visiteur, un élève ou un autre enseignant : les chapitres du niveau ne sont pas dans CHAPITRES (src/chapitres.js),
//    donc ni menu, ni accueil, ni « Je m'entraîne », ni Mes classes ; les exercices de leurs thèmes sont retirés des listes ;
//    l'adresse directe ?sim=N est refusée (App.jsx) ; aucune page statique, ligne du plan du site ni ligne du catalogue public.
//  • Pour l'administrateur : tout apparaît (menu « Tle STI2D »). Le niveau est lu au chargement de la page, à partir de la
//    session gardée dans le navigateur : après une première connexion, recharger la page une fois.
//  • Pour PUBLIER le niveau : mettre NIVEAUX_BROUILLON_VISIBLES à true (ou retirer la clé de NIVEAUX_BROUILLON), puis ajouter
//    le niveau à NIVEAUX_CHAPITRES (src/chapitres.js), retirer ses simulations de SIMS_NIVEAUX_BROUILLON et lancer le catalogue.
//
//  Module pur (aucune dépendance) : lu par l'application, par vite.config.js (via slugs.js), par les scripts et les tests.
//  Dans node (scripts, tests, build), tout est ouvert : les contrôles (relations, thèmes, QCM) portent aussi sur ce niveau.
// ═══════════════════════════════════════════════════════════════════════════

export const NIVEAUX_BROUILLON = ['1BB'];   // 1re STL biochimie-biologie (24 déc. 2026) : attend la relecture d'un professeur de biotechnologies. La Tle STI2D (TSTI2D) est publiée depuis le 21 déc.
export const NIVEAUX_BROUILLON_VISIBLES = false;

// Simulations des niveaux en préparation (tenu à la main ; src/niveauxBrouillon.test.mjs vérifie l'accord avec les chapitres)
export const SIMS_NIVEAUX_BROUILLON = [503, 511];

const CLE_SESSION = 'sb-session-v1';   // même clé que src/serveur.js
function adminEnMemoire() {
  for (const nom of ['sessionStorage', 'localStorage']) {
    try {
      const s = JSON.parse(window[nom].getItem(CLE_SESSION) || 'null');
      if (s && s.profil && s.profil.admin) return true;
    } catch { /* stockage indisponible ou illisible : non */ }
  }
  return false;
}

// Lien de relecture (?relecture=svt-stl) : ouvre les niveaux en préparation à un collègue, sans compte. La marque reste dans ce
// navigateur (pages suivantes, rechargement). Ce n'est pas un mot de passe : qui reçoit le lien peut le transmettre.
// Pour fermer les liens déjà envoyés : changer CODE_RELECTURE.
export const CODE_RELECTURE = 'svt-stl';
const CLE_RELECTURE = 'relecture-brouillon';
function relecture() {
  try {
    if (new URLSearchParams(window.location.search).get('relecture') === CODE_RELECTURE) {
      try { window.localStorage.setItem(CLE_RELECTURE, CODE_RELECTURE); } catch { /* stockage refusé : ouvert pour cette page */ }
      return true;
    }
    return window.localStorage.getItem(CLE_RELECTURE) === CODE_RELECTURE;
  } catch { return false; }   // stockage indisponible : non
}

// Vrai si les niveaux en préparation sont montrés dans cet onglet (décidé une fois, au chargement)
export const BROUILLONS_OUVERTS = NIVEAUX_BROUILLON_VISIBLES || typeof window === 'undefined' || adminEnMemoire() || relecture();

export const niveauEnPreparation = niv => NIVEAUX_BROUILLON.includes(niv);
export const simEnPreparation = id => SIMS_NIVEAUX_BROUILLON.includes(Number(id));
// Simulation refusée à ce visiteur ? (admin : la session courante, au cas où il s'est connecté après le chargement)
export const simRefusee = (id, admin) => simEnPreparation(id) && !BROUILLONS_OUVERTS && !admin;
