import { useRef } from "react";
import * as M from "./oemModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 333 : en haut (ou à gauche sur téléphone), le spectre électromagnétique en échelle logarithmique de longueur d’onde avec un repère déplaçable ;
// en bas, une onde passe du vide à un milieu transparent d’indice n : la fréquence reste la même (les deux points oscillent ensemble), la longueur d’onde est divisée par n.
const rvb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const nbf = (v, d) => v.toFixed(d).replace('.', ',');
const geom = etroit => etroit
  ? { W: 420, H: 760, F: 1.28, hs: 360, wy0: 400 }
  : { W: 770, H: 446, F: 1, hs: 190, wy0: 206 };
export function SceneOem({ logL = -6.3, n = 1, t = 0, etroit = false, partie = 'tout', onDrag = null, lab0 = null, lab = null, milieuInconnu = false, aria, marqueur = true }) {
  const g = geom(etroit), F = g.F, svgRef = useRef(null);
  const l0 = 10 ** logL, dom = M.domaineDe(l0), vis = M.couleurVis(l0), colOnde = vis ? rvb(vis) : dom.col;
  const dec = M.LOG_MAX - M.LOG_MIN;
  // spectre : position d’un log(λ) sur la barre
  const H0 = { x0: 30, x1: 740, by: 84, bh: 34 }, V0 = { y0: 22, y1: 340, bx: 78, bw: 30 };
  const pos = lg => etroit ? V0.y0 + (V0.y1 - V0.y0) * (M.LOG_MAX - lg) / dec : H0.x0 + (H0.x1 - H0.x0) * (M.LOG_MAX - lg) / dec;
  const placer = ev => { const svg = svgRef.current; if (!svg || !onDrag) return; const p = coordSvg(svg, ev), v = etroit ? p.y : p.x, a = etroit ? V0.y0 : H0.x0, b = etroit ? V0.y1 : H0.x1; const lg = M.LOG_MAX - (v - a) / (b - a) * dec; onDrag(Math.max(M.LOG_MIN + 0.05, Math.min(M.LOG_MAX - 0.05, lg))); };
  const ticks = [[-12, '1 pm'], [-9, '1 nm'], [-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [3, '1 km']];
  const spectre = (
    <g>
      {M.DOMAINES.map((d, i) => { const a = pos(Math.log10(Math.min(d.max, 10 ** M.LOG_MAX))), b = pos(Math.log10(Math.max(d.min, 10 ** M.LOG_MIN))); const c = d.id === 'vis' ? (etroit ? 'url(#oem-arcv)' : 'url(#oem-arc)') : d.col; const actif = d.id === dom.id;
        return etroit
          ? <g key={d.id}><rect x={V0.bx} y={Math.min(a, b)} width={V0.bw} height={Math.abs(b - a)} fill={c} opacity={actif ? 1 : 0.62} stroke={actif ? '#0f172a' : 'none'} strokeWidth="2.4"/>
              <text x={V0.bx + V0.bw + 10} y={(a + b) / 2 + 4.5} fontSize="14.5" fontWeight={actif ? 800 : 600} fill={actif ? '#0f172a' : '#334155'}>{d.nom}</text></g>
          : <g key={d.id}><rect x={Math.min(a, b)} y={H0.by} width={Math.abs(b - a)} height={H0.bh} fill={c} opacity={actif ? 1 : 0.62} stroke={actif ? '#0f172a' : 'none'} strokeWidth="2.4"/>
              {d.id === 'vis' && <line x1={(a + b) / 2} x2={(a + b) / 2} y1={H0.by - 3} y2={H0.by - (i % 2 ? 18 : 30) + 4} stroke="#94a3b8"/>}
              <text x={(a + b) / 2} y={H0.by - (i % 2 ? 22 : 34) + 12} textAnchor="middle" fontSize="13" fontWeight={actif ? 800 : 600} fill={actif ? '#0f172a' : '#334155'}>{d.nom}</text></g>; })}
      {ticks.map(([lg, s]) => etroit
        ? <g key={s}><line x1={V0.bx - 6} x2={V0.bx} y1={pos(lg)} y2={pos(lg)} stroke="#334155" strokeWidth="1.6"/><text x={V0.bx - 9} y={pos(lg) + 4.5} textAnchor="end" fontSize="13" fill="#334155">{s}</text></g>
        : <g key={s}><line x1={pos(lg)} x2={pos(lg)} y1={H0.by + H0.bh} y2={H0.by + H0.bh + 6} stroke="#334155" strokeWidth="1.6"/><text x={pos(lg)} y={H0.by + H0.bh + 22} textAnchor="middle" fontSize="12.5" fill="#334155">{s}</text></g>)}
      {etroit
        ? <g><text x="6" y="12" fontSize="12.5" fill="#475569">λ (échelle logarithmique)</text><text x="414" y="354" textAnchor="end" fontSize="12.5" fill="#475569">f et E croissantes ↓</text></g>
        : <g><text x={H0.x0} y={H0.by + H0.bh + 42} fontSize="12.5" fill="#475569">longueur d’onde λ (échelle logarithmique) ←</text><text x={H0.x1} y={H0.by + H0.bh + 42} textAnchor="end" fontSize="12.5" fill="#475569">fréquence f et énergie E du photon croissantes →</text></g>}
      {marqueur && (etroit
        ? <g><line x1={V0.bx - 14} x2={V0.bx + V0.bw + 4} y1={pos(logL)} y2={pos(logL)} stroke="#0f172a" strokeWidth="2.6"/><circle cx={V0.bx + V0.bw / 2} cy={pos(logL)} r="12" fill="#fde047" stroke="#0f172a" strokeWidth="2.4" style={{ cursor: onDrag ? 'grab' : 'default', touchAction: 'none' }} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); placer(e); }} onPointerMove={e => { if (e.buttons) placer(e); }}/></g>
        : <g><line x1={pos(logL)} x2={pos(logL)} y1={H0.by - 6} y2={H0.by + H0.bh + 8} stroke="#0f172a" strokeWidth="2.6"/><circle cx={pos(logL)} cy={H0.by + H0.bh + 8} r="9" fill="#fde047" stroke="#0f172a" strokeWidth="2.4" style={{ cursor: onDrag ? 'grab' : 'default', touchAction: 'none' }} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); placer(e); }} onPointerMove={e => { if (e.buttons) placer(e); }}/></g>)}
    </g>);
  // milieu : onde qui passe du vide à un milieu d’indice n (4 longueurs d’onde du vide dans la zone « vide »)
  const wx0 = 20, wx1 = etroit ? 400 : 750, xi = (wx0 + wx1) / 2, wy = g.wy0, wh = etroit ? 330 : 236, yc = wy + wh * 0.5 - 8, A = (etroit ? 40 : 46);
  const lamPx = (xi - wx0) / 4, k0 = 2 * Math.PI / lamPx, om = 2 * Math.PI * 0.55 * t;
  const phase = x => x <= xi ? k0 * (x - wx0) : k0 * (xi - wx0) + n * k0 * (x - xi);
  const yOnde = x => yc - A * Math.sin(phase(x) - om);
  const pts = []; for (let x = wx0; x <= wx1 + 0.01; x += 3) pts.push(`${x.toFixed(1)},${yOnde(x).toFixed(1)}`);
  const xa = wx0 + 14 + lamPx * 0.1, xb = xi + 14;
  const crochet = (x, w, y, txt) => (<g><path d={`M${x},${y + 7} L${x},${y} L${x + w},${y} L${x + w},${y + 7}`} fill="none" stroke="#0f172a" strokeWidth="2"/><text x={x + w / 2} y={y - 6} textAnchor="middle" fontSize={13.5} fontWeight="800" fill="#0f172a">{txt}</text></g>);
  const milieu = (
    <g>
      <rect x={wx0} y={wy} width={xi - wx0} height={wh} fill="#f1f5f9"/><rect x={xi} y={wy} width={wx1 - xi} height={wh} fill="#0ea5e9" opacity={0.1 + 0.07 * (n - 1)}/>
      <line x1={xi} x2={xi} y1={wy} y2={wy + wh} stroke="#64748b" strokeWidth="2.4" strokeDasharray="6 4"/>
      <text x={wx0 + 8} y={wy + 20} fontSize="14" fontWeight="800" fill="#334155">vide (ou air)</text>
      <text x={xi + 8} y={wy + 20} fontSize="14" fontWeight="800" fill="#0369a1">{milieuInconnu ? 'milieu transparent inconnu' : n === 1 ? 'milieu : n = 1' : `milieu d’indice n = ${nbf(n, 2)}`}</text>
      <text x={wx0 + 8} y={wy + wh - 10} fontSize="13.5" fill="#334155">v = c</text><text x={xi + 8} y={wy + wh - 10} fontSize="13.5" fill="#0369a1">{milieuInconnu ? 'v < c' : n === 1 ? 'v = c' : 'v = c / n'}</text>
      <line x1={wx0} x2={wx1} y1={yc} y2={yc} stroke="#cbd5e1" strokeWidth="1.2"/>
      <polyline points={pts.join(' ')} fill="none" stroke={colOnde} strokeWidth="4" strokeLinejoin="round"/>
      {crochet(xa, lamPx, wy + 56, lab0 || 'λ0')}
      {crochet(xb, lamPx / n, wy + 56, lab || 'λ')}
      {[(wx0 + xi) / 2, (xi + wx1) / 2].map((x, i) => <g key={i}><line x1={x} x2={x} y1={yc - A - 8} y2={yc + A + 8} stroke="#94a3b8" strokeDasharray="3 3"/><circle cx={x} cy={yOnde(x)} r="8" fill="#fde047" stroke="#0f172a" strokeWidth="2.2"/></g>)}
      {etroit
        ? <g><text x={(wx0 + wx1) / 2} y={wy + wh - 52} textAnchor="middle" fontSize="13" fill="#475569" paintOrder="stroke" stroke="#eef3f8" strokeWidth="6">les deux points oscillent au même rythme :</text><text x={(wx0 + wx1) / 2} y={wy + wh - 34} textAnchor="middle" fontSize="13" fill="#475569" paintOrder="stroke" stroke="#eef3f8" strokeWidth="6">la fréquence ne change pas</text></g>
        : <text x={(wx0 + wx1) / 2} y={wy + wh - 30} textAnchor="middle" fontSize="13" fill="#475569" paintOrder="stroke" stroke="#eef3f8" strokeWidth="6">les deux points oscillent au même rythme : la fréquence ne change pas</text>}
    </g>);
  const H = partie === 'spectre' ? (etroit ? 372 : g.hs) : partie === 'milieu' ? wh + 16 : g.H;
  const vy = partie === 'milieu' ? -wy + 8 : 0;
  return (
    <svg ref={svgRef} viewBox={`0 0 ${g.W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden', background: '#f8fafc', borderRadius: 12 }}>
      <defs><linearGradient id="oem-arc" x1="0" x2="1" y1="0" y2="0">{[780, 700, 650, 600, 550, 500, 450, 400].map(nm => { const c = M.couleurVis(nm * 1e-9) || [200, 0, 0]; return <stop key={nm} offset={(780 - nm) / 380} stopColor={rvb(c)}/>; })}</linearGradient>
        <linearGradient id="oem-arcv" x1="0" x2="0" y1="0" y2="1">{[780, 700, 650, 600, 550, 500, 450, 400].map(nm => { const c = M.couleurVis(nm * 1e-9) || [200, 0, 0]; return <stop key={nm} offset={(780 - nm) / 380} stopColor={rvb(c)}/>; })}</linearGradient></defs>
      {partie !== 'milieu' && spectre}
      {partie !== 'spectre' && <g transform={`translate(0 ${vy})`}>{milieu}</g>}
    </svg>);
}
