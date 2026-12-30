// ═══════════════════════════════════════════════════════════════════════════
//  QUESTIONS EN DIRECT : accès au serveur (supabase/26-questions-direct.sql). Les calculs sont dans directCalculs.js.
//  Les élèves n'ont aucun accès direct aux tables : ils passent par deux fonctions du serveur (direct_courante, direct_repondre).
// ═══════════════════════════════════════════════════════════════════════════
import { rest, rpcPublic, getSession, estProf } from '../serveur';
export * from './directCalculs';

// ── Serveur : professeur (tables, réservées au professeur de la classe) ──
const REP = { Prefer: 'return=representation' };
// Séance sans classe (supabase/51, « avec code ») : classe_id vide ; le serveur ne montre que les séances de l'enseignant connecté
const filtreClasse = classeId => (classeId ? `classe_id=eq.${classeId}` : 'classe_id=is.null');
export const seanceActive = async classeId => (await rest(`direct_seances?select=id,titre,cree_le,avec_code,code,interactives&${filtreClasse(classeId)}&active=eq.true`))[0] || null;
// interactives (supabase/91) : clés des questions interactives choisies, gardées avec la séance
export const creerSeance = async (classeId, titre, brouillon = false, avecCode = false, interactives = []) => (await rest('direct_seances', { method: 'POST', corps: { classe_id: classeId || null, titre, ...(brouillon ? { preparee: true } : {}), ...(avecCode || !classeId ? { avec_code: true } : {}), ...(interactives.length ? { interactives } : {}) }, entetes: REP }))[0];
// Séances préparées à l'avance (supabase/31) : invisibles des élèves tant qu'elles ne sont pas lancées
export const seancesPreparees = classeId => rest(`direct_seances?select=id,titre,cree_le,preparee,prevue_le,interactives,direct_questions(count)&${filtreClasse(classeId)}&preparee=eq.true&order=prevue_le.asc.nullslast,cree_le.asc`);
export const lancerSeance = async id => (await rest(`direct_seances?id=eq.${id}`, { method: 'PATCH', corps: { preparee: false }, entetes: REP }))[0];
export const majSeance = async (id, corps) => (await rest(`direct_seances?id=eq.${id}`, { method: 'PATCH', corps, entetes: REP }))[0];
export const supprimerSeance = id => rest(`direct_seances?id=eq.${id}`, { method: 'DELETE' });
export const terminerSeance = id => rest(`direct_seances?id=eq.${id}`, { method: 'PATCH', corps: { active: false } });
export const questionsDe = seanceId => rest(`direct_questions?select=*&seance_id=eq.${seanceId}&order=ordre.asc,maj.asc`);
export const ajouterQuestion = async (seanceId, q) => (await rest('direct_questions', { method: 'POST', corps: { seance_id: seanceId, ...q }, entetes: REP }))[0];
export const majQuestion = async (id, corps) => (await rest(`direct_questions?id=eq.${id}`, { method: 'PATCH', corps, entetes: REP }))[0];
export const supprimerQuestion = id => rest(`direct_questions?id=eq.${id}`, { method: 'DELETE' });
// Réponses des élèves avec compte et (supabase/51) des élèves sans compte, présentés comme des élèves « Élève 7 » (user_id = identifiant de l'invité)
export const reponsesDe = async (questionId, avecInvites = false) => {
  const [a, b] = await Promise.all([
    rest(`direct_reponses?select=user_id,choix,valeur,maj&question_id=eq.${questionId}`),
    avecInvites ? rest(`direct_reponses_invites?select=invite_id,choix,valeur,maj&question_id=eq.${questionId}`).catch(() => []) : [],
  ]);
  return [...a, ...b.map(r => ({ user_id: r.invite_id, choix: r.choix, valeur: r.valeur, maj: r.maj }))];
};
// Élèves sans compte d'une séance avec code : numéros seulement (aucune donnée personnelle)
export const invitesDe = seanceId => rest(`direct_invites?select=id,numero&seance_id=eq.${seanceId}&order=numero.asc`);
export const retirerInvite = id => rest(`direct_invites?id=eq.${id}`, { method: 'DELETE' });

// ── Serveur : élève (deux fonctions seulement) ──
export const questionCourante = () => rest('rpc/direct_courante', { method: 'POST', corps: {} });
// Présence (supabase/69) : l'élève connecté signale qu'il est là ; l'enseignant lit les élèves vus dans les 30 dernières secondes (null si le script 69 n'est pas installé)
export const signalerPresence = () => rest('rpc/direct_presence_ping', { method: 'POST', corps: {} });
export const presentsDe = async seanceId => { try { return await rest('rpc/direct_presents', { method: 'POST', corps: { p_seance: seanceId } }); } catch { return null; } };
export const repondre = (questionId, { choix = null, valeur = null }) =>
  rest('rpc/direct_repondre', { method: 'POST', corps: { p_question: questionId, p_choix: choix, p_valeur: valeur } });

// ── Bilans de fin de séance (supabase/28) : étoiles et conseils « à retravailler », calculés par le serveur quand la séance est terminée ──
export const seancesTerminees = async classeId => {
  const debut = 'direct_seances?select=id,titre,cree_le,interactives,', fin = `direct_questions(count)&${filtreClasse(classeId)}&active=eq.false&preparee=eq.false&order=cree_le.desc&limit=100`;
  try { return await rest(`${debut}conservee,${fin}`); }
  catch { return (await rest(`${debut}${fin}`)).map(s => ({ ...s, conservee: false })); }          // script 32 pas encore appliqué
};
// Archives (supabase/32) : conserver, supprimer (une ou plusieurs séances), réutiliser les questions dans une nouvelle séance préparée
export const conserverSeance = (id, conservee) => majSeance(id, { conservee });
export const supprimerSeances = ids => rest(`direct_seances?id=in.(${ids.join(',')})`, { method: 'DELETE' });
export async function copierSeance(classeId, source, titre) {
  const [origine] = await rest(`direct_seances?select=interactives&id=eq.${source}`);
  const interactives = origine?.interactives || [];
  const nouvelle = await creerSeance(classeId, titre.slice(0, 80), true, false, interactives);
  const qs = await questionsDe(source);
  for (const q of qs) {
    await ajouterQuestion(nouvelle.id, { type: q.type, enonce: q.enonce, donnee: q.donnee, choix: q.choix, bonne: q.bonne, attendue: q.attendue, tol_rel: q.tol_rel, tol_abs: q.tol_abs,
      unite: q.unite, explication: q.explication, figure: q.figure, chapitre: q.chapitre, theme: q.theme, ordre: q.ordre });
  }
  return { seance: nouvelle, nb: qs.length + interactives.length };
}
export const bilansDeSeance = seanceId => rest(`direct_bilans?select=user_id,nb_questions,nb_repondues,nb_justes,etoiles,temps_justes_s&seance_id=eq.${seanceId}`);
export const conseilsDeSeance = seanceId => rest(`direct_a_revoir?select=id,user_id,chapitre,theme,nb_reponses,nb_ratees,retire&seance_id=eq.${seanceId}&order=id.asc`);
export const retirerConseil = (id, retire) => rest(`direct_a_revoir?id=eq.${id}`, { method: 'PATCH', corps: { retire } });
export const mesBilans = () => rest('direct_bilans?select=seance_id,classe_id,titre,nb_questions,nb_repondues,nb_justes,etoiles,cree_le&order=cree_le.desc&limit=10');
export const mesConseils = () => rest('direct_a_revoir?select=id,seance_id,chapitre,theme,nb_reponses,nb_ratees,cree_le&order=cree_le.desc&limit=30');
// Les 5 premiers d'une séance terminée (nombre de réponses justes, puis temps de réponse) : élèves de la classe et professeur
export const classementDe = seanceId => rest('rpc/direct_classement', { method: 'POST', corps: { s: seanceId } });

// ── Élèves SANS compte (supabase/51) : trois fonctions, liées au jeton secret reçu en rejoignant ──
export const ADRESSE_REJOINDRE = 'paillasse-virtuelle.fr/direct';
export const rejoindreAvecCode = code => rpcPublic('direct_rejoindre', { p_code: code });
// Vote par cartes (supabase/95) : la carte n prend le numéro 500 + n. Le jeton de l'enseignant, s'il est connecté, permet
// de reprendre une carte déjà arrivée (autre téléphone).
export const rejoindreAvecCarte = (code, carte) => {
  const corps = { p_code: code, p_carte: carte };
  return estProf(getSession()) ? rest('rpc/direct_rejoindre_carte', { method: 'POST', corps }) : rpcPublic('direct_rejoindre_carte', corps);
};
export const nomInvite = numero => (numero > 500 ? `Carte ${numero - 500}` : `Élève ${numero}`);
export const questionCouranteInvite = jeton => rpcPublic('direct_courante_invite', { p_jeton: jeton });
export const repondreInvite = (jeton, questionId, { choix = null, valeur = null }) =>
  rpcPublic('direct_repondre_invite', { p_jeton: jeton, p_question: questionId, p_choix: choix, p_valeur: valeur });
// Code affiché en deux groupes de trois chiffres (plus facile à lire au tableau)
export const codeLisible = c => (c ? `${String(c).slice(0, 3)} ${String(c).slice(3)}` : '');

// Les réponses de la classe aux activités d'une séance terminée, sans aucun nom (supabase/93) ; [] tant que le script n'est pas installé.
export const activitesDeSeance = async id => { try { return (await rest('rpc/direct_seance_activites', { method: 'POST', corps: { p_seance: id } })) || []; } catch { return []; } };

// Toutes les réponses gardées sans nom (supabase/93) des séances terminées d'une classe : [{ seance, date, cle, traces }].
export async function historiqueClasse(classeId) {
  const seances = await seancesTerminees(classeId), liste = [];
  for (let i = 0; i < seances.length; i += 8) {
    const lot = await Promise.all(seances.slice(i, i + 8).map(async s =>
      ((await rest('rpc/direct_seance_activites', { method: 'POST', corps: { p_seance: s.id } })) || []).map(a => ({ seance: s.id, date: s.cree_le, cle: a.cle, traces: a.traces || [] }))));
    liste.push(...lot.flat());
  }
  return liste;
}

// Activités lancées au tableau (supabase/87), pour un élève sans compte : ici les cartes.
export const activiteCouranteInvite = jeton => rpcPublic('direct_pari_courant', { p_jeton: jeton });
export const repondreActiviteInvite = (jeton, pari, trace) => rpcPublic('direct_pari_repondre', { p_pari: pari, p_trace: trace, p_jeton: jeton });
