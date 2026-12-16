// Historique d'une classe sur un chapitre (P2) : lit les séances terminées de la classe et ce que les élèves y ont répondu, avec les droits de l'enseignant
// (mêmes lectures que le bilan et le pilotage : aucun script SQL, aucune nouvelle donnée). Renvoie des pourcentages par question, jamais un élève.
import { rest } from '../serveur';
import { seancesTerminees, reponsesDe } from './direct';
import { tauxQuestion } from './directDerniere';

const NB_SEANCES_LUES = 40;
export async function historiqueClasse(classeId, chapitre) {
  if (!classeId || !chapitre) return null;
  const seances = (await seancesTerminees(classeId)).slice(0, NB_SEANCES_LUES);
  if (!seances.length) return null;
  const date = Object.fromEntries(seances.map(s => [s.id, new Date(s.cree_le).getTime()]));
  const qs = await rest(`direct_questions?select=id,seance_id,type,enonce,bonne,attendue,tol_rel,tol_abs&seance_id=in.(${seances.map(s => s.id).join(',')})&chapitre=eq.${encodeURIComponent(chapitre)}`);
  const derniere = seances.find(s => qs.some(q => q.seance_id === s.id));
  if (!derniere) return null;
  const stats = [];
  for (const q of qs.filter(x => x.seance_id === derniere.id)) {
    const t = tauxQuestion(q, await reponsesDe(q.id, true));
    stats.push({ enonce: q.enonce, pct: t.pct, nb: t.nb, justes: t.justes });
  }
  return { t: date[derniere.id], stats, poses: qs.map(q => ({ enonce: q.enonce, t: date[q.seance_id] })) };
}

// Pourcentages par question d'une séance qui vient de se terminer (séance avec code : gardés dans le navigateur de l'enseignant)
export async function statsDeSeance(questions, lireReponses) {
  const parChapitre = {};
  for (const q of questions) {
    if (!q.chapitre) continue;
    const t = tauxQuestion(q, await lireReponses(q.id, true));
    (parChapitre[q.chapitre] ||= []).push({ enonce: q.enonce, pct: t.pct, nb: t.nb, justes: t.justes });
  }
  return parChapitre;
}
