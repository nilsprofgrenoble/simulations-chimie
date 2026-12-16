// ═══════════════════════════════════════════════════════════════════════════
//  ÉQUIPE D'UNE CLASSE (audit UX du 15 déc. 2026, rang 25 ; supabase/71-equipe-classe.sql)
//  • Élève : mes_professeurs() → les professeurs de SA classe (nom seulement). Lu une fois par session de page.
//  • Professeur : profs_classe(c) (supabase/09) → les professeurs d'une de ses classes.
//  Sans le script 71 (ou hors connexion) : liste vide, et le site n'affiche simplement aucun nom.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from 'react';
import { rest } from './serveur';

let mesProfs = null;     // promesse partagée (élève)
export function useMesProfesseurs(actif = true) {
  const [liste, setListe] = useState([]);
  useEffect(() => {
    if (!actif) return undefined;
    let vivant = true;
    if (!mesProfs) mesProfs = rest('rpc/mes_professeurs', { method: 'POST', corps: {} }).then(r => (Array.isArray(r) ? r : [])).catch(() => { mesProfs = null; return []; });
    mesProfs.then(r => { if (vivant) setListe(r); });
    return () => { vivant = false; };
  }, [actif]);
  return liste;
}
export function useProfsClasse(classeId, actif = true) {
  const [liste, setListe] = useState([]);
  useEffect(() => {
    if (!actif || !classeId) return undefined;
    let vivant = true;
    rest('rpc/profs_classe', { method: 'POST', corps: { c: classeId } }).then(r => { if (vivant) setListe(Array.isArray(r) ? r : []); }).catch(() => { if (vivant) setListe([]); });
    return () => { vivant = false; };
  }, [classeId, actif]);
  return liste;
}
// Nom de l'auteur d'un devoir : devoir de simulation (prof_id) ou de TP (auteur, déjà un nom). null si inconnu.
export function auteurDevoir(d, profs) {
  if (!d) return null;
  if (d.prof_id) return profs.find(p => p.prof_id === d.prof_id)?.nom || null;
  return typeof d.auteur === 'string' && d.auteur && d.auteur !== 'votre professeur' ? d.auteur : null;
}
// Le devoir est-il le mien ? (professeur ; TP comparé par nom, faute d'identifiant renvoyé par cours_devoirs_prof)
export function estMonDevoir(d, profs) {
  const moi = profs.find(p => p.moi);
  if (!moi) return false;
  if (d.prof_id) return d.prof_id === moi.prof_id;
  return typeof d.auteur === 'string' && d.auteur === moi.nom;
}
