// « Ma classe » (devoirs à plusieurs documents, supabase/43-classe-devoirs.sql) : états d'un élève pour un devoir, sans React.
// Testé par src/coursDevoirs.test.mjs.
//  Une ligne élève (cours_devoir_detail) : { rendu_le, retour_le, copies: { <doc>: { id, version, maj } } }.
//  rendu puis commenté → « corrige » ; rendu → « rendu » ; commenté sans rendu (renvoyé pour correction) → « renvoye » ;
//  une copie modifiée → « en_cours » ; une copie ouverte mais intacte → « ouvert » ; rien → « afaire ».
//  Hypothèse : un devoir sans document à copier (lecture seule, document commun) passe directement de « à faire » à « rendu »
//  (l'élève le marque comme terminé, comme « Marquer comme effectué » dans Classroom).
export function etatEleve({ rendu_le: rendu, retour_le: retour, copies }) {
  if (rendu) return retour && new Date(retour) >= new Date(rendu) ? 'corrige' : 'rendu';
  if (retour) return 'renvoye';
  const c = Object.values(copies || {});
  if (c.some(x => (x.version || 1) > 1)) return 'en_cours';
  return c.length ? 'ouvert' : 'afaire';
}
export const LIBELLE_ETAT = { afaire: 'Pas commencé', ouvert: 'Ouvert', en_cours: 'En cours', rendu: 'Rendu', corrige: 'Corrigé', renvoye: 'Renvoyé pour correction' };
export const COULEUR_ETAT = { afaire: '#94a3b8', ouvert: '#b45309', en_cours: '#1d4ed8', rendu: '#15803d', corrige: '#0f766e', renvoye: '#b91c1c' };
export function resumeEleves(eleves) {
  const r = { afaire: 0, ouvert: 0, en_cours: 0, rendu: 0, corrige: 0, renvoye: 0 };
  for (const e of eleves) r[etatEleve(e)]++;
  return r;
}
// État d'une copie pour une case du tableau
export function etatCopie(c) { return !c ? 'aucune' : (c.version || 1) > 1 ? 'modifiee' : 'intacte'; }
// Cibles : null = toute la classe ; sinon la liste (au moins un élève)
export function cibles(touteClasse, choisis) { return touteClasse ? null : [...new Set(choisis)]; }
// Le devoir peut-il être publié ? (même règle que le serveur : une consigne ou au moins un document)
export function publiable(consigne, docs, cles) { return (consigne || '').trim() !== '' || (docs || []).length > 0 || (cles || []).length > 0; }
// Filtres du tableau des élèves
export const FILTRES = { tous: 'Tous', corriger: 'À corriger', pasrendu: 'Pas encore rendus' };
export function filtrer(eleves, f) {
  if (f === 'corriger') return eleves.filter(e => etatEleve(e) === 'rendu');
  if (f === 'pasrendu') return eleves.filter(e => ['afaire', 'ouvert', 'en_cours', 'renvoye'].includes(etatEleve(e)));
  return eleves;
}
