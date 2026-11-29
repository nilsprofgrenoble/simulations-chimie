// ═══════════════════════════════════════════════════════════════════════════
//  QUESTIONS EN DIRECT : accès au serveur (supabase/26-questions-direct.sql). Les calculs sont dans directCalculs.js.
//  Les élèves n'ont aucun accès direct aux tables : ils passent par deux fonctions du serveur (direct_courante, direct_repondre).
// ═══════════════════════════════════════════════════════════════════════════
import { rest } from '../serveur';
export * from './directCalculs';

// ── Serveur : professeur (tables, réservées au professeur de la classe) ──
const REP = { Prefer: 'return=representation' };
export const seanceActive = async classeId => (await rest(`direct_seances?select=id,titre,cree_le&classe_id=eq.${classeId}&active=eq.true`))[0] || null;
export const creerSeance = async (classeId, titre, brouillon = false) => (await rest('direct_seances', { method: 'POST', corps: { classe_id: classeId, titre, ...(brouillon ? { preparee: true } : {}) }, entetes: REP }))[0];
// Séances préparées à l'avance (supabase/31) : invisibles des élèves tant qu'elles ne sont pas lancées
export const seancesPreparees = classeId => rest(`direct_seances?select=id,titre,cree_le,preparee,prevue_le,direct_questions(count)&classe_id=eq.${classeId}&preparee=eq.true&order=prevue_le.asc.nullslast,cree_le.asc`);
export const lancerSeance = async id => (await rest(`direct_seances?id=eq.${id}`, { method: 'PATCH', corps: { preparee: false }, entetes: REP }))[0];
export const majSeance = async (id, corps) => (await rest(`direct_seances?id=eq.${id}`, { method: 'PATCH', corps, entetes: REP }))[0];
export const supprimerSeance = id => rest(`direct_seances?id=eq.${id}`, { method: 'DELETE' });
export const terminerSeance = id => rest(`direct_seances?id=eq.${id}`, { method: 'PATCH', corps: { active: false } });
export const questionsDe = seanceId => rest(`direct_questions?select=*&seance_id=eq.${seanceId}&order=ordre.asc,maj.asc`);
export const ajouterQuestion = async (seanceId, q) => (await rest('direct_questions', { method: 'POST', corps: { seance_id: seanceId, ...q }, entetes: REP }))[0];
export const majQuestion = async (id, corps) => (await rest(`direct_questions?id=eq.${id}`, { method: 'PATCH', corps, entetes: REP }))[0];
export const supprimerQuestion = id => rest(`direct_questions?id=eq.${id}`, { method: 'DELETE' });
export const reponsesDe = questionId => rest(`direct_reponses?select=user_id,choix,valeur,maj&question_id=eq.${questionId}`);

// ── Serveur : élève (deux fonctions seulement) ──
export const questionCourante = () => rest('rpc/direct_courante', { method: 'POST', corps: {} });
export const repondre = (questionId, { choix = null, valeur = null }) =>
  rest('rpc/direct_repondre', { method: 'POST', corps: { p_question: questionId, p_choix: choix, p_valeur: valeur } });

// ── Bilans de fin de séance (supabase/28) : étoiles et conseils « à retravailler », calculés par le serveur quand la séance est terminée ──
export const seancesTerminees = async classeId => {
  const debut = 'direct_seances?select=id,titre,cree_le,', fin = `direct_questions(count)&classe_id=eq.${classeId}&active=eq.false&preparee=eq.false&order=cree_le.desc&limit=100`;
  try { return await rest(`${debut}conservee,${fin}`); }
  catch { return (await rest(`${debut}${fin}`)).map(s => ({ ...s, conservee: false })); }          // script 32 pas encore appliqué
};
// Archives (supabase/32) : conserver, supprimer (une ou plusieurs séances), réutiliser les questions dans une nouvelle séance préparée
export const conserverSeance = (id, conservee) => majSeance(id, { conservee });
export const supprimerSeances = ids => rest(`direct_seances?id=in.(${ids.join(',')})`, { method: 'DELETE' });
export async function copierSeance(classeId, source, titre) {
  const nouvelle = await creerSeance(classeId, titre.slice(0, 80), true);
  const qs = await questionsDe(source);
  for (const q of qs) {
    await ajouterQuestion(nouvelle.id, { type: q.type, enonce: q.enonce, donnee: q.donnee, choix: q.choix, bonne: q.bonne, attendue: q.attendue, tol_rel: q.tol_rel, tol_abs: q.tol_abs,
      unite: q.unite, explication: q.explication, figure: q.figure, chapitre: q.chapitre, theme: q.theme, ordre: q.ordre });
  }
  return { seance: nouvelle, nb: qs.length };
}
export const bilansDeSeance = seanceId => rest(`direct_bilans?select=user_id,nb_questions,nb_repondues,nb_justes,etoiles,temps_justes_s&seance_id=eq.${seanceId}`);
export const conseilsDeSeance = seanceId => rest(`direct_a_revoir?select=id,user_id,chapitre,theme,nb_reponses,nb_ratees,retire&seance_id=eq.${seanceId}&order=id.asc`);
export const retirerConseil = (id, retire) => rest(`direct_a_revoir?id=eq.${id}`, { method: 'PATCH', corps: { retire } });
export const mesBilans = () => rest('direct_bilans?select=seance_id,titre,nb_questions,nb_repondues,nb_justes,etoiles,cree_le&order=cree_le.desc&limit=10');
export const mesConseils = () => rest('direct_a_revoir?select=id,seance_id,chapitre,theme,nb_reponses,nb_ratees,cree_le&order=cree_le.desc&limit=30');
// Les 5 premiers d'une séance terminée (nombre de réponses justes, puis temps de réponse) : élèves de la classe et professeur
export const classementDe = seanceId => rest('rpc/direct_classement', { method: 'POST', corps: { s: seanceId } });
