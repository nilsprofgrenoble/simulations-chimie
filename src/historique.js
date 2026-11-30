// ════════════════════════════════════════════════════════════════════════════
//  ANNULER / RÉTABLIR pour les outils d'écriture (grapheur, tableur, traitement de texte)
//  useHistorique(etat, setEtat) garde les états précédents (60 au plus) ; les modifications très rapprochées (frappe au clavier) forment une seule étape.
//  Quand l'état change AILLEURS que par cet outil (camarade en co-édition, modèle déposé, retour du compte), l'historique est effacé :
//  revenir en arrière écraserait sinon le travail des autres.
// ════════════════════════════════════════════════════════════════════════════
import { useRef, useState, useCallback, useEffect } from 'react';

const MAX = 60, RAFALE = 700;

export function useHistorique(etat, setEtatExt) {
  const courant = useRef(etat), passe = useRef([]), futur = useRef([]), derniere = useRef(0);
  const [drap, setDrap] = useState({ a: false, r: false });
  const rafraichir = () => setDrap({ a: passe.current.length > 0, r: futur.current.length > 0 });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (etat !== courant.current) { courant.current = etat; passe.current = []; futur.current = []; setDrap({ a: false, r: false }); }
  }, [etat]);
  const set = useCallback(f => {
    const avant = courant.current, apres = typeof f === 'function' ? f(avant) : f;
    if (apres === avant) return;
    const t = Date.now();
    if (avant !== null && avant !== undefined && (t - derniere.current > RAFALE || !passe.current.length)) { passe.current.push(avant); if (passe.current.length > MAX) passe.current.shift(); }
    derniere.current = t; futur.current = [];
    courant.current = apres; setEtatExt(apres); setDrap({ a: passe.current.length > 0, r: false });
  }, [setEtatExt]);
  const aller = (de, vers) => {
    if (!de.current.length) return;
    const cible = de.current.pop(); vers.current.push(courant.current);
    courant.current = cible; derniere.current = 0; setEtatExt(cible); rafraichir();
  };
  // action « d'un bloc » (insertion d'une figure, ajout d'un onglet…) : toujours une étape d'annulation à part, même juste après une frappe
  const etape = f => { derniere.current = 0; f(); derniere.current = 0; };
  return { set, etape, annuler: () => aller(passe, futur), retablir: () => aller(futur, passe), peutAnnuler: drap.a, peutRetablir: drap.r };
}

// Raccourcis : Ctrl/⌘+Z annule, Ctrl+Y ou Ctrl+Maj+Z rétablit. Dans un champ de saisie ordinaire, c'est le navigateur qui s'en charge (editable = true pour le texte, géré par l'outil).
export function surToucheHistorique(h, ev, editable = false) {
  if (!(ev.ctrlKey || ev.metaKey) || ev.altKey) return false;
  const k = String(ev.key).toLowerCase();
  if (k !== 'z' && k !== 'y') return false;
  const t = ev.target, nom = t && t.tagName;
  if (!editable && (nom === 'INPUT' || nom === 'TEXTAREA' || nom === 'SELECT' || (t && t.isContentEditable))) return false;
  ev.preventDefault();
  if (k === 'y' || ev.shiftKey) h.retablir(); else h.annuler();
  return true;
}

// Texte d'état pour « mon outil » (état gardé sur l'appareil, copié dans le compte d'un élève connecté)
export const texteEnregistrement = (eleve, statut) => (eleve ? (statut === 'echec' ? '⚠ Pas enregistré dans votre compte (connexion ?) — gardé sur cet appareil' : statut === 'ok' ? '✔ Enregistré dans votre compte (votre professeur peut le consulter)' : '✔ Gardé sur cet appareil') : '✔ Gardé sur cet appareil');
