// Le bécher où l’on suit la décoloration du cristal violet : la teinte pâlit au fil du chronomètre (temps accéléré).
import { useEffect, useState } from "react";
import { KIT, stylePetitBouton } from "../commun";
import * as M from "./cin1Modele";

const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Cuve({ k, temps = null, setTemps = null, tMax = 800, mesure = true }) {
  const [interne, setInterne] = useState(0), [joue, setJoue] = useState(() => setTemps === null && !calme());
  const t = temps === null ? interne : temps, set = setTemps || setInterne;
  useEffect(() => {
    if (!joue) return undefined;
    let id, avant = null, x = t >= tMax ? 0 : t;
    const pas = now => {
      const dt = avant === null ? 0 : Math.min(0.05, (now - avant) / 1000); avant = now;
      x = Math.min(tMax, x + dt * tMax / 10); set(x);
      if (x >= tMax) setJoue(false); else id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joue, tMax]);
  const c = M.conc(t, k), f = c / M.C0, angle = (t * 1.2) % 360;
  return (
    <div>
      <svg viewBox="0 0 360 170" role="img" className="sans-zoom" aria-label={`Bécher contenant le cristal violet : la couleur violette pâlit au cours du temps.`} style={{ display: 'block', width: '100%', maxWidth: 290, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 12 }}>
        <rect x="6" y="146" width="348" height="8" rx="4" fill="#b08968"/>
        <rect x="44" y="52" width="120" height="92" rx="4" fill="#7e22ce" opacity={0.06 + 0.82 * f}/>
        <ellipse cx="104" cy="52" rx="60" ry="5" fill="#fff" opacity="0.6"/>
        <path d="M34 28 Q42 30 42 38 V136 Q42 146 52 146 H156 Q166 146 166 136 V32" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round"/>
        <rect x="86" y="132" width="36" height="8" rx="4" fill="#fff" stroke="#475569" transform={`rotate(${joue ? angle * 6 : 0} 104 136)`}/>
        {/* chronomètre */}
        <g transform="translate(266 82)">
          <rect x="-8" y="-68" width="16" height="14" rx="3" fill="#475569"/>
          <circle r="56" fill="#fff" stroke="#334155" strokeWidth="5"/>
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-48" x2="0" y2="-42" stroke="#94a3b8" strokeWidth="2.5" transform={`rotate(${i * 30})`}/>)}
          <line x1="0" y1="0" x2="0" y2="-30" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle})`}/>
          <circle r="4" fill="#334155"/>
          <text y="31" textAnchor="middle" fontSize="19" fontWeight="800" fill="#0f172a">{Math.round(t)} s</text>
        </g>
      </svg>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
        <button type="button" onClick={() => { if (!joue && t >= tMax) set(0); setJoue(j => !j); }} style={{ ...stylePetitBouton(joue, '#7e22ce'), minHeight: 42 }}>{joue ? '❚❚ Pause' : t >= tMax ? '↺ Rejouer' : '▶ Lancer la réaction'}</button>
        <span style={{ fontSize: 13, color: KIT.txt2 }}>{mesure ? `c(cristal violet) = ${M.nbf(c, 1)} µmol·L⁻¹ · temps accéléré` : 'temps accéléré'}</span>
      </div>
    </div>);
}
