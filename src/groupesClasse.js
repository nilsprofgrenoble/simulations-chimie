// Groupes à l'intérieur d'une classe (demi-groupes, TP) : une liste d'élèves de la classe, pour les viser d'un coup ou
// filtrer des résultats. Un seul compte par élève. Base : supabase/96-groupes-classe.sql (tant qu'il n'est pas appliqué,
// lire() échoue et le site ne montre rien).
import { useCallback, useEffect, useState } from 'react';
import { rest } from './serveur';

export const GROUPES = {
  lire: classe => rest(`classe_groupes?select=id,nom,membres&classe_id=eq.${classe}&order=cree_le`),
  creer: (classe, nom, membres) => rest('classe_groupes', { method: 'POST', corps: { classe_id: classe, nom, membres } }),
  modifier: (id, nom, membres) => rest(`classe_groupes?id=eq.${id}`, { method: 'PATCH', corps: { nom, membres } }),
  supprimer: id => rest(`classe_groupes?id=eq.${id}`, { method: 'DELETE' }),
};

/** Les membres encore présents dans la classe (un élève parti reste dans la liste enregistrée, on l'ignore). */
export const membresDe = (groupe, eleves) => { const s = new Set(groupe?.membres || []); return eleves.filter(e => s.has(e.user_id)); };

/** groupes : null tant qu'on ne sait pas, ou si le site ne les gère pas encore. */
export function useGroupes(classeId) {
  const [etat, setEtat] = useState({ classe: null, liste: null }), [version, setVersion] = useState(0);
  useEffect(() => {
    let vivant = true;
    if (classeId) GROUPES.lire(classeId).then(l => { if (vivant) setEtat({ classe: classeId, liste: Array.isArray(l) ? l : null }); }).catch(() => { if (vivant) setEtat({ classe: classeId, liste: null }); });
    return () => { vivant = false; };
  }, [classeId, version]);
  return [etat.classe === classeId ? etat.liste : null, useCallback(() => setVersion(v => v + 1), [])];
}
