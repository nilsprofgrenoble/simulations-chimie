import { useRef } from "react";
import * as M from "./porModele";
import { coordSvg } from "./exploAnim";

// Scènes de la simulation 339 : message transporté par une porteuse (modulation d’amplitude) et sélection d’une station par un circuit accordé.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', ORANGE = '#c2410c', NOIR = '#0f172a', VIOLET = '#6d28d9';
const geom = etroit => etroit ? { W: 420, fs: 12, fl: 13.5 } : { W: 800, fs: 13.5, fl: 15 };

// ---- message, porteuse et signal modulé en amplitude
export function SceneModul({ m = 0.6, t = 0, etroit = false, aria }) {
  const { W, fs, fl } = geom(etroit), esp = etroit ? 112 : 126, H = 3 * esp + 34, x0 = etroit ? 20 : 40, x1 = W - (etroit ? 14 : 30), hh = etroit ? 34 : 40, y1 = 26 + 0.62 * esp, y2 = y1 + esp, y3 = y2 + esp;
  const dec = (t * 0.12) % 1, N = 360, pm = [], pp = [], ps = [], env1 = [], env2 = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, x = x0 + u * (x1 - x0), tt = u * 2.1 + dec;
    pm.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${(y1 - hh * 0.9 * Math.cos(M.TWO_PI * tt)).toFixed(1)}`);
    pp.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${(y2 - hh * 0.9 * Math.cos(M.TWO_PI * 16 * tt)).toFixed(1)}`);
    ps.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${(y3 - (hh / (1 + m)) * 0.95 * M.modul(tt, m)).toFixed(1)}`);
    const e = (hh / (1 + m)) * 0.95 * (1 + m * Math.cos(M.TWO_PI * tt));
    env1.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${(y3 - e).toFixed(1)}`); env2.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${(y3 + e).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }}>
      <text x={x0} y={22} fontSize={fl} fontWeight="800" fill={NOIR}>Message (son)</text><path d={pm.join(' ')} fill="none" stroke={NOIR} strokeWidth="2.8" strokeLinejoin="round"/>
      <text x={x0} y={y2 - esp * 0.62 + 4} fontSize={fl} fontWeight="800" fill={BLEU}>Porteuse (haute fréquence)</text><path d={pp.join(' ')} fill="none" stroke={BLEU} strokeWidth="1.4"/>
      <text x={x0} y={y3 - esp * 0.62 + 4} fontSize={fl} fontWeight="800" fill={ORANGE}>Signal modulé en amplitude</text>
      <path d={env1.join(' ')} fill="none" stroke={NOIR} strokeWidth="1.4" strokeDasharray="5 4" opacity="0.7"/><path d={env2.join(' ')} fill="none" stroke={NOIR} strokeWidth="1.4" strokeDasharray="5 4" opacity="0.7"/>
      <path d={ps.join(' ')} fill="none" stroke={ORANGE} strokeWidth="1.5"/>
      <text x={W - 10} y={H - 8} textAnchor="end" fontSize={fs - 1} fill={GRIS}>{etroit ? 'rapport réduit à 16 (en réalité : des centaines)' : 'rapport des fréquences réduit à 16 pour la lisibilité (en réalité, plusieurs centaines)'}</text>
    </svg>);
}

// ---- spectre : stations, réponse du circuit accordé, amplitudes reçues
export function SceneSpectre({ f0, Q, stations = M.STATIONS, t = 0, etroit = false, onTune = null, montreF0 = true, montreCourbe = true, mise = null, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 290 : 310, x0 = etroit ? 22 : 40, x1 = W - (etroit ? 16 : 30), yb = H - 52, hh = etroit ? 120 : 150, svgRef = useRef(null), dep = useRef(false);
  const xf = f => x0 + ((f - M.F_MIN) / (M.F_MAX - M.F_MIN)) * (x1 - x0), fx = x => M.F_MIN + ((x - x0) / (x1 - x0)) * (M.F_MAX - M.F_MIN);
  const bouge = e => { if (!onTune || !dep.current) return; const p = coordSvg(svgRef.current, e); onTune(Math.max(M.F_MIN + 20, Math.min(M.F_MAX - 20, fx(p.X)))); };
  const courbe = []; for (let k = 0; k <= 320; k++) { const f = M.F_MIN + (k / 320) * (M.F_MAX - M.F_MIN); courbe.push(`${k ? 'L' : 'M'}${xf(f).toFixed(1)},${(yb - hh * M.H(f, f0, Q)).toFixed(1)}`); }
  const ticks = [500, 750, 1000, 1250, 1500, 1750];
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={x0} y={22} fontSize={fl} fontWeight="800" fill={VIOLET}>Stations reçues par l’antenne</text>
      {montreCourbe && <g><path d={`${courbe.join(' ')} L${xf(M.F_MAX)},${yb} L${xf(M.F_MIN)},${yb} Z`} fill="#ddd6fe" opacity="0.45"/><path d={courbe.join(' ')} fill="none" stroke={VIOLET} strokeWidth="2.4"/></g>}
      <line x1={x0} x2={x1} y1={yb} y2={yb} stroke="#334155" strokeWidth="1.6"/>
      {ticks.map(f => <g key={f}><line x1={xf(f)} x2={xf(f)} y1={yb} y2={yb + 6} stroke="#334155"/><text x={xf(f)} y={yb + 22} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{f === 1750 ? '' : f >= 1000 ? M.fr(f / 1000, f % 1000 ? 2 : 0) + ' M' : f + ' k'}</text></g>)}
      <text x={x1} y={yb + 40} textAnchor="end" fontSize={fs - 1} fontWeight="800" fill="#334155">fréquence (kHz ou MHz)</text>
      {stations.map(s => { const h = montreCourbe ? M.H(s.f, f0, Q) : 1, ph = (t * 1.3 + s.f / 300) % 1, hs = hh * 0.62; return (
        <g key={s.nom}>
          <line x1={xf(s.f)} x2={xf(s.f)} y1={yb} y2={yb - hs} stroke="#94a3b8" strokeWidth="5" strokeLinecap="round"/>
          <line x1={xf(s.f)} x2={xf(s.f)} y1={yb} y2={yb - hs * h} stroke={h > 0.7 ? VERT : h > 0.25 ? '#ca8a04' : ROUGE} strokeWidth="5" strokeLinecap="round"/>
          <circle cx={xf(s.f)} cy={yb - hs - 12} r={4 + ph * 8} fill="none" stroke={VIOLET} strokeWidth="1.6" opacity={1 - ph}/>
          <circle cx={xf(s.f)} cy={yb - hs - 12} r="4" fill={NOIR}/><text x={xf(s.f)} y={yb - hs - 26} textAnchor="middle" fontSize={fs} fontWeight="800" fill={NOIR}>{s.nom}</text>
        </g>); })}
      {mise && <g><line x1={xf(mise)} x2={xf(mise)} y1={yb} y2={yb - hh * 0.8} stroke={ROUGE} strokeWidth="2" strokeDasharray="5 4"/><text x={xf(mise)} y={yb - hh * 0.8 - 6} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE}>voisine</text></g>}
      {montreF0 && <g className="xa-poignee" style={{ cursor: onTune ? 'ew-resize' : 'default' }} onPointerDown={e => { if (!onTune) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={xf(f0) - 22} y={yb - hh - 28} width="44" height={hh + 56} fill="#fff" opacity="0.001"/>
        <line x1={xf(f0)} x2={xf(f0)} y1={yb - hh - 4} y2={yb} stroke={VIOLET} strokeWidth="2" strokeDasharray="6 4"/>
        <circle cx={xf(f0)} cy={yb - hh - 8} r={etroit ? 11 : 9} fill={VIOLET} stroke="#fff" strokeWidth="2"/>
        <text x={Math.min(x1 - 4, xf(f0) + 14)} y={yb - hh - 4} fontSize={fl - 1} fontWeight="800" fill={VIOLET} textAnchor={xf(f0) > x1 - 140 ? 'end' : 'start'}>accord : {M.fr(f0, f0 < 1000 ? 0 : 0)}{' '}kHz</text>
      </g>}
    </svg>);
}
