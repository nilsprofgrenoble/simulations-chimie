/* eslint-disable react-refresh/only-export-components */
import { useRef } from "react";
import { nbf } from "./exploAnim";
import * as M from "./cvbModele";
import * as O from "./ostModele";

// Scène de la simulation 328 : un monocorde (corde tendue entre un sillet fixe et un chevalet mobile), soit excité par un vibreur à la résonance (modes propres),
// soit pincé (corde libre, spectre des harmoniques). Les images sont ralenties : la fréquence réelle (centaines de hertz) est donnée en chiffres.
const COUL = { corde: '#0369a1', noeud: '#1e293b', ventre: '#15803d', gris: '#475569', orange: '#ea580c', bois: '#c08a4a' };
const ECH = 30;                 // pixels par centimètre (échelle verticale très agrandie)
const N = 150;
const geom = etroit => etroit
  ? { W: 420, H: 300, x0: 70, x1: 350, y0: 104, F: 1.3, yBad: 188, B: 98 }
  : { W: 700, H: 270, x0: 90, x1: 600, y0: 100, F: 1, yBad: 184, B: 98 };
const clip = (y, m) => Math.max(-m, Math.min(m, y));
export const RALENTI = f1 => Math.max(1, Math.round(1.6 * f1 / 10) * 10);          // facteur de ralenti affiché
export const tReel = (t, f1) => t / (1.6 * f1);

// n : mode excité (kind 'modes') ; p : position du pincement (kind 'pincee') ; Lmax : longueur maximale (échelle fixe)
export function SceneMonocorde({ kind = 'modes', L, v, n = 1, p = 0.5, t, etroit = false, reperes = false, aria }) {
  const g = geom(etroit), F = g.F, { x0, x1, y0 } = g, Lmax = M.REGLAGES.Lmax, m = 74;
  const xe = x0 + (x1 - x0) * L / Lmax, px = xm => x0 + (xe - x0) * xm / L, f1 = M.f1De(L, v), tr = tReel(t, f1);
  const f = M.fMode(n, L, v), o = { L, v, a: 0.2 };
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const xm = L * i / N;
    const y = kind === 'modes' ? O.elongations(xm, tr, f, o).res : M.pincee(xm, tr, { L, v, p, h: M.REGLAGES.h }, 14);
    pts.push(`${px(xm).toFixed(1)},${(y0 - clip(y * ECH, m)).toFixed(1)}`);
  }
  const yV = kind === 'modes' ? -clip(o.a * Math.cos(2 * Math.PI * f * tr) * ECH, m) : 0;
  const nds = reperes && kind === 'modes' ? M.noeuds(n, L) : [], vts = reperes && kind === 'modes' ? M.ventres(n, L) : [];
  const gr = []; for (let c = 0; c <= Math.round(Lmax * 100); c += 10) gr.push(c);
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 760, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="cvb-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.65" stopColor="#f8fafc"/><stop offset="1" stopColor="#fff"/></linearGradient>
        <linearGradient id="cvb-bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3b878"/><stop offset="1" stopColor="#b9803f"/></linearGradient>
        <filter id="cvb-ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.25"/></filter>
      </defs>
      <rect width={g.W} height={g.H} fill="url(#cvb-fond)"/>
      {/* planche graduée en cm */}
      <g filter="url(#cvb-ombre)"><rect x={x0 - 22} y={y0 + g.B} width={x1 - x0 + 74} height={26 * F} rx="4" fill="url(#cvb-bois)" stroke="#8a5a28" strokeWidth="1.6"/></g>
      {gr.map(c => { const X = x0 + (x1 - x0) * c / (Lmax * 100); return <g key={c}><line x1={X} x2={X} y1={y0 + g.B} y2={y0 + g.B + (c % 20 === 0 ? 10 : 6)} stroke="#5b3a14" strokeWidth="1.3"/>{c % 20 === 0 && <text x={X} y={y0 + g.B + 22 * F} textAnchor="middle" fontSize={11 * F} fill="#5b3a14" fontWeight="700">{c}</text>}</g>; })}
      <text x={x1 + 38} y={y0 + g.B + 20 * F} fontSize={11 * F} fill="#5b3a14" fontWeight="700">cm</text>
      <line x1={x0} x2={xe} y1={y0} y2={y0} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="6 6"/>
      {/* sillet (fixe) et vibreur */}
      <g filter="url(#cvb-ombre)"><rect x={x0 - 8} y={y0 - 24} width="12" height={g.B + 4} rx="3" fill="#64748b"/></g>
      {kind === 'modes' && <g><g transform={`translate(0 ${yV})`}><rect x={x0 - 56} y={y0 - 14} width="38" height="28" rx="6" fill="#475569"/><rect x={x0 - 20} y={y0 - 4} width="16" height="8" fill="#94a3b8"/></g><text x={x0 - 38} y={y0 - 24} textAnchor="middle" fontSize={12 * F} fontWeight="700" fill={COUL.gris}>vibreur</text></g>}
      <polyline points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" opacity="0.7"/>
      <polyline points={pts.join(' ')} fill="none" stroke={COUL.corde} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round"/>
      {/* chevalet mobile */}
      <g filter="url(#cvb-ombre)"><polygon points={`${xe - 11},${y0 + g.B} ${xe + 11},${y0 + g.B} ${xe},${y0 - 6}`} fill="#ea580c" stroke="#9a3412" strokeWidth="1.6"/><circle cx={xe} cy={y0} r="4" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/></g>
      <text x={xe} y={y0 + g.B + 44 * F} textAnchor="middle" fontSize={12 * F} fontWeight="700" fill="#9a3412">chevalet</text>
      {kind === 'pincee' && <g><circle cx={px(p * L)} cy={y0 - clip(M.REGLAGES.h * ECH, m) - 12} r="6" fill="none" stroke={COUL.orange} strokeWidth="2.2" strokeDasharray="3 3"/><text x={px(p * L)} y={y0 - clip(M.REGLAGES.h * ECH, m) - 22} textAnchor="middle" fontSize={12 * F} fontWeight="700" fill={COUL.orange}>pincée ici</text></g>}
      {nds.map((xm, i) => <g key={`n${i}`}><line x1={px(xm)} x2={px(xm)} y1={y0 + 4} y2={g.yBad - 12} stroke={COUL.noeud} strokeWidth="1.5" strokeDasharray="3 4"/><Pastille x={px(xm)} y={g.yBad} lettre="N" fond={COUL.noeud} F={F}/></g>)}
      {vts.map((xm, i) => <g key={`v${i}`}><line x1={px(xm)} x2={px(xm)} y1={y0 + 4} y2={g.yBad - 12} stroke={COUL.ventre} strokeWidth="1.5" strokeDasharray="3 4"/><Pastille x={px(xm)} y={g.yBad} lettre="V" fond={COUL.ventre} F={F}/></g>)}
    </svg>);
}
const Pastille = ({ x, y, lettre, fond, F = 1 }) => <g><circle cx={x} cy={y} r={11 * F} fill={fond} stroke="#fff" strokeWidth="2"/><text x={x} y={y + 5 * F} textAnchor="middle" fontSize={13.5 * F} fontWeight="800" fill="#fff">{lettre}</text></g>;

// Spectre d’une corde pincée : barres d’amplitude pour f₁, 2f₁, 3f₁… (les fréquences sont écrites sous les barres)
export function SpectreCorde({ p, f1, nmax = 8, etroit = false }) {
  const s = M.spectre(p, nmax), W = 420, H = 210, X0 = 40, Y0 = 150, w = (W - X0 - 10) / nmax, mx = Math.max(...s, 1e-9), ref = useRef(null), F = etroit ? 1.15 : 1;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Spectre de la corde pincée : amplitudes des harmoniques de fréquences ${Array.from({ length: nmax }, (_, i) => `${nbf((i + 1) * f1, 0)} hertz`).join(', ')}.`} style={{ width: '100%', display: 'block', maxWidth: 520 }}>
      <line x1={X0} x2={W - 6} y1={Y0} y2={Y0} stroke="#334155" strokeWidth="1.8"/><line x1={X0} x2={X0} y1={20} y2={Y0} stroke="#334155" strokeWidth="1.8"/>
      <text x={X0 + 4} y="14" fontSize={12 * F} fill={COUL.gris}>amplitude</text>
      {s.map((a, i) => { const h = (a / mx) * 118, x = X0 + w * i + w * 0.18;
        return <g key={i}><rect x={x} y={Y0 - Math.max(h, 1)} width={w * 0.64} height={Math.max(h, 1)} rx="2" fill={i === 0 ? COUL.orange : COUL.corde} opacity={a < 1e-6 ? 0.25 : 1}/>
          <text x={x + w * 0.32} y={Y0 + 16 * F} textAnchor="middle" fontSize={12 * F} fontWeight="700" fill="#1e293b">{i === 0 ? 'f₁' : `${i + 1}f₁`}</text>
          <text x={x + w * 0.32} y={Y0 + 31 * F} textAnchor="middle" fontSize={10.5 * F} fill={COUL.gris}>{nbf((i + 1) * f1, 0)}</text></g>; })}
      <text x={W - 6} y={Y0 + 46 * F} textAnchor="end" fontSize={11.5 * F} fill={COUL.gris}>fréquence (Hz)</text>
    </svg>);
}
