// Devoirs (modèles déposés + copies des élèves) : états et libellés, sans React (testé par devoirs.test.mjs). Côté serveur : supabase/37-devoirs.sql.
//  pas de copie → « absent » ; copie prise mais intacte → « ouvert » ; modifiée → « en_cours » ; rendue → « rendu » ; rendue puis commentée par le professeur → « corrige » ;
//  renvoyée par le professeur pour correction (non rendue, avec un retour) → « renvoye ».
export function statutDevoir({ copie, version, rendu_le: rendu, retour_le: retour }) {
  if (!copie) return 'absent';
  if (rendu) return retour && new Date(retour) >= new Date(rendu) ? 'corrige' : 'rendu';
  if (retour) return 'renvoye';
  return (version || 1) > 1 ? 'en_cours' : 'ouvert';
}
export const LIBELLE_STATUT = { absent: 'Copie pas encore prise', ouvert: 'Copie prise, pas commencée', en_cours: 'En cours', rendu: 'Rendu', corrige: 'Rendu et corrigé', renvoye: 'Renvoyé pour correction' };
export const COULEUR_STATUT = { absent: '#94a3b8', ouvert: '#b45309', en_cours: '#1d4ed8', rendu: '#15803d', corrige: '#0f766e', renvoye: '#b91c1c' };
// Rendu après la date limite, ou pas rendu alors que la date limite est passée
export function enRetard({ echeance, rendu_le: rendu }, maintenant = Date.now()) {
  if (!echeance) return false;
  const lim = new Date(echeance).getTime();
  return rendu ? new Date(rendu).getTime() > lim : maintenant > lim;
}
export const dateHeure = iso => (iso ? new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' à') : '');
// <input type="datetime-local"> ⇄ ISO
export const versChampDate = iso => { if (!iso) return ''; const d = new Date(iso), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
export const depuisChampDate = v => { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };
// Résumé d'un suivi : { absent: n, ouvert: n, … }
export function resumeSuivi(lignes) { const r = { absent: 0, ouvert: 0, en_cours: 0, rendu: 0, corrige: 0, renvoye: 0 }; for (const l of lignes) r[statutDevoir(l)]++; return r; }
