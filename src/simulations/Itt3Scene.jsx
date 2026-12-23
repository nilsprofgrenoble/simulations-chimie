import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";

// Particules et liens de la structure : positions fixes, le nombre de liens suit l’état de la structure (0 à 1).
const PTS = [[58, 112], [92, 100], [70, 144], [108, 134], [52, 176], [96, 168], [128, 166], [80, 198], [232, 110], [268, 98], [254, 142], [218, 134], [272, 176], [228, 170], [196, 196], [246, 204], [120, 208], [204, 214]];
const LIENS = [[0, 1], [2, 3], [4, 5], [8, 9], [10, 11], [12, 13], [14, 15], [1, 3], [9, 10], [5, 6], [13, 14], [0, 2], [8, 11], [5, 7], [12, 15], [3, 6], [11, 13], [2, 4], [10, 12], [7, 16], [15, 17], [6, 16], [14, 17]];

export function SceneRheo({ lec, xMax, fort, g, eta, etaRef }) {
  const s = fort ? 0.05 : Math.min(1, Math.max(0, eta / etaRef));
  const n = Math.round(s * LIENS.length);
  const etat = fort ? 'Rotation rapide : la structure est détruite' : s > 0.85 ? 'Au repos : la structure est en place' : 'Rotation lente : la structure se reconstruit';
  return (
    <div>
      <svg className="sans-zoom" viewBox="0 0 320 252" style={{ width: '100%', maxWidth: 380, display: 'block', margin: '0 auto' }} role="img"
        aria-label={`Mobile tournant dans la peinture à l’instant ${lec.t} secondes, gradient ${g} par seconde. ${etat}.`}>
        <style>{`
          @keyframes itt-t { 0% { transform: scaleX(1); } 50% { transform: scaleX(.14); } 100% { transform: scaleX(1); } }
          .itt-m { animation: itt-t linear infinite; transform-box: fill-box; transform-origin: center; }
          .itt-l { transition: opacity .35s; }
          @media (prefers-reduced-motion: reduce) { .itt-m { animation: none; } }
        `}</style>
        <path d="M30 60 L30 226 Q30 240 44 240 L276 240 Q290 240 290 226 L290 60" fill="none" stroke="#64748b" strokeWidth="3"/>
        <path d="M32 80 L288 80 L288 226 Q288 238 276 238 L44 238 Q32 238 32 226 Z" fill="#dbeafe"/>
        {LIENS.map(([a, b], i) => <line key={i} className="itt-l" x1={PTS[a][0]} y1={PTS[a][1]} x2={PTS[b][0]} y2={PTS[b][1]} stroke="#b45309" strokeWidth="4" strokeLinecap="round" opacity={i < n ? 0.85 : 0}/>)}
        {PTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5"/>)}
        <rect x="156" y="8" width="8" height="112" fill="#475569"/>
        <rect key={fort ? 'vite' : 'lent'} className="itt-m" x="128" y="118" width="64" height="70" rx="6" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" style={{ animationDuration: fort ? '0.28s' : '3.2s' }}/>
        <path d="M132 34 a30 11 0 1 0 56 0" fill="none" stroke="#0f172a" strokeWidth="2.5" markerEnd="url(#itt-f)"/>
        <defs><marker id="itt-f" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0f172a"/></marker></defs>
        <text x="200" y="30" fontSize="15" fontWeight="700" fill="#0f172a">γ̇ = {g} s⁻¹</text>
      </svg>
      <div style={{ fontSize: 14, fontWeight: 700, color: fort ? '#b91c1c' : '#0f766e', textAlign: 'center', minHeight: 40, lineHeight: 1.4 }}>{etat}</div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button type="button" onClick={lec.lancer} style={styleBouton(true, '#0f766e')}><Pic n="play"/>{lec.marche ? 'Pause' : 'Lancer le test'}</button>
        <input type="range" min="0" max={xMax} step="1" value={lec.t} onChange={e => lec.poser(Number(e.target.value))} aria-label="Instant du test" style={{ flex: 1, minWidth: 0, minHeight: 32 }}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center', marginTop: 4 }}>t = <strong style={{ color: KIT.txt }}>{lec.t} s</strong> · dessin de principe des liaisons entre particules</div>
    </div>);
}
