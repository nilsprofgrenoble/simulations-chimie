// Interrupteur de l'entrée « Par thème » et des prérequis (page ?sim=110, sélecteur de l'accueil, entrée de menu, ligne « Avant de commencer » sous le titre des simulations).
// false : seul le professeur administrateur voit tout cela (essai) ; les autres professeurs et les élèves ne voient rien et ?sim=110 renvoie à l'accueil.
// true : ouvert à tous.
export const THEMES_VISIBLES = false;

// Les thèmes sont-ils visibles pour ce visiteur ? (interrupteur général ou administrateur)
export const themesOuverts = admin => THEMES_VISIBLES || !!admin;
