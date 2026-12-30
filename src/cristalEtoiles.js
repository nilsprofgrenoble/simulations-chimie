// Étoiles des exercices de la classe, rangées par chapitre pour la pyrite de la géode (supabase/96). Chargé à la demande : il lui faut l'index des exercices.
import { EXOS } from 'virtual:index-exos';
import { CHAPITRES, chapitresDeSim } from './chapitres';
import { exosPageChapitre } from './chapitre';
import { sansEmoji } from './Pictos';
import { parChapitre } from './cristalModele';

let table = null;
/** Chapitres d'un exercice (« 34:… »), d'un défi de simulation (« 56:defi.… ») ou d'un « pas à pas » (« 0:aide.<chapitre>.… »). */
export function lieuxExercice(cle) {
  const aide = /^0:aide\.([a-z0-9-]+)\./.exec(cle), defi = /^(\d+):defi\./.exec(cle);
  if (aide) return [aide[1]];
  if (defi) return chapitresDeSim(Number(defi[1])).map(c => c.id);
  if (!table) { table = new Map(); for (const c of CHAPITRES) for (const e of exosPageChapitre(EXOS, c)) { const l = table.get(e.cle); if (l) l.push(c.id); else table.set(e.cle, [c.id]); } }
  return table.get(cle) || [];
}
const nom = id => { const c = CHAPITRES.find(x => x.id === id); return c ? sansEmoji(c.label) : null; };
export const etoilesParChapitre = (etoiles, couches) => parChapitre(etoiles, couches, lieuxExercice, nom);
