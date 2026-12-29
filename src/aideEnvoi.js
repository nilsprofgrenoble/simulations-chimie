import { getSession, estEleve, rest } from './serveur';

// Élève connecté : la réussite est enregistrée en deux temps (créée non réussie, puis réussie), comme pour les exercices
// (une ligne créée d'emblée réussie est signalée au professeur, supabase/61). Étoiles : 4 − essais (carnet.js).
export async function enregistrerAide(cle, etoiles) {
  if (!estEleve(getSession())) return false;
  try {
    const r = await rest('activites?select=id', { method: 'POST', corps: { cle, duree_s: 0, essais: 4 - etoiles, corrections_vues: 0, reussi: false }, entetes: { Prefer: 'return=representation' } });
    await rest(`activites?id=eq.${r[0].id}`, { method: 'PATCH', corps: { reussi: true, maj: new Date().toISOString() } });
    return true;
  } catch { return false; }   // réessayé à la prochaine réussite du même niveau
}
