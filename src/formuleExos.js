// ═══════════════════════════════════════════════════════════════════
//  LA FORMULE QUI SE PLIE comme exercice : un par chapitre qui a des relations, avec son code REA et ses étoiles.
//  Pur (sans React) : lu par l'atelier 36, l'index des exercices et le catalogue. Test : node src/formuleExos.test.mjs
//  Étoiles, comptées sur les formules isolées depuis l'ouverture de l'exercice (un geste refusé ne coûte rien) :
//    ★ la moitié des isolements du chapitre (3 au plus)   ★★ 6 (ou tous s'il y en a moins)
//    ★★★ autant, en choisissant aussi l'opération, sans erreur de choix.
// ═══════════════════════════════════════════════════════════════════
import { CHAPITRES } from './chapitres.js';
import { SPECS } from './simulations/isolerChapitres.js';
import { relationsDe, lireRelation, inconnues } from './formuleModele.js';

const DOMAINE = 'Tous thèmes (transversal)';
export const nbIsolements = chap => relationsDe(chap, SPECS).reduce((n, s) => n + inconnues(lireRelation(s)).length, 0);

export const PLIEES = CHAPITRES.filter(c => relationsDe(c.id, SPECS).length).map(c => ({
  id: `plie-${c.id}`, chap: c.id, chapitres: [c.id],
  // un thème propre à ce chapitre le range au bon niveau ; sinon « transversal » (jamais un thème partagé avec un autre chapitre)
  domaine: c.domaines.find(d => CHAPITRES.every(o => o === c || !o.domaines.includes(d))) || DOMAINE,
  titre: `Isoler une grandeur - construis le raisonnement : ${c.label.replace(/^[^\p{L}\p{N}]+/u, '')} (${c.niveau})`,
}));

/** Isolements à réussir pour 1 étoile, puis pour 2 (et 3). */
export const seuils = n => [Math.min(3, Math.max(1, Math.ceil(n / 2))), Math.min(6, n)];
/** faits : Map « relation|grandeur » → true si l'élève a aussi choisi chaque opération sans se tromper. */
export function etoiles(faits, n) {
  const [un, deux] = seuils(n);
  if ([...faits.values()].filter(Boolean).length >= deux) return 3;
  return faits.size >= deux ? 2 : faits.size >= un ? 1 : 0;
}
