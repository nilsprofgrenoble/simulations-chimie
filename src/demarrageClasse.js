// « Trois pas pour démarrer » : encadré des classes qui viennent d'être créées sur cet ordinateur. Il se ferme quand on veut,
// et disparaît de lui-même quand les trois cases sont cochées. Mémoire locale seulement (les prénoms sont déjà propres à l'ordinateur).
const CLE = 'paillasse-demarrage-v1';
const abonnes = new Set();
let cache = null;
export const lire = () => {
  if (cache === null) { try { cache = JSON.parse(window.localStorage.getItem(CLE)) || {}; } catch { cache = {}; } }
  return cache;
};
export const ecrire = (id, champs) => {
  cache = { ...lire(), [id]: { ...lire()[id], ...champs } };
  try { window.localStorage.setItem(CLE, JSON.stringify(cache)); } catch { /* navigation privée : vaut pour cette visite */ }
  abonnes.forEach(f => f());
};
export const abonner = f => { abonnes.add(f); return () => abonnes.delete(f); };

export const suivreNouvelleClasse = id => ecrire(id, {});
// Fiches imprimées ou liste copiée : ne concerne que les classes suivies par l'encadré
export const noterFichesDistribuees = id => { if (lire()[id]) ecrire(id, { fiches: true }); };
