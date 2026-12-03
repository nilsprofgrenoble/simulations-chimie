// Scène animée de la simulation 367 : l'erlenmeyer de recristallisation (dissolution à chaud, cristaux à froid, bain de glace),
// le montage de filtration sous vide (Büchner) et la courbe de solubilité du produit et de l'impureté.
import { useId, useRef } from "react";
import { useEtroit } from "./exploAnim";
import * as M from "./recristModele";

const CSS = `
@media (prefers-reduced-motion: no-preference) {
  .rc-d1 { animation: rc-d1 3.1s ease-in-out infinite; } .rc-d2 { animation: rc-d2 2.6s ease-in-out infinite; } .rc-d3 { animation: rc-d3 3.7s ease-in-out infinite; }
  .rc-glow { animation: rc-glow 1.4s ease-in-out infinite; } .rc-goutte { animation: rc-goutte 0.9s ease-in infinite; } .rc-vide { animation: rc-vide 1.1s linear infinite; }
  .rc-bulle { animation: rc-bulle 1.2s ease-in infinite; }
}
@keyframes rc-d1 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(6px,-5px); } }
@keyframes rc-d2 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-5px,6px); } }
@keyframes rc-d3 { 0%,100% { transform: translate(0,0); } 33% { transform: translate(5px,4px); } 66% { transform: translate(-4px,-4px); } }
@keyframes rc-glow { 0%,100% { opacity: 0.5; } 50% { opacity: 1; } }
@keyframes rc-goutte { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(22px); opacity: 0.1; } }
@keyframes rc-vide { to { stroke-dashoffset: -22; } }
@keyframes rc-bulle { 0% { transform: translateY(0); opacity: 0.9; } 100% { transform: translateY(-40px); opacity: 0; } }
`;
const COL_P = '#0f766e', COL_I = '#ea580c';
const NP = 40, NI = 10;
const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const nf = (v, d = 0) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const Y0 = 110, Yb = 300, Xc = 200;
const demi = y => 22 + Math.max(0, y - Y0) / (Yb - Y0) * 78;           // demi-largeur de l'erlenmeyer à la hauteur y
const niveau = v => 84 + Math.min(1, v / 400) * 96;                     // hauteur de liquide

const ETIQ = [
  ['solvant', 'solvant', 318, 200, 'start', 270, 214], ['cristaux', 'cristaux', 330, 285, 'start', 262, 292], ['dissous', 'produit dissous', 330, 168, 'start', 248, 192],
  ['chauffe', 'plaque chauffante', 320, 348, 'start', 290, 338], ['glace', 'bain de glace', 322, 330, 'start', 296, 316],
  ['buchner', 'entonnoir Büchner', 322, 112, 'start', 290, 134], ['papier', 'papier-filtre', 322, 184, 'start', 250, 190], ['vide', 'vers la trompe à eau', 320, 306, 'start', 360, 270],
  ['filtrat', 'filtrat (eaux-mères)', 300, 352, 'start', 262, 338], ['solide', 'solide recueilli', 322, 148, 'start', 232, 178],
];

export function ErlenScene({ solv = 'eau', T = 20, vol = 80, mode = 'flask', bain = false, chauffe = false, lave = false, sec = false, etiquettes = [], masquerSol = false }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560), uid = useId().replace(/:/g, '');
  const fs = etroit ? 20 : 14.5, e = M.etat(solv, T, vol);
  const nCP = Math.round(NP * e.cP / M.M_P), nCI = Math.round(NI * e.cI / M.M_I);
  const tb = M.SOLV[solv].Tb, bout = chauffe && T >= tb - 1;
  const hl = niveau(vol), top = Yb - hl;
  const teinte = `rgb(${Math.round(226 - 40 * (e.dP / M.M_P))},${Math.round(240 - 25 * (e.dP / M.M_P))},${Math.round(250 - 6 * (e.dP / M.M_P))})`;
  const dots = [], cris = [];
  for (let i = 0; i < NP; i++) {
    if (i < nCP) { const x = Xc - 88 + h(i, 1) * 176, y = Yb - 6 - h(i, 2) * 12 - Math.floor(i / 12) * 3; cris.push(<rect key={`p${i}`} x={x - 3.2} y={y - 3.2} width="6.4" height="6.4" fill={COL_P} stroke="#134e4a" strokeWidth="0.8" transform={`rotate(${h(i, 3) * 60} ${x} ${y})`}/>); }
    else { const y = top + 12 + h(i, 4) * (hl - 30), x = Xc + (h(i, 5) - 0.5) * 2 * (demi(y) - 8); dots.push(<circle key={`p${i}`} className={`rc-d${1 + (i % 3)}`} cx={x} cy={y} r="3.1" fill={COL_P} opacity="0.85" style={{ animationDelay: `${(i % 7) * 0.2}s` }}/>); }
  }
  for (let i = 0; i < NI; i++) {
    if (i < nCI) { const x = Xc - 80 + h(i, 6) * 160, y = Yb - 8 - h(i, 7) * 10; cris.push(<rect key={`i${i}`} x={x - 3} y={y - 3} width="6" height="6" fill={COL_I} stroke="#7c2d12" strokeWidth="0.8" transform={`rotate(${h(i, 8) * 60} ${x} ${y})`}/>); }
    else { const y = top + 12 + h(i, 9) * (hl - 30), x = Xc + (h(i, 10) - 0.5) * 2 * (demi(y) - 8); dots.push(<circle key={`i${i}`} className={`rc-d${1 + ((i + 1) % 3)}`} cx={x} cy={y} r="2.6" fill={COL_I} opacity="0.9" style={{ animationDelay: `${(i % 5) * 0.25}s` }}/>); }
  }
  const nCristFiltre = nCP, filtrat = [];
  if (mode === 'buchner') for (let i = nCP; i < NP; i++) filtrat.push(<circle key={`f${i}`} className={`rc-d${1 + (i % 3)}`} cx={132 + h(i, 11) * 62} cy={318 + h(i, 12) * 22} r="2.6" fill={COL_P} opacity="0.85"/>);
  const lab = () => ETIQ.filter(q => etiquettes.includes(q[0])).map(([id, txt, x, y, a, px, py]) => <g key={id}>
    <line x1={x - 4} y1={y - fs * 0.3} x2={px} y2={py} stroke="#475569" strokeWidth="1.5"/><circle cx={px} cy={py} r="3" fill="#475569"/>
    <text x={x} y={y} textAnchor={a} fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">{txt}</text></g>);
  return (
    <div ref={ref}>
      <style>{CSS}</style>
      {mode === 'flask' ? (
        <svg viewBox="0 0 520 380" width="100%" style={{ display: 'block', maxWidth: 560, margin: '0 auto' }} role="img"
          aria-label={`Erlenmeyer contenant ${nf(vol)} mL ${solv === 'eau' ? 'd’eau' : 'de ' + M.SOLV[solv].nom} à ${nf(T)} °C : ${nCP < 3 ? 'le produit est entièrement dissous' : nCP > 36 ? 'presque tout le produit est cristallisé' : 'une partie du produit a cristallisé'}.${bain ? ' Il est plongé dans un bain de glace.' : ''}`}>
          <defs><clipPath id={`rc-fl-${uid}`}><path d={`M${Xc - 20} ${Y0 - 50} V${Y0} L${Xc - 100} ${Yb} H${Xc + 100} L${Xc + 20} ${Y0} V${Y0 - 50} Z`}/></clipPath>
            <radialGradient id={`rc-g-${uid}`} cx="50%" cy="100%" r="80%"><stop offset="0" stopColor="#fb923c"/><stop offset="1" stopColor="#7c2d12" stopOpacity="0"/></radialGradient></defs>
          <rect x="0" y="0" width="520" height="380" fill="#f8fafc"/><rect x="0" y="356" width="520" height="24" fill="#e2e8f0"/>
          {bain ? <g>
            <path d={`M${Xc - 140} 262 H${Xc + 140} V344 Q${Xc + 140} 352 ${Xc + 132} 352 H${Xc - 132} Q${Xc - 140} 352 ${Xc - 140} 344 Z`} fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.5"/>
            {[[-110, 270], [-70, 280], [-30, 272], [40, 276], [90, 270], [120, 282], [-96, 304], [70, 308], [110, 320], [-120, 330]].map(([dx, y], i) => <rect key={i} x={Xc + dx - 11} y={y} width="22" height="19" rx="3" fill="#fff" fillOpacity="0.9" stroke="#7dd3fc" strokeWidth="1.5" transform={`rotate(${(i * 23) % 40 - 20} ${Xc + dx} ${y + 10})`}/>)}</g>
            : <g><rect x={Xc - 112} y="316" width="224" height="40" rx="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.5"/><circle cx={Xc + 84} cy="336" r="8" fill="#f1f5f9" stroke="#475569" strokeWidth="2"/><line x1={Xc + 84} y1="336" x2={Xc + 89} y2="330" stroke="#dc2626" strokeWidth="2"/>
              {chauffe && <rect className="rc-glow" x={Xc - 100} y="308" width="200" height="8" rx="4" fill={`url(#rc-g-${uid})`} stroke="#ea580c" strokeWidth="1"/>}</g>}
          <g clipPath={`url(#rc-fl-${uid})`}>
            <rect x="0" y={top} width="520" height={hl + 6} fill={teinte}/>
            {bout && [0, 1, 2, 3].map(i => <circle key={i} className="rc-bulle" cx={Xc - 50 + i * 34} cy={Yb - 10} r="3.2" fill="#fff" opacity="0.8" style={{ animationDelay: `${i * 0.3}s` }}/>)}
            {!masquerSol && dots}{!masquerSol && cris}
          </g>
          <path d={`M${Xc - 20} ${Y0 - 50} V${Y0} L${Xc - 100} ${Yb} H${Xc + 100} L${Xc + 20} ${Y0} V${Y0 - 50}`} fill="rgba(255,255,255,0.18)" stroke="#334155" strokeWidth="3.2" strokeLinejoin="round"/>
          <rect x={Xc - 24} y={Y0 - 56} width="48" height="8" rx="3" fill="#475569"/>
          <rect x="44" y="26" width="132" height="38" rx="8" fill="#0f172a"/><text x="110" y="52" textAnchor="middle" fontSize="20" fontWeight="700" fill="#5eead4" fontFamily="monospace">{nf(T)} °C</text>
          <text x="110" y="80" textAnchor="middle" fontSize="13.5" fill="#475569">{nf(vol)} mL de {solv === 'eau' ? 'solvant' : 'solvant'}</text>
          {lab()}
        </svg>
      ) : (
        <svg viewBox="0 0 520 380" width="100%" style={{ display: 'block', maxWidth: 560, margin: '0 auto' }} role="img"
          aria-label={`Filtration sous vide : le solide recueilli sur le papier-filtre de l’entonnoir Büchner, le filtrat dans la fiole à vide reliée à la trompe à eau.${lave ? ' On lave les cristaux avec très peu de solvant froid.' : ''}${sec ? ' Les cristaux sont ensuite séchés.' : ''}`}>
          <rect x="0" y="0" width="520" height="380" fill="#f8fafc"/><rect x="0" y="356" width="520" height="24" fill="#e2e8f0"/>
          {/* fiole à vide */}
          <path d="M180 250 V270 L110 350 H290 L220 270 V250 Z" fill="rgba(255,255,255,0.25)" stroke="#334155" strokeWidth="3.2" strokeLinejoin="round"/>
          <path d="M112 346 L152 304 H248 L288 346 Z" fill="rgb(222,236,248)" opacity="0.9"/>{filtrat}
          <rect x="216" y="262" width="40" height="10" rx="3" fill="#b45309"/>
          <path d="M220 262 H262 Q300 262 330 268 H440" fill="none" stroke="#334155" strokeWidth="9" strokeLinecap="round"/><path d="M220 262 H262 Q300 262 330 268 H440" fill="none" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round"/>
          <path className="rc-vide" d="M440 268 H330 Q300 262 262 262" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="6 8"/>
          <path d="M440 268 l-14 -9 v18 z" fill="#475569"/>
          <g>{!sec && <path d="M200 282 V312" stroke="#7dd3fc" strokeWidth="3.4" strokeDasharray="4 6" className="rc-goutte"/>}</g>
          {/* Büchner */}
          <rect x="172" y="226" width="86" height="28" rx="4" fill="#d6d3d1" stroke="#334155" strokeWidth="3"/>
          <path d="M126 130 H304 L252 226 H178 Z" fill="rgba(255,255,255,0.35)" stroke="#334155" strokeWidth="3.4" strokeLinejoin="round"/>
          <path d="M132 130 H298" stroke="#334155" strokeWidth="3"/>
          <ellipse cx="215" cy="190" rx="38" ry="5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5"/>
          {Array.from({ length: Math.min(NP, nCristFiltre) }, (_, i) => { const x = 188 + h(i, 21) * 54, y = 186 - h(i, 22) * 12 - Math.floor(i / 14) * 5; return <rect key={i} x={x - 3.4} y={y - 3.4} width="6.8" height="6.8" fill={sec ? '#0f766e' : COL_P} stroke="#134e4a" strokeWidth="0.8" transform={`rotate(${h(i, 23) * 60} ${x} ${y})`}/>; })}
          {lave && <g><path d="M215 100 V118" stroke="#7dd3fc" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 6" className="rc-goutte"/><path d="M196 74 L234 74 L226 98 H204 Z" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2"/></g>}
          {sec && <g stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" opacity="0.9"><path d="M170 160 q-8 -10 0 -20 q8 -10 0 -20"/><path d="M215 150 q-8 -10 0 -20 q8 -10 0 -20"/><path d="M260 160 q-8 -10 0 -20 q8 -10 0 -20"/></g>}
          <text x="16" y="52" fontSize={etroit ? 17 : 13.5} fill="#475569">{lave ? 'lavage : très peu de solvant froid' : sec ? 'séchage à l’air ou à l’étuve' : 'on aspire : le liquide traverse, le solide reste'}</text>
          {lab()}
        </svg>
      )}
    </div>);
}

// ---------- courbes de solubilité du produit P et de l'impureté I ----------
export function SolubCourbe({ solv = 'eau', T = 20, vol = 80, showI = false, masquerLigne = false }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560), S = M.SOLV[solv];
  const L = 52, R = 14, T0 = 14, B = 46, W = 420, H = 250, fs = etroit ? 14.5 : 13.5;
  const c = M.M_P / (vol / 1000);
  const ymax = Math.max(M.sP(solv, S.Tb), c, showI ? M.sI(solv, S.Tb) : 0) * 1.12;
  const X = t => L + (W - L - R) * t / S.Tb, Y = s => T0 + (H - T0 - B) * (1 - s / ymax);
  const pts = (f) => Array.from({ length: 41 }, (_, k) => { const t = S.Tb * k / 40; return `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(f(solv, t)).toFixed(1)}`; }).join(' ');
  const pas = ymax > 200 ? 100 : ymax > 80 ? 20 : ymax > 20 ? 10 : ymax > 3 ? 1 : ymax > 1 ? 0.5 : 0.2, tics = []; for (let v = 0; v <= ymax; v += pas) tics.push(v);
  const Tm = Math.min(Math.max(T, 0), S.Tb), enc = M.sP(solv, Tm) < c;
  const cr = c > ymax ? Y(ymax) : Y(c);
  return (
    <div ref={ref}>
      <svg role="img" viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}
        aria-label={`Solubilité du produit dans ${S.art}${S.nom} en fonction de la température : de ${M.nbp(M.sP(solv, 20), M.sP(solv, 20) < 10 ? 1 : 0)} g/L à 20 °C à ${M.nbp(M.sP(solv, S.Tb), 0)} g/L à ${S.Tb} °C. À ${Math.round(T)} °C : ${enc ? 'une partie du produit est cristallisée' : 'tout le produit est dissous'}.`}>
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="12" fill="#fff" stroke="#cbd5e1"/>
        {tics.map(v => <g key={v}><line x1={L} y1={Y(v)} x2={W - R} y2={Y(v)} stroke="#e2e8f0"/><text x={L - 6} y={Y(v) + 4.5} textAnchor="end" fontSize={fs} fill="#475569">{M.nbp(v, pas < 1 ? 1 : 0)}</text></g>)}
        {[0, 20, 40, 60, 80, 100].filter(t => t <= S.Tb).map(t => <g key={t}><line x1={X(t)} y1={H - B} x2={X(t)} y2={H - B + 5} stroke="#475569"/><text x={X(t)} y={H - B + 20} textAnchor="middle" fontSize={fs} fill="#475569">{t}</text></g>)}
        <line x1={L} y1={H - B} x2={W - R} y2={H - B} stroke="#475569" strokeWidth="1.5"/><line x1={L} y1={T0} x2={L} y2={H - B} stroke="#475569" strokeWidth="1.5"/>
        <text x={(L + W - R) / 2} y={H - 8} textAnchor="middle" fontSize={fs} fill="#0f172a">température (°C)</text>
        <text transform={`translate(13 ${(T0 + H - B) / 2}) rotate(-90)`} textAnchor="middle" fontSize={fs} fill="#0f172a">solubilité (g/L)</text>
        {!masquerLigne && <g><line x1={L} y1={cr} x2={W - R} y2={cr} stroke="#7e22ce" strokeWidth="1.8" strokeDasharray="6 4"/>
          <text x={W - R - 4} y={cr - 5} textAnchor="end" fontSize={fs - 1} fontWeight="700" fill="#7e22ce">P introduit : {M.nbp(c, c < 10 ? 1 : 0)} g/L</text></g>}
        {showI && <path d={pts(M.sI)} fill="none" stroke={COL_I} strokeWidth="3.4" strokeLinecap="round"/>}
        <path d={pts(M.sP)} fill="none" stroke={COL_P} strokeWidth="4" strokeLinecap="round"/>
        <text x={X(S.Tb * 0.72)} y={Y(M.sP(solv, S.Tb * 0.72)) - 12} textAnchor="end" fontSize={fs} fontWeight="800" fill={COL_P} stroke="#fff" strokeWidth="4" paintOrder="stroke">produit P</text>
        {showI && <text x={X(S.Tb * 0.04)} y={Y(M.sI(solv, S.Tb * 0.04)) - 10} fontSize={fs} fontWeight="800" fill={COL_I} stroke="#fff" strokeWidth="4" paintOrder="stroke">impureté I</text>}
        <circle cx={X(Tm)} cy={Y(M.sP(solv, Tm))} r="6.5" fill={enc ? '#0f766e' : '#fff'} stroke="#0f766e" strokeWidth="3"/>
      </svg>
    </div>);
}

// ---------- barres de bilan : P et I, dissous / cristallisé ----------
export function BarresBilan({ solv, T, vol }) {
  const e = M.etat(solv, T, vol);
  const ligne = (titre, d, c, tot, col) => (
    <div style={{ marginTop: 6 }}>
      <div style={{ fontSize: 13.5, color: '#475569', marginBottom: 2 }}>{titre} : {M.nbp(c, 2)} g cristallisés, {M.nbp(d, 2)} g dissous</div>
      <div style={{ display: 'flex', height: 18, borderRadius: 6, overflow: 'hidden', border: '1px solid #cbd5e1' }} role="img" aria-label={`${titre} : ${Math.round(c / tot * 100)} % cristallisé`}>
        <div style={{ width: `${c / tot * 100}%`, background: col }}/><div style={{ flex: 1, background: '#e2e8f0' }}/></div></div>);
  return <div>{ligne('Produit P', e.dP, e.cP, M.M_P, COL_P)}{ligne('Impureté I', e.dI, e.cI, M.M_I, COL_I)}</div>;
}
