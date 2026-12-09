import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ongletDocument } from './ouvertureFenetre';
import { Pic } from './Pictos';
import './simulations/interfaceModerne.css';
// Texte d'état : un « ✔ » ou « ⚠ » de tête devient un pictogramme
const Etat = ({ t }) => typeof t === 'string' && /^[✔⚠] /.test(t) ? <><Pic n={t[0] === '✔' ? 'ok' : 'warn'}/>{t.slice(2)}</> : t;

// Onglet « document » : emplacement de la barre fine du haut (nom, état d'enregistrement), sinon null.
// Lu juste après l'affichage (avant que l'écran soit peint) : la barre de l'application existe alors déjà.
// eslint-disable-next-line react-refresh/only-export-components
export function usePlaceDocument() {
  const [place, setPlace] = useState(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useLayoutEffect(() => { if (ongletDocument()) setPlace(document.getElementById('barre-document-doc')); }, []);
  return place;
}

// Menus de l'outil (Fichier, Insertion…) : dans l'onglet « document » sur ordinateur, ils montent dans la barre du haut, à côté du nom
// du document, comme dans Google Docs (une ligne de gagnée). Sur téléphone, ils restent dans la barre de l'outil.
// eslint-disable-next-line react-refresh/only-export-components
export function usePlaceMenus() {
  const [place, setPlace] = useState(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useLayoutEffect(() => { if (ongletDocument() && !window.matchMedia('(max-width: 899px)').matches) setPlace(document.getElementById('barre-document-menus')); }, []);
  return place;
}

// Boutons + état d'enregistrement, en tête de l'outil. statut : texte déjà prêt (ou rien)
export function BarreHistorique({ h, statut = null }) {
  // Onglet « document » : Annuler / Rétablir sont des icônes de la barre de menus de l'outil ; l'état d'enregistrement va dans la barre du haut
  const place = usePlaceDocument();
  if (place) return statut ? createPortal(<span className="bd-statut" role="status" aria-live="polite"><Etat t={statut}/></span>, place) : null;
  return <div className="gr-historique" role="toolbar" aria-label="Annuler et rétablir">
    <button onClick={h.annuler} disabled={!h.peutAnnuler} className="tb-pb" title="Annuler (Ctrl+Z)" aria-label="Annuler"><Pic n="undo"/>Annuler</button>
    <button onClick={h.retablir} disabled={!h.peutRetablir} className="tb-pb" title="Rétablir (Ctrl+Y)" aria-label="Rétablir"><Pic n="redo"/>Rétablir</button>
    {statut && <span className="gr-statut gr-enreg" role="status" aria-live="polite"><Etat t={statut}/></span>}
  </div>;
}
// Seulement l'état d'enregistrement (le texte a déjà ses propres boutons ↶ ↷ dans sa barre d'outils)
export function EtatEnregistrement({ statut }) {
  const place = usePlaceDocument();
  if (place) return statut ? createPortal(<span className="bd-statut" role="status" aria-live="polite"><Etat t={statut}/></span>, place) : null;
  return statut ? <div className="gr-historique"><span className="gr-statut gr-enreg" role="status" aria-live="polite"><Etat t={statut}/></span></div> : null;
}

// Actions du document (nouveau, ouvrir un autre, dupliquer, versions, supprimer) : rangées en tête du menu « Fichier » de l'outil
// (comme dans Google Docs). La barre du document les publie ici, le menu « Fichier » du texte ou du tableur les affiche.
let contenuMenuDoc = null; const abonnesMenuDoc = new Set();
// eslint-disable-next-line react-refresh/only-export-components
export function publierMenuDoc(c) { contenuMenuDoc = c; abonnesMenuDoc.forEach(f => f()); }
const abonnerMenuDoc = f => { abonnesMenuDoc.add(f); return () => abonnesMenuDoc.delete(f); };
export function MenuDocContenu() { return useSyncExternalStore(abonnerMenuDoc, () => contenuMenuDoc); }
