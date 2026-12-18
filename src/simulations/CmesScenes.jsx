// Scènes de la simulation 456 « Chaîne de mesure au laboratoire » :
//  • ChaineSvg : blocs d’une chaîne de mesure numérique (pH-mètre ou spectrophotomètre UV-visible), sans nommer les rôles (c’est la question) ;
//  • BainSonde : bécher sur plaque chauffante, sonde de température à enfoncer (poignée), afficheur, thermomètre de référence ;
//  • GrapheT : température affichée en fonction du temps (repère t₉₀, référence) ;
//  • PhMetre : pH-mètre, électrode sur potence, béchers de tampons et d’échantillon à toucher ;
//  • GrapheE : droite d’étalonnage E = f(pH) ; schémas des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import * as M from "./cmesModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const carteSvg = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '4px auto' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const nb = M.nbf;
function useSansDefilement(actif) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false });
    return () => { el.removeEventListener('touchstart', stop); el.removeEventListener('touchmove', stop); };
  }, [actif]);
  return ref;
}

// ---------- blocs d’une chaîne numérique ----------
const Bloc = ({ x, y, w = 112, h = 74, titre, sous, children, hl = false, f = 1 }) => (
  <g>
    <rect x={x + 2} y={y + 3} width={w} height={h} rx="10" fill="#0f172a" opacity=".06"/>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={hl ? '#fff7ed' : '#f8fafc'} stroke={hl ? ORANGE : '#94a3b8'} strokeWidth={hl ? 2.6 : 1.4}/>
    {children}
    <Tx x={x + w / 2} y={y + h + 17 * f} s={13 * f}>{titre}</Tx>
    {sous && <Tx x={x + w / 2} y={y + h + 33 * f} s={11.5 * f} c={GRIS} w={600}>{sous}</Tx>}
  </g>);
const icAmpli = (x, y) => <g><polygon points={`${x + 36},${y + 18} ${x + 36},${y + 56} ${x + 76},${y + 37}`} fill="#e0f2fe" stroke={BLEU} strokeWidth="2"/><line x1={x + 22} x2={x + 36} y1={y + 37} y2={y + 37} stroke={BLEU} strokeWidth="2"/><line x1={x + 76} x2={x + 90} y1={y + 37} y2={y + 37} stroke={BLEU} strokeWidth="2"/></g>;
const icCan = (x, y) => <g><path d={`M ${x + 18} ${y + 50} q 10 -30 20 -10 t 20 -8`} fill="none" stroke={BLEU} strokeWidth="2.2"/><Fl x1={x + 60} y1={y + 37} x2={x + 72} y2={y + 37} c={GRIS} w={1.8} t={6}/><Tx x={x + 88} y={y + 33} s={12} c={INK} w={800} h={false}>0101</Tx><Tx x={x + 88} y={y + 48} s={12} c={INK} w={800} h={false}>1100</Tx></g>;
const icMicro = (x, y) => <g><rect x={x + 34} y={y + 16} width="44" height="42" rx="4" fill="#334155"/>{[0, 1, 2, 3].map(i => <g key={i}><line x1={x + 28} x2={x + 34} y1={y + 23 + 9 * i} y2={y + 23 + 9 * i} stroke="#334155" strokeWidth="2"/><line x1={x + 78} x2={x + 84} y1={y + 23 + 9 * i} y2={y + 23 + 9 * i} stroke="#334155" strokeWidth="2"/></g>)}</g>;
const icEcran = (x, y, txt) => <g><rect x={x + 16} y={y + 16} width="80" height="40" rx="5" fill="#1e293b"/><text x={x + 56} y={y + 43} textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#ecfccb">{txt}</text></g>;
export function ChaineSvg({ type = 'ph', hl = null, etroit = false, titre }) {
  const f = etroit ? 1.25 : 1, X = [6, 136, 266, 396], Y1 = 34, Y2 = 172;
  const haut = type === 'ph'
    ? [{ id: 'echant', t: 'solution', s: 'dans un bécher', ic: (x, y) => <g><path d={`M ${x + 26} ${y + 14} v 46 q 0 6 6 6 h 48 q 6 0 6 -6 v -46`} fill="none" stroke={VERRE} strokeWidth="2"/><rect x={x + 27} y={y + 34} width="58" height="31" fill="#bae6fd" opacity=".8"/></g> },
      { id: 'capteur', t: 'électrode de verre', s: 'combinée', ic: (x, y) => <g><rect x={x + 48} y={y + 8} width="16" height="46" rx="6" fill="#e2e8f0" stroke={VERRE} strokeWidth="1.6"/><circle cx={x + 56} cy={y + 58} r="9" fill="#f1f5f9" stroke={VERRE} strokeWidth="1.6"/><line x1={x + 56} x2={x + 56} y1={y + 14} y2={y + 52} stroke="#94a3b8" strokeWidth="1.6"/></g> },
      { id: 'cond', t: 'amplificateur', s: 'haute impédance', ic: icAmpli },
      { id: 'can', t: 'CAN', s: 'convertisseur', ic: icCan }]
    : [{ id: 'source', t: 'lampe', s: 'deutérium, tungstène', ic: (x, y) => <g><circle cx={x + 56} cy={y + 34} r="15" fill="#fef9c3" stroke="#ca8a04" strokeWidth="2"/><path d={`M ${x + 50} ${y + 36} q 6 -10 12 0`} fill="none" stroke="#ca8a04" strokeWidth="2"/><rect x={x + 50} y={y + 49} width="12" height="10" fill="#94a3b8"/></g> },
      { id: 'mono', t: 'réseau', s: 'monochromateur', ic: (x, y) => <g><rect x={x + 40} y={y + 14} width="32" height="44" fill="#e2e8f0" stroke={VERRE}/>{Array.from({ length: 8 }, (_, i) => <line key={i} x1={x + 44 + 3.4 * i} x2={x + 44 + 3.4 * i} y1={y + 16} y2={y + 56} stroke="#94a3b8"/>)}<path d={`M ${x + 74} ${y + 26} l 22 -8 M ${x + 74} ${y + 36} l 22 0 M ${x + 74} ${y + 46} l 22 8`} stroke="url(#cmes-arc)" strokeWidth="3"/></g> },
      { id: 'echant', t: 'cuve', s: 'échantillon', ic: (x, y) => <g><rect x={x + 42} y={y + 12} width="28" height="50" fill="#fff" stroke={VERRE} strokeWidth="2"/><rect x={x + 43} y={y + 26} width="26" height="35" fill="#fbcfe8"/></g> },
      { id: 'capteur', t: 'photodiode', s: 'semi-conducteur', ic: (x, y) => <g><polygon points={`${x + 44},${y + 20} ${x + 44},${y + 54} ${x + 70},${y + 37}`} fill="#cbd5e1" stroke={INK} strokeWidth="1.6"/><line x1={x + 70} x2={x + 70} y1={y + 20} y2={y + 54} stroke={INK} strokeWidth="2"/><Fl x1={x + 22} y1={y + 16} x2={x + 38} y2={y + 26} c="#ca8a04" w={2} t={6}/><Fl x1={x + 18} y1={y + 30} x2={x + 36} y2={y + 36} c="#ca8a04" w={2} t={6}/></g> }];
  const bas = type === 'ph' ? [{ id: 'calc', t: 'microcontrôleur', s: 'calculateur', ic: icMicro }, { id: 'aff', t: 'écran', s: 'afficheur', ic: (x, y) => icEcran(x, y, 'pH 7,42') }]
    : [{ id: 'cond', t: 'amplificateur', s: 'conditionneur', ic: icAmpli }, { id: 'can', t: 'CAN', s: 'convertisseur', ic: icCan }, { id: 'calc', t: 'microcontrôleur', s: 'calculateur', ic: icMicro }, { id: 'aff', t: 'écran', s: 'afficheur', ic: (x, y) => icEcran(x, y, 'A 0,412') }];
  const Xb = type === 'ph' ? [266, 396] : X;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div>}
      <svg viewBox={`0 0 520 ${etroit ? 300 : 290}`} style={{ ...cadre, maxWidth: 520 }} role="img" aria-label={type === 'ph' ? 'Chaîne de mesure d’un pH-mètre : solution, électrode de verre combinée, amplificateur, CAN, microcontrôleur, écran' : 'Chaîne de mesure d’un spectrophotomètre : lampe, réseau, cuve, photodiode, amplificateur, CAN, microcontrôleur, écran'}>
        <defs><linearGradient id="cmes-arc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c3aed"/><stop offset=".5" stopColor="#16a34a"/><stop offset="1" stopColor="#dc2626"/></linearGradient></defs>
        {haut.map((b, i) => <g key={b.id}><Bloc x={X[i]} y={Y1} titre={b.t} sous={b.s} hl={hl === b.id} f={f}>{b.ic(X[i], Y1)}</Bloc>{i < haut.length - 1 && <Fl x1={X[i] + 114} y1={Y1 + 37} x2={X[i + 1] - 3} y2={Y1 + 37} c={type === 'spectro' && i < 3 ? '#ca8a04' : GRIS}/>}</g>)}
        <path d={`M ${X[3] + 56} ${Y1 + 76 + 38 * f} v 8 H ${Xb[0] + 56} v ${Y2 - Y1 - 76 - 38 * f - 14}`} fill="none" stroke={GRIS} strokeWidth="2.4"/>
        <polygon points={`${Xb[0] + 56},${Y2 - 2} ${Xb[0] + 51},${Y2 - 11} ${Xb[0] + 61},${Y2 - 11}`} fill={GRIS}/>
        {bas.map((b, i) => <g key={b.id}><Bloc x={Xb[i]} y={Y2} titre={b.t} sous={b.s} hl={hl === b.id} f={f}>{b.ic(Xb[i], Y2)}</Bloc>{i < bas.length - 1 && <Fl x1={Xb[i] + 114} y1={Y2 + 37} x2={Xb[i + 1] - 3} y2={Y2 + 37}/>}</g>)}
      </svg>
    </div>);
}

// ---------- bain et sonde de température ----------
const PX_MM = 1.4, NIV = 150, FOND = 262;
export function BainSonde({ s = 'pt100', Tbain = 60, p = 50, onP, lecture, refT = null, invite = false, etroit = false, titre, panne = 'aucune' }) {
  const S = M.SONDES[s], f = etroit ? 1.3 : 1, refH = useSansDefilement(!!onP);
  const tip = NIV + p * PX_MM, top = tip - 170, glace = Tbain <= 0.5, chaud = Tbain >= 50;
  const lire = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); return Math.max(0, Math.min(80, Math.round((Y + 170 - NIV) / PX_MM))); };
  const liq = glace ? '#e0f2fe' : Tbain >= 100 ? '#fde68a' : chaud ? '#bfdbfe' : '#dbeafe';
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div>}
      <svg viewBox="0 -44 520 372" className={onP ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 520, userSelect: 'none' }} role="img"
        aria-label={`${S.nom} plongée de ${p} mm dans un bain à ${nb(Tbain, 0)} °C ; l’afficheur indique ${lecture ? lecture.txt : '—'}${refT !== null ? ` ; thermomètre de référence : ${nb(refT, 1)} °C` : ''}`}>
        <defs><linearGradient id="cmes-plaque" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="1" stopColor="#94a3b8"/></linearGradient></defs>
        {/* afficheur */}
        <rect x="22" y="44" width="150" height="104" rx="12" fill="#334155"/><rect x="34" y="58" width="126" height="48" rx="6" fill="#1e293b"/>
        <text x="148" y="92" textAnchor="end" fontSize="26" fontWeight="800" fontFamily="ui-monospace, monospace" fill={lecture && lecture.hors ? '#fca5a5' : '#ecfccb'}>{lecture ? lecture.txt : '—'}</text>
        <text x="150" y="128" textAnchor="end" fontSize={13 * f} fontWeight="700" fill="#e2e8f0">°C</text>
        <text x="40" y="128" fontSize={12 * f} fontWeight="700" fill="#cbd5e1">{S.court}</text>
        <Tx x={97} y={172} s={12.5 * f} c={GRIS} w={600}>afficheur</Tx>
        {/* câble */}
        <path d={`M 172 96 C 230 96, 240 ${top - 30}, 300 ${top - 6}`} fill="none" stroke="#1e293b" strokeWidth="3"/>
        {panne === 'coupure' && <g><circle cx="200" cy="98" r="13" fill="#fff" stroke={ROUGE} strokeWidth="2.4"/><path d="M 194 92 l 12 12 m 0 -12 l -12 12" stroke={ROUGE} strokeWidth="2.6"/><Tx x={200} y={130} s={12 * f} c={ROUGE}>coupure</Tx></g>}
        {/* plaque chauffante */}
        <rect x="236" y="266" width="196" height="30" rx="6" fill="url(#cmes-plaque)" stroke={VERRE}/><circle cx="410" cy="281" r="7" fill="#f8fafc" stroke={VERRE}/>
        {chaud && <rect x="252" y="262" width="164" height="5" rx="2" fill="#f97316" opacity=".7"/>}
        {/* bécher */}
        <rect x={252} y={NIV} width="164" height={FOND - NIV} fill={liq} opacity=".85"/>
        <path d={`M 246 110 v 146 q 0 10 10 10 h 156 q 10 0 10 -10 v -146`} fill="none" stroke={VERRE} strokeWidth="2.4"/>
        <line x1="252" x2="416" y1={NIV} y2={NIV} stroke="#60a5fa" strokeWidth="1.6"/>
        {glace && [[270, 160], [300, 172], [370, 165], [390, 182], [282, 200]].map(([x, y], i) => <rect key={i} x={x} y={y} width="18" height="16" rx="3" fill="#f0f9ff" stroke="#93c5fd" transform={`rotate(${i * 17 - 20} ${x + 9} ${y + 8})`}/>)}
        {chaud && <g className="cmes-vapeur">{[280, 320, 380].map(x => <path key={x} d={`M ${x} 140 q -8 -12 0 -24 q 8 -12 0 -24`} fill="none" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round"/>)}</g>}
        <Tx x={334} y={318} s={13 * f} c={BLEU} w={700}>{glace ? 'glace fondante' : `bain à ${nb(Tbain, 0)} °C`}</Tx>
        {/* thermomètre de référence */}
        {refT !== null && <g><rect x="392" y="84" width="10" height="164" rx="5" fill="#fff" stroke={VERRE}/><rect x="395" y={150} width="4" height="92" fill={ROUGE}/><circle cx="397" cy="250" r="8" fill={ROUGE}/>
          <Tx x={470} y={78} s={12 * f} c={GRIS} w={600}>référence</Tx><Tx x={470} y={96} s={14 * f} c={INK}>{`${nb(refT, 1)} °C`}</Tx></g>}
        {/* sonde */}
        <g ref={refH} aria-label="Profondeur d’immersion de la sonde" aria-valuemin={0} aria-valuemax={80} aria-valuenow={p}
          {...(onP ? {
            onPointerDown: ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); onP(lire(ev)); },
            onPointerMove: ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); onP(lire(ev)); } },
            onKeyDown: ev => { const d = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? 5 : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? -5 : 0; if (d) { ev.preventDefault(); onP(Math.max(0, Math.min(80, p + d))); } },
            tabIndex: 0, role: 'slider', style: { cursor: 'ns-resize', outline: 'none' } } : {})}>
          {onP && <rect x="268" y={top - 40} width="64" height="206" fill="transparent"/>}
          <rect x={s === 'tck' ? 298 : 295} y={top} width={s === 'tck' ? 4 : 10} height={170} rx="2" fill={s === 'ctn' ? '#cbd5e1' : '#94a3b8'} stroke="#475569" strokeWidth=".8"/>
          {s === 'ctn' && <circle cx="300" cy={tip} r="5" fill="#1e293b"/>}
          <rect x="289" y={top - 14} width="22" height="18" rx="4" fill="#1e293b"/>
          {onP && <g><circle className={invite ? 'cmes-pulse' : undefined} cx="300" cy={top - 22} r={etroit ? 20 : 16} fill="none" stroke={ORANGE} strokeWidth="3"/><circle cx="300" cy={top - 22} r="7" fill={ORANGE}/></g>}
        </g>
        {/* immersion */}
        {p > 0 && <g><line x1="318" x2="318" y1={NIV} y2={tip} stroke={ORANGE} strokeWidth="2"/><line x1="312" x2="324" y1={NIV} y2={NIV} stroke={ORANGE} strokeWidth="2"/><line x1="312" x2="324" y1={tip} y2={tip} stroke={ORANGE} strokeWidth="2"/>
          <Tx x={326} y={(NIV + tip) / 2 + 5} a="start" s={12.5 * f} c={ORANGE}>{`${p} mm`}</Tx></g>}
        <Tx x={300} y={top - (onP ? 46 : 22)} s={12.5 * f} c={GRIS} w={600}>{onP ? 'sonde : glisser' : 'sonde'}</Tx>
      </svg>
    </div>);
}

// ---------- graphique T(t) ----------
export function GrapheT({ courbes = [], tmax = 60, Tmin = 0, Tmax = 80, t90 = null, tCur = null, etroit = false, titre, refT = null }) {
  const f = etroit ? 1.3 : 1, X0 = 58, X1 = 500, Y0 = 210, Y1 = 22;
  const x = t => X0 + (X1 - X0) * t / tmax, y = T => Y0 - (Y0 - Y1) * (T - Tmin) / (Tmax - Tmin);
  const pasT = (Tmax - Tmin) > 60 ? 20 : 10, pasX = tmax > 90 ? 30 : tmax > 30 ? 10 : 5;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div>}
      <svg viewBox="0 0 520 256" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label={`Température affichée en fonction du temps, de 0 à ${tmax} s${t90 ? ` ; temps de réponse t₉₀ = ${t90} s repéré` : ''}`}>
        <defs><clipPath id="cmes-clipT"><rect x={X0} y={Y1} width={X1 - X0} height={Y0 - Y1}/></clipPath></defs>
        {Array.from({ length: Math.floor((Tmax - Tmin) / pasT) + 1 }, (_, i) => Tmin + i * pasT).map(T => <g key={T}><line x1={X0} x2={X1} y1={y(T)} y2={y(T)} stroke="#e2e8f0"/><Tx x={X0 - 6} y={y(T) + 5} a="end" s={12 * f} c={GRIS} w={600}>{nb(T, 0)}</Tx></g>)}
        {Array.from({ length: Math.floor(tmax / pasX) + 1 }, (_, i) => i * pasX).map(t => <g key={t}><line x1={x(t)} x2={x(t)} y1={Y0} y2={Y0 + 5} stroke={GRIS}/><Tx x={x(t)} y={Y0 + 20} s={12 * f} c={GRIS} w={600}>{t}</Tx></g>)}
        <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.6"/><line x1={X0} x2={X0} y1={Y0} y2={Y1} stroke={INK} strokeWidth="1.6"/>
        <Tx x={X1} y={Y0 + 40} a="end" s={12.5 * f} c={INK}>t (s)</Tx><Tx x={X0 + 6} y={Y1 - 6 < 12 ? 14 : Y1 - 6} a="start" s={12.5 * f} c={INK}>T (°C)</Tx>
        {refT !== null && <g><line x1={X0} x2={X1} y1={y(refT)} y2={y(refT)} stroke={VERT} strokeWidth="2" strokeDasharray="7 5"/><Tx x={X1 - 4} y={y(refT) - 7} a="end" s={12 * f} c={VERT}>{`référence ${nb(refT, 1)} °C`}</Tx></g>}
        {t90 !== null && t90 <= tmax && <g><line x1={x(t90)} x2={x(t90)} y1={Y0} y2={Y1 + 10} stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4"/><Tx x={x(t90) + 5} y={Y1 + 22} a="start" s={12.5 * f} c={ORANGE}>t₉₀</Tx></g>}
        <g clipPath="url(#cmes-clipT)">
          {courbes.map((c, k) => c.pts.length > 1 && <polyline key={k} points={c.pts.filter(q => Number.isFinite(q.T)).map(q => `${x(q.t)},${y(Math.max(Tmin - 5, Math.min(Tmax + 5, q.T)))}`).join(' ')} fill="none" stroke={c.c} strokeWidth={c.w || 3} strokeDasharray={c.dash} strokeLinejoin="round"/>)}
        </g>
        {courbes.filter(c => c.label).map((c, k) => <g key={k}><line x1={X1 - 200} x2={X1 - 176} y1={Y0 - 16 - 18 * k * f} y2={Y0 - 16 - 18 * k * f} stroke={c.c} strokeWidth="3" strokeDasharray={c.dash}/><Tx x={X1 - 170} y={Y0 - 11 - 18 * k * f} a="start" s={12 * f} c={c.c}>{c.label}</Tx></g>)}
        {tCur !== null && tCur <= tmax && <line x1={x(tCur)} x2={x(tCur)} y1={Y0} y2={Y1} stroke="#94a3b8" strokeWidth="1"/>}
      </svg>
    </div>);
}

// ---------- pH-mètre ----------
const BECHERS = [['b4', 'tampon', '4,01', '#fecaca'], ['b7', 'tampon', '7,00', '#bbf7d0'], ['b10', 'tampon', '10,01', '#bfdbfe'], ['ech', 'eau', 'à analyser', '#f1f5f9']];
export function PhMetre({ becher = 'b7', E = null, ligne2 = '', stable = true, onBecher, invite = false, etroit = false, titre }) {
  const f = etroit ? 1.3 : 1, i = Math.max(0, BECHERS.findIndex(b => b[0] === becher)), xb = k => 218 + 74 * k, xe = xb(i) + 28;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div>}
      <svg viewBox="0 0 520 330" style={{ ...cadre, maxWidth: 520, userSelect: 'none' }} role="img" aria-label={`pH-mètre : électrode dans le bécher ${BECHERS[i][1]} ${BECHERS[i][2]} ; affichage ${E === null ? '—' : `${nb(E, 0)} mV`}${ligne2 ? ` ; ${ligne2}` : ''}`}>
        {/* appareil */}
        <rect x="14" y="40" width="172" height="128" rx="12" fill="#334155"/><rect x="26" y="54" width="148" height="72" rx="6" fill="#1e293b"/>
        <text x="164" y="84" textAnchor="end" fontSize="22" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#ecfccb">{E === null ? '—' : `${nb(E, 0)} mV`}</text>
        <text x="164" y="114" textAnchor="end" fontSize={ligne2.length > 9 ? 13.5 : 18} fontWeight="800" fontFamily="ui-monospace, monospace" fill="#bef264">{ligne2}</text>
        <circle cx="38" cy="148" r="6" fill={stable ? '#22c55e' : '#f59e0b'} className={stable ? undefined : 'cmes-pulse'}/>
        <text x="50" y="153" fontSize={12.5 * f} fontWeight="700" fill="#e2e8f0">{stable ? 'stable' : 'en cours…'}</text>
        <Tx x={100} y={190} s={12.5 * f} c={GRIS} w={600}>pH-mètre</Tx>
        {/* potence */}
        <rect x="200" y="30" width="8" height="250" fill="#94a3b8"/><rect x="190" y="276" width="320" height="10" rx="3" fill="#cbd5e1"/>
        <g style={{ transform: `translateX(${xe - 238}px)`, transition: 'transform .6s ease' }}>
          <rect x="204" y="44" width="40" height="8" rx="3" fill="#64748b"/>
          <rect x="232" y="40" width="12" height="16" rx="2" fill="#475569"/>
          <rect x="233" y="56" width="10" height="150" rx="4" fill="#e2e8f0" stroke={VERRE} strokeWidth="1.4"/>
          <circle cx="238" cy="210" r="8" fill="#f1f5f9" stroke={VERRE} strokeWidth="1.4"/>
          <line x1="238" x2="238" y1="62" y2="202" stroke="#94a3b8" strokeWidth="1.2"/>
        </g>
        <path d={`M 186 70 C 200 20, ${xe - 20} 10, ${xe} 40`} fill="none" stroke="#1e293b" strokeWidth="3" style={{ transition: 'd .6s' }}/>
        {/* béchers */}
        {BECHERS.map(([k, l1, l2, c], j) => <g key={k} onClick={onBecher ? () => onBecher(k) : undefined} style={onBecher ? { cursor: 'pointer', outline: 'none' } : undefined} role={onBecher ? 'button' : undefined} aria-label={onBecher ? `Plonger l’électrode dans : ${l1} ${l2}` : undefined} tabIndex={onBecher ? 0 : undefined}
          onKeyDown={onBecher ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onBecher(k); } } : undefined}>
          {onBecher && <rect x={xb(j) - 6} y={150} width="68" height="180" fill="transparent"/>}
          <rect x={xb(j)} y={190} width="56" height="76" fill={c} opacity=".85"/>
          <path d={`M ${xb(j) - 2} 166 v 96 q 0 6 6 6 h 48 q 6 0 6 -6 v -96`} fill="none" stroke={j === i ? ORANGE : VERRE} strokeWidth={j === i ? 2.6 : 2}/>
          {invite && j !== i && <circle className="cmes-pulse" cx={xb(j) + 28} cy={230} r="16" fill="none" stroke={ORANGE} strokeWidth="2.4"/>}
        </g>)}
        {BECHERS.map(([k, l1, l2], j) => <g key={`l${k}`}><Tx x={xb(j) + 28} y={304} s={11.5 * f} c={GRIS} w={600}>{l1}</Tx><Tx x={xb(j) + 28} y={322} s={12.5 * f} c={INK}>{l2}</Tx></g>)}
      </svg>
    </div>);
}

// ---------- droite d’étalonnage E = f(pH) ----------
export function GrapheE({ cal = null, points = [], mesure = null, etroit = false, titre }) {
  const f = etroit ? 1.3 : 1, X0 = 60, X1 = 500, Y0 = 220, Y1 = 22;
  const x = pH => X0 + (X1 - X0) * pH / 14, y = E => (Y0 + Y1) / 2 - (Y0 - Y1) / 2 * E / 300;
  const th = pH => -M.PENTE_TH * (pH - 7);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div>}
      <svg viewBox="0 0 520 262" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label={`Droite d’étalonnage E en fonction du pH${cal ? ` : pente ${nb(cal.s, 1)} mV par unité de pH, décalage ${nb(cal.off, 0)} mV` : ''}`}>
        {[-300, -200, -100, 0, 100, 200, 300].map(E => <g key={E}><line x1={X0} x2={X1} y1={y(E)} y2={y(E)} stroke={E === 0 ? '#94a3b8' : '#e2e8f0'}/><Tx x={X0 - 6} y={y(E) + 5} a="end" s={12 * f} c={GRIS} w={600}>{nb(E, 0)}</Tx></g>)}
        {[0, 2, 4, 6, 8, 10, 12, 14].map(p => <g key={p}><line x1={x(p)} x2={x(p)} y1={Y0} y2={Y0 + 5} stroke={GRIS}/><Tx x={x(p)} y={Y0 + 20} s={12 * f} c={GRIS} w={600}>{p}</Tx></g>)}
        <line x1={X0} x2={X0} y1={Y0} y2={Y1} stroke={INK} strokeWidth="1.6"/><line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.6"/>
        <Tx x={X1} y={Y0 + 38} a="end" s={12.5 * f} c={INK}>pH</Tx><Tx x={X0 + 8} y={Y1 + 4} a="start" s={12.5 * f} c={INK}>E (mV)</Tx>
        <defs><clipPath id="cmes-clipE"><rect x={X0} y={Y1} width={X1 - X0} height={Y0 - Y1}/></clipPath></defs>
        <g clipPath="url(#cmes-clipE)">
          <line x1={x(0)} x2={x(14)} y1={y(th(0))} y2={y(th(14))} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5"/>
          {cal && <line x1={x(0)} x2={x(14)} y1={y(cal.off + cal.s * 7)} y2={y(cal.off - cal.s * 7)} stroke={BLEU} strokeWidth="3"/>}
        </g>
        <line x1={X0 + 12} x2={X0 + 40} y1={y(-200)} y2={y(-200)} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5"/><Tx x={X0 + 46} y={y(-200) + 5} a="start" s={12 * f} c={GRIS} w={600}>{`pente théorique (${M.PENTE_TH.toFixed(2).replace('.', ',')} mV)`}</Tx>
        {cal && <g><line x1={X0 + 12} x2={X0 + 40} y1={y(-255)} y2={y(-255)} stroke={BLEU} strokeWidth="3"/><Tx x={X0 + 46} y={y(-255) + 5} a="start" s={12 * f} c={BLEU}>droite d’étalonnage</Tx></g>}
        {points.map((q, k) => <g key={k}><circle cx={x(q.pH)} cy={y(q.E)} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2"/><Tx x={x(q.pH) + 10} y={y(q.E) - 9} a="start" s={12 * f} c={ORANGE}>{`${nb(q.E, 0)} mV`}</Tx></g>)}
        {mesure && Number.isFinite(mesure.pH) && <g><line x1={X0} x2={x(mesure.pH)} y1={y(mesure.E)} y2={y(mesure.E)} stroke={VERT} strokeWidth="1.6" strokeDasharray="4 4"/><line x1={x(mesure.pH)} x2={x(mesure.pH)} y1={y(mesure.E)} y2={Y0} stroke={VERT} strokeWidth="1.6" strokeDasharray="4 4"/><circle cx={x(mesure.pH)} cy={y(mesure.E)} r="6" fill={VERT}/></g>}
      </svg>
    </div>);
}

// ---------- schémas des cartes « À retenir » ----------
export function SvgChaineCarte() {
  const B = [['grandeur', 'd’entrée'], ['capteur', 'ou détecteur'], ['conditionneur', ''], ['CAN', ''], ['calculateur', 'afficheur']];
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Chaîne de mesure numérique : grandeur d’entrée, capteur ou détecteur, conditionneur, CAN, calculateur et afficheur">
    {B.map(([a, b], i) => { const x = 6 + (i % 3) * 100, yy = i < 3 ? 10 : 84, xx = i < 3 ? x : 56 + (i - 3) * 100; return <g key={a}>
      <rect x={xx} y={yy} width="86" height="48" rx="8" fill={i === 0 ? '#fff7ed' : i === 1 ? '#e0f2fe' : '#f8fafc'} stroke={i === 0 ? ORANGE : i === 1 ? BLEU : '#94a3b8'} strokeWidth="1.6"/>
      <Tx x={xx + 43} y={yy + (b ? 22 : 29)} s={a.length > 11 ? 11.5 : 13} c={INK}>{a}</Tx>{b && <Tx x={xx + 43} y={yy + 38} s={12} c={GRIS} w={600}>{b}</Tx>}</g>; })}
    <Fl x1={93} y1={34} x2={104} y2={34}/><Fl x1={193} y1={34} x2={204} y2={34}/>
    <path d="M 249 58 v 10 H 99 v 12" fill="none" stroke={GRIS} strokeWidth="2.4"/><polygon points="99,84 94,75 104,75" fill={GRIS}/>
    <Fl x1={143} y1={108} x2={154} y2={108}/>
  </svg>);
}
export function SvgCaractCarte() {
  const X0 = 30, X1 = 290, Y0 = 130, Y1 = 26, x = t => X0 + (X1 - X0) * t / 60, y = T => Y0 - (Y0 - Y1) * (T - 20) / 45;
  const pts = Array.from({ length: 61 }, (_, i) => ({ t: i, T: Math.round(M.reponse(20, 60, i, 12) * 1) / 1 }));
  return (<svg viewBox="0 0 300 166" style={carteSvg} role="img" aria-label="Réponse d’une sonde : l’affichage monte par marches (résolution) et atteint 90 % de l’écart au temps de réponse t₉₀">
    <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.4"/><line x1={X0} x2={X0} y1={Y0} y2={Y1 - 6} stroke={INK} strokeWidth="1.4"/>
    <line x1={X0} x2={X1} y1={y(60)} y2={y(60)} stroke={VERT} strokeWidth="1.8" strokeDasharray="6 4"/><Tx x={X1} y={y(60) - 6} a="end" s={12} c={VERT}>valeur vraie</Tx>
    <polyline points={pts.map((q, i) => `${x(q.t)},${y(q.T)}${i < 60 ? ` ${x(q.t + 1)},${y(q.T)}` : ''}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="2.6"/>
    <line x1={x(12)} x2={x(12)} y1={Y0} y2={y(56)} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="4 3"/><Tx x={x(12)} y={Y0 + 16} s={12.5} c={ORANGE}>t₉₀</Tx>
    <Tx x={x(40)} y={y(40)} s={12} c={BLEU}>marches = résolution</Tx>
    <Tx x={X1} y={Y0 + 16} a="end" s={12} c={GRIS} w={600}>temps</Tx>
  </svg>);
}
export function SvgConditionsCarte() {
  return (<svg viewBox="0 0 300 170" style={carteSvg} role="img" aria-label="Bonnes conditions : sonde immergée au moins de la profondeur de la notice ; lecture après le temps de réponse, quand l’affichage est stable">
    <Tx x={150} y={18} s={13} c={INK}>immerger, attendre ≥ t₉₀, lire stable</Tx>
    {[[20, 'trop peu immergée', 14, ROUGE], [160, 'immersion suffisante', 52, VERT]].map(([x0, t, p, c]) => <g key={t}>
      <rect x={x0 + 10} y="74" width="100" height="62" fill="#dbeafe"/><path d={`M ${x0 + 6} 52 v 78 q 0 6 6 6 h 96 q 6 0 6 -6 v -78`} fill="none" stroke={VERRE} strokeWidth="2"/>
      <rect x={x0 + 56} y={74 + p - 46} width="8" height="46" rx="2" fill="#94a3b8"/><rect x={x0 + 54} y={74 + p - 54} width="12" height="9" rx="2" fill="#1e293b"/>
      <line x1={x0 + 74} x2={x0 + 74} y1="74" y2={74 + p} stroke={c} strokeWidth="2.4"/><Tx x={x0 + 60} y={158} s={12.5} c={c}>{t}</Tx></g>)}
  </svg>);
}
export function SvgEtalCarte() {
  const X0 = 34, X1 = 290, Y0 = 136, Y1 = 14, x = p => X0 + (X1 - X0) * p / 14, y = E => (Y0 + Y1) / 2 - (Y0 - Y1) / 2 * E / 300;
  return (<svg viewBox="0 0 300 166" style={carteSvg} role="img" aria-label="Étalonnage à deux tampons : deux points fixent la droite E en fonction du pH ; la pente est la sensibilité de l’électrode ; le décalage est E à pH 7">
    <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.4"/><line x1={X0} x2={X0} y1={Y0} y2={Y1} stroke={INK} strokeWidth="1.4"/>
    <line x1={x(0)} x2={x(14)} y1={y(-6 + 57 * 7)} y2={y(-6 - 57 * 7)} stroke={BLEU} strokeWidth="2.6"/>
    {[[4.01, -6 + 57 * 2.99, 'tampon 4'], [7, -6, 'tampon 7']].map(([p, E, l]) => <g key={l}><circle cx={x(p)} cy={y(E)} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/><Tx x={x(p) + 9} y={y(E) - 8} a="start" s={12} c={ORANGE}>{l}</Tx></g>)}
    <Tx x={x(10.6)} y={y(-6 - 57 * 3.6) - 12} s={12.5} c={BLEU}>pente = sensibilité</Tx>
    <Tx x={X1} y={Y0 + 18} a="end" s={12} c={GRIS} w={600}>pH</Tx><Tx x={X0 + 4} y={Y0 + 18} a="start" s={12} c={GRIS} w={600}>E (mV)</Tx>
  </svg>);
}
export function SvgPanneCarte() {
  const L = [['« OL »', 'hors étendue'], ['« Err », figé', 'câble, connexion'], ['décalage', 'à réétalonner'], ['lent, instable', 'électrode à nettoyer']];
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Symptômes et causes probables d’une défaillance de chaîne de mesure">
    <Tx x={70} y={16} s={12.5} c={ROUGE}>symptôme</Tx><Tx x={226} y={16} s={12.5} c={BLEU}>cause probable</Tx>
    {L.map(([a, b], i) => <g key={a}><rect x="6" y={26 + 30 * i} width="128" height="24" rx="6" fill="#fef2f2" stroke="#fecaca"/><Tx x={70} y={43 + 30 * i} s={12.5} c={INK}>{a}</Tx>
      <Fl x1={138} y1={38 + 30 * i} x2={158} y2={38 + 30 * i} w={2} t={6}/><rect x="162" y={26 + 30 * i} width="132" height="24" rx="6" fill="#eff6ff" stroke="#bfdbfe"/><Tx x={228} y={43 + 30 * i} s={12.5} c={INK}>{b}</Tx></g>)}
  </svg>);
}
