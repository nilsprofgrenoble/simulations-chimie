// Scènes animées de la simulation 364 : le fût de solvant usagé et ses trois circuits ; le banc d’analyse (titrage ou spectrophotométrie) ; les cartes d’impacts.
import { useRef } from "react";
import { useEtroit } from "./exploAnim";
import { KIT } from "../commun";
import * as M from "./procedeModele";

const CSS = `
.vp-svg { display: block; width: 100%; max-width: 760px; margin: 0 auto; touch-action: manipulation; }
.vp-zone { cursor: pointer; outline: none; }
.vp-zone:focus-visible rect.vp-hit { stroke: #1d4ed8; stroke-width: 3; }
.vp-zone:hover rect.vp-hit { fill: rgba(245, 158, 11, 0.12); }
@media (prefers-reduced-motion: no-preference) {
  .vp-flux { animation: vp-flux 1.1s linear infinite; }
  .vp-chaud { animation: vp-onde 1.6s ease-in-out infinite; }
  .vp-fumee { animation: vp-fumee 2.4s ease-in-out infinite; }
  .vp-goutte { animation: vp-goutte 1.2s ease-in infinite; }
  .vp-focus { animation: vp-clign 1.2s ease-in-out infinite; }
}
@keyframes vp-flux { to { stroke-dashoffset: -36; } }
@keyframes vp-onde { 0% { transform: translateY(4px); opacity: 0; } 40% { opacity: 0.9; } 100% { transform: translateY(-14px); opacity: 0; } }
@keyframes vp-fumee { 0% { transform: translate(0, 4px) scale(0.7); opacity: 0; } 30% { opacity: 0.7; } 100% { transform: translate(8px, -22px) scale(1.3); opacity: 0; } }
@keyframes vp-goutte { 0% { transform: translateY(0); opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(16px); opacity: 0; } }
@keyframes vp-clign { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.25; } }
`;
const COUL = { regen: '#15803d', valo: '#d97706', elim: '#64748b', titr: '#7c3aed', spec: '#0369a1' };
const COURT = { regen: 'puis réutiliser', valo: 'chaleur récupérée', elim: 'rien de récupéré' };
const nf = (v, d = 0) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- icônes des trois voies (centrées en (x, y), environ 90 × 90) ----------
function Colonne({ x, y, actif }) {
  return (<g>
    <rect x={x - 34} y={y + 26} width="40" height="16" rx="4" fill="#475569"/><path d={`M${x - 30} ${y + 26} q16 -22 32 0`} fill="#fde68a" stroke="#92400e" strokeWidth="2"/>
    <rect x={x - 20} y={y - 40} width="12" height="56" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>
    {[-30, -18, -6, 6].map(d => <line key={d} x1={x - 20} y1={y + d} x2={x - 8} y2={y + d} stroke="#94a3b8" strokeWidth="1.5"/>)}
    <path d={`M${x - 8} ${y - 34} L${x + 26} ${y - 10}`} stroke="#475569" strokeWidth="7" strokeLinecap="round"/><path d={`M${x - 8} ${y - 34} L${x + 26} ${y - 10}`} stroke="#bae6fd" strokeWidth="3" strokeLinecap="round"/>
    <path d={`M${x + 20} ${y + 8} l-6 30 h24 l-6 -30 z`} fill="#ecfeff" stroke="#475569" strokeWidth="2"/><rect x={x + 16} y={y + 26} width="16" height="11" fill="#bae6fd"/>
    {actif && <circle className="vp-goutte" cx={x + 26} cy={y - 6} r="3" fill="#0ea5e9"/>}
  </g>);
}
function Chaudiere({ x, y, actif }) {
  return (<g>
    <rect x={x - 32} y={y - 30} width="46" height="70" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/>
    <rect x={x - 24} y={y + 4} width="30" height="22" rx="3" fill="#1f2937"/>
    <path d={`M${x - 9} ${y + 24} q-8 -10 0 -18 q3 6 6 2 q6 10 -6 16 z`} fill="#f97316"/>
    <path d={`M${x + 14} ${y - 10} h14 v34`} fill="none" stroke="#dc2626" strokeWidth="4"/>
    <rect x={x + 22} y={y + 18} width="18" height="24" rx="3" fill="#fecaca" stroke="#b91c1c" strokeWidth="2"/>{[0, 6, 12].map(d => <line key={d} x1={x + 25 + d} y1={y + 21} x2={x + 25 + d} y2={y + 39} stroke="#b91c1c" strokeWidth="1.5"/>)}
    {actif && [0, 8].map((d, i) => <path key={d} className="vp-chaud" d={`M${x + 27 + d} ${y + 12} q3 -5 0 -10 q-3 -5 0 -10`} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" style={{ animationDelay: `${i * 0.5}s` }}/>)}
  </g>);
}
function Incinerateur({ x, y, actif }) {
  return (<g>
    <rect x={x - 6} y={y - 44} width="12" height="40" fill="#94a3b8" stroke="#475569" strokeWidth="2"/>
    <rect x={x - 30} y={y - 8} width="60" height="48" rx="5" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/>
    <rect x={x - 12} y={y + 12} width="24" height="16" rx="3" fill="#1f2937"/><path d={`M${x - 4} ${y + 27} q-6 -8 0 -13 q6 6 0 13`} fill="#f97316"/>
    {actif && [0, 1, 2].map(i => <circle key={i} className="vp-fumee" cx={x + 2} cy={y - 48} r="7" fill="#94a3b8" style={{ animationDelay: `${i * 0.8}s` }}/>)}
  </g>);
}
function Fut({ x, y, xc }) {
  const brun = Math.min(1, xc / 40);
  const liq = `rgb(${Math.round(186 + (146 - 186) * brun)}, ${Math.round(230 + (64 - 230) * brun)}, ${Math.round(253 + (14 - 253) * brun)})`;
  return (<g>
    <rect x={x - 34} y={y - 46} width="68" height="92" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/>
    <rect x={x - 30} y={y - 20} width="60" height="62" rx="5" fill={liq}/>
    {[-24, 6, 32].map(d => <line key={d} x1={x - 34} y1={y + d} x2={x + 34} y2={y + d} stroke="#334155" strokeWidth="2.5"/>)}
    <rect x={x - 26} y={y - 40} width="52" height="18" rx="3" fill="#fff" stroke="#94a3b8"/>
  </g>);
}

// ---------- Dossier 1 ----------
export function SolvantScene({ c, voie, onVoie, focus = [] }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const W = etroit ? 420 : 720, H = etroit ? 410 : 326;
  const fut = etroit ? { x: 210, y: 62 } : { x: 110, y: 158 };
  const pos = i => etroit ? { x: 70 + i * 140, y: 296 } : { x: 440, y: 58 + i * 100 };
  const fs = etroit ? 15.5 : 14;
  const R = M.toutes(c);
  return (
    <div ref={racine}>
      <style>{CSS}</style>
      <svg className="vp-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Un fût de ${c.m} kg par an d’acétate d’éthyle usagé, contaminé à ${c.x} %, et trois voies : le régénérer sur place par distillation, valoriser l’énergie de sa combustion, ou l’éliminer.`}>
        <rect x="0" y="0" width={W} height={H} fill="#f8fafc"/>
        <Fut x={fut.x} y={fut.y} xc={c.x}/>
        <text x={fut.x} y={fut.y - 27} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">USAGÉ</text>
        <text x={fut.x} y={fut.y + 66} textAnchor="middle" fontSize={fs} fontWeight="700" fill="#0f172a">{c.m} kg par an</text>
        <text x={fut.x} y={fut.y + 84} textAnchor="middle" fontSize={fs} fill="#0f172a">{c.x} % de contaminants</text>
        {M.VOIES.map((v, i) => {
          const p = pos(i), r = R[i], act = voie === v.id && r.possible;
          const d = etroit ? `M${fut.x} ${fut.y + 92} C ${fut.x} ${fut.y + 130}, ${p.x} ${p.y - 110}, ${p.x} ${p.y - 64}` : `M${fut.x + 38} ${fut.y} C ${fut.x + 170} ${fut.y}, ${p.x - 200} ${p.y}, ${p.x - 64} ${p.y}`;
          const lx = etroit ? p.x : p.x + 62, ly = etroit ? p.y + 66 : p.y - 6;
          return (<g key={v.id} opacity={r.possible ? 1 : 0.45}>
            <path d={d} fill="none" stroke="#cbd5e1" strokeWidth="9" strokeLinecap="round"/>
            {act && <path className="vp-flux" d={d} fill="none" stroke={COUL[v.id]} strokeWidth="5" strokeLinecap="round" strokeDasharray="6 12"/>}
            {v.id === 'regen' ? <Colonne x={p.x} y={p.y} actif={act}/> : v.id === 'valo' ? <Chaudiere x={p.x} y={p.y} actif={act}/> : <Incinerateur x={p.x} y={p.y} actif={act}/>}
            {!r.possible && <g><line x1={p.x - 40} y1={p.y - 40} x2={p.x + 40} y2={p.y + 40} stroke="#dc2626" strokeWidth="6" strokeLinecap="round"/><line x1={p.x + 40} y1={p.y - 40} x2={p.x - 40} y2={p.y + 40} stroke="#dc2626" strokeWidth="6" strokeLinecap="round"/></g>}
            <text x={lx} y={ly} textAnchor={etroit ? 'middle' : 'start'} fontSize={fs + 1} fontWeight="800" fill={COUL[v.id]}>{v.court}</text>
            <text x={lx} y={ly + (etroit ? 19 : 18)} textAnchor={etroit ? 'middle' : 'start'} fontSize={fs - 1.5} fill="#334155">{r.possible ? (etroit ? COURT[v.id] : v.sous) : (etroit ? 'impossible' : `impossible au-delà de ${M.X_MAX} %`)}</text>
            <g className={onVoie && r.possible ? 'vp-zone' : undefined} role={onVoie && r.possible ? 'button' : undefined} tabIndex={onVoie && r.possible ? 0 : undefined} aria-label={onVoie && r.possible ? `Choisir : ${v.nom}` : undefined}
              onClick={onVoie && r.possible ? () => onVoie(v.id) : undefined} onKeyDown={onVoie && r.possible ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onVoie(v.id); } } : undefined}>
              <rect className="vp-hit" x={etroit ? p.x - 66 : p.x - 58} y={etroit ? p.y - 62 : p.y - 46} width={etroit ? 132 : 300} height={etroit ? 176 : 92} rx="10" fill="transparent"/>
              {focus.includes(v.id) && <rect className="vp-focus" x={etroit ? p.x - 66 : p.x - 58} y={etroit ? p.y - 62 : p.y - 46} width={etroit ? 132 : 300} height={etroit ? 176 : 92} rx="10" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 5"/>}
              {voie === v.id && r.possible && <rect x={etroit ? p.x - 66 : p.x - 58} y={etroit ? p.y - 62 : p.y - 46} width={etroit ? 132 : 300} height={etroit ? 176 : 92} rx="10" fill="none" stroke={COUL[v.id]} strokeWidth="3.5"/>}
            </g>
          </g>);
        })}
      </svg>
    </div>);
}

// ---------- Dossier 2 ----------
export function AnalyseScene({ N, methode, onMethode, focus = [] }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const W = etroit ? 420 : 720, H = etroit ? 290 : 270, fs = etroit ? 15.5 : 14;
  const nt = Math.min(N, 20), pos = i => etroit ? { x: 105 + i * 210, y: 180 } : { x: 220 + i * 300, y: 170 };
  return (
    <div ref={racine}>
      <style>{CSS}</style>
      <svg className="vp-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${N} échantillons à analyser chaque semaine, et deux méthodes : titrage colorimétrique ou spectrophotométrie.`}>
        <rect x="0" y="0" width={W} height={H} fill="#f8fafc"/>
        {Array.from({ length: nt }, (_, i) => { const x0 = (W - nt * 16) / 2 + i * 16 + 8; return <g key={i}><rect x={x0 - 4} y="24" width="8" height="26" rx="4" fill="#fde68a" stroke="#92400e" strokeWidth="1.5"/></g>; })}
        <text x={W / 2} y="72" textAnchor="middle" fontSize={fs} fontWeight="700" fill="#0f172a">{N} échantillons par semaine{N > 20 ? ' (20 dessinés)' : ''}</text>
        {M.METHODES.map((v, i) => {
          const p = pos(i), act = methode === v.id;
          return (<g key={v.id}>
            {v.id === 'titr' ? (<g>
              <rect x={p.x - 3} y={p.y - 80} width="6" height="70" fill="#f1f5f9" stroke="#475569" strokeWidth="1.5"/><rect x={p.x - 2} y={p.y - 76} width="4" height="40" fill="#c4b5fd"/>
              <path d={`M${p.x - 20} ${p.y + 30} l12 -30 v-6 h16 v6 l12 30 z`} fill="#fdf4ff" stroke="#475569" strokeWidth="2"/><path d={`M${p.x - 16} ${p.y + 28} l7 -14 h18 l7 14 z`} fill="#f0abfc"/>
              {act && <circle className="vp-goutte" cx={p.x} cy={p.y - 8} r="2.6" fill="#7c3aed"/>}
              <rect x={p.x + 40} y={p.y} width="30" height="30" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5"/><text x={p.x + 55} y={p.y + 46} textAnchor="middle" fontSize={fs - 3} fill="#334155">déchets</text>
            </g>) : (<g>
              <rect x={p.x - 54} y={p.y - 30} width="90" height="56" rx="8" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/><rect x={p.x - 42} y={p.y - 18} width="40" height="18" rx="3" fill="#1e293b"/>
              <text x={p.x - 22} y={p.y - 5} textAnchor="middle" fontSize="11" fill="#5eead4" fontFamily="monospace">0,42</text>
              <rect x={p.x + 10} y={p.y - 24} width="12" height="22" rx="2" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.5"/>
              {act && <line className="vp-flux" x1={p.x - 50} y1={p.y + 12} x2={p.x + 30} y2={p.y + 12} stroke="#0ea5e9" strokeWidth="3" strokeDasharray="6 12"/>}
              <rect x={p.x + 46} y={p.y + 14} width="16" height="16" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5"/><text x={p.x + 54} y={p.y + 46} textAnchor="middle" fontSize={fs - 3} fill="#334155">déchets</text>
            </g>)}
            <text x={p.x} y={p.y + 64} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill={COUL[v.id]}>{v.court}</text>
            <g className={onMethode ? 'vp-zone' : undefined} role={onMethode ? 'button' : undefined} tabIndex={onMethode ? 0 : undefined} aria-label={onMethode ? `Choisir : ${v.nom}` : undefined}
              onClick={onMethode ? () => onMethode(v.id) : undefined} onKeyDown={onMethode ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onMethode(v.id); } } : undefined}>
              <rect className="vp-hit" x={p.x - (etroit ? 100 : 110)} y={p.y - 92} width={etroit ? 200 : 220} height="172" rx="10" fill="transparent"/>
              {(focus.includes(v.id) || act) && <rect className={act ? undefined : 'vp-focus'} x={p.x - (etroit ? 100 : 110)} y={p.y - 92} width={etroit ? 200 : 220} height="172" rx="10" fill="none" stroke={act ? COUL[v.id] : '#f59e0b'} strokeWidth="3.5" strokeDasharray={act ? undefined : '8 5'}/>}
            </g>
          </g>);
        })}
      </svg>
    </div>);
}

// ---------- cartes d’impacts : chaque option, ses indicateurs en vraies unités, une barre par indicateur ----------
const CRIT1 = [['co2', 'Environnement', 'kg de CO₂ par an'], ['dechets', 'Déchets à éliminer', 'kg par an'], ['cout', 'Coût', '€ par an'], ['heures', 'Manipulation sur place', 'h par an']];
const CRIT2 = [['dechets', 'Environnement : déchets', 'L par an'], ['cout', 'Coût', '€ par an'], ['heures', 'Temps de manipulation', 'h par an']];
export function ImpactCartes({ dossier, c, choix, onChoix, crits }) {
  const L = dossier === 1 ? M.toutes(c) : M.toutesM(c.N), opts = dossier === 1 ? M.VOIES : M.METHODES;
  const K = crits || (dossier === 1 ? CRIT1 : CRIT2);
  const max = Object.fromEntries(K.map(([k]) => [k, Math.max(...L.filter(v => v.possible !== false).map(v => v[k]), 1e-9)]));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${dossier === 1 ? 230 : 240}px, 1fr))`, gap: 8 }}>
      {opts.map((o, i) => { const v = L[i], sel = choix === o.id; return (
        <div key={o.id} role={onChoix && v.possible !== false ? 'button' : undefined} tabIndex={onChoix && v.possible !== false ? 0 : undefined} aria-pressed={onChoix ? sel : undefined}
          onClick={onChoix && v.possible !== false ? () => onChoix(o.id) : undefined} onKeyDown={onChoix && v.possible !== false ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onChoix(o.id); } } : undefined}
          style={{ border: `2px solid ${sel ? COUL[o.id] : KIT.bord}`, borderRadius: 10, background: sel ? '#f8fafc' : '#fff', padding: '8px 10px', cursor: onChoix && v.possible !== false ? 'pointer' : 'default', opacity: v.possible === false ? 0.6 : 1 }}>
          <div style={{ fontWeight: 800, fontSize: 14.5, color: COUL[o.id] }}>{o.nom}</div>
          {v.possible === false ? <div style={{ fontSize: 13.5, color: '#b91c1c', marginTop: 4, lineHeight: 1.45 }}>Impossible : au-delà de {M.X_MAX} % de contaminants, le distillat n’est plus assez pur.</div> :
            <>{K.map(([k, nom, u]) => (
              <div key={k} style={{ marginTop: 5 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 6, fontSize: 13, color: KIT.txt2 }}><span>{nom}</span><strong style={{ color: KIT.txt, whiteSpace: 'nowrap' }}>{nf(v[k], k === 'dechets' && dossier === 2 && v[k] < 10 ? 1 : 0)} {u}</strong></div>
                <div style={{ height: 7, borderRadius: 4, background: '#f1f5f9', marginTop: 2 }}><div style={{ height: 7, borderRadius: 4, width: `${Math.max(2, 100 * v[k] / max[k])}%`, background: COUL[o.id] }}/></div>
              </div>))}
            {dossier === 1 && <div style={{ marginTop: 6, fontSize: 13, color: KIT.txt2 }}>Risque d’incendie sur place : <strong style={{ color: v.risque ? '#b91c1c' : '#15803d' }}>{M.RISQUE[v.risque]}</strong></div>}</>}
        </div>); })}
    </div>);
}
