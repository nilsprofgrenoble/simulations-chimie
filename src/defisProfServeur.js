// Défis des enseignants : lecture des défis réussis et enregistrement des actions sans trace (supabase/50-defis-enseignants.sql).
// Tout est silencieux : si le serveur n'a pas ce script, ou en cas d'erreur réseau, la carte des défis ne s'affiche simplement pas.
import { useState, useEffect, useCallback } from "react";
import { rest } from "./serveur";

export async function chargerDefisProf() {
  try {
    const d = await rest('rpc/prof_defis', { method: 'POST', corps: {} });
    return d && Array.isArray(d.faits) ? { faits: d.faits, bonus: Number(d.bonus) || 0 } : null;
  } catch { return null; }
}

// Une action n'est envoyée qu'une fois par appareil (le serveur ignore de toute façon les doublons)
const ENVOYEES = new Set();
export function noterEvenement(action) {
  if (ENVOYEES.has(action)) return;
  ENVOYEES.add(action);
  try { if (window.localStorage.getItem(`defis-evt-${action}`) === '1') return; } catch { /* sans mémoire : on envoie */ }
  rest('rpc/prof_evenement', { method: 'POST', corps: { a: action } })
    .then(() => { try { window.localStorage.setItem(`defis-evt-${action}`, '1'); } catch { /* sans mémoire */ } })
    .catch(() => { /* serveur sans le script 50 ou réseau absent : on ne réessaie pas avant le prochain chargement */ });
}

// etat : null tant que ce n'est pas chargé ou si le serveur ne sait pas répondre
export function useDefisProf(actif) {
  const [etat, setEtat] = useState(null), [v, setV] = useState(0);
  useEffect(() => {
    if (!actif) return undefined;
    let vivant = true;
    chargerDefisProf().then(d => { if (vivant) setEtat(d); });
    return () => { vivant = false; };
  }, [actif, v]);
  const recharger = useCallback(() => setV(x => x + 1), []);
  return { etat, recharger };
}
