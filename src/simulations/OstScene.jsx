/* eslint-disable react-refresh/only-export-components */
import { memo, useMemo, useRef } from "react";
import { coordSvg, nbf } from "./exploAnim";
import * as M from "./ostModele";

// Scène de la simulation 327 : une corde secouée à la main à gauche, soit absorbée à droite (onde progressive),
// soit attachée à un mur (onde incidente + onde réfléchie = onde stationnaire). Courbe de résonance cliquable.
export const COUL = { inc: '#ea580c', ref: '#7c3aed', res: '#0369a1', noeud: '#1e293b', ventre: '#15803d', gris: '#475569', orange: '#ea580c' };
const ECH = 5;                 // pixels par centimètre (échelle verticale agrandie par rapport à l'horizontale)
const A_PROG = 4.5;             // amplitude de la main pour l'onde progressive (cm)
const N = 160;

const geom = etroit => etroit
  ? { W: 420, H: 384, x0: 54, x1: 344, y0: 124, F: 1.3, yBad: 238, yBrk: 262, yReg: 290, yKnob: 346 }
  : { W: 700, H: 350, x0: 86, x1: 590, y0: 118, F: 1, yBad: 226, yBrk: 250, yReg: 274, yKnob: 316 };
const clip = (y, m) => Math.max(-m, Math.min(m, y));
const virg = (v, d = 2) => nbf(v, d);

function Main({ y, F }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={-38 * F} y={-17 * F} width={26 * F} height={34 * F} rx="7" fill="#64748b"/>
      <rect x={-17 * F} y={-14 * F} width={30 * F} height={28 * F} rx={11 * F} fill="#fcd3b0" stroke="#d4915f" strokeWidth="1.6"/>
      {[-7, 0, 7].map(d => <line key={d} x1={-4 * F} x2={11 * F} y1={d * F} y2={d * F} stroke="#d4915f" strokeWidth="1.3" strokeLinecap="round"/>)}
      <ellipse cx={-2 * F} cy={-14 * F} rx={9 * F} ry={5 * F} fill="#fcd3b0" stroke="#d4915f" strokeWidth="1.4"/>
    </g>);
}

// Étiquette en pastille (nœud N, ventre V)
const Pastille = ({ x, y, lettre, fond, F }) => (
  <g><circle cx={x} cy={y} r={11.5 * F} fill={fond} stroke="#fff" strokeWidth="2"/><text x={x} y={y + 5 * F} textAnchor="middle" fontSize={14 * F} fontWeight="800" fill="#fff">{lettre}</text></g>);

// Accolade horizontale avec son étiquette
function Accolade({ xa, xb, y, texte, couleur, F, haut = false }) {
  const s = haut ? -1 : 1;
  return (
    <g>
      <path d={`M${xa},${y} v${5 * s} H${xb} v${-5 * s}`} fill="none" stroke={couleur} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>
      <text x={(xa + xb) / 2} y={y + (haut ? -9 : 17) * F * (haut ? 1 : 1)} textAnchor="middle" fontSize={14 * F} fontWeight="800" fill={couleur} stroke="#fff" strokeWidth="3.4" paintOrder="stroke">{texte}</text>
    </g>);
}

function SceneCordeBrute({ mode = 'stat', f, t, etroit = false, o = {}, compos = false, reperes = false, lambda = false, regle = null, curseurs = null, onCurseur,
  knob = true, onF, touche = true, valeurF = true, aria, legende = true }) {
  const { L = M.REGLAGES.L } = o, g = geom(etroit), F = g.F, { x0, x1, y0 } = g, ref = useRef(null), dragC = useRef(null), dragF = useRef(false);
  const px = xm => x0 + (x1 - x0) * xm / L, amp = mode === 'prog' ? A_PROG : M.REGLAGES.a, m = Math.min(y0 - 30, 118);
  const wt = 2 * Math.PI * f * t, yMain = -clip(amp * Math.cos(wt) * ECH, m);
  const pts = { res: [], inc: [], ref: [] };
  for (let i = 0; i <= N; i++) {
    const xm = L * i / N, X = px(xm).toFixed(1);
    if (mode === 'prog') { const fade = xm <= 0.8 * L ? 1 : Math.cos(Math.PI / 2 * (xm - 0.8 * L) / (0.2 * L)) ** 2; pts.res.push(`${X},${(y0 - clip(M.progressive(xm, t, f, o) * fade * ECH, m)).toFixed(1)}`); }
    else { const e = M.elongations(xm, t, f, o); pts.res.push(`${X},${(y0 - clip(e.res * ECH, m)).toFixed(1)}`); if (compos) { pts.inc.push(`${X},${(y0 - clip(e.inc * ECH, m)).toFixed(1)}`); pts.ref.push(`${X},${(y0 - clip(e.ref * ECH, m)).toFixed(1)}`); } }
  }
  const mp = mode === 'stat' ? M.modeProche(f, o) : { ok: false, n: 0 };
  const nds = reperes && mp.ok ? M.noeuds(mp.n, L) : [], vts = reperes && mp.ok ? M.ventres(mp.n, L) : [];
  // curseur de fréquence (poignée sur la scène)
  const fF = (f - M.REGLAGES.fMin) / (M.REGLAGES.fMax - M.REGLAGES.fMin), xk = x0 + (x1 - x0) * fF;
  const setFdepuis = ev => { if (!onF || !ref.current) return; const { X } = coordSvg(ref.current, ev); const u = Math.max(0, Math.min(1, (X - x0) / (x1 - x0))); onF(Math.round((M.REGLAGES.fMin + u * (M.REGLAGES.fMax - M.REGLAGES.fMin)) / M.REGLAGES.pas) * M.REGLAGES.pas); };
  const dnF = ev => { ev.currentTarget.setPointerCapture(ev.pointerId); dragF.current = true; setFdepuis(ev); };
  const mvF = ev => { if (dragF.current) setFdepuis(ev); };
  const upF = () => { dragF.current = false; };
  const clavF = ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0; if (d && onF) { ev.preventDefault(); onF(Math.max(M.REGLAGES.fMin, Math.min(M.REGLAGES.fMax, Math.round((f + d * (ev.shiftKey ? 0.5 : M.REGLAGES.pas)) / M.REGLAGES.pas) * M.REGLAGES.pas))); } };
  // règle graduée et repères mobiles
  const Lcm = Math.round(L * 100), cm2x = c => x0 + (x1 - x0) * c / Lcm;
  const cmDepuis = ev => { const { X } = coordSvg(ref.current, ev); return Math.max(0, Math.min(Lcm, Math.round((X - x0) / (x1 - x0) * Lcm))); };
  const dnC = ev => { if (!onCurseur || !curseurs) return; const c = cmDepuis(ev), i = Math.abs(c - curseurs[0]) <= Math.abs(c - curseurs[1]) ? 0 : 1; dragC.current = i; ev.currentTarget.setPointerCapture(ev.pointerId); onCurseur(i, c); };
  const mvC = ev => { if (dragC.current !== null && onCurseur) onCurseur(dragC.current, cmDepuis(ev)); };
  const upC = () => { dragC.current = null; };
  const clavC = i => ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0; if (d && onCurseur) { ev.preventDefault(); onCurseur(i, Math.max(0, Math.min(Lcm, curseurs[i] + d * (ev.shiftKey ? 5 : 1)))); } };
  const graduations = []; if (regle) for (let c = 0; c <= Lcm; c += 10) graduations.push(c);
  const pasLabel = etroit ? 50 : 20;
  return (
    <svg ref={ref} viewBox={`0 0 ${g.W} ${g.H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 760, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="ost-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.6" stopColor="#f8fafc"/><stop offset="1" stopColor="#ffffff"/></linearGradient>
        <pattern id="ost-brique" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#cbd5e1"/><path d="M0 .5H14M0 5.5H14M7 .5V5.5M0 5.5V10M14 5.5V10" stroke="#94a3b8" strokeWidth="1" fill="none"/></pattern>
        <pattern id="ost-sable" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fde68a"/><circle cx="2" cy="2" r="1" fill="#d97706"/><circle cx="6" cy="6" r="1" fill="#d97706"/></pattern>
        <filter id="ost-ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.25"/></filter>
      </defs>
      <rect width={g.W} height={g.H} fill="url(#ost-fond)"/>
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="6 6"/>
      {legende && (mode === 'stat' && compos
        ? <g fontSize={13 * F} fontWeight="700">
          <line x1="14" x2="40" y1="20" y2="20" stroke={COUL.inc} strokeWidth="3.5"/><text x="46" y="25" fill={COUL.inc}>onde incidente</text>
          <line x1={etroit ? 14 : 172} x2={etroit ? 40 : 198} y1={etroit ? 42 : 20} y2={etroit ? 42 : 20} stroke={COUL.ref} strokeWidth="3.5"/><text x={etroit ? 46 : 204} y={etroit ? 47 : 25} fill={COUL.ref}>onde réfléchie</text>
          <line x1={etroit ? 14 : 336} x2={etroit ? 40 : 362} y1={etroit ? 64 : 20} y2={etroit ? 64 : 20} stroke={COUL.res} strokeWidth="5"/><text x={etroit ? 46 : 368} y={etroit ? 69 : 25} fill={COUL.res}>onde résultante (la corde)</text></g>
        : null)}
      {/* extrémité droite : mur ou absorbeur */}
      {mode === 'stat' ? <g filter="url(#ost-ombre)"><rect x={x1} y={y0 - 112} width="34" height="224" fill="url(#ost-brique)" stroke="#64748b" strokeWidth="2"/><circle cx={x1 + 1} cy={y0} r="7" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/></g>
        : <g filter="url(#ost-ombre)"><path d={`M${x1 - 6},${y0 - 26} L${x1 + 46},${y0 - 26} L${x1 + 38},${y0 + 46} L${x1 + 2},${y0 + 46} Z`} fill="url(#ost-sable)" stroke="#b45309" strokeWidth="2.2"/><text x={x1 + 20} y={y0 + 66 * F} textAnchor="middle" fontSize={12.5 * F} fontWeight="700" fill="#92400e">absorbeur</text></g>}
      {compos && mode === 'stat' && <g fill="none" strokeLinejoin="round" strokeLinecap="round"><polyline points={pts.inc.join(' ')} stroke={COUL.inc} strokeWidth="2.8"/><polyline points={pts.ref.join(' ')} stroke={COUL.ref} strokeWidth="2.8"/></g>}
      <polyline points={pts.res.join(' ')} fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" opacity="0.7"/>
      <polyline points={pts.res.join(' ')} fill="none" stroke={COUL.res} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      <g transform={`translate(${x0} ${y0})`}><Main y={yMain} F={F}/></g>
      <text x={x0 - 6} y={y0 + 50 * F + 12} textAnchor="middle" fontSize={12.5 * F} fontWeight="700" fill={COUL.gris}>main</text>
      {/* repères : nœuds et ventres */}
      {nds.map((xm, i) => <g key={`n${i}`}><line x1={px(xm)} x2={px(xm)} y1={y0 + 6} y2={g.yBad - 12} stroke={COUL.noeud} strokeWidth="1.5" strokeDasharray="3 4"/><Pastille x={px(xm)} y={g.yBad} lettre="N" fond={COUL.noeud} F={F}/></g>)}
      {vts.map((xm, i) => <g key={`v${i}`}><line x1={px(xm)} x2={px(xm)} y1={y0 + 6} y2={g.yBad - 12} stroke={COUL.ventre} strokeWidth="1.5" strokeDasharray="3 4"/><Pastille x={px(xm)} y={g.yBad} lettre="V" fond={COUL.ventre} F={F}/></g>)}
      {lambda && mp.ok && mp.n >= 2 && <g>
        <Accolade xa={px(nds[0])} xb={px(nds[2])} y={g.yBrk} texte="λ" couleur={COUL.orange} F={F}/>
        <Accolade xa={px(nds[1])} xb={px(nds[2])} y={g.yBrk - (etroit ? 0 : 0) + 0} texte="d" couleur={COUL.res} F={F} haut/>
      </g>}
      {/* règle graduée et repères mobiles */}
      {regle && <g>
        <rect x={x0} y={g.yReg} width={x1 - x0} height="20" rx="3" fill="#fef9c3" stroke="#a16207" strokeWidth="1.4"/>
        {graduations.map(c => <g key={c}><line x1={cm2x(c)} x2={cm2x(c)} y1={g.yReg} y2={g.yReg + (c % 50 === 0 ? 13 : 8)} stroke="#713f12" strokeWidth="1.2"/>{c % pasLabel === 0 && <text x={cm2x(c)} y={g.yReg + 33 * (etroit ? 1 : 1)} textAnchor="middle" fontSize={11.5 * F} fill="#713f12">{c}</text>}</g>)}
        <text x={x1 + 6} y={g.yReg + 14} fontSize={12 * F} fill="#713f12" fontWeight="700">cm</text>
        {curseurs && <g onPointerDown={dnC} onPointerMove={mvC} onPointerUp={upC} onPointerCancel={upC} className="xa-poignee">
          <rect x={x0 - 10} y={y0 - 112} width={x1 - x0 + 20} height={g.yReg + 34 - (y0 - 112)} fill="transparent"/>
          {curseurs.map((c, i) => <g key={i} role="slider" tabIndex={0} aria-label={`Repère ${i + 1} de la règle`} aria-valuemin={0} aria-valuemax={Lcm} aria-valuenow={c} aria-valuetext={`${c} centimètres`} onKeyDown={clavC(i)} className="xa-poignee" style={{ outline: 'none' }}>
            <line x1={cm2x(c)} x2={cm2x(c)} y1={y0 - 104} y2={g.yReg + 4} stroke={COUL.orange} strokeWidth="2.4" strokeDasharray="7 4"/>
            <path d={`M${cm2x(c) - 11},${g.yReg + 20} h22 l-11,-16 z`} fill={COUL.orange} stroke="#fff" strokeWidth="2" className="xa-anneau"/>
            <text x={cm2x(c)} y={y0 - 108} textAnchor="middle" fontSize={13 * F} fontWeight="800" fill={COUL.orange} stroke="#fff" strokeWidth="3.4" paintOrder="stroke">{c}</text>
          </g>)}
        </g>}
      </g>}
      {/* poignée de réglage de la fréquence */}
      {knob && <g>
        <line x1={x0} x2={x1} y1={g.yKnob} y2={g.yKnob} stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round"/>
        <line x1={x0} x2={xk} y1={g.yKnob} y2={g.yKnob} stroke={COUL.res} strokeWidth="8" strokeLinecap="round" opacity="0.75"/>
        {[2, 4, 6, 8, 10, 12].map(v => <g key={v}><line x1={x0 + (x1 - x0) * (v - M.REGLAGES.fMin) / (M.REGLAGES.fMax - M.REGLAGES.fMin)} x2={x0 + (x1 - x0) * (v - M.REGLAGES.fMin) / (M.REGLAGES.fMax - M.REGLAGES.fMin)} y1={g.yKnob + 8} y2={g.yKnob + 14} stroke="#94a3b8" strokeWidth="1.4"/><text x={x0 + (x1 - x0) * (v - M.REGLAGES.fMin) / (M.REGLAGES.fMax - M.REGLAGES.fMin)} y={g.yKnob + 14 + 13 * F} textAnchor="middle" fontSize={11.5 * F} fill={COUL.gris}>{v}</text></g>)}
        <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Fréquence de la main" aria-valuemin={M.REGLAGES.fMin} aria-valuemax={M.REGLAGES.fMax} aria-valuenow={f} aria-valuetext={`${virg(f)} hertz`} onKeyDown={clavF}
          onPointerDown={dnF} onPointerMove={mvF} onPointerUp={upF} onPointerCancel={upF} style={{ outline: 'none' }}>
          <circle cx={xk} cy={g.yKnob} r="26" fill="transparent"/>
          {!touche && <circle cx={xk} cy={g.yKnob} r="17" fill={COUL.orange} opacity="0.35" className="xa-pulse"/>}
          <circle cx={xk} cy={g.yKnob} r="13" fill="#fff" stroke={COUL.orange} strokeWidth="4" className="xa-anneau" filter="url(#ost-ombre)"/>
          <path d={`M${xk - 5},${g.yKnob} l4,-4 v8 z M${xk + 5},${g.yKnob} l-4,-4 v8 z`} fill={COUL.orange}/>
        </g>
        {valeurF && <text x={Math.max(x0 + 40, Math.min(x1 - 40, xk))} y={g.yKnob - 20} textAnchor="middle" fontSize={15 * F} fontWeight="800" fill={COUL.res} stroke="#fff" strokeWidth="3.6" paintOrder="stroke">{virg(f)} Hz</text>}
      </g>}
    </svg>);
}
export const SceneCorde = memo(SceneCordeBrute);

// Courbe de résonance : amplitude maximale de la corde en fonction de la fréquence de la main. Cliquer ou glisser règle la fréquence.
function CourbeCordeBrute({ f, onPick, o = {}, etroit = false, aria }) {
  const ref = useRef(null), F = etroit ? 1.25 : 1;
  const X0 = 44, W = 350, Y0 = 200, H = 150, { fMin, fMax } = M.REGLAGES, Am = M.ampPic(o) * 1.12;
  const tx = v => X0 + W * (v - 0) / fMax, ty = A => Y0 - Math.min(A, Am) * H / Am;
  const pts = useMemo(() => { const am = M.ampPic(o) * 1.12, p = []; for (let v = 0.1; v <= fMax + 1e-9; v += 0.05) p.push(`${(44 + 350 * v / fMax).toFixed(1)},${(200 - Math.min(M.ampMax(v, o), am) * 150 / am).toFixed(1)}`); return p; }, [o, fMax]);
  const Ae = M.ampMax(f, o);
  const pick = ev => { if (!onPick || !ref.current) return; const { X } = coordSvg(ref.current, ev); onPick(Math.max(fMin, Math.min(fMax, Math.round(fMax * (X - X0) / W / M.REGLAGES.pas) * M.REGLAGES.pas))); };
  const dn = ev => { ev.currentTarget.setPointerCapture(ev.pointerId); pick(ev); };
  const mv = ev => { if (ev.buttons) pick(ev); };
  return (
    <svg ref={ref} viewBox="0 0 420 246" role="img" aria-label={aria || 'Courbe de résonance : amplitude de la corde en fonction de la fréquence de la main.'} style={{ width: '100%', display: 'block', touchAction: 'pan-y', cursor: onPick ? 'pointer' : 'default' }} onPointerDown={dn} onPointerMove={mv}>
      <rect x={X0} y="22" width={W} height={Y0 - 22} rx="6" fill="#fafcff" stroke="#e2e8f0"/>
      {[0, 2, 4, 6, 8, 10, 12].map(v => <g key={v}><line x1={tx(v)} x2={tx(v)} y1="22" y2={Y0} stroke="#e2e8f0"/><text x={tx(v)} y={Y0 + 17 * F} textAnchor="middle" fontSize={12.5 * F} fill={COUL.gris}>{v}</text></g>)}
      <text x={X0 + W / 2} y={Y0 + 36 * F} textAnchor="middle" fontSize={13 * F} fill={COUL.gris}>fréquence de la main (Hz)</text>
      <text x="6" y="15" fontSize={13 * F} fill={COUL.gris}>amplitude de la corde</text>
      <polyline points={pts.join(' ')} fill="none" stroke={COUL.res} strokeWidth="3.2" strokeLinejoin="round"/>
      <line x1={tx(f)} x2={tx(f)} y1={ty(Ae)} y2={Y0} stroke={COUL.orange} strokeWidth="1.6" strokeDasharray="4 3"/>
      <circle cx={tx(f)} cy={ty(Ae)} r="7" fill={COUL.orange} stroke="#fff" strokeWidth="2.5"/>
    </svg>);
}
export const CourbeCorde = memo(CourbeCordeBrute);

// Jauge d'amplitude (défi 1) : barre simple, sans échelle ni valeur du maximum.
export function JaugeCorde({ A }) {
  const l = Math.min(1, A / 22) * 200;
  return (
    <svg viewBox="0 0 270 44" role="img" aria-label={`Amplitude maximale de la corde : ${nbf(A, 1)} centimètres.`} style={{ width: '100%', maxWidth: 360, display: 'block' }}>
      <text x="0" y="14" fontSize="13" fill={COUL.gris}>amplitude maximale de la corde</text>
      <rect x="0" y="20" width="204" height="18" rx="6" fill="#f1f5f9" stroke="#e2e8f0"/><rect x="1" y="21" width={l} height="16" rx="5" fill={COUL.res}/>
      <text x="212" y="34" fontSize="14" fontWeight="700" fill="#0f172a">{nbf(A, 1)} cm</text>
    </svg>);
}
