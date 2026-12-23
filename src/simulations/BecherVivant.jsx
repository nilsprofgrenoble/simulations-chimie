// Bécher de la goutte d’huile : la goutte monte, descend ou reste suspendue ; une échelle verticale compare les densités ; on verse l’alcool en maintenant le flacon.
import { useEffect, useRef, useState } from "react";
import { KIT, Frac } from "../commun";
import { fr, goutte, D_HUILE } from "./solutionsModele";

const HUILE = '#e8590c';
// eau bleue qui pâlit à mesure que l’alcool s’ajoute
const teinte = x => `rgb(${[[147, 205], [197, 220], [253, 232]].map(([a, b]) => Math.round(a + (b - a) * x)).join(',')})`;

export default function BecherVivant({ Ve, Va, masque, anim = null, onVerser = null }) {
  const g = goutte(Ve, Va), Vt = Ve + Va, haut = Math.min(232, 64 + Vt * 2.4), bas = 318, top = bas - haut;
  const ea = anim ? Math.min(1, anim.t / 2.6) : 1, ee = 1 - (1 - ea) * (1 - ea);
  const cyFin = top + 20 + g.frac * (haut - 40), cyMil = top + haut / 2;
  const cy = anim ? cyMil + (cyFin - cyMil) * ee + (g.etat === 'suspendue' ? Math.sin(anim.t * 3) * 3 : 0) : cyFin;
  const plat = g.etat !== 'suspendue' && (g.frac <= 0.12 || g.frac >= 0.88) && (!anim || ea >= 1);
  const [verse, setVerse] = useState(false), timers = useRef([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setVerse(false); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const debut = e => {
    e.preventDefault(); stop(); setVerse(true); onVerser(1);
    const encore = () => { onVerser(0.5); timers.current = [setTimeout(encore, 130)]; };
    timers.current = [setTimeout(encore, 450)];
  };
  const y = d => 74 + ((d - 0.8) / 0.2) * 228; // échelle : le moins dense en haut
  const verdict = g.etat === 'suspendue' ? ['La goutte reste suspendue : le mélange a la même densité que l’huile.', '#15803d']
    : g.etat === 'flotte' ? ['L’huile flotte : elle est moins dense que le mélange. Ajoutez de l’alcool.', '#b45309']
      : ['L’huile coule : elle est plus dense que le mélange. Il y a trop d’alcool.', '#b45309'];
  return (
    <div>
      <svg viewBox="0 0 440 340" role="img" className="sans-zoom" aria-label={`Bécher : ${fr(Ve, 1)} mL d’eau et ${fr(Va, 1)} mL d’alcool avec une goutte d’huile`} style={{ display: 'block', width: '100%', maxWidth: 480, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', border: `1.5px solid ${KIT.bord}`, borderRadius: 14, userSelect: 'none', WebkitUserSelect: 'none' }}>
        <rect x="24" y={top} width="190" height={haut} rx="3" fill={teinte(Vt ? Va / Vt : 0)}/>
        <ellipse cx="119" cy={top} rx="95" ry="5" fill="#fff" opacity="0.6"/>
        {plat && g.etat === 'flotte' && <rect x="24" y={top - 2} width="190" height="15" rx="6" fill={HUILE} opacity="0.9"/>}
        {plat && g.etat === 'coule' && <ellipse cx="119" cy={bas - 10} rx="66" ry="11" fill={HUILE}/>}
        {!plat && <g><circle cx="119" cy={cy} r="19" fill={HUILE}/><circle cx="112" cy={cy - 7} r="5" fill="#fff" opacity="0.6"/></g>}
        <path d={`M 14 66 Q 22 68 22 78 V ${bas - 10} Q 22 ${bas + 2} 34 ${bas + 2} H 204 Q 216 ${bas + 2} 216 ${bas - 10} V 70`} fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round"/>
        <path d={`M 34 90 V ${bas - 16}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.55"/>
        <text x="119" y={bas + 18} textAnchor="middle" fontSize="14" fontWeight="700" fill="#475569">goutte d’huile dans le mélange</text>
        {onVerser && <g transform={verse ? 'translate(168 34) rotate(-112)' : 'translate(182 34)'} onPointerDown={debut} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}
          role="button" tabIndex={0} aria-label="Verser de l’alcool (maintenir pour verser en continu)" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVerser(1); } }} style={{ cursor: 'pointer', touchAction: 'none' }}>
          <rect x="-32" y="-34" width="64" height="70" fill="transparent"/>
          <path d="M -8 -30 H 8 V -20 Q 22 -15 22 -4 V 24 Q 22 31 15 31 H -15 Q -22 31 -22 24 V -4 Q -22 -15 -8 -20 Z" fill="#dde5e9" stroke="#0f172a" strokeWidth="2.5"/>
          <rect x="-9" y="-36" width="18" height="8" rx="3" fill="#475569"/>
          <text y="12" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">alcool</text>
        </g>}
        {verse && <path d={`M 136 40 Q 126 46 126 60 V ${top}`} fill="none" stroke="#a9bcc9" strokeWidth="7" strokeLinecap="round"/>}
        {onVerser && !verse && <g fontSize="14" fontWeight="700" fill="#4338ca"><text x="20" y="24">maintenir le flacon</text><text x="20" y="42">pour verser ▸</text></g>}

        <text x="338" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">Densités</text>
        <text x="338" y="50" textAnchor="middle" fontSize="13" fill="#475569">le moins dense en haut</text>
        <rect x="332" y={y(0.89)} width="12" height={y(0.91) - y(0.89)} fill="#86efac"/>
        <line x1="338" y1={y(0.8)} x2="338" y2={y(1)} stroke="#475569" strokeWidth="3" strokeLinecap="round"/>
        {[[0.8, 'alcool', '0,8', '#64748b'], [D_HUILE, 'huile', '0,9', HUILE], [1, 'eau', '1,0', '#2563eb']].map(([d, n, v, c]) => <g key={n}>
          <circle cx="338" cy={y(d)} r="8" fill={c} stroke="#fff" strokeWidth="2"/>
          <text x="354" y={y(d) + 5} fontSize="15" fontWeight="800" fill={c}>{n} {v}</text></g>)}
        {!masque && <g style={{ transform: `translateY(${y(g.dm)}px)`, transition: 'transform .25s' }}>
          <path d="M 328 0 L 312 -9 V 9 Z" fill="#4338ca"/>
          <text x="308" y="-2" textAnchor="end" fontSize="14" fontWeight="800" fill="#4338ca">mélange</text>
          <text x="308" y="15" textAnchor="end" fontSize="14" fontWeight="800" fill="#4338ca">{fr(g.dm, 3)}</text></g>}
      </svg>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6, marginTop: 8 }}>
        <div><strong>{fr(Ve, 1)} mL</strong> d’eau + <strong>{fr(Va, 1)} mL</strong> d’alcool, soit <strong>{fr(Vt, 1)} mL</strong> de mélange, et une goutte d’huile colorée (rouge Soudan).</div>
        <div style={{ margin: '6px 0', fontWeight: 700, color: '#0f766e', fontSize: 15 }}>d = <Frac haut={`${fr(Ve, 1)} × 1,0 + ${fr(Va, 1)} × 0,8`} bas={fr(Vt, 1)}/> = {fr(g.dm, 3)}</div>
        {!masque && <div role="status" style={{ fontWeight: 800, color: verdict[1] }}>{verdict[0]}</div>}
      </div>
    </div>);
}
