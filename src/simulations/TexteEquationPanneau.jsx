import { useEffect, useRef, useState } from "react";
import { fraction, puissance, indice, racine, deplacer, supprimer, insererTexte } from "../editeurMaths.js";
import { eqVersHtml, eqVersTexte, depuisLineaire, nettoyerJetons, saisir, EQ_MAX } from "./texteEquation.js";

// ═════════════════════════════════════════════════════════════════
//  ÉDITEUR D'ÉQUATION du traitement de texte (Insertion › Équation, bouton de la barre, clic sur une équation).
//  Saisie « 2D » avec le moteur de la calculatrice : / fraction, ^ exposant, _ indice, flèches pour se déplacer.
//  La frappe passe par un vrai champ de saisie caché : le clavier du téléphone s'ouvre, les accents et touches mortes (^ en AZERTY) marchent.
// ═════════════════════════════════════════════════════════════════
const ICONE = { frac: ['FO', 'a', 'FS', 'b', 'FC'], exp: ['x', 'PO', '2', 'PC'], ind: ['x', 'IO', '2', 'IC'], rac: ['RO', 'x', 'RC'] };
const Ico = ({ t }) => <span className="tx-eq tx-eq-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: eqVersHtml(t) }}/>;
const SIGNES = ['=', '+', '−', '×', '·', '±', '→', '⇌', '≈', '≠', '≤', '≥', '°', '%'];
const GRECS = ['Δ', 'α', 'β', 'γ', 'δ', 'ε', 'η', 'θ', 'λ', 'μ', 'ν', 'π', 'ρ', 'σ', 'τ', 'φ', 'ω', 'Ω'];
const SENTINELLE = '  ';   // le champ caché garde toujours ces deux espaces : un retour arrière du téléphone les efface et se détecte

// cible : équation modifiée (élément) ou endroit d'insertion (Range) : la page défile pour qu'elle reste visible au-dessus du panneau
export function PanneauEquation({ initial, modification = false, conversion = false, cible = null, onValider, onSupprimer, onFermer }) {
  const [ed, setEd] = useState(() => ({ t: initial || [], c: (initial || []).length }));
  const champ = useRef(null), boite = useRef(null);
  const focus = () => { const c = champ.current; if (c) { c.focus({ preventScroll: true }); try { c.setSelectionRange(c.value.length, c.value.length); } catch { /* rien */ } } };
  useEffect(() => {
    focus();
    const pan = boite.current; if (!pan) return;
    if (getComputedStyle(pan).position !== 'fixed') { if (pan.scrollIntoView) pan.scrollIntoView({ block: 'start' }); return; }   // téléphone : le panneau est dans la page
    if (!cible || !cible.getBoundingClientRect) return;
    let rc = cible.getBoundingClientRect();
    if (!rc.height && cible.startContainer) { const n = cible.startContainer.nodeType === 1 ? cible.startContainer : cible.startContainer.parentNode; if (n && n.getBoundingClientRect) rc = n.getBoundingClientRect(); }
    const haut = pan.getBoundingClientRect().top;
    if (rc.bottom > haut - 16 || rc.top < 60) {
      const dy = rc.top - Math.max(90, (haut - rc.height) / 2);
      const n = cible.nodeType === 1 ? cible : cible.startContainer, cadre = n && (n.nodeType === 1 ? n : n.parentNode).closest('.mo-plein .tx-page-cadre');
      (cadre || window).scrollBy({ top: dy });
    }
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const maj = f => { setEd(s => { const r = f(s); return r && r.t.length <= EQ_MAX ? r : s; }); focus(); };
  const taper = txt => maj(s => [...txt].reduce(saisir, s));
  const valider = () => onValider(nettoyerJetons(ed.t));
  const lireChamp = () => {
    const c = champ.current; if (!c) return;
    const v = c.value;
    if (v.length < SENTINELLE.length) { const n = SENTINELLE.length - v.length; maj(s => { for (let k = 0; k < n; k++) s = supprimer(s); return s; }); }
    else { const ajout = v.startsWith(SENTINELLE) ? v.slice(SENTINELLE.length) : v.replace(/\u00a0/g, ''); if (ajout) taper(ajout.replace(/\n/g, '')); }
    c.value = SENTINELLE; try { c.setSelectionRange(SENTINELLE.length, SENTINELLE.length); } catch { /* rien */ }
  };
  const clavier = ev => {
    if (ev.nativeEvent.isComposing) return;
    const k = ev.key;
    if (k === 'Enter') { ev.preventDefault(); valider(); return; }
    if (k === 'Escape') { ev.preventDefault(); onFermer(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (k === 'Backspace') { ev.preventDefault(); maj(s => supprimer(s)); return; }
    if (k === 'Delete') { ev.preventDefault(); maj(s => (s.c < s.t.length ? supprimer(deplacer(s, 'd')) : s)); return; }
    if (k === 'Home' || k === 'End') { ev.preventDefault(); maj(s => ({ ...s, c: k === 'Home' ? 0 : s.t.length })); return; }
    const fl = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b' }[k];
    if (fl) { ev.preventDefault(); maj(s => deplacer(s, fl)); }
  };
  const coller = ev => { ev.preventDefault(); const txt = (ev.clipboardData && ev.clipboardData.getData('text/plain')) || ''; const t = depuisLineaire(txt.slice(0, 400)); if (t.length) maj(s => insererTexte(s, t)); };
  // clic dans l'équation : le curseur se place à côté du caractère touché (à gauche ou à droite selon la moitié)
  const clic = ev => {
    ev.preventDefault();
    const x = ev.target.closest && ev.target.closest('[data-i]');
    if (x) { const i = Number(x.getAttribute('data-i')), r = x.getBoundingClientRect(), droite = !x.classList.contains('eq-ph') && ev.clientX > r.left + r.width / 2; maj(s => ({ ...s, c: Math.min(s.t.length, i + (droite ? 1 : 0)) })); }
    else focus();
  };
  const bt = (contenu, titre, f, extra = '') => <button key={titre} type="button" className={'tb-bt tx-eq-bt' + extra} title={titre} aria-label={titre} onMouseDown={ev => ev.preventDefault()} onClick={() => maj(f)}>{contenu}</button>;
  const vide = !ed.t.length;
  return (
    <div ref={boite} className="tx-inserer tx-eq-panneau" data-equation="1" role="region" aria-label="Éditeur d’équation">
      <div className="tx-inserer-tete"><b className="tx-inserer-titre-bloc">{modification ? 'Modifier l’équation' : 'Équation'}</b>
        <button type="button" className="tx-inserer-x" onClick={onFermer} aria-label="Fermer l’éditeur d’équation" title="Fermer (Échap)">✕</button></div>
      {conversion && <p className="gr-note tx-eq-note">Le texte sélectionné a été transformé : vérifiez, puis « Remplacer ».</p>}
      <div className="tx-eq-zone" onMouseDown={clic} onTouchEnd={() => focus()}>
        <span className="tx-eq tx-eq-ed" dangerouslySetInnerHTML={{ __html: eqVersHtml(ed.t, { c: ed.c, edition: true }) }}/>
        {vide && <span className="tx-eq-exemple" aria-hidden="true">par exemple : c = n / V</span>}
        <input ref={champ} className="tx-eq-champ" defaultValue={SENTINELLE} aria-label="Saisie de l’équation : / pour une fraction, ^ pour un exposant, _ pour un indice"
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done"
          onKeyDown={clavier} onInput={ev => { if (!ev.nativeEvent.isComposing) lireChamp(); }} onCompositionEnd={lireChamp} onPaste={coller}/>
      </div>
      <span className="tx-eq-lu" aria-live="polite">{vide ? 'Équation vide' : eqVersTexte(ed.t)}</span>
      <p className="gr-note tx-eq-aide">Au clavier : <kbd>/</kbd> fraction · <kbd>^</kbd> exposant · <kbd>_</kbd> indice · flèches pour se déplacer (<kbd>▶</kbd> ou espace pour sortir d’une boîte) · <kbd>Entrée</kbd> pour valider.</p>
      <div className="tx-eq-outils" role="toolbar" aria-label="Structures de l’équation">
        {bt(<><Ico t={ICONE.frac}/> Fraction</>, 'Fraction (touche /)', s => fraction(s))}
        {bt(<><Ico t={ICONE.exp}/> Exposant</>, 'Exposant (touche ^)', s => puissance(s))}
        {bt(<><Ico t={ICONE.ind}/> Indice</>, 'Indice (touche _)', s => indice(s))}
        {bt(<><Ico t={ICONE.rac}/> Racine</>, 'Racine carrée', s => racine(s))}
        {bt('( )', 'Parenthèses', s => insererTexte(s, ['(', ')'], 1))}
        <span className="tb-sep"/>
        {bt('◀', 'Curseur à gauche', s => deplacer(s, 'g'))}
        {bt('▲', 'Monter (numérateur)', s => deplacer(s, 'h'))}
        {bt('▼', 'Descendre (dénominateur)', s => deplacer(s, 'b'))}
        {bt('▶', 'Curseur à droite (sortir d’une boîte)', s => deplacer(s, 'd'))}
        {bt('⌫', 'Effacer', s => supprimer(s))}
      </div>
      <div className="tx-eq-outils" role="group" aria-label="Signes et lettres grecques">
        {[...SIGNES, ...GRECS].map(x => bt(x, `Insérer ${x}`, s => saisir(s, x), ' tx-eq-sym'))}
      </div>
      <div className="gr-ligne-btn">
        <button type="button" className="tx-eq-ok" onClick={valider} disabled={vide && !modification}>{modification ? 'Mettre à jour' : conversion ? 'Remplacer' : 'Insérer'}</button>
        {modification && <button type="button" className="tx-eq-sup" onClick={onSupprimer}>Supprimer l’équation</button>}
        <button type="button" className="tx-eq-annuler" onClick={onFermer}>Annuler</button>
      </div>
    </div>
  );
}
