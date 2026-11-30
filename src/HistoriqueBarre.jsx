import { stylePetitBouton } from './commun';

// Boutons + état d'enregistrement, en tête de l'outil. statut : texte déjà prêt (ou rien)
export function BarreHistorique({ h, statut = null }) {
  return <div className="gr-historique" role="toolbar" aria-label="Annuler et rétablir">
    <button onClick={h.annuler} disabled={!h.peutAnnuler} style={stylePetitBouton(false, '#475569')} title="Annuler (Ctrl+Z)" aria-label="Annuler">↶ Annuler</button>
    <button onClick={h.retablir} disabled={!h.peutRetablir} style={stylePetitBouton(false, '#475569')} title="Rétablir (Ctrl+Y)" aria-label="Rétablir">↷ Rétablir</button>
    {statut && <span className="gr-statut gr-enreg" role="status" aria-live="polite">{statut}</span>}
  </div>;
}
// Seulement l'état d'enregistrement (le texte a déjà ses propres boutons ↶ ↷ dans sa barre d'outils)
export function EtatEnregistrement({ statut }) { return statut ? <div className="gr-historique"><span className="gr-statut gr-enreg" role="status" aria-live="polite">{statut}</span></div> : null; }
