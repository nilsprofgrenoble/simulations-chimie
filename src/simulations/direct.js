// ═══════════════════════════════════════════════════════════════════════════
//  QUESTIONS EN DIRECT : accès au serveur (supabase/26-questions-direct.sql). Les calculs sont dans directCalculs.js.
//  Les élèves n'ont aucun accès direct aux tables : ils passent par deux fonctions du serveur (direct_courante, direct_repondre).
// ═══════════════════════════════════════════════════════════════════════════
import { rest } from '../serveur';
export * from './directCalculs';

// ── Serveur : professeur (tables, réservées au professeur de la classe) ──
const REP = { Prefer: 'return=representation' };
export const seanceActive = async classeId => (await rest(`direct_seances?select=id,titre,cree_le&classe_id=eq.${classeId}&active=eq.true`))[0] || null;
export const creerSeance = async (classeId, titre) => (await rest('direct_seances', { method: 'POST', corps: { classe_id: classeId, titre }, entetes: REP }))[0];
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
