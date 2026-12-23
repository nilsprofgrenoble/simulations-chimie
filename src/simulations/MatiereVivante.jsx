import { useEffect, useState } from 'react';
import { KIT, styleBouton } from '../commun';

// Les molécules d'un corps pur pendant un changement d'état : la fraction `pct` est déjà passée dans l'état d'arrivée.
// Solide : rangées serrées qui vibrent ; liquide : au fond, en désordre ; gaz : dispersé dans tout le récipient.

const N = 24;
const alea = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
function place(etat, i, serre, rang) {
  // à côté d'un solide, le liquide se range à droite pour ne pas le recouvrir
  if (etat === 'l' && serre) return [185 + (rang % 6) * 23 + (alea(i, 1) - 0.5) * 6, 178 - Math.floor(rang / 6) * 21];
  if (etat === 's') return [48 + (i % 6) * 21 + (Math.floor(i / 6) % 2) * 6, 176 - Math.floor(i / 6) * 19];
  if (etat === 'l') return [40 + (i % 8) * 36 + (alea(i, 1) - 0.5) * 16, 178 - Math.floor(i / 8) * 22 + (alea(i, 2) - 0.5) * 8];
  return [44 + (i % 6) * 51 + (alea(i, 3) - 0.5) * 28, 30 + Math.floor(i / 6) * 34 + (alea(i, 4) - 0.5) * 18];
}
const NOM = { s: 'solide', l: 'liquide', g: 'gaz' };

export default function MatiereVivante({ de, vers, pct, endo, onPct }) {
  const [joue, setJoue] = useState(false);
  const enCours = joue && pct < 1;
  useEffect(() => {
    if (!enCours) return;
    const id = setTimeout(() => onPct(Math.min(1, Math.round((pct + 1 / N) * 1000) / 1000)), 220);
    return () => clearTimeout(id);
  }, [enCours, pct, onPct]);
  const k = Math.round(pct * N);
  const coul = endo ? '#ea580c' : '#0284c7';
  return (
    <div style={{ maxWidth: 480, margin: '6px auto' }}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .mv-s { animation: mv-s .35s ease-in-out infinite alternate; }
          .mv-l { animation: mv-l 1.3s ease-in-out infinite alternate; }
          .mv-g { animation: mv-g 1.8s ease-in-out infinite alternate; }
          .mv-p { transition: transform .8s ease-in-out; }
          .mv-f { animation: mv-f .6s ease-in-out infinite alternate; }
          @keyframes mv-s { from { transform: translate(-.8px, 0) } to { transform: translate(.8px, 0) } }
          @keyframes mv-l { from { transform: translate(-5px, 1px) } to { transform: translate(5px, -2px) } }
          @keyframes mv-g { from { transform: translate(-14px, 9px) } to { transform: translate(14px, -11px) } }
          @keyframes mv-f { from { opacity: .55 } to { opacity: 1 } }
        }`}</style>
      <svg className="sans-zoom" viewBox="0 0 340 236" width="100%" role="img" aria-label={`Molécules : ${N - k} à l’état ${NOM[de]}, ${k} à l’état ${NOM[vers]}`} style={{ display: 'block' }}>
        <path d="M18 8 V186 Q18 196 28 196 H312 Q322 196 322 186 V8" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5" />
        {Array.from({ length: N }, (_, i) => {
          // les molécules du haut partent en premier
          const e = i >= N - k ? vers : de, [x, y] = place(e, i, k > 0 && k < N && (de === 's' || vers === 's'), e === vers ? i - (N - k) : i);
          return (
            <g key={i} className="mv-p" style={{ transform: `translate(${x}px, ${y}px)` }}>
              <g className={`mv-${e}`} style={{ animationDelay: `${-alea(i, 5) * 2}s` }}>
                <circle r="9.5" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.6" />
              </g>
            </g>);
        })}
        {[80, 170, 260].map((x, i) => (
          <g key={x} className="mv-f" style={{ animationDelay: `${i * 0.2}s` }}>
            <path d={endo ? `M${x} 232 V204 M${x - 8} 213 L${x} 202 L${x + 8} 213` : `M${x} 202 V230 M${x - 8} 221 L${x} 232 L${x + 8} 221`} fill="none" stroke={coul} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>))}
      </svg>
      <div style={{ textAlign: 'center', fontSize: 14, color: KIT.txt }}>
        {NOM[de]} : <b>{N - k}</b> · {NOM[vers]} : <b>{k}</b> (molécules) · <span style={{ color: coul, fontWeight: 700 }}>{endo ? 'l’énergie entre' : 'l’énergie sort'}</span>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '6px 0 10px' }}>
        <button onClick={() => { if (pct >= 1) onPct(0); setJoue(!enCours); }} style={styleBouton(true, coul)}>{enCours ? 'Pause' : 'Lancer'}</button>
        <button onClick={() => { setJoue(false); onPct(0); }} style={styleBouton(false, '#475569')}>Recommencer</button>
      </div>
    </div>
  );
}
