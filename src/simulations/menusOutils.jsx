import { useState, useRef, useEffect } from "react";
import "./menusOutils.css";
// Éléments d'interface communs au Tableur, au Traitement de texte et au Grapheur : menus, boutons d'icône, plein écran.

// Barre de menus (Fichier, Insertion…) : un panneau qui se referme après un choix, au clic à côté ou avec Échap
export function Menu({ nom, icone, children, aide, compact }) {
  const [ouvert, setOuvert] = useState(false), ref = useRef(null);
  useEffect(() => {
    if (!ouvert) return undefined;
    const dehors = ev => { if (ref.current && !ref.current.contains(ev.target)) setOuvert(false); };
    const touche = ev => { if (ev.key === 'Escape') setOuvert(false); };
    document.addEventListener('pointerdown', dehors); document.addEventListener('keydown', touche);
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', touche); };
  }, [ouvert]);
  return <div className="tb-menu" ref={ref}>
    <button type="button" className={'tb-menu-btn' + (compact ? ' tb-menu-compact' : '')} aria-haspopup="menu" aria-expanded={ouvert} title={aide} onClick={() => setOuvert(o => !o)}>{icone && <span aria-hidden="true">{icone} </span>}{nom} <span aria-hidden="true" className="tb-fleche">▾</span></button>
    {ouvert && <div className="tb-menu-pan" role="menu" onClick={() => setOuvert(false)}>{children}</div>}
  </div>;
}
export const Item = ({ t, ic, onClick, coche, off, kb, titre }) => <button type="button" role={coche === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={coche === undefined ? undefined : !!coche} className="tb-item" disabled={off} title={titre} onClick={onClick}>
  <span className="tb-ic" aria-hidden="true">{coche === undefined ? ic : coche ? '✔' : ''}</span><span className="tb-it">{t}</span>{kb && <kbd>{kb}</kbd>}
</button>;
export const Titre = ({ t }) => <div className="tb-menu-titre" role="presentation">{t}</div>;
export const Bt = ({ t, titre, on, actif, off, style, children }) => <button type="button" className={'tb-bt' + (actif ? ' tb-bt-on' : '')} aria-pressed={actif === undefined ? undefined : !!actif} aria-label={(titre || t || '').replace(/\s*\(.*\)$/, '')} title={titre || t} disabled={off} onClick={on} style={style}>{children ?? t}</button>;

