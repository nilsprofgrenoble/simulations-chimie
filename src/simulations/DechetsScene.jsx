// Scène animée de la simulation 363 : un flacon à éliminer, six conteneurs, et ce qui se passe quand on verse dans le mauvais.
import { useRef } from "react";
import { PicSvg, Picto } from "./EtiquetteSchemas";
import { useEtroit } from "./exploAnim";
import { KIT } from "../commun";
import * as M from "./dechetsModele";
import { HTXT } from "./etiquetteModele";

const COUL = { acetone: '#bae6fd', cyclohexane: '#e2e8f0', methanol: '#c7d2fe', dcm: '#e2e8f0', hcl: '#fef08a', ethac: '#fde68a', citrique: '#f8fafc', soude: '#f8fafc', kmno4: '#7e22ce', agno3: '#f1f5f9', nacl: '#dbeafe', nahco3: '#dbeafe' };
const CSS = `
.dc-svg { display: block; width: 100%; max-width: 760px; margin: 0 auto; touch-action: manipulation; }
.dc-zone { cursor: pointer; outline: none; }
.dc-zone:focus-visible rect.dc-hit { stroke: #1d4ed8; stroke-width: 3; }
.dc-zone:hover rect.dc-hit { fill: rgba(245, 158, 11, 0.14); }
@media (prefers-reduced-motion: no-preference) {
  .dc-flacon { animation: dc-vol 2.6s ease-in-out 1; transform-box: fill-box; transform-origin: 50% 50%; }
  .dc-filet { animation: dc-filet 2.6s ease-in-out 1; }
  .dc-alerte { animation: dc-pulse 1s ease-in-out 1.6s infinite both; transform-box: fill-box; transform-origin: 50% 50%; }
  .dc-chaud { animation: dc-onde 1.4s ease-in-out 1.7s infinite both; }
  .dc-focus { animation: dc-clign 1.2s ease-in-out infinite; }
}
@keyframes dc-vol { 0% { transform: translate(0, 0) rotate(0deg); } 32% { transform: translate(var(--dx), var(--dy)) rotate(0deg); } 52%, 76% { transform: translate(var(--dx), var(--dy)) rotate(var(--ang)); } 100% { transform: translate(0, 0) rotate(0deg); } }
@keyframes dc-filet { 0%, 50% { stroke-dashoffset: 60; opacity: 0; } 56% { opacity: 1; } 74% { stroke-dashoffset: 0; opacity: 1; } 80%, 100% { opacity: 0; } }
@keyframes dc-pulse { 0%, 100% { transform: scale(1); opacity: 0.95; } 50% { transform: scale(1.22); opacity: 0.55; } }
@keyframes dc-onde { 0% { transform: translateY(2px); opacity: 0; } 40% { opacity: 0.85; } 100% { transform: translateY(-18px); opacity: 0; } }
@keyframes dc-clign { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.25; } }
`;
const VERT = '#15803d', ROUGE = '#dc2626', AMBRE = '#d97706';

function Flacon({ k }) {
  const g = M.DP[k].pictos[0], solide = M.DP[k].etat === 'solide', c = COUL[k];
  return (
    <g>
      <rect x="-17" y="-52" width="34" height="52" rx="6" fill={solide ? '#f1f5f9' : c} stroke="#475569" strokeWidth="2"/>
      {solide && <rect x="-15" y="-28" width="30" height="26" rx="4" fill={c}/>}
      <rect x="-8" y="-64" width="16" height="13" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/><rect x="-10" y="-70" width="20" height="8" rx="3" fill="#334155"/>
      <rect x="-13" y="-46" width="26" height="30" rx="3" fill="#fff" stroke="#94a3b8"/>{g && <PicSvg g={g} x={-11} y={-44} s={26}/>}
    </g>);
}
function Bidon({ b, x, y, evier }) {
  if (evier) return (
    <g>
      <path d={`M${x - 40} ${y - 52} L${x - 32} ${y - 6} L${x + 32} ${y - 6} L${x + 40} ${y - 52} Z`} fill="#e2e8f0" stroke="#64748b" strokeWidth="3"/>
      <ellipse cx={x} cy={y - 52} rx="40" ry="7" fill="#cbd5e1" stroke="#64748b" strokeWidth="3"/><circle cx={x} cy={y - 20} r="5" fill="#475569"/>
      <path d={`M${x + 14} ${y - 60} q0 -26 -18 -26 h-22`} fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round"/><rect x={x - 6} y={y - 6} width="12" height="12" fill="#64748b"/>
    </g>);
  return (
    <g>
      <path d={`M${x - 42} ${y} L${x - 42} ${y - 76} Q${x - 42} ${y - 86} ${x - 32} ${y - 86} L${x + 32} ${y - 86} Q${x + 42} ${y - 86} ${x + 42} ${y - 76} L${x + 42} ${y} Z`} fill={b.coul} stroke="#334155" strokeWidth="3"/>
      <rect x={x - 42} y={y - 66} width="84" height="40" fill="#fff" fillOpacity="0.85"/><rect x={x - 12} y={y - 100} width="24" height="16" rx="3" fill="#334155"/>
      <path d={`M${x + 18} ${y - 84} q22 -14 24 6`} fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
    </g>);
}

export function DechetsScene({ k, choix, essai = 0, onChoix, focus = [] }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const W = etroit ? 420 : 720, H = etroit ? 470 : 340;
  const pos = i => etroit ? { x: 72 + (i % 3) * 138, y: i < 3 ? 210 : 390 } : { x: 70 + i * 116, y: 270 };
  const sx = etroit ? 210 : 360, sy = etroit ? 100 : 118;
  const iC = choix ? M.BIDONS.findIndex(b => b.id === choix) : -1;
  const r = choix && essai > 0 ? M.verser(k, choix) : null;
  let anim = null;
  if (iC >= 0) {
    const p = pos(iC), sens = p.x >= sx ? 1 : -1, cy = sy - 35, topY = p.y - (M.BIDONS[iC].id === 'evier' ? 70 : 100) - 6;
    const dx = p.x - (sx + 38 * sens * 0.94), dy = topY - (cy - 13), ang = 70 * sens;
    anim = { dx, dy, ang, sens, tip: [p.x, topY + 4] };
  }
  const effet = r && r.effet;
  return (
    <div ref={racine}>
      <style>{CSS}</style>
      <svg className="dc-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Un flacon de ${M.nomD(k).toLowerCase()} à éliminer et six conteneurs : solvants non halogénés, solvants halogénés, acides, bases, sels métalliques et évier.`}>
        <rect x="0" y="0" width={W} height={H} fill="#f1f5f9"/>
        {(etroit ? [210, 390] : [270]).map(y => <rect key={y} x="8" y={y} width={W - 16} height="10" rx="3" fill="#94a3b8"/>)}
        {M.BIDONS.map((b, i) => { const p = pos(i); return (
          <g key={b.id}>
            <Bidon b={b} x={p.x} y={p.y} evier={b.id === 'evier'}/>
            <text x={p.x} y={p.y + 30} textAnchor="middle" fontSize={etroit ? 15 : 14.5} fontWeight="700" fill="#0f172a">{b.court[0]}</text>
            <text x={p.x} y={p.y + (etroit ? 50 : 46)} textAnchor="middle" fontSize={etroit ? 15 : 14.5} fontWeight="700" fill="#0f172a">{b.court[1]}</text>
            <g className={onChoix ? 'dc-zone' : undefined} role={onChoix ? 'button' : undefined} tabIndex={onChoix ? 0 : undefined} aria-label={onChoix ? `Verser dans le conteneur : ${b.nom}` : undefined}
              onClick={onChoix ? () => onChoix(b.id) : undefined} onKeyDown={onChoix ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onChoix(b.id); } } : undefined}>
              <rect className="dc-hit" x={p.x - 50} y={p.y - 112} width="100" height={etroit ? 170 : 168} rx="10" fill="transparent"/>
              {focus.includes(b.id) && <rect className="dc-focus" x={p.x - 52} y={p.y - 114} width="104" height={etroit ? 174 : 172} rx="12" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 5"/>}
              {choix === b.id && r && <rect x={p.x - 52} y={p.y - 114} width="104" height={etroit ? 174 : 172} rx="12" fill="none" stroke={r.ok ? VERT : ROUGE} strokeWidth="4"/>}
            </g>
          </g>); })}
        {/* flacon : il se déplace au-dessus du conteneur choisi et se penche */}
        <g key={`fl-${essai}-${choix}`} className={anim && essai > 0 ? 'dc-flacon' : undefined} style={anim ? { '--dx': `${anim.dx}px`, '--dy': `${anim.dy}px`, '--ang': `${anim.ang}deg` } : undefined}>
          <g transform={`translate(${sx} ${sy})`}><Flacon k={k}/></g>
        </g>
        {anim && essai > 0 && <path key={`fi-${essai}-${choix}`} className="dc-filet" d={`M${anim.tip[0]} ${anim.tip[1]} l0 34`} stroke={COUL[k] === '#f8fafc' || COUL[k] === '#f1f5f9' ? '#94a3b8' : COUL[k]} strokeWidth="6" strokeLinecap="round" strokeDasharray="60" fill="none"/>}
        {/* conséquences */}
        {effet && iC >= 0 && (() => { const p = pos(iC), cx = p.x, cy = p.y - (etroit ? 52 : 118); return (
          <g key={`ef-${essai}-${choix}`}>
            {effet === 'reaction' && [-20, 0, 20].map((d, i) => <path key={d} className="dc-chaud" d={`M${cx + d} ${cy + 20} q5 -8 0 -16 q-5 -8 0 -16`} fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" style={{ animationDelay: `${1.7 + i * 0.3}s` }}/>)}
            {effet !== 'aucun' && <g className="dc-alerte"><path d={`M${cx} ${cy - 38} L${cx + 26} ${cy + 6} L${cx - 26} ${cy + 6} Z`} fill={effet === 'melange' ? '#fde68a' : '#fde047'} stroke={effet === 'melange' ? AMBRE : ROUGE} strokeWidth="4" strokeLinejoin="round"/><text x={cx} y={cy} textAnchor="middle" fontSize="24" fontWeight="900" fill={effet === 'melange' ? AMBRE : ROUGE}>!</text></g>}
            {effet === 'egout' && <text x={cx} y={cy - 46} textAnchor="middle" fontSize="26">🐟✗</text>}
            {effet === 'aucun' && <g><circle cx={cx} cy={cy - 6} r="20" fill="#dcfce7" stroke={VERT} strokeWidth="4"/><path d={`M${cx - 10} ${cy - 6} l7 8 l13 -16`} fill="none" stroke={VERT} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></g>}
          </g>); })()}
        <text x="12" y={etroit ? 26 : 28} fontSize={etroit ? 19 : 17} fontWeight="700" fill="#475569">{M.nomD(k)}</text>
      </svg>
    </div>);
}

// Étiquette du flacon (HTML) et rubrique 13 de la FDS
export function EtiquetteD({ k, surligne = [], compact = false }) {
  const P = M.DP[k];
  const lig = (code, texte) => { const s = surligne.includes(code); return <div key={code} style={{ marginTop: 2, padding: s ? '1px 4px' : 0, borderRadius: 4, background: s ? '#fef3c7' : 'transparent', outline: s ? '2px solid #f59e0b' : 'none', fontSize: 13.5, lineHeight: 1.4 }}><strong>{code.replace(/\+/g, ' + ')}</strong> {texte}</div>; };
  return (
    <div style={{ border: '3px solid #111827', borderRadius: 10, background: '#fff', padding: 8, color: KIT.txt, maxWidth: 520, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><strong style={{ fontSize: 15 }}>{P.nom}</strong><span style={{ color: KIT.txt2, fontSize: 13.5 }}>{P.f}</span>
        {P.mention && <strong style={{ marginLeft: 'auto', color: P.mention === 'Danger' ? '#b91c1c' : '#c2410c', fontSize: 14 }}>{P.mention}</strong>}</div>
      {P.pictos.length > 0 ? <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 0' }}>{P.pictos.map(g => <Picto key={g} g={g} taille={compact ? 44 : 56}/>)}</div>
        : <div style={{ margin: '6px 0', fontSize: 13.5, color: KIT.txt2, fontStyle: 'italic' }}>Aucun pictogramme de danger, aucune mention H ni P.</div>}
      {P.h.map(c => lig(c, HTXT[c][0]))}{P.p.map(c => lig(c, M.PTXT[c]))}
    </div>);
}
export function Rubrique13({ k }) {
  return (
    <div style={{ border: '2px solid #0369a1', borderRadius: 10, background: '#f0f9ff', padding: '6px 10px', maxWidth: 520, margin: '8px auto 0', fontSize: 14, lineHeight: 1.5, color: KIT.txt }}>
      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0369a1' }}>FDS · rubrique 13 : considérations relatives à l’élimination</div>{M.rubrique13(k)}
    </div>);
}
