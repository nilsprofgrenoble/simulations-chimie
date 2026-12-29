// Comment les élèves votent : sur leur téléphone, avec des cartes, ou les deux. Réglage gardé par le navigateur de l'enseignant
// (celui qui projette), aucun changement de la base.
import { useState, useEffect } from 'react';

const CLE = 'direct-vote';
export const VOTES = [['tel', 'leur téléphone'], ['cartes', 'des cartes à montrer'], ['deux', 'téléphone ou cartes']];
const lire = () => { try { const v = localStorage.getItem(CLE); return VOTES.some(([k]) => k === v) ? v : 'tel'; } catch { return 'tel'; } };
const abonnes = new Set();
export function useVote() {
  const [vote, set] = useState(lire);
  useEffect(() => { abonnes.add(set); return () => { abonnes.delete(set); }; }, []);
  return [vote, v => { try { localStorage.setItem(CLE, v); } catch { /* sans mémoire */ } abonnes.forEach(f => f(v)); }];
}
