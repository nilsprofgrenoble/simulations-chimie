// Version du contenu des cartes « À retenir », par simulation.
// Quand on réécrit les cartes d'une simulation, on augmente son numéro ici : les fiches déjà rangées chez les élèves avec un numéro plus ancien
// sont alors ignorées, et la page « Mes fiches » relit automatiquement la simulation pour ranger les nouvelles cartes.
// (Pour un lot de simulations réécrites d'un coup, on peut aussi augmenter VERSION_DE_BASE.)
export const VERSION_DE_BASE = 2;
const PAR_SIMULATION = { 243: 3, 220: 3, 223: 3, 224: 3, 226: 3, 144: 3, 152: 3, 153: 3, 155: 3, 158: 3, 160: 3, 163: 3, 164: 3, 165: 3, 166: 3, 167: 3, 174: 3, 212: 3, 215: 3, 228: 3, 229: 3, 230: 3, 231: 3, 232: 3, 233: 3, 238: 3, 244: 3, 245: 3, 250: 3, 307: 3, 308: 3, 189: 3, 172: 3, 59: 3, 60: 3, 140: 3, 67: 3, 138: 3, 139: 3, 141: 3, 142: 3, 143: 3, 83: 3, 84: 3, 87: 3, 88: 3, 91: 3, 114: 3, 116: 3, 181: 3, 182: 3, 183: 3, 211: 3, 122: 3, 123: 3, 184: 3, 186: 3, 187: 3, 255: 3, 256: 3, 257: 3, 258: 3, 292: 3, 293: 3, 294: 3, 295: 3, 297: 3, 298: 3, 264: 3, 265: 3, 266: 3, 267: 3, 268: 3, 269: 3, 168: 3, 175: 3, 176: 3, 177: 3, 125: 3, 129: 3, 130: 3, 131: 3, 132: 3, 133: 3, 134: 3, 119: 4, 121: 3, 135: 4, 136: 3, 169: 3, 170: 3, 188: 3 };   // cartes réécrites en version « sobre » (thème « Déterminer la composition »)
export const versionCartes = sim => PAR_SIMULATION[sim] ?? VERSION_DE_BASE;
