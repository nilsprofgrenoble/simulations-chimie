// Couleurs des niveaux, partagées par le menu « Simulations » et les cartes de l'accueil :
// une teinte par filière (STL bleu, STI2D rouge, générale vert), claire en Première, foncée en Terminale.
const PALETTE = {
  //         cartes de l'accueil [fond, texte]      menu [fond léger, fond choisi / contour]
  '2GT':    { carte: ['#f5a31a', '#3a2500'], menu: ['#fef1da', '#f7c675'] },
  '1STL':   { carte: ['#84bdf2', '#082a4d'], menu: ['#e8f3fd', '#a9d0f5'] },
  TSTL:     { carte: ['#1d5cb8', '#ffffff'], menu: ['#cfe0f7', '#6f9fdc'] },
  '1STI2D': { carte: ['#f59f92', '#3b0d08'], menu: ['#fdebe8', '#f6b9af'] },
  TSTI2D:   { carte: ['#b4382c', '#ffffff'], menu: ['#f8d5d0', '#de8378'] },
  '1G':     { carte: ['#8fd14f', '#14300a'], menu: ['#ecf8e0', '#b5de8a'] },
  TG:       { carte: ['#1f7a45', '#ffffff'], menu: ['#d2ecda', '#73b98e'] },
  '1BB':    { carte: ['#7cc7c0', '#06302c'], menu: ['#e4f5f3', '#a5d8d2'] },   // en préparation
  BTS:      { carte: ['#5b4bdb', '#ffffff'], menu: ['#eeecfc', '#bab2f0'] },
};
const couleurs = k => PALETTE[k] || { carte: ['#475569', '#ffffff'], menu: ['#ffffff', '#cbd5e1'] };
export const couleurCarte = k => couleurs(k).carte;
export const teinteNiveau = k => couleurs(k).menu;
