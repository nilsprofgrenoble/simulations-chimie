import { Pic } from './Pictos';
import './simulations/interfaceModerne.css';
// Texte d'état : un « ✔ » ou « ⚠ » de tête devient un pictogramme
const Etat = ({ t }) => typeof t === 'string' && /^[✔⚠] /.test(t) ? <><Pic n={t[0] === '✔' ? 'ok' : 'warn'}/>{t.slice(2)}</> : t;

// Boutons + état d'enregistrement, en tête de l'outil. statut : texte déjà prêt (ou rien)
export function BarreHistorique({ h, statut = null }) {
  return <div className="gr-historique" role="toolbar" aria-label="Annuler et rétablir">
    <button onClick={h.annuler} disabled={!h.peutAnnuler} className="tb-pb" title="Annuler (Ctrl+Z)" aria-label="Annuler"><Pic n="undo"/>Annuler</button>
    <button onClick={h.retablir} disabled={!h.peutRetablir} className="tb-pb" title="Rétablir (Ctrl+Y)" aria-label="Rétablir"><Pic n="redo"/>Rétablir</button>
    {statut && <span className="gr-statut gr-enreg" role="status" aria-live="polite"><Etat t={statut}/></span>}
  </div>;
}
// Seulement l'état d'enregistrement (le texte a déjà ses propres boutons ↶ ↷ dans sa barre d'outils)
export function EtatEnregistrement({ statut }) { return statut ? <div className="gr-historique"><span className="gr-statut gr-enreg" role="status" aria-live="polite"><Etat t={statut}/></span></div> : null; }
