// Accueil, découverte animée, guide d'étape et infobulles de l'outil « Plan factoriel »
import { useEffect, useId, useRef, useState } from 'react';
import { Pic } from '../Pictos';
import { GLOSSAIRE } from './planOutilTextes.js';
import { BLEU, ORANGE, ENCRE, GRIS } from './planOutilFormat.js';

// ---------- infobulle : un « ? » à côté d'un mot du vocabulaire ----------
export function Info({ t }) {
  const [pos, setPos] = useState(null);
  const bouton = useRef(null), id = useId();
  useEffect(() => {
    if (!pos) return undefined;
    const fermer = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !e.target.closest?.(`[data-bulle="${id}"]`)) setPos(null); };
    const defile = () => setPos(null);
    document.addEventListener('pointerdown', fermer); document.addEventListener('keydown', fermer); window.addEventListener('scroll', defile, { passive: true });
    return () => { document.removeEventListener('pointerdown', fermer); document.removeEventListener('keydown', fermer); window.removeEventListener('scroll', defile); };
  }, [pos, id]);
  const ouvrir = e => {
    e.preventDefault();
    if (pos) { setPos(null); return; }
    const r = bouton.current.getBoundingClientRect(), L = Math.min(300, window.innerWidth - 24);
    const left = Math.max(12, Math.min(r.left + r.width / 2 - L / 2, window.innerWidth - L - 12));
    setPos(r.bottom + 190 < window.innerHeight ? { left, width: L, top: r.bottom + 8 } : { left, width: L, bottom: window.innerHeight - r.top + 8 });
  };
  const [titre, texte] = GLOSSAIRE[t];
  return (
    <span data-bulle={id}>
      <button type="button" ref={bouton} className="po-info" aria-label={`Qu’est-ce que : ${titre} ?`} aria-expanded={!!pos} onClick={ouvrir}>?</button>
      {pos && <span role="note" className="po-bulle" style={pos}><b>{titre}</b>{texte}</span>}
    </span>);
}

// ---------- guide d'étape : ce qu'on voit, ce qu'on fait ----------
export function Guide({ etape, titre, voir, faire, children }) {
  return (
    <aside className="po-guide" aria-label={`Guide de l’étape ${etape}`}>
      <div className="po-guide-num" aria-hidden="true">{etape}</div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <h2>{titre}</h2>
        <p>{voir}</p>
        <ul>{faire.map((f, i) => (
          <li key={i} className={f.fait ? 'fait' : f.fait === false ? '' : 'libre'}>
            <span className="po-puce" aria-hidden="true">{f.fait && <svg viewBox="0 0 16 16" width="13" height="13"><path d="M3 8.5L6.5 12L13 4.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
            <span>{f.texte}{f.fait ? <span className="po-cache"> (fait)</span> : ''}</span>
          </li>))}</ul>
        {children}
      </div>
    </aside>);
}

// ---------- un verre et son comprimé (découverte) ----------
function Verre({ x, y, chaud, remue, temps, estompe, contour }) {
  const eau = chaud ? '#fdba74' : '#93c5fd';
  return (
    <g transform={`translate(${x} ${y})`} style={{ opacity: estompe ? 0.28 : 1, transition: 'opacity .5s' }}>
      {contour && <rect x="-34" y="-40" width="68" height="94" rx="14" fill="none" stroke={contour} strokeWidth="3" />}
      <path d="M-22 -26 L-18 28 Q-17 34 -10 34 L10 34 Q17 34 18 28 L22 -26" fill="#fff" stroke={ENCRE} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-20 -12 L-17 28 Q-16 32 -10 32 L10 32 Q16 32 17 28 L20 -12 Z" fill={eau} />
      <ellipse cx="0" cy="27" rx="9" ry="3.6" fill="#fff" stroke={ENCRE} strokeWidth="1.2" />
      {[[-8, 14, 2.6], [6, 6, 2], [-2, -2, 1.6], [9, 19, 1.8]].map(([cx, cy, r], i) => <circle key={i} className="po-bulles" style={{ animationDelay: `${i * 0.35}s` }} cx={cx} cy={cy} r={r} fill="#fff" />)}
      {remue && <><line x1="16" y1="-36" x2="-4" y2="18" stroke={GRIS} strokeWidth="3.4" strokeLinecap="round" /><path d="M-13 -5 q13 -8 26 0" fill="none" stroke={ENCRE} strokeWidth="1.5" strokeDasharray="4 3" /></>}
      {temps != null && <text y="50" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{temps} s</text>}
    </g>);
}

const ECRANS = [
  { titre: 'La question', texte: <>Un comprimé effervescent met un certain temps à disparaître. Qu’est-ce qui le fait aller plus vite : une eau plus <b>chaude</b> ? Le fait de <b>remuer</b> ? Ces deux réglages sont les <b>facteurs</b>. Le temps mesuré est la <b>réponse</b>.</> },
  { titre: 'Tous les essais possibles', texte: <>Chaque facteur prend deux <b>niveaux</b> : 20 ou 40 °C, sans ou avec agitation. On essaie toutes les combinaisons : 2 × 2 = <b>4 verres</b>, les 4 coins d’un carré. C’est un <b>plan d’expériences complet</b>.</> },
  { titre: 'L’effet de la température', texte: <>On compare les deux verres <b style={{ color: ORANGE }}>chauds</b> aux deux verres <b style={{ color: BLEU }}>froids</b>.<br />Chauds : en moyenne (56 + 40) / 2 = <b>48 s</b>. Froids : (97 + 64) / 2 = <b>80,5 s</b>.<br />Chauffer fait gagner 32,5 s. L’<b>effet</b> retenu dans les calculs est la moitié de cet écart, avec son signe : (48 − 80,5) / 2 = <b>−16,25 s</b>.</> },
  { titre: 'L’interaction', texte: <>Remuer fait gagner <b>33 s dans l’eau froide</b> (97 → 64), mais seulement <b>16 s dans l’eau chaude</b> (56 → 40). L’effet d’un facteur <b>dépend</b> de l’autre : c’est une <b>interaction</b>. En changeant un seul facteur à la fois, on ne l’aurait pas vue.</> },
];

export function Decouverte({ fermer, voirExemple, creer }) {
  const [n, setN] = useState(0);
  const haut = useRef(null);
  useEffect(() => { haut.current?.focus({ preventScroll: true }); }, [n]);
  const verres = [[115, 222, false, false, 97], [115, 78, false, true, 64], [305, 222, true, false, 56], [305, 78, true, true, 40]];
  return (
    <section className="po-decouverte" aria-label="Comprendre un plan d’expériences en une minute">
      <div className="po-scene">
        <svg viewBox="0 0 420 330" role="img" aria-label="Quatre verres disposés aux quatre coins d’un carré : température en abscisse, agitation en ordonnée">
          <path d="M115 78H305V222H115Z" fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="7 6" />
          {verres.map(([x, y, chaud, remue, t], i) => <Verre key={i} x={x} y={y} chaud={chaud} remue={remue} temps={n >= 1 ? t : null}
            contour={n === 2 ? (chaud ? ORANGE : BLEU) : null} />)}
          {n === 3 && <g fontSize="13" fontWeight="800">
            <path d="M160 215 C185 180 185 120 160 92" fill="none" stroke={BLEU} strokeWidth="3" markerEnd="url(#po-fleche)" /><text x="183" y="158" fill={BLEU}>−33 s</text>
            <path d="M260 215 C235 180 235 120 260 92" fill="none" stroke={ORANGE} strokeWidth="3" markerEnd="url(#po-fleche2)" /><text x="200" y="138" fill={ORANGE}>−16 s</text>
          </g>}
          <defs>
            <marker id="po-fleche" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill={BLEU} /></marker>
            <marker id="po-fleche2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill={ORANGE} /></marker>
          </defs>
          <g fontSize="13.5" fontWeight="800" fill={ENCRE}>
            <text x="115" y="312" textAnchor="middle" fill={BLEU}>20 °C (−1)</text><text x="305" y="312" textAnchor="middle" fill={ORANGE}>40 °C (+1)</text>
            <text x="210" y="326" textAnchor="middle">température →</text>
            <text x="44" y="222" textAnchor="middle">sans</text><text x="44" y="78" textAnchor="middle">avec</text>
            <text x="14" y="150" textAnchor="middle" transform="rotate(-90 14 150)">agitation →</text>
          </g>
        </svg>
      </div>
      <div className="po-recit" aria-live="polite">
        <div className="po-points" aria-hidden="true">{ECRANS.map((e, i) => <span key={e.titre} className={i <= n ? 'plein' : ''} />)}</div>
        <h2 tabIndex="-1" ref={haut}>{n + 1}. {ECRANS[n].titre}</h2>
        <p>{ECRANS[n].texte}</p>
        <p className="po-aide">Temps inventés pour l’explication.</p>
        <div className="po-barre">
          <button type="button" className="po-btn" onClick={() => (n ? setN(n - 1) : fermer())}>{n ? 'Retour' : 'Fermer'}</button>
          {n < ECRANS.length - 1
            ? <button type="button" className="po-btn plein" onClick={() => setN(n + 1)}>Continuer</button>
            : <><button type="button" className="po-btn plein" onClick={voirExemple}>Voir les calculs sur cet exemple</button><button type="button" className="po-btn" onClick={creer}>Créer mon plan</button></>}
        </div>
      </div>
    </section>);
}

// ---------- accueil ----------
function CubeHero() {
  const S = [[60, 215], [220, 215], [60, 75], [220, 75], [125, 165], [285, 165], [125, 25], [285, 25]];
  const A = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  return (
    <svg viewBox="30 0 290 245" className="po-hero-cube" aria-hidden="true">
      {A.map(([a, b]) => <line key={`${a}${b}`} x1={S[a][0]} y1={S[a][1]} x2={S[b][0]} y2={S[b][1]} stroke="#7dd3fc" strokeWidth="2" opacity=".55" />)}
      {S.map(([x, y], i) => <g key={i} className="po-sommet" style={{ animationDelay: `${i * 0.3}s` }}>
        <circle cx={x} cy={y} r="17" fill={i % 2 ? '#fb923c' : '#60a5fa'} />
        <circle cx={x - 5} cy={y - 5} r="4.5" fill="#fff" opacity=".6" />
      </g>)}
    </svg>);
}
const Coins = ({ k }) => (
  <svg viewBox="0 0 60 60" width="52" height="52" aria-hidden="true">
    {k === 2 ? <path d="M12 12H48V48H12Z" fill="none" stroke="#94a3b8" strokeWidth="2" /> : <path d="M8 22H38V52H8ZM22 8H52V38H22ZM8 22L22 8M38 22L52 8M8 52L22 38M38 52L52 38" fill="none" stroke="#94a3b8" strokeWidth="1.8" />}
    {(k === 2 ? [[12, 12], [48, 12], [12, 48], [48, 48]] : [[8, 22], [38, 22], [8, 52], [38, 52], [22, 8], [52, 8], [22, 38], [52, 38]]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={i % 2 ? ORANGE : BLEU} />)}
  </svg>);

export function Accueil({ reprise, reprendre, decouvrir, creer, exemples }) {
  return (
    <div className="po-accueil">
      <section className="po-hero">
        <div>
          <p className="po-surtitre">Plans d’expériences factoriels</p>
          <h2>Trouvez ce qui compte vraiment, en peu d’essais.</h2>
          <p>Décrivez vos essais, saisissez vos mesures : vous voyez quels réglages agissent, lesquels s’influencent, et quelle formule choisir.</p>
          <div className="po-barre">
            <button type="button" className="po-btn clair" onClick={decouvrir}><Pic n="play" />Je découvre en 1 minute</button>
            <button type="button" className="po-btn contour" onClick={creer}><Pic n="plus" />J’ai mes essais : créer mon plan</button>
          </div>
        </div>
        <CubeHero />
      </section>
      {reprise && <button type="button" className="po-reprise" onClick={reprendre}><Pic n="folder" t={26} /><span><b>Reprendre mon travail</b><br />{reprise.titre || 'Plan sans nom'} · {reprise.facteurs.length} facteurs</span><span aria-hidden="true">›</span></button>}
      <ol className="po-parcours">
        {[['Le plan', 'ce que vous faites varier'], ['Les mesures', 'un essai par ligne'], ['Les effets', 'ce qui agit, et de combien'], ['Le modèle', 'prévoir une formule'], ['Le compromis', 'choisir la meilleure']].map(([t, d], i) => <li key={t}><span>{i + 1}</span><b>{t}</b><small>{d}</small></li>)}
      </ol>
      <h2 className="po-titre-section">S’entraîner sur un exemple</h2>
      <p className="po-aide">Un exemple s’ouvre sans toucher à votre travail.</p>
      <div className="po-exemples">
        {exemples.map(e => (
          <button type="button" key={e.titre} onClick={e.ouvrir}>
            <Coins k={e.k} />
            <span><small>{e.niveau}</small><b>{e.titre}</b><span>{e.texte}</span></span>
          </button>))}
      </div>
    </div>);
}
