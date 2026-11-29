// Version du contenu des cartes « À retenir », par simulation.
// Quand on réécrit les cartes d'une simulation, on augmente son numéro ici : les fiches déjà rangées chez les élèves avec un numéro plus ancien
// sont alors ignorées, et la page « Mes fiches » relit automatiquement la simulation pour ranger les nouvelles cartes.
// (Pour un lot de simulations réécrites d'un coup, on peut aussi augmenter VERSION_DE_BASE.)
export const VERSION_DE_BASE = 2;
const PAR_SIMULATION = { 119: 3, 121: 3, 135: 3, 136: 3, 169: 3, 170: 3, 188: 3 };   // cartes réécrites en version « sobre » (thème « Déterminer la composition »)
export const versionCartes = sim => PAR_SIMULATION[sim] ?? VERSION_DE_BASE;
