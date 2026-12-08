import { CODES } from './codes';

// Code court d'un exercice (ANA12, VAL7, SAPP3…) à partir de sa clé « atelier:exercice » ; null s'il n'en a pas (simulations, défis).
const PAR_CLE = Object.fromEntries(Object.entries(CODES).map(([code, [atelier, ex]]) => [`${atelier}:${ex}`, code]));
export const codeDe = cle => PAR_CLE[cle] || null;
