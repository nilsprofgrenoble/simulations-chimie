// Paillasse des tests chimiques : on apporte la poudre blanche, l’eau de chaux, la braise ou la flamme sur l’échantillon (glisser ou toucher) et on regarde ce qui se passe.
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { coordSvg, useEtroit } from "./exploAnim";
import * as M from "./testsChimiques2gtModele";
import { COL } from "./testsChimiques2gtCouleurs";

const lisse = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FIN = 3.6; // durée d’un essai (s)
const NOMS = { eau: ['poudre', 'blanche'], co2: ['eau de', 'chaux'], o2: ['braise', '(bûchette)'], h2: ['flamme', '(professeur)'] };
const verre = { fill: 'none', stroke: '#334155', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };

const Flamme = ({ x, y, k = 1, vit }) => (
  <g transform={`translate(${x} ${y}) scale(${k * (1 + 0.08 * Math.sin(vit * 23))} ${k * (1 + 0.14 * Math.sin(vit * 17))})`}>
    <path d="M0 -34 C10 -18 18 -8 18 4 a18 18 0 0 1 -36 0 C-18 -8 -6 -16 0 -34z" fill="#fb923c" stroke="#c2410c" strokeWidth="2"/>
    <path d="M0 -12 C6 -4 10 0 10 7 a10 10 0 0 1 -20 0 C-10 0 -3 -4 0 -12z" fill="#fde047"/>
  </g>);
const Fumee = ({ x, y, o }) => <path d={`M${x} ${y} q-10 -12 0 -22 t0 -22 t0 -20`} fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" opacity={o}/>;

// ---------- d’où vient l’échantillon ----------
function Origine({ id }) {
  const bulles = (x0, y0, h) => [0, 1, 2, 3, 4, 5].map(i => <circle key={i} className="pt-bulle" style={{ animationDelay: `${i * 0.27}s`, '--h': `-${h}px` }} cx={x0 + ((i * 17) % 40)} cy={y0} r={2.5 + (i % 3)} fill="#fff" stroke="#64748b" strokeWidth="1.2"/>);
  if (id === 'calcaire' || id === 'zinc' || id === 'eauO2') return (<g>
    <path d="M38 62 L16 112 Q10 126 26 126 H94 Q110 126 104 112 L82 62 Z" fill="#dbeafe"/>
    {id === 'calcaire' && [[34, 118], [52, 120], [70, 116], [86, 119]].map(([x, y]) => <path key={x} d={`M${x - 9} ${y + 5} l5 -12 l10 1 l4 11z`} fill="#e7e5e4" stroke="#78716c"/>)}
    {id === 'zinc' && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={26 + i * 4.5} cy={120 - (i % 3) * 3} r="3" fill="#64748b"/>)}
    {id === 'eauO2' && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={30 + i * 4.6} cy={121 - (i % 2) * 3} r="2.6" fill="#1f2937"/>)}
    {bulles(40, 110, 46)}
    <path d="M46 24 H74 M50 24 V58 L16 112 Q10 126 26 126 H94 Q110 126 104 112 L70 58 V24" {...verre}/>
  </g>);
  if (id === 'bougie') return (<g>
    <rect x="28" y="24" width="64" height="96" fill="#f0f9ff" stroke="#334155" strokeWidth="3"/>
    {[[36, 44], [40, 80], [82, 56], [84, 98], [34, 104]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="3.5" fill="#7dd3fc"/>)}
    <rect x="51" y="90" width="18" height="30" rx="2" fill="#fef3c7" stroke="#b45309" strokeWidth="2"/>
    <g className="pt-vacille"><Flamme x={60} y={82} k={0.55} vit={0}/></g>
    <rect x="16" y="120" width="88" height="8" rx="3" fill="#94a3b8"/>
  </g>);
  if (id === 'azote') return (<g>
    <rect x="38" y="36" width="44" height="92" rx="20" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/>
    <rect x="52" y="20" width="16" height="16" rx="3" fill="#475569"/><path d="M68 26 H86" stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
    <text x="60" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f172a">N₂</text>
  </g>);
  if (id === 'air') return (<g>
    <path d="M42 30 V44 Q22 52 22 72 V118 Q22 128 32 128 H88 Q98 128 98 118 V72 Q98 52 78 44 V30" {...verre}/>
    {[[40, 70], [70, 82], [50, 104], [80, 110], [62, 58]].map(([x, y], i) => <circle key={x} className="pt-flotte" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r="4" fill="#93c5fd"/>)}
  </g>);
  if (id === 'robinet') return (<g>
    <path d="M14 46 H62 Q80 46 80 64 V72" fill="none" stroke="#64748b" strokeWidth="14" strokeLinecap="round"/><path d="M46 40 V28 M34 28 H58" stroke="#475569" strokeWidth="6" strokeLinecap="round"/>
    {[0, 1, 2].map(i => <circle key={i} className="pt-goutte" style={{ animationDelay: `${i * 0.5}s` }} cx="80" cy="84" r="5" fill="#38bdf8"/>)}
  </g>);
  return (<g>
    <path d="M50 26 H70 V44 Q90 52 90 66 V122 Q90 128 82 128 H38 Q30 128 30 122 V66 Q30 52 50 44 Z" fill="#fff" stroke="#334155" strokeWidth="3"/>
    <rect x="34" y="74" width="52" height="34" rx="3" fill="#fef3c7" stroke="#b45309"/>
    <text x="60" y="89" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">éthanol</text>
    <text x="60" y="103" textAnchor="middle" fontSize="12" fill="#0f172a">{id === 'ethanol96' ? '96 %' : 'absolu'}</text>
  </g>);
}

export default function PaillasseTests({ src, onTest }) {
  const racine = useRef(null), svg = useRef(null), etroit = useEtroit(racine, 520);
  const [a, setA] = useState(FIN), [essai, setEssai] = useState(null), [aide, setAide] = useState('');
  const [tire, setTire] = useState(null), prise = useRef(null), [hor, setHor] = useState(0);
  // on repart d’une paillasse vide quand on change de situation
  const [prevSrc, setPrevSrc] = useState(src.id);
  if (prevSrc !== src.id) { setPrevSrc(src.id); setEssai(null); setAide(''); setA(FIN); }
  const test = essai, res = test ? M.essai(src.id, test) : null;
  const actif = !!test && !calme(); // les flammes continuent de vivre après la fin de l’essai
  useEffect(() => {
    if (!actif) return undefined;
    let id, avant = null;
    const pas = now => { const dt = avant === null ? 0 : Math.min(0.05, (now - avant) / 1000); avant = now; setA(x => Math.min(FIN, x + dt)); setHor(h => h + dt); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [actif]);
  const faire = t => {
    const r = M.essai(src.id, t);
    onTest(t);
    if (!r.applicable) { setEssai(null); setAide(r.texte); return; }
    setAide(''); setEssai(t); setA(calme() ? FIN : 0);
  };

  const W = etroit ? 380 : 640, H = 440;
  const cx = etroit ? 232 : 330, mouth = 130, fond = 290, l = 34; // échantillon : tube
  const places = Object.fromEntries(M.ORDRE_TESTS.map((t, i) => [t, [etroit ? 50 + i * 93 : 110 + i * 140, 368]]));
  const liquide = src.type === 'liquide';
  const p = lisse(a / 1), q = lisse((a - 1) / 1.1), lent = src.id === 'air' && test === 'eau' ? lisse((a - 1) / 2.6) : q;
  const vers = (t, but) => { const [x0, y0] = places[t]; return `translate(${x0 + (but[0] - x0) * p} ${y0 + (but[1] - y0) * p})`; };
  const pos = res?.positif;
  const pop = test === 'h2' && pos && a > 1 && a < 1.6, secousse = pop ? Math.sin(a * 90) * 4 : 0;

  const bas_ = t => e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); const c = coordSvg(svg.current, e); prise.current = { t, X: c.X, Y: c.Y, loin: 0, dx: 0, dy: 0 }; };
  const bouge = e => { const s = prise.current; if (!s) return; const c = coordSvg(svg.current, e); s.dx = c.X - s.X; s.dy = c.Y - s.Y; s.loin = Math.max(s.loin, Math.hypot(s.dx, s.dy)); setTire({ t: s.t, dx: s.dx, dy: s.dy }); };
  const lache = () => {
    const s = prise.current; if (!s) return; prise.current = null; setTire(null);
    const [x0, y0] = places[s.t];
    if (s.loin < 8 || (Math.abs(x0 + s.dx - cx) < 120 && y0 + s.dy < 320)) faire(s.t); else setAide('Lâchez l’objet sur l’échantillon.');
  };

  const dessin = t => { // objet au repos, centré en (0, 0)
    if (t === 'eau') return <><path d="M-30 4 Q-28 24 0 24 Q28 24 30 4" {...verre}/><path d="M-24 6 Q-8 -14 0 -10 Q12 -16 24 6 Z" fill="#fff" stroke="#94a3b8" strokeWidth="2"/></>;
    if (t === 'co2') return <><path d="M-13 -20 L-26 16 Q-30 26 -20 26 H20 Q30 26 26 16 L13 -20" fill="#e0f2fe" stroke="none"/><path d="M-9 -30 H9 M-7 -30 V-14 L-26 16 Q-30 26 -20 26 H20 Q30 26 26 16 L7 -14 V-30" {...verre}/></>;
    if (t === 'o2') return <><line x1="14" y1="-30" x2="-6" y2="16" stroke="#a16207" strokeWidth="7" strokeLinecap="round"/><circle cx="-8" cy="20" r="8" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2"/></>;
    return <><line x1="16" y1="24" x2="-4" y2="-4" stroke="#a16207" strokeWidth="6" strokeLinecap="round"/><Flamme x={-6} y={-12} k={0.62} vit={0}/></>;
  };
  const outil = t => {
    const [x, y] = places[t], d = tire?.t === t ? tire : null, parti = test === t;
    return (
      <g key={t} className="pt-outil" role="button" tabIndex={0} aria-label={`Faire le ${M.TESTS[t].nom} : ${M.TESTS[t].reactif}`}
        onPointerDown={bas_(t)} onPointerMove={bouge} onPointerUp={lache} onPointerCancel={() => { prise.current = null; setTire(null); }}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); faire(t); } }}>
        <rect x={x - 44} y={y - 40} width="88" height="108" rx="12" fill={parti ? '#e0e7ff' : '#fff'} stroke={parti ? '#4338ca' : '#cbd5e1'} strokeWidth={parti ? 2.5 : 1.5}/>
        <g transform={`translate(${x + (d?.dx || 0)} ${y + (d?.dy || 0)})`} opacity={parti && !d ? 0.25 : 1}>{dessin(t)}</g>
        <text x={x} y={y + 44} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">{NOMS[t][0]}</text>
        <text x={x} y={y + 60} textAnchor="middle" fontSize="13" fill="#475569">{NOMS[t][1]}</text>
      </g>);
  };

  let scene = null;
  if (test === 'o2') {
    const rouge = !pos && res.texte.includes('reste rouge');
    scene = (<g transform={vers('o2', [cx + 8, mouth + 70])}>
      <line x1="30" y1="-150" x2="-6" y2="16" stroke="#a16207" strokeWidth="7" strokeLinecap="round" opacity={p}/>
      <line x1="14" y1="-30" x2="-6" y2="16" stroke="#a16207" strokeWidth="7" strokeLinecap="round"/>
      <circle cx="-8" cy="20" r="8" fill={pos || rouge || q < 0.5 ? '#dc2626' : '#374151'} stroke="#7f1d1d" strokeWidth="2"/>
      {pos && q > 0.05 && <Flamme x={-8} y={8} k={1.7 * q} vit={hor}/>}
      {!pos && !rouge && <Fumee x={-8} y={4} o={q * 0.9}/>}
    </g>);
  } else if (test === 'h2') {
    const eteint = !pos && res.texte.includes('s’éteint');
    scene = (<>
      <g transform={vers('h2', [cx + 40, mouth - 8])}>
        <line x1="44" y1="20" x2="-4" y2="-4" stroke="#a16207" strokeWidth="6" strokeLinecap="round"/>
        <g opacity={eteint ? 1 - q : 1}><Flamme x={-6} y={-12} k={0.7} vit={hor}/></g>
        {eteint && <Fumee x={-6} y={-10} o={q * (1 - lisse((a - 3) / 0.6))}/>}
      </g>
      {pos && a > 1 && <g opacity={1 - lisse((a - 2.6) / 1)}>
        <g transform={`translate(${cx} ${mouth - 26}) scale(${lisse((a - 1) / 0.25)})`}>
          <polygon points={Array.from({ length: 18 }, (_, i) => { const g = (Math.PI * i) / 9, r = i % 2 ? 34 : 68; return `${(r * Math.cos(g)).toFixed(1)},${(r * 0.8 * Math.sin(g)).toFixed(1)}`; }).join(' ')} fill="#fde047" stroke="#c2410c" strokeWidth="3" strokeLinejoin="round"/>
          <text y="10" textAnchor="middle" fontSize="30" fontWeight="900" fill={COL.rouge}>POP !</text>
        </g>
      </g>}
    </>);
  } else if (test === 'co2') {
    const ex = etroit ? 325 : 470, lait = pos ? q : 0;
    scene = (<>
      {p >= 1 && <path d={`M${cx} ${mouth + 12} V${mouth - 34} Q${cx} ${mouth - 44} ${cx + 12} ${mouth - 44} H${ex - 12} Q${ex} ${mouth - 44} ${ex} ${mouth - 32} V272`} fill="none" stroke="#64748b" strokeWidth="6" strokeLinejoin="round"/>}
      {p >= 1 && <rect x={cx - 24} y={mouth - 8} width="48" height="18" rx="4" fill="#57534e"/>}
      <g transform={vers('co2', [ex, 260])}><g transform={`scale(${1 + 0.55 * p})`}>
        <path d="M-17 -6 L-26 16 Q-30 26 -20 26 H20 Q30 26 26 16 L17 -6 Z" fill="#e0f2fe"/>
        <path d="M-17 -6 L-26 16 Q-30 26 -20 26 H20 Q30 26 26 16 L17 -6 Z" fill="#e5e7eb" opacity={lait}/>
        {pos && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-18 + ((i * 13) % 37)} cy={2 + ((i * 7) % 21) + Math.sin(hor * 2 + i) * 1.5} r="2" fill="#fff" stroke="#94a3b8" strokeWidth="0.6" opacity={lait}/>)}
        <path d="M-9 -30 H9 M-7 -30 V-14 L-26 16 Q-30 26 -20 26 H20 Q30 26 26 16 L7 -14 V-30" {...verre} strokeWidth="2.2"/>
      </g></g>
      {a > 1 && a < FIN && [0, 1, 2].map(i => { const u = (hor * 1.6 + i / 3) % 1; return <circle key={i} cx={ex + Math.sin(u * 9 + i) * 5} cy={292 - u * 32} r="4" fill="#fff" stroke="#475569" strokeWidth="1.5"/>; })}
    </>);
  } else if (test === 'eau') {
    const dx = etroit ? 320 : 450;
    scene = (<>
      <g transform={vers('eau', [dx, 250])}><g transform={`scale(${1 + 0.6 * p})`}>
        <path d="M-30 4 Q-28 24 0 24 Q28 24 30 4" {...verre} strokeWidth="2.2"/>
        <path d="M-24 6 Q-8 -14 0 -10 Q12 -16 24 6 Z" fill="#fff" stroke="#94a3b8" strokeWidth="2"/>
        {pos && <path d="M-24 6 Q-8 -14 0 -10 Q12 -16 24 6 Z" fill="#2563eb" opacity={lent}/>}
      </g></g>
      {p >= 1 && [0, 1, 2].map(i => { const u = (a - 1 - i * 0.18) / 0.7; if (u <= 0 || u >= 1) return null;
        const x = cx + (dx - cx) * u, y = mouth - 8 + (234 - mouth) * u - Math.sin(Math.PI * u) * 70;
        return <circle key={i} cx={x} cy={y} r={liquide ? 7 : 5} fill={liquide ? '#7dd3fc' : '#e2e8f0'} stroke="#64748b" strokeWidth="1.2"/>; })}
    </>);
  }

  const phrase = aide || (!test ? 'Apportez un objet sur l’échantillon : glissez-le, ou touchez-le.' : a < 2.2 ? 'Observez bien…' : null);
  return (
    <div ref={racine}>
      <style>{`
        .pt-outil { cursor: grab; touch-action: none; }
        @media (prefers-reduced-motion: no-preference) {
          .pt-bulle { animation: pt-b 1.5s linear infinite; } @keyframes pt-b { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(var(--h)); opacity: 0; } }
          .pt-goutte { animation: pt-g 1.5s ease-in infinite; } @keyframes pt-g { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(44px); opacity: 0; } }
          .pt-flotte { animation: pt-f 2.6s ease-in-out infinite alternate; } @keyframes pt-f { to { transform: translate(9px, -12px); } }
          .pt-vacille { animation: pt-v .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; } @keyframes pt-v { to { transform: scale(.92, 1.08); } }
        }
      `}</style>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" className="sans-zoom" aria-label={`Paillasse des tests : ${src.nom}${test && a >= 2.2 ? ', ' + res.texte : ''}`}
        style={{ display: 'block', width: '100%', maxWidth: W, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 14, border: `1.5px solid ${KIT.bord}`, userSelect: 'none', WebkitUserSelect: 'none' }}>
        {/* origine de l’échantillon */}
        <g transform={etroit ? 'translate(2 84)' : 'translate(40 84)'}>
          <Origine id={src.id}/>
          <text x="60" y="150" textAnchor="middle" fontSize="14" fontWeight="700" fill="#475569">{src.court}</text>
          <path d="M112 80 h20 l-7 -6 m7 6 l-7 6" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round"/>
        </g>
        {/* échantillon */}
        <rect x="8" y={fond + 6} width={W - 16} height="10" rx="4" fill="#b08968"/>
        <g transform={`translate(${secousse} 0)`}>
          {liquide ? <path d={`M${cx - l} ${fond - 80} V${fond - l} a${l} ${l} 0 0 0 ${2 * l} 0 V${fond - 80} Z`} fill={src.id === 'robinet' ? '#bae6fd' : '#e2e8f0'}/>
            : Array.from({ length: 12 }, (_, i) => <circle key={i} className="pt-flotte" style={{ animationDelay: `${(i % 5) * 0.35}s` }} cx={cx - 22 + ((i * 19) % 44)} cy={mouth + 24 + ((i * 41) % 122)} r="3.5" fill="#a5b4fc" opacity="0.8"/>)}
          <path d={`M${cx - l} ${mouth} V${fond - l} a${l} ${l} 0 0 0 ${2 * l} 0 V${mouth}`} {...verre} strokeWidth="4"/>
        </g>
        <text x={cx} y={fond + 32} textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">{liquide ? 'liquide à tester' : 'gaz à tester'}</text>
        {scene}
        {M.ORDRE_TESTS.map(outil)}
      </svg>
      <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14.5, lineHeight: 1.55, color: aide ? COL.rouge : KIT.txt, minHeight: 68 }}>
        {phrase ? <strong>{phrase}</strong> : <>
          <div><strong>Observation :</strong> {res.texte}.</div>
          <div style={{ fontWeight: 700, color: res.positif ? COL.vert : COL.rouge }}>{res.conclusion}</div>
          {res.nuance && <div style={{ color: COL.orange, fontWeight: 600 }}>{res.nuance}</div>}
        </>}
      </div>
    </div>);
}
