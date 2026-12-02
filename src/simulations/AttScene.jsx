import { useRef } from "react";
import * as M from "./attModele";
import { coordSvg } from "./exploAnim";

// Scènes de la simulation 337 : propagation libre (ondes sphériques qui divergent), propagation guidée (câble qui absorbe) et courbes d’atténuation en décibels.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569';
const LOG_MAX = 4;     // distances de 1 m à 10 km (échelle logarithmique)
const geom = etroit => etroit ? { W: 420, H: 230, x0: 56, x1: 394, cy: 112, fs: 12.5, fl: 14 } : { W: 800, H: 270, x0: 90, x1: 760, cy: 130, fs: 13.5, fl: 15 };
const posD = (d, x0, x1, mode, dMax) => mode === 'lin' ? x0 + (Math.min(d, dMax) / dMax) * (x1 - x0) : x0 + (Math.log10(Math.max(1, d)) / LOG_MAX) * (x1 - x0);
const dePos = (x, x0, x1, mode, dMax) => { const u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0))); return mode === 'lin' ? Math.max(1, Math.round(u * dMax)) : Math.round(Math.pow(10, u * LOG_MAX)); };

// ---- propagation libre : fronts d’onde sphériques, récepteur mobile
export function SceneLibre({ d, t = 0, etroit = false, onDrag = null, echelle = 'log', dMax = 300, recoit = null, aria, S = M.S_EXPLO }) {
  const { W, H, x0, x1, cy, fs, fl } = geom(etroit), svgRef = useRef(null), dep = useRef(false);
  const xr = posD(d, x0, x1, echelle, dMax), nF = 7, esp = (x1 - x0) / 5.2, dec = (t * 38) % esp;
  const demi = etroit ? 34 : 44, ang = 0.34;
  const fronts = [];
  for (let k = 0; k < nF; k++) {
    const r = dec + k * esp * 0.9; if (r < 6 || x0 + r > x1 + 40) continue;
    const op = Math.max(0.12, 0.95 * (esp * 0.9 / (r + esp * 0.5)));
    fronts.push(<path key={k} d={`M${x0 + r * Math.cos(ang)},${cy - r * Math.sin(ang)} A${r},${r} 0 0 1 ${x0 + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`} fill="none" stroke={BLEU} strokeWidth="2.6" opacity={op} strokeLinecap="round"/>);
  }
  const bouge = e => { if (!onDrag || !dep.current) return; const p = coordSvg(svgRef.current, e); onDrag(dePos(p.X, x0, x1, echelle, dMax)); };
  const haut = Math.min(cy - 18, Math.max(10, demi * 0.5 + 12 * Math.max(0, 1 - Math.log10(Math.max(d, 1)) / LOG_MAX)));
  const ticks = echelle === 'log' ? [1, 10, 100, 1000, 10000].map(v => [v, v >= 1000 ? `${v / 1000} km` : `${v} m`]) : [0, 0.25, 0.5, 0.75, 1].map(u => [Math.round(u * dMax), `${Math.round(u * dMax)} m`]);
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Propagation libre</text>
      {fronts}
      <circle cx={x0} cy={cy} r={etroit ? 9 : 11} fill="#0f172a"/><text x={x0} y={cy + (etroit ? 28 : 32)} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a">émetteur</text>
      <line x1={x0} y1={cy} x2={xr} y2={cy - haut} stroke={BLEU} strokeWidth="1" strokeDasharray="4 4" opacity="0.5"/><line x1={x0} y1={cy} x2={xr} y2={cy + haut} stroke={BLEU} strokeWidth="1" strokeDasharray="4 4" opacity="0.5"/>
      <g className="xa-poignee" style={{ cursor: onDrag ? 'ew-resize' : 'default' }} onPointerDown={e => { if (!onDrag) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={xr - 22} y={cy - demi - 8} width="44" height={2 * demi + 16} fill="#fff" opacity="0.001"/>
        <rect x={xr - 5} y={cy - Math.max(8, demi * 0.32)} width="10" height={2 * Math.max(8, demi * 0.32)} rx="3" fill={recoit === false ? '#94a3b8' : VERT} stroke="#0f172a" strokeWidth="2"/>
      </g>
      <text x={xr} y={cy - Math.max(8, demi * 0.32) - 8} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a">récepteur</text>
      {recoit != null && <text x={xr} y={cy + Math.max(8, demi * 0.32) + 18} textAnchor="middle" fontSize={fl} fontWeight="800" fill={recoit ? VERT : ROUGE}>{recoit ? 'signal reçu' : 'trop faible'}</text>}
      <line x1={x0} x2={x1} y1={H - 34} y2={H - 34} stroke="#334155" strokeWidth="1.6"/>
      {ticks.map(([v, s]) => <g key={v}><line x1={posD(v, x0, x1, echelle, dMax)} x2={posD(v, x0, x1, echelle, dMax)} y1={H - 34} y2={H - 28} stroke="#334155"/><text x={posD(v, x0, x1, echelle, dMax)} y={H - 12} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{s}</text></g>)}
      <circle cx={xr} cy={H - 34} r="5" fill={ROUGE}/>
      <text x={W - 14} y={22} textAnchor="end" fontSize={fs} fill={GRIS}>surface du récepteur : {M.fr(S * 1e4, 1)}{' '}cm²</text>
    </svg>);
}

// ---- propagation guidée : signal qui s’affaiblit le long d’un câble
export function SceneGuide({ L, alpha = M.ALPHA_EXPLO, t = 0, etroit = false, aria }) {
  const { W, H, x0, x1, fs, fl } = geom(etroit), cy = etroit ? 100 : 118, A = M.attGuide(L, alpha), fin = Math.pow(10, -A / 20), h0 = etroit ? 34 : 46;
  const pts = []; const nPts = 120, lam = (x1 - x0) / 7.5;
  for (let k = 0; k <= nPts; k++) {
    const u = k / nPts, x = x0 + u * (x1 - x0), env = Math.pow(10, -A * u / 20);
    pts.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${(cy - h0 * env * Math.sin(2 * Math.PI * ((x - x0) / lam - t * 0.9))).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill="#7c2d12">Propagation guidée</text>
      <rect x={x0 - 6} y={cy - h0 - 12} width={x1 - x0 + 12} height={2 * h0 + 24} rx="16" fill="#fed7aa" opacity="0.5" stroke="#c2410c" strokeWidth="1.6"/>
      <path d={pts.join(' ')} fill="none" stroke="#c2410c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={x0 - 20} cy={cy} r={etroit ? 9 : 11} fill="#0f172a"/><text x={x0 - 20} y={cy + (etroit ? 28 : 34) + h0 * 0.6} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a">émetteur</text>
      <rect x={x1 + 12} y={cy - 9} width="16" height="18" rx="4" fill={VERT} stroke="#0f172a" strokeWidth="2"/><text x={x1 + 28} y={cy + (etroit ? 28 : 34) + h0 * 0.6} textAnchor="end" fontSize={fs} fontWeight="800" fill="#0f172a">récepteur</text>
      <text x={(x0 + x1) / 2} y={H - 12} textAnchor="middle" fontSize={fl} fontWeight="800" fill="#334155">câble de longueur {L >= 1000 ? `${M.fr(L / 1000, L >= 10000 ? 0 : 1)} km` : `${Math.round(L)} m`} : l’amplitude du signal diminue le long du câble</text>
      <text x={x1 - 4} y={cy - h0 - 20} textAnchor="end" fontSize={fs} fill={GRIS}>amplitude finale : {M.fr(fin * 100, fin < 0.1 ? 1 : 0)}{' '}% de l’amplitude initiale</text>
    </svg>);
}

// ---- courbes d’atténuation A(d), échelle logarithmique en distance
export function GrapheAtt({ d, S = M.S_EXPLO, alpha = M.ALPHA_EXPLO, etroit = false, aria, montre = 'les-deux' }) {
  const W = etroit ? 420 : 640, H = etroit ? 290 : 330, x0 = 58, x1 = W - 20, y0 = H - 46, y1 = 22, aMax = 160, fs = etroit ? 12.5 : 13;
  const X = v => x0 + (Math.log10(Math.max(1, v)) / LOG_MAX) * (x1 - x0), Y = a => y0 - (Math.min(a, aMax) / aMax) * (y0 - y1);
  const pL = [], pG = [], N = 80;
  for (let k = 0; k <= N; k++) { const v = Math.pow(10, (k / N) * LOG_MAX); pL.push(`${k ? 'L' : 'M'}${X(v).toFixed(1)},${Y(M.attLibre(v, S)).toFixed(1)}`); pG.push(`${k ? 'L' : 'M'}${X(v).toFixed(1)},${Y(M.attGuide(v, alpha)).toFixed(1)}`); }
  const dc = M.dCroise(S, alpha);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 700, background: '#f8fafc' }}>
      {[0, 40, 80, 120, 160].map(a => <g key={a}><line x1={x0} x2={x1} y1={Y(a)} y2={Y(a)} stroke="#e2e8f0"/><text x={x0 - 8} y={Y(a) + 4} textAnchor="end" fontSize={fs} fill={GRIS}>{a}</text></g>)}
      {[1, 10, 100, 1000, 10000].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={y0} y2={y0 + 5} stroke="#334155"/><text x={X(v)} y={y0 + 20} textAnchor="middle" fontSize={fs} fill={GRIS}>{v >= 1000 ? `${v / 1000} km` : `${v} m`}</text></g>)}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke="#334155" strokeWidth="1.8"/><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#334155" strokeWidth="1.8"/>
      <text x={(x0 + x1) / 2} y={H - 6} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill="#334155">distance (échelle logarithmique)</text><text x={10} y={y1 - 16} fontSize={fs + 1} fontWeight="800" fill="#334155">A (dB)</text>
      {montre !== 'guide' && <path d={pL.join(' ')} fill="none" stroke={BLEU} strokeWidth="2.8"/>}
      {montre !== 'libre' && <path d={pG.join(' ')} fill="none" stroke="#c2410c" strokeWidth="2.8"/>}
      {montre === 'les-deux' && dc && dc < 10000 && <g><circle cx={X(dc)} cy={Y(M.attGuide(dc, alpha))} r="6" fill="none" stroke="#0f172a" strokeWidth="2"/></g>}
      <line x1={X(d)} x2={X(d)} y1={y0} y2={y1} stroke="#0f172a" strokeWidth="1.4" strokeDasharray="5 4"/>
      {montre !== 'guide' && <circle cx={X(d)} cy={Y(M.attLibre(d, S))} r="6" fill={BLEU} stroke="#fff" strokeWidth="2"/>}{montre !== 'libre' && <circle cx={X(d)} cy={Y(M.attGuide(d, alpha))} r="6" fill="#c2410c" stroke="#fff" strokeWidth="2"/>}
      <text x={x0 + 8} y={y1 + 10} fontSize={fs} fontWeight="800" fill={BLEU}>libre</text><text x={x0 + 52} y={y1 + 10} fontSize={fs} fontWeight="800" fill="#c2410c">guidé</text>
    </svg>);
}
